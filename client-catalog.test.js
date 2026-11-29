const test = require('node:test');
const assert = require('node:assert/strict');
const { parseClientCatalogRows, mergeCatalogItems, compareCatalogPrice } = require('./client-catalog');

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
