const test = require('node:test');
const assert = require('node:assert/strict');
const {
  analyzeClientCatalogRows, buildCatalogSearchGroups, parseClientCatalogRows,
  mergeCatalogItems, compareCatalogPrice,
} = require('./client-catalog');

test('imports Ukrainian catalog headers and keeps EAN/GTIN as text', () => {
  const parsed = parseClientCatalogRows([
    ['SKU / артикул', 'EAN/GTIN', 'Назва товару', 'Торгова марка', 'Наша ціна', 'РРЦ'],
    ['A-1', '3600531609764', 'Туш для вій', 'Maybelline New York', '349,50 грн', 399],
  ]);
  assert.equal(parsed.validRows, 1);
  assert.equal(parsed.items[0].barcode, '3600531609764');
  assert.equal(parsed.items[0].ownPrice, 349.5);
});

test('rejects bad barcodes, duplicates and rows without an identifier', () => {
  const parsed = parseClientCatalogRows([
    ['EAN', 'Назва товару', 'Бренд'],
    ['3600531609765', 'Туш', 'Maybelline'],
    ['', '', 'Maybelline'],
  ]);
  assert.equal(parsed.validRows, 0);
  assert.equal(parsed.invalidRows, 2);
});

test('merge keeps a manually confirmed mapping after reimport', () => {
  const previous = [{ sku: 'A-1', barcode: '3600531609764', name: 'Стара назва', matches: { eva: { status: 'confirmed', name: 'Збіг', url: 'https://eva.ua/x' } } }];
  const incoming = [{ sku: 'A-1', barcode: '3600531609764', name: 'Нова назва', matches: {} }];
  const [merged] = mergeCatalogItems(previous, incoming);
  assert.equal(merged.name, 'Нова назва');
  assert.equal(merged.matches.eva.status, 'confirmed');
});

test('compares own price and RRP with a competitor price explicitly', () => {
  const result = compareCatalogPrice({ ownPrice: 120, rrp: 110 }, { priceWithDiscount: 100 });
  assert.equal(result.ownDifference, 20);
  assert.equal(result.position, 'Наша дорожча');
  assert.equal(result.rrpDifference, -10);
});

test('finds a header row below a report title and understands Prostor-style columns', () => {
  const rows = [
    ['Звіт категорійного менеджера'],
    [],
    ['Код товара', 'Штрихкод', 'Родитель ур3', 'Родитель ур4', 'Бренд', 'Наименование товара', 'РЦ', 'АРЦ'],
    ['1001', '3600531609764', 'Декоративна косметика', 'Туші', 'Maybelline', 'Туш Lash Sensational', 399, 349],
  ];
  const analysis = analyzeClientCatalogRows(rows);
  assert.equal(analysis.headerRow, 2);
  assert.equal(analysis.recognizedCount, 8);
  assert.equal(analysis.columns.regularPrice, 6);
  assert.equal(analysis.columns.promoPrice, 7);
  const parsed = parseClientCatalogRows(rows);
  assert.equal(parsed.validRows, 1);
  assert.equal(parsed.items[0].regularPrice, 399);
  assert.equal(parsed.items[0].promoPrice, 349);
  assert.equal(parsed.items[0].ownPrice, 349);
  assert.equal(parsed.items[0].subcategory, 'Туші');
});

test('allows a user-confirmed mapping when headings are unclear', () => {
  const rows = [
    ['Поле 1', 'Поле 2', 'Поле 3'],
    ['A-1', 'Maybelline', 'Туш для вій Lash Sensational'],
  ];
  const parsed = parseClientCatalogRows(rows, { columns: { sku: 0, brand: 1, name: 2 } });
  assert.equal(parsed.validRows, 1);
  assert.equal(parsed.items[0].brand, 'Maybelline');
});

test('groups repeated brands and leaves one-off items as targeted searches', () => {
  const groups = buildCatalogSearchGroups([
    { key: '1', brand: 'L’Oreal', name: 'One' },
    { key: '2', brand: 'L’Oreal', name: 'Two' },
    { key: '3', brand: 'Maybelline', name: 'Three' },
    { key: '4', brand: '', name: 'Unknown' },
  ]);
  assert.equal(groups.length, 3);
  assert.deepEqual(groups[0].itemIndexes, [0, 1]);
  assert.equal(groups[0].type, 'brand');
  assert.equal(groups[1].type, 'item');
  assert.equal(groups[2].type, 'item');
});
