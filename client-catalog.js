(function exposeClientCatalog(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.priceMonitorClientCatalog = api;
}(typeof window !== 'undefined' ? window : null, () => {
  const HEADER_ALIASES = {
    sku: ['sku', 'артикул', 'код товару', 'код товара', 'внутрішній код', 'внутренний код'],
    barcode: ['ean', 'gtin', 'ean/gtin', 'штрихкод', 'штрих-код', 'barcode'],
    name: ['назва товару', 'название товара', 'товар', 'name', 'product'],
    brand: ['торгова марка', 'торговая марка', 'бренд', 'brand'],
    variant: ['варіант', 'вариант', 'відтінок', 'оттенок', 'обʼєм', 'об’єм', 'объем', 'variant'],
    category: ['категорія', 'категория', 'category'],
    ownPrice: ['наша ціна', 'наша цена', 'власна ціна', 'своя цена', 'own price', 'price'],
    rrp: ['ррц', 'рекомендована ціна', 'рекомендованная цена', 'rrp', 'recommended price'],
  };

  function parseClientCatalogRows(rows, options = {}) {
    const source = Array.isArray(rows) ? rows : [];
    const maximumRows = Math.max(1, Math.min(2_000, Number(options.maximumRows) || 200));
    if (!source.length) return result([], [{ row: 1, message: 'Файл порожній.' }], [], 0);
    const columns = mapHeaders(Array.isArray(source[0]) ? source[0] : []);
    if (columns.barcode === undefined && columns.name === undefined) {
      return result([], [{ row: 1, message: 'Потрібна колонка «EAN/GTIN» або «Назва товару».' }], [], 0);
    }
    const items = [];
    const errors = [];
    const warnings = [];
    const seen = new Set();
    let dataRows = 0;
    for (let index = 1; index < source.length && dataRows < maximumRows; index += 1) {
      const row = Array.isArray(source[index]) ? source[index] : [];
      if (row.every((value) => !clean(value, 1_000))) continue;
      dataRows += 1;
      const rowNumber = index + 1;
      const rawBarcode = cell(row, columns.barcode, 40);
      const barcode = normalizeBarcode(rawBarcode);
      const item = {
        sku: cell(row, columns.sku, 80),
        barcode,
        name: cell(row, columns.name, 300),
        brand: cell(row, columns.brand, 120),
        variant: cell(row, columns.variant, 160),
        category: cell(row, columns.category, 160),
        ownPrice: priceCell(row, columns.ownPrice),
        rrp: priceCell(row, columns.rrp),
        matches: {},
      };
      const rowErrors = [];
      if (rawBarcode && !barcode) rowErrors.push('некоректний контрольний розряд EAN/GTIN');
      if (!barcode && !item.name) rowErrors.push('потрібен коректний EAN/GTIN або назва товару');
      if (columns.ownPrice !== undefined && clean(row[columns.ownPrice], 80) && item.ownPrice === null) rowErrors.push('наша ціна має бути невід’ємним числом');
      if (columns.rrp !== undefined && clean(row[columns.rrp], 80) && item.rrp === null) rowErrors.push('РРЦ має бути невід’ємним числом');
      const key = catalogItemKey(item);
      if (key && seen.has(key)) rowErrors.push('цей товар повторюється у файлі');
      if (rowErrors.length) {
        errors.push({ row: rowNumber, message: rowErrors.join('; ') });
        continue;
      }
      if (!barcode) warnings.push({ row: rowNumber, message: 'Немає EAN/GTIN — збіг буде лише ймовірним за назвою.' });
      if (!item.brand) warnings.push({ row: rowNumber, message: 'Немає торгової марки — точність пошуку за назвою може бути нижчою.' });
      item.key = key;
      seen.add(key);
      items.push(item);
    }
    const filledRows = source.slice(1).filter((row) => Array.isArray(row) && row.some((value) => clean(value, 1_000))).length;
    if (filledRows > maximumRows) warnings.push({ row: maximumRows + 2, message: `Імпортовано перші ${maximumRows} заповнених рядків.` });
    return result(items, errors, warnings, dataRows);
  }

  function mergeCatalogItems(existing, incoming) {
    const saved = new Map((Array.isArray(existing) ? existing : []).map((item) => [catalogItemKey(item), sanitizeItem(item)]));
    return (Array.isArray(incoming) ? incoming : []).map((item) => {
      const cleanItem = sanitizeItem(item);
      const previous = saved.get(catalogItemKey(cleanItem));
      return { ...previous, ...cleanItem, matches: { ...(previous?.matches || {}), ...(cleanItem.matches || {}) } };
    });
  }

  function sanitizeCatalogItems(items) {
    return (Array.isArray(items) ? items : []).slice(0, 200).map(sanitizeItem).filter((item) => item.key);
  }

  function sanitizeItem(item = {}) {
    const resultItem = {
      sku: clean(item.sku, 80), barcode: normalizeBarcode(item.barcode), name: clean(item.name, 300),
      brand: clean(item.brand, 120), variant: clean(item.variant, 160), category: clean(item.category, 160),
      ownPrice: numericPrice(item.ownPrice), rrp: numericPrice(item.rrp), matches: {},
    };
    resultItem.key = catalogItemKey(resultItem);
    for (const [store, match] of Object.entries(item.matches || {})) {
      if (!['eva', 'varus', 'makeup', 'aurora', 'notino', 'rozetka'].includes(store)) continue;
      resultItem.matches[store] = sanitizeMatch(match);
    }
    return resultItem;
  }

  function sanitizeMatch(match = {}) {
    const statuses = ['exact', 'confirmed', 'probable', 'review', 'missing', 'error', 'rejected'];
    return {
      status: statuses.includes(match.status) ? match.status : 'review',
      statusLabel: clean(match.statusLabel, 180), name: clean(match.name, 300), brand: clean(match.brand, 120),
      barcode: normalizeBarcode(match.barcode), variant: clean(match.variant, 160), seller: clean(match.seller, 160),
      url: /^https?:\/\//i.test(String(match.url || '')) ? String(match.url).slice(0, 2_000) : '',
      priceWithDiscount: numericPrice(match.priceWithDiscount), priceWithoutDiscount: numericPrice(match.priceWithoutDiscount),
      currentPrice: numericPrice(match.currentPrice), promoPrice: numericPrice(match.promoPrice),
      promotionCondition: clean(match.promotionCondition || match.promoCode, 240),
      matchType: match.matchType === 'exact_barcode' ? 'exact_barcode' : 'probable_name',
      matchScore: Math.max(0, Math.min(1, Number(match.matchScore) || 0)),
      query: clean(match.query, 300), checkedAt: clean(match.checkedAt, 50), error: clean(match.error, 300),
      available: match.available !== false,
    };
  }

  function buildCatalogReference(item = {}) {
    return { barcode: normalizeBarcode(item.barcode), name: clean(item.name, 300), brand: clean(item.brand, 120), variant: clean(item.variant, 160) };
  }

  function catalogItemKey(item = {}) {
    const sku = normalize(item.sku);
    if (sku) return `sku:${sku}`;
    const barcode = normalizeBarcode(item.barcode);
    if (barcode) return `ean:${barcode}`;
    const description = [item.brand, item.name, item.variant].map(normalize).filter(Boolean).join('|');
    return description ? `text:${description}` : '';
  }

  function currentPrice(match = {}) {
    for (const value of [match.priceWithDiscount, match.currentPrice, match.priceWithoutDiscount]) {
      const number = numericPrice(value);
      if (number !== null) return number;
    }
    return null;
  }

  function compareCatalogPrice(item = {}, match = {}) {
    const competitor = currentPrice(match);
    const own = numericPrice(item.ownPrice);
    const rrp = numericPrice(item.rrp);
    const ownDifference = competitor === null || own === null ? null : round(own - competitor);
    const rrpDifference = competitor === null || rrp === null ? null : round(competitor - rrp);
    return {
      competitor, ownDifference,
      ownDifferencePercent: ownDifference === null || competitor === 0 ? null : round((ownDifference / competitor) * 100),
      rrpDifference,
      rrpDifferencePercent: rrpDifference === null || rrp === 0 ? null : round((rrpDifference / rrp) * 100),
      position: ownDifference === null ? 'Немає даних' : ownDifference > 0.009 ? 'Наша дорожча' : ownDifference < -0.009 ? 'Наша дешевша' : 'Однакова ціна',
    };
  }

  function matchStatusLabel(match = {}) {
    return ({
      exact: 'Точно за EAN/GTIN', confirmed: 'Підтверджено вручну', probable: 'Ймовірний збіг', review: 'Потрібна перевірка',
      missing: 'Не знайдено', error: 'Помилка перевірки', rejected: 'Відхилено вручну',
    })[match.status] || 'Ще не перевірено';
  }

  function mapHeaders(values) {
    const resultMap = {};
    values.forEach((value, index) => {
      const header = normalize(value);
      for (const [key, aliases] of Object.entries(HEADER_ALIASES)) {
        if (resultMap[key] === undefined && aliases.includes(header)) resultMap[key] = index;
      }
    });
    return resultMap;
  }

  function normalizeBarcode(value) {
    let barcode = '';
    if (typeof value === 'number' && Number.isFinite(value)) barcode = String(Math.trunc(value));
    else barcode = String(value ?? '').replace(/[\s-]+/g, '').replace(/\.0+$/, '');
    if (!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(barcode)) return '';
    const data = barcode.slice(0, -1);
    let sum = 0;
    for (let index = data.length - 1, position = 0; index >= 0; index -= 1, position += 1) sum += Number(data[index]) * (position % 2 === 0 ? 3 : 1);
    return (10 - (sum % 10)) % 10 === Number(barcode.at(-1)) ? barcode : '';
  }

  function priceCell(row, index) { return index === undefined ? null : numericPrice(row[index]); }
  function numericPrice(value) {
    if (value === null || value === undefined || String(value).trim() === '') return null;
    const number = typeof value === 'number' ? value : Number(String(value).replace(/\s/g, '').replace(',', '.').replace(/[^\d.-]/g, ''));
    return Number.isFinite(number) && number >= 0 ? round(number) : null;
  }
  function round(value) { return Math.round(Number(value) * 100) / 100; }
  function cell(row, index, limit) { return index === undefined ? '' : clean(row[index], limit); }
  function clean(value, limit) { return String(value ?? '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, limit); }
  function normalize(value) { return clean(value, 1_000).normalize('NFKC').toLocaleLowerCase('uk-UA'); }
  function result(items, errors, warnings, totalRows) {
    return { items, errors, warnings, totalRows, validRows: items.length, invalidRows: errors.filter((item) => item.row > 1).length };
  }

  return {
    buildCatalogReference, catalogItemKey, compareCatalogPrice, currentPrice, matchStatusLabel,
    mergeCatalogItems, normalizeBarcode, parseClientCatalogRows, sanitizeCatalogItems, sanitizeMatch,
  };
}));
