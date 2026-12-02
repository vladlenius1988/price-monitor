(function exposeClientCatalog(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.priceMonitorClientCatalog = api;
}(typeof window !== 'undefined' ? window : null, () => {
  const FIELD_ORDER = Object.freeze([
    'sku', 'barcode', 'brand', 'name', 'category', 'subcategory', 'variant',
    'regularPrice', 'promoPrice', 'rrp',
  ]);
  const FIELD_LABELS = Object.freeze({
    sku: 'Код товару / SKU', barcode: 'Штрихкод EAN/GTIN', brand: 'Торгова марка',
    name: 'Назва товару', category: 'Категорія', subcategory: 'Підкатегорія',
    variant: 'Варіант / відтінок / об’єм', regularPrice: 'Звичайна ціна',
    promoPrice: 'Акційна ціна', rrp: 'РРЦ',
  });
  const HEADER_ALIASES = {
    sku: ['sku', 'артикул', 'код товару', 'код товара', 'код продукту', 'внутрішній код', 'внутренний код', 'item id', 'product id'],
    barcode: ['ean', 'gtin', 'ean gtin', 'штрихкод', 'штрих код', 'barcode', 'ean13', 'ean 13'],
    brand: ['торгова марка', 'торговая марка', 'тм', 'бренд', 'brand', 'vendor', 'виробник', 'производитель'],
    name: ['назва товару', 'название товара', 'найменування товару', 'наименование товара', 'найменування', 'наименование', 'товар', 'name', 'product', 'product name'],
    category: ['категорія', 'категория', 'категорія товару', 'категория товара', 'родитель ур3', 'родитель ур 3', 'рівень 3', 'уровень 3', 'category'],
    subcategory: ['підкатегорія', 'подкатегория', 'родитель ур4', 'родитель ур 4', 'рівень 4', 'уровень 4', 'subcategory'],
    variant: ['варіант', 'вариант', 'відтінок', 'оттенок', 'колір', 'цвет', 'обʼєм', 'об’єм', 'объем', 'розмір', 'размер', 'variant'],
    regularPrice: ['рц', 'роздрібна ціна', 'розничная цена', 'звичайна ціна', 'обычная цена', 'базова ціна', 'базовая цена', 'наша ціна', 'наша цена', 'власна ціна', 'своя цена', 'regular price', 'retail price', 'own price', 'price'],
    promoPrice: ['арц', 'акційна ціна', 'акционная цена', 'ціна зі знижкою', 'цена со скидкой', 'промо ціна', 'промо цена', 'promo price', 'sale price'],
    rrp: ['ррц', 'рекомендована ціна', 'рекомендованная цена', 'rrp', 'recommended price', 'map'],
  };

  function analyzeClientCatalogRows(rows, options = {}) {
    const source = Array.isArray(rows) ? rows : [];
    if (!source.length) return emptyAnalysis();
    const headerRow = Number.isInteger(options.headerRow)
      ? Math.max(0, Math.min(source.length - 1, options.headerRow))
      : detectHeaderRow(source);
    const header = Array.isArray(source[headerRow]) ? source[headerRow] : [];
    const provided = normalizeColumnMap(options.columns, header.length);
    const mapped = provided || mapHeadersDetailed(header);
    const columns = { ...mapped.columns };
    const details = { ...mapped.details };
    const usedIndexes = new Set(Object.values(columns));
    const profiles = header.map((_value, index) => profileColumn(source, headerRow, index));
    if (!provided) {
      const inferred = inferColumns(profiles, columns, usedIndexes);
      Object.assign(columns, inferred.columns);
      Object.assign(details, inferred.details);
    }
    const mapping = header.map((value, index) => {
      const field = FIELD_ORDER.find((key) => columns[key] === index) || '';
      const detail = field ? details[field] || {} : {};
      return {
        index,
        header: clean(value, 160) || `Колонка ${index + 1}`,
        field,
        label: field ? FIELD_LABELS[field] : 'Не використовувати',
        confidence: Number(detail.confidence) || 0,
        reason: clean(detail.reason, 240),
        samples: profiles[index]?.samples || [],
      };
    });
    const canImport = columns.barcode !== undefined || columns.name !== undefined;
    const uncertainCount = mapping.filter((entry) => entry.field && entry.confidence < 0.8).length;
    const recognizedCount = mapping.filter((entry) => entry.field).length;
    return {
      headerRow, headerRowNumber: headerRow + 1, columns, mapping, recognizedCount,
      totalColumns: header.length, uncertainCount, canImport,
      status: !canImport ? 'error' : uncertainCount ? 'review' : 'ready',
      message: !canImport
        ? 'Не вдалося визначити назву товару або EAN/GTIN. Уточніть призначення колонок.'
        : uncertainCount
          ? 'Частину колонок визначено за вмістом. Перевірте їх перед імпортом.'
          : `Розпізнано ${recognizedCount} із ${header.length} колонок. Перевірте й підтвердьте імпорт.`,
    };
  }

  function parseClientCatalogRows(rows, options = {}) {
    const source = Array.isArray(rows) ? rows : [];
    const maximumRows = Math.max(1, Math.min(2_000, Number(options.maximumRows) || 200));
    if (!source.length) return result([], [{ row: 1, message: 'Файл порожній.' }], [], 0, emptyAnalysis());
    const analysis = analyzeClientCatalogRows(source, options);
    const columns = analysis.columns;
    if (!analysis.canImport) {
      return result([], [{ row: analysis.headerRowNumber, message: 'Потрібна колонка «EAN/GTIN» або «Назва товару».' }], [], 0, analysis);
    }
    const items = [];
    const errors = [];
    const warnings = [];
    const seen = new Set();
    let dataRows = 0;
    for (let index = analysis.headerRow + 1; index < source.length && dataRows < maximumRows; index += 1) {
      const row = Array.isArray(source[index]) ? source[index] : [];
      if (row.every((value) => !clean(value, 1_000))) continue;
      dataRows += 1;
      const rowNumber = index + 1;
      const rawBarcode = cell(row, columns.barcode, 40);
      const barcode = normalizeBarcode(rawBarcode);
      const regularPrice = priceCell(row, columns.regularPrice);
      const promoPrice = priceCell(row, columns.promoPrice);
      const item = {
        sku: cell(row, columns.sku, 80),
        barcode,
        name: cell(row, columns.name, 300),
        brand: cell(row, columns.brand, 120),
        variant: cell(row, columns.variant, 160),
        category: cell(row, columns.category, 160),
        subcategory: cell(row, columns.subcategory, 160),
        regularPrice,
        promoPrice,
        ownPrice: promoPrice ?? regularPrice,
        rrp: priceCell(row, columns.rrp),
        matches: {},
      };
      const rowErrors = [];
      if (rawBarcode && !barcode) rowErrors.push('некоректний контрольний розряд EAN/GTIN');
      if (!barcode && !item.name) rowErrors.push('потрібен коректний EAN/GTIN або назва товару');
      validatePriceColumn(row, columns.regularPrice, regularPrice, 'звичайна ціна', rowErrors);
      validatePriceColumn(row, columns.promoPrice, promoPrice, 'акційна ціна', rowErrors);
      validatePriceColumn(row, columns.rrp, item.rrp, 'РРЦ', rowErrors);
      const key = catalogItemKey(item);
      if (key && seen.has(key)) rowErrors.push('цей товар повторюється у файлі');
      if (rowErrors.length) {
        errors.push({ row: rowNumber, message: rowErrors.join('; ') });
        continue;
      }
      if (!barcode) warnings.push({ row: rowNumber, message: 'Немає EAN/GTIN — збіг буде лише ймовірним за назвою.' });
      if (!item.brand) warnings.push({ row: rowNumber, message: 'Немає торгової марки — цей товар перевірятиметься окремим запитом.' });
      item.key = key;
      seen.add(key);
      items.push(item);
    }
    const filledRows = source.slice(analysis.headerRow + 1).filter((row) => Array.isArray(row) && row.some((value) => clean(value, 1_000))).length;
    if (filledRows > maximumRows) warnings.push({ row: analysis.headerRow + maximumRows + 2, message: `Імпортовано перші ${maximumRows} заповнених рядків.` });
    return result(items, errors, warnings, dataRows, analysis);
  }

  function buildCatalogSearchGroups(items) {
    const catalog = Array.isArray(items) ? items : [];
    const byBrand = new Map();
    const standalone = [];
    catalog.forEach((item, index) => {
      const brandKey = normalize(item?.brand);
      if (!brandKey) return standalone.push(index);
      if (!byBrand.has(brandKey)) byBrand.set(brandKey, { key: brandKey, query: clean(item.brand, 120), itemIndexes: [] });
      byBrand.get(brandKey).itemIndexes.push(index);
    });
    const groups = [];
    for (const group of byBrand.values()) {
      if (group.itemIndexes.length > 1) groups.push({ ...group, type: 'brand' });
      else standalone.push(group.itemIndexes[0]);
    }
    for (const index of standalone.sort((left, right) => left - right)) {
      const item = catalog[index] || {};
      groups.push({ type: 'item', key: item.key || `row:${index}`, query: clean(item.brand || item.name || item.barcode, 300), itemIndexes: [index] });
    }
    return groups.sort((left, right) => Math.min(...left.itemIndexes) - Math.min(...right.itemIndexes));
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
    const regularPrice = numericPrice(item.regularPrice ?? item.ownPrice);
    const promoPrice = numericPrice(item.promoPrice);
    const resultItem = {
      sku: clean(item.sku, 80), barcode: normalizeBarcode(item.barcode), name: clean(item.name, 300),
      brand: clean(item.brand, 120), variant: clean(item.variant, 160), category: clean(item.category, 160),
      subcategory: clean(item.subcategory, 160), regularPrice, promoPrice,
      ownPrice: promoPrice ?? regularPrice, rrp: numericPrice(item.rrp), matches: {},
    };
    resultItem.key = catalogItemKey(resultItem);
    for (const [store, match] of Object.entries(item.matches || {})) {
      if (!['eva', 'varus', 'makeup', 'aurora', 'notino', 'rozetka'].includes(store)) continue;
      resultItem.matches[store] = sanitizeMatch(match);
    }
    return resultItem;
  }

  function sanitizeMatch(match = {}) {
    const statuses = ['exact', 'confirmed', 'probable', 'review', 'out_of_stock', 'missing', 'error', 'rejected'];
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
    const own = effectiveOwnPrice(item);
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

  function effectiveOwnPrice(item = {}) {
    for (const value of [item.promoPrice, item.regularPrice, item.ownPrice]) {
      const number = numericPrice(value);
      if (number !== null) return number;
    }
    return null;
  }

  function matchStatusLabel(match = {}) {
    return ({
      exact: 'Точно за EAN/GTIN', confirmed: 'Підтверджено вручну', probable: 'Ймовірний збіг', review: 'Потрібна перевірка',
      out_of_stock: 'Немає в наявності', missing: 'Немає в асортименті', error: 'Помилка перевірки', rejected: 'Відхилено вручну',
    })[match.status] || 'Ще не перевірено';
  }

  function detectHeaderRow(source) {
    let winner = { index: 0, score: -Infinity };
    for (let index = 0; index < Math.min(source.length, 25); index += 1) {
      const row = Array.isArray(source[index]) ? source[index] : [];
      const recognized = Object.keys(mapHeadersDetailed(row).columns).length;
      const nonEmpty = row.filter((value) => clean(value, 200)).length;
      const textCells = row.filter((value) => clean(value, 200) && !looksNumeric(value)).length;
      const score = recognized * 20 + Math.min(nonEmpty, 12) + textCells * 0.25 - index * 0.05;
      if (score > winner.score) winner = { index, score };
    }
    return winner.index;
  }

  function mapHeadersDetailed(values) {
    const candidates = [];
    values.forEach((value, index) => {
      for (const field of FIELD_ORDER) {
        const match = headerAliasScore(value, HEADER_ALIASES[field]);
        if (match.score) candidates.push({ field, index, ...match });
      }
    });
    candidates.sort((left, right) => right.score - left.score || left.index - right.index);
    const columns = {};
    const details = {};
    const usedIndexes = new Set();
    for (const candidate of candidates) {
      if (columns[candidate.field] !== undefined || usedIndexes.has(candidate.index)) continue;
      columns[candidate.field] = candidate.index;
      details[candidate.field] = { confidence: candidate.score, reason: candidate.reason };
      usedIndexes.add(candidate.index);
    }
    return { columns, details };
  }

  function headerAliasScore(value, aliases) {
    const header = normalizeHeader(value);
    if (!header) return { score: 0, reason: '' };
    let best = { score: 0, reason: '' };
    for (const aliasValue of aliases) {
      const alias = normalizeHeader(aliasValue);
      if (header === alias) return { score: 1, reason: 'точний заголовок' };
      const headerTokens = new Set(header.split(' '));
      const aliasTokens = alias.split(' ');
      if (aliasTokens.length && aliasTokens.every((token) => headerTokens.has(token))) {
        const score = aliasTokens.length === 1 ? 0.86 : 0.94;
        if (score > best.score) best = { score, reason: 'заголовок містить відому назву' };
      }
    }
    return best;
  }

  function inferColumns(profiles, existing, usedIndexes) {
    const columns = {};
    const details = {};
    if (existing.barcode === undefined) {
      const candidate = bestProfile(profiles, usedIndexes, (profile) => profile.barcodeRatio >= 0.65 ? profile.barcodeRatio * 0.78 : 0);
      if (candidate) add('barcode', candidate, 'більшість значень схожі на коректні EAN/GTIN');
    }
    if (existing.name === undefined) {
      const candidate = bestProfile(profiles, usedIndexes, (profile) => (
        profile.textRatio >= 0.75 && profile.uniqueRatio >= 0.65 && profile.averageLength >= 18
          ? Math.min(0.77, 0.55 + profile.averageLength / 180 + profile.uniqueRatio * 0.08) : 0
      ));
      if (candidate) add('name', candidate, 'довгі переважно унікальні текстові значення');
    }
    if (existing.brand === undefined) {
      const candidate = bestProfile(profiles, usedIndexes, (profile) => (
        profile.textRatio >= 0.75 && profile.uniqueRatio > 0.02 && profile.uniqueRatio <= 0.55
          && profile.averageLength >= 2 && profile.averageLength <= 45 ? 0.66 : 0
      ));
      if (candidate) add('brand', candidate, 'короткі текстові значення повторюються у різних рядках');
    }
    return { columns, details };

    function add(field, candidate, reason) {
      columns[field] = candidate.index;
      details[field] = { confidence: candidate.score, reason };
      usedIndexes.add(candidate.index);
    }
  }

  function profileColumn(source, headerRow, index) {
    const values = source.slice(headerRow + 1, headerRow + 51)
      .map((row) => Array.isArray(row) ? row[index] : '')
      .filter((value) => clean(value, 1_000));
    const texts = values.map((value) => clean(value, 300));
    const unique = new Set(texts.map(normalize));
    return {
      samples: [...unique].filter(Boolean).slice(0, 3),
      barcodeRatio: ratio(values, (value) => Boolean(normalizeBarcode(value))),
      textRatio: ratio(values, (value) => /\p{L}/u.test(String(value))),
      uniqueRatio: values.length ? unique.size / values.length : 0,
      averageLength: values.length ? texts.reduce((sum, value) => sum + value.length, 0) / values.length : 0,
    };
  }

  function bestProfile(profiles, used, scorer) {
    return profiles.map((profile, index) => ({ index, score: used.has(index) ? 0 : scorer(profile) }))
      .filter((entry) => entry.score > 0)
      .sort((left, right) => right.score - left.score)[0] || null;
  }

  function normalizeColumnMap(value, columnCount) {
    if (!value || typeof value !== 'object') return null;
    const columns = {};
    const used = new Set();
    for (const field of FIELD_ORDER) {
      const index = Number(value[field]);
      if (!Number.isInteger(index) || index < 0 || index >= columnCount || used.has(index)) continue;
      columns[field] = index;
      used.add(index);
    }
    return {
      columns,
      details: Object.fromEntries(Object.keys(columns).map((field) => [field, { confidence: 1, reason: 'підтверджено користувачем' }])),
    };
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

  function validatePriceColumn(row, index, parsed, label, errors) {
    if (index !== undefined && clean(row[index], 80) && parsed === null) errors.push(`${label} має бути невід’ємним числом`);
  }
  function priceCell(row, index) { return index === undefined ? null : numericPrice(row[index]); }
  function numericPrice(value) {
    if (value === null || value === undefined || String(value).trim() === '') return null;
    const number = typeof value === 'number' ? value : Number(String(value).replace(/\s/g, '').replace(',', '.').replace(/[^\d.-]/g, ''));
    return Number.isFinite(number) && number >= 0 ? round(number) : null;
  }
  function looksNumeric(value) { return numericPrice(value) !== null && !/\p{L}/u.test(String(value)); }
  function ratio(values, predicate) { return values.length ? values.filter(predicate).length / values.length : 0; }
  function round(value) { return Math.round(Number(value) * 100) / 100; }
  function cell(row, index, limit) { return index === undefined ? '' : clean(row[index], limit); }
  function clean(value, limit) { return String(value ?? '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, limit); }
  function normalize(value) { return clean(value, 1_000).normalize('NFKC').toLocaleLowerCase('uk-UA'); }
  function normalizeHeader(value) { return normalize(value).replace(/[’'`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim(); }
  function result(items, errors, warnings, totalRows, analysis) {
    return {
      items, errors, warnings, totalRows, validRows: items.length,
      invalidRows: errors.filter((item) => item.row > analysis.headerRowNumber).length,
      analysis,
    };
  }
  function emptyAnalysis() {
    return {
      headerRow: 0, headerRowNumber: 1, columns: {}, mapping: [], recognizedCount: 0,
      totalColumns: 0, uncertainCount: 0, canImport: false, status: 'error', message: 'Файл порожній.',
    };
  }

  return {
    FIELD_LABELS, FIELD_ORDER, analyzeClientCatalogRows, buildCatalogReference, buildCatalogSearchGroups,
    catalogItemKey, compareCatalogPrice, currentPrice, effectiveOwnPrice, matchStatusLabel,
    mergeCatalogItems, normalizeBarcode, parseClientCatalogRows, sanitizeCatalogItems, sanitizeMatch,
  };
}));
