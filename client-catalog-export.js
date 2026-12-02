const { currentPrice, matchStatusLabel, sanitizeCatalogItems } = require('./client-catalog');

const STORE_ORDER = ['eva', 'varus', 'makeup', 'aurora', 'notino', 'rozetka'];
const STORE_LABELS = { eva: 'EVA', varus: 'VARUS', makeup: 'MAKEUP', aurora: 'Аврора', notino: 'Notino', rozetka: 'Rozetka' };
const CONFIRMED_STATUSES = new Set(['exact', 'confirmed']);
const UNUSABLE_PRICE_STATUSES = new Set(['out_of_stock', 'missing', 'error', 'rejected']);

function buildClientCatalogWorkbook({ items, selectedStores, capturedAt } = {}) {
  const catalog = sanitizeCatalogItems(items);
  const stores = STORE_ORDER.filter((store) => (Array.isArray(selectedStores) ? selectedStores : STORE_ORDER).includes(store));
  if (!catalog.length || !stores.length) throw new Error('Немає каталогу або вибраних магазинів для експорту.');

  const priceHeaders = [
    'SKU / артикул', 'EAN/GTIN', 'Товар клієнта', 'Торгова марка', 'Категорія', 'Підкатегорія',
    'Звичайна ціна, грн', 'Акційна ціна, грн', 'Поточна ціна, грн',
    ...stores.map((store) => `${STORE_LABELS[store]}, грн`),
    'Найвигідніша ціна, грн', 'Цінова позиція',
  ];
  const statusHeaders = [
    'SKU / артикул', 'EAN/GTIN', 'Товар клієнта', 'Торгова марка',
    ...stores.flatMap((store) => [
      `${STORE_LABELS[store]} — статус`, `${STORE_LABELS[store]} — знайдений товар`,
      `${STORE_LABELS[store]} — варіант / постачання`, `${STORE_LABELS[store]} — посилання`,
    ]),
  ];
  const attentionHeaders = [
    'SKU / артикул', 'EAN/GTIN', 'Товар клієнта', 'Торгова марка',
    ...stores.map((store) => `${STORE_LABELS[store]} — що перевірити`),
  ];
  const priceRows = [];
  const statusRows = [];
  const attentionRows = [];
  for (const item of catalog) {
    const competitorPrices = stores.map((store) => usableCompetitorPrice(item.matches?.[store]));
    const availableCompetitors = competitorPrices
      .map((price, index) => ({ price, label: STORE_LABELS[stores[index]] }))
      .filter((entry) => entry.price !== null);
    const ownPrice = finitePrice(item.ownPrice ?? item.promoPrice ?? item.regularPrice);
    const best = bestOffer(ownPrice, availableCompetitors);
    priceRows.push([
      identifier(item.sku), identifier(item.barcode), item.name, item.brand, item.category, item.subcategory,
      money(item.regularPrice), money(item.promoPrice), money(ownPrice), ...competitorPrices.map(money),
      money(best.price), best.position,
    ]);
    statusRows.push([
      identifier(item.sku), identifier(item.barcode), item.name, item.brand,
      ...stores.flatMap((store) => {
        const match = item.matches?.[store] || {};
        return [matchStatusLabel(match), match.name || '', match.variant || '', match.url || ''];
      }),
    ]);
    const issues = stores.map((store) => attentionText(item.matches?.[store] || {}));
    if (issues.some(Boolean)) {
      attentionRows.push([identifier(item.sku), identifier(item.barcode), item.name, item.brand, ...issues]);
    }
  }
  const header = (value, color = '#112A46') => ({ value, fontWeight: 'bold', textColor: '#FFFFFF', backgroundColor: color, alignVertical: 'center' });
  const summary = stores.map((store) => {
    const matches = catalog.map((item) => item.matches?.[store] || {});
    return [STORE_LABELS[store], catalog.length,
      matches.filter((match) => CONFIRMED_STATUSES.has(match.status)).length,
      matches.filter((match) => ['probable', 'review'].includes(match.status)).length,
      matches.filter((match) => match.status === 'out_of_stock').length,
      matches.filter((match) => match.status === 'missing').length,
      matches.filter((match) => match.status === 'error').length];
  });
  return [
    {
      sheet: 'Підсумок', stickyRowsCount: 7, columns: [26, 18, 22, 26, 22, 22, 18].map((width) => ({ width })),
      data: [
        [header('Параметр'), header('Значення'), null, null, null, null, null],
        ['Товарів у каталозі', catalog.length], ['Магазинів', stores.length], ['Рядків у головній таблиці', priceRows.length],
        ['Час останньої перевірки (UTC)', capturedAt || new Date().toISOString()],
        ['Як читати файл', 'Один товар клієнта займає один рядок. У головній таблиці показано лише доступні ціни; пояснення й посилання винесено на окремі аркуші.'],
        [header('Магазин'), header('Позицій'), header('Точно / підтверджено'), header('Потрібна перевірка'), header('Немає в наявності'), header('Немає в асортименті'), header('Помилки')],
        ...summary,
      ],
    },
    {
      sheet: 'Порівняння цін', stickyRowsCount: 1,
      columns: [18, 19, 58, 24, 28, 28, 20, 20, 20, ...stores.map(() => 18), 24, 30].map((width) => ({ width })),
      data: [priceHeaders.map((value) => header(value)), ...priceRows],
    },
    {
      sheet: 'Статуси і посилання', stickyRowsCount: 1,
      columns: [18, 19, 58, 24, ...stores.flatMap(() => [24, 58, 32, 60])].map((width) => ({ width })),
      data: [statusHeaders.map((value) => header(value, '#315D7A')), ...statusRows],
    },
    {
      sheet: 'Потребує уваги', stickyRowsCount: 1,
      columns: [18, 19, 58, 24, ...stores.map(() => 48)].map((width) => ({ width })),
      data: [attentionHeaders.map((value) => header(value, '#9A6700')), ...attentionRows],
    },
  ];
}

function buildClientCatalogTemplate() {
  const header = (value) => ({ value, fontWeight: 'bold', textColor: '#FFFFFF', backgroundColor: '#112A46' });
  return [
    {
      sheet: 'Каталог', stickyRowsCount: 1,
      columns: [20, 20, 25, 62, 26, 26, 32, 18, 18, 18].map((width) => ({ width })),
      data: [
        ['Код товару', 'Штрихкод', 'Торгова марка', 'Назва товару', 'Категорія', 'Підкатегорія', 'Варіант / відтінок / об’єм', 'Звичайна ціна', 'Акційна ціна', 'РРЦ'].map((value) => header(value)),
        [identifier('1001'), identifier('3600531609764'), 'Maybelline New York', 'Туш для вій', 'Макіяж', 'Туші для вій', 'Black, 9,5 мл', money(399), money(349), money(399)],
      ],
    },
    {
      sheet: 'Пояснення', stickyRowsCount: 1, columns: [{ width: 28 }, { width: 92 }],
      data: [
        [header('Колонка'), header('Як заповнювати')],
        ['EAN/GTIN', 'Бажано число з форматом без десяткових знаків. Програма перевіряє контрольну цифру й не вигадує код.'],
        ['Код товару', 'Стабільний внутрішній SKU клієнта. Допомагає повернути результат до початкового рядка.'],
        ['Назва товару', 'Обов’язкова, якщо немає коректного EAN/GTIN. Чим точніша назва, тим надійніше зіставлення.'],
        ['Торгова марка', 'Бажано заповнювати: вона підвищує точність пошуку за назвою.'],
        ['Звичайна / акційна ціна', 'Необов’язкові невід’ємні числа. Якщо є акційна ціна, саме вона вважається поточною.'],
        ['Категорія / підкатегорія / варіант', 'Необов’язкові поля, що зберігають лише контекст клієнта. Дані знайденого магазину сюди не записуються.'],
        ['РРЦ', 'Необов’язкова рекомендована роздрібна ціна для контролю відхилень.'],
        ['Ліміт', 'За один імпорт обробляються перші 200 заповнених рядків.'],
        ['Безпека', 'Точні збіги підтверджуються EAN/GTIN. Решта мають позначку «ймовірно» або «потрібна перевірка».'],
      ],
    },
  ];
}

function usableCompetitorPrice(match = {}) {
  if (!match.name || match.available === false || UNUSABLE_PRICE_STATUSES.has(match.status)) return null;
  return finitePrice(currentPrice(match));
}

function bestOffer(ownPrice, competitors) {
  if (!competitors.length) return { price: null, position: '' };
  const offers = [...competitors];
  if (ownPrice !== null) offers.push({ price: ownPrice, label: 'Наша ціна' });
  const minimum = Math.min(...offers.map((offer) => offer.price));
  const labels = offers.filter((offer) => Math.abs(offer.price - minimum) < 0.01).map((offer) => offer.label);
  return { price: minimum, position: `${labels.join(' / ')} — найвигідніша` };
}

function attentionText(match = {}) {
  if (CONFIRMED_STATUSES.has(match.status)) return '';
  const label = matchStatusLabel(match);
  if (match.status === 'probable' || match.status === 'review') {
    const score = Math.round((Number(match.matchScore) || 0) * 100);
    return `${label}${score ? ` (${score}%)` : ''}: ${match.name || 'уточнити товар'}`;
  }
  if (match.status === 'out_of_stock') return `Немає в наявності: ${match.name || 'картка товару знайдена'}`;
  if (match.status === 'error') return `${label}: ${match.error || 'повторити перевірку'}`;
  return label === 'Ще не перевірено' ? '' : label;
}

function identifier(value) {
  const text = String(value ?? '').trim();
  if (!text) return '';
  if (/^\d+$/.test(text) && text.length <= 15) {
    return { value: Number(text), type: Number, format: text.startsWith('0') ? '0'.repeat(text.length) : '0' };
  }
  return text;
}

function finitePrice(value) {
  return value === null || value === undefined || !Number.isFinite(Number(value)) ? null : Number(value);
}

function money(value) {
  const price = finitePrice(value);
  return price === null ? null : { value: price, type: Number, format: '#,##0.00' };
}

module.exports = { buildClientCatalogTemplate, buildClientCatalogWorkbook };
