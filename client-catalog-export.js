const { compareCatalogPrice, currentPrice, matchStatusLabel, sanitizeCatalogItems } = require('./client-catalog');

const STORE_ORDER = ['eva', 'varus', 'makeup', 'aurora', 'notino', 'rozetka'];
const STORE_LABELS = { eva: 'EVA', varus: 'VARUS', makeup: 'MAKEUP', aurora: 'Аврора', notino: 'Notino', rozetka: 'Rozetka' };

function buildClientCatalogWorkbook({ items, selectedStores, capturedAt } = {}) {
  const catalog = sanitizeCatalogItems(items);
  const stores = STORE_ORDER.filter((store) => (Array.isArray(selectedStores) ? selectedStores : STORE_ORDER).includes(store));
  if (!catalog.length || !stores.length) throw new Error('Немає каталогу або вибраних магазинів для експорту.');
  const rows = [];
  const reviewRows = [];
  for (const item of catalog) {
    for (const store of stores) {
      const match = item.matches?.[store] || {};
      const comparison = compareCatalogPrice(item, match);
      const status = matchStatusLabel(match);
      const row = [
        item.sku, String(item.barcode || ''), item.name, item.brand, item.category, item.subcategory, item.variant,
        number(item.regularPrice), number(item.promoPrice), number(item.ownPrice), number(item.rrp),
        STORE_LABELS[store], status, percentage((Number(match.matchScore) || 0) * 100),
        match.name || '', match.variant || '', match.seller || '', number(comparison.competitor),
        number(match.priceWithoutDiscount), number(comparison.ownDifference), percentage(comparison.ownDifferencePercent),
        comparison.position, number(comparison.rrpDifference), percentage(comparison.rrpDifferencePercent),
        match.available === false ? 'Ні' : match.name ? 'Так' : '', match.checkedAt || '', match.url || '',
      ];
      rows.push(row);
      if (!['exact', 'confirmed'].includes(match.status)) {
        reviewRows.push([...row.slice(0, 14), match.error || reviewReason(match.status), match.url || '']);
      }
    }
  }
  const header = (value, color = '#112A46') => ({ value, fontWeight: 'bold', textColor: '#FFFFFF', backgroundColor: color, alignVertical: 'center' });
  const comparisonHeaders = [
    'SKU / артикул', 'EAN/GTIN', 'Товар клієнта', 'Торгова марка', 'Категорія', 'Підкатегорія', 'Варіант клієнта',
    'Звичайна ціна клієнта, грн', 'Акційна ціна клієнта, грн', 'Поточна ціна клієнта, грн', 'РРЦ, грн',
    'Магазин', 'Точність відповідності', 'Схожість, %',
    'Знайдений товар', 'Знайдений варіант', 'Продавець', 'Ціна конкурента, грн', 'Звичайна ціна конкурента, грн',
    'Наша ціна − ціна конкурента, грн', 'Наша ціна − ціна конкурента, %', 'Цінова позиція',
    'Ціна конкурента − РРЦ, грн', 'Ціна конкурента − РРЦ, %', 'В наявності', 'Перевірено (UTC)', 'Посилання',
  ];
  const summary = stores.map((store) => {
    const matches = catalog.map((item) => item.matches?.[store] || {});
    return [STORE_LABELS[store], catalog.length,
      matches.filter((match) => ['exact', 'confirmed'].includes(match.status)).length,
      matches.filter((match) => ['probable', 'review'].includes(match.status)).length,
      matches.filter((match) => match.status === 'missing').length,
      matches.filter((match) => match.status === 'error').length];
  });
  return [
    {
      sheet: 'Підсумок', stickyRowsCount: 7, columns: [26, 18, 22, 26, 18, 18].map((width) => ({ width })),
      data: [
        [header('Параметр'), header('Значення'), null, null, null, null],
        ['Товарів у каталозі', catalog.length], ['Магазинів', stores.length], ['Рядків порівняння', rows.length],
        ['Час останньої перевірки (UTC)', capturedAt || new Date().toISOString()],
        ['Як читати різницю', 'Додатне «Наша ціна − ціна конкурента» означає, що наша ціна вища. Від’ємне — наша ціна нижча.'],
        [header('Магазин'), header('Позицій'), header('Точно / підтверджено'), header('Потрібна перевірка'), header('Не знайдено'), header('Помилки')],
        ...summary,
      ],
    },
    {
      sheet: 'Порівняння', stickyRowsCount: 1,
      columns: [18, 19, 55, 24, 25, 25, 30, 20, 20, 20, 18, 16, 27, 16, 62, 32, 28, 20, 22, 25, 25, 22, 24, 24, 16, 24, 60].map((width) => ({ width })),
      data: [comparisonHeaders.map((value) => header(value)), ...rows],
    },
    {
      sheet: 'Потребує перевірки', stickyRowsCount: 1,
      columns: [18, 19, 55, 24, 25, 25, 30, 20, 20, 20, 18, 16, 27, 16, 55, 60].map((width) => ({ width })),
      data: [[...comparisonHeaders.slice(0, 14), 'Причина / наступна дія', 'Посилання'].map((value) => header(value, '#9A6700')), ...reviewRows],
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
        ['SKU-001', '3600531609764', 'Maybelline New York', 'Туш для вій', 'Макіяж', 'Туші для вій', 'Black, 9,5 мл', number(399), number(349), number(399)],
      ],
    },
    {
      sheet: 'Пояснення', stickyRowsCount: 1, columns: [{ width: 28 }, { width: 92 }],
      data: [
        [header('Колонка'), header('Як заповнювати')],
        ['EAN/GTIN', 'Бажано заповнювати як текст. Програма перевіряє контрольну цифру й не вигадує код.'],
        ['Код товару', 'Стабільний внутрішній SKU клієнта. Допомагає повернути результат до початкового рядка.'],
        ['Назва товару', 'Обов’язкова, якщо немає коректного EAN/GTIN. Чим точніша назва, тим надійніше зіставлення.'],
        ['Торгова марка', 'Бажано заповнювати: вона підвищує точність пошуку за назвою.'],
        ['Звичайна / акційна ціна', 'Необов’язкові невід’ємні числа. Якщо є акційна ціна, саме вона вважається поточною.'],
        ['Категорія / підкатегорія / варіант', 'Необов’язкові поля, що зберігають контекст клієнта та допомагають розрізняти схожі SKU.'],
        ['РРЦ', 'Необов’язкова рекомендована роздрібна ціна для контролю відхилень.'],
        ['Ліміт', 'За один імпорт обробляються перші 200 заповнених рядків.'],
        ['Безпека', 'Точні збіги підтверджуються EAN/GTIN. Решта мають позначку «ймовірно» або «потрібна перевірка».'],
      ],
    },
  ];
}

function reviewReason(status) {
  return ({ probable: 'Перевірити й підтвердити ймовірний збіг.', review: 'Низька схожість — перевірити вручну.', missing: 'Спробувати уточнити назву або штрихкод.', error: 'Повторити перевірку магазину.', rejected: 'Відхилено користувачем.' })[status] || 'Пошук ще не виконувався.';
}
function number(value) { return value === null || value === undefined || !Number.isFinite(Number(value)) ? null : { value: Number(value), type: Number, format: '#,##0.00' }; }
function percentage(value) { return value === null || value === undefined || !Number.isFinite(Number(value)) ? null : { value: Number(value), type: Number, format: '0.00' }; }

module.exports = { buildClientCatalogTemplate, buildClientCatalogWorkbook };
