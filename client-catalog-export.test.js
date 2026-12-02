const test = require('node:test');
const assert = require('node:assert/strict');
const writeExcelFileModule = require('write-excel-file/node');
const readExcelFileModule = require('read-excel-file/node');
const writeExcelFile = writeExcelFileModule.default || writeExcelFileModule;
const readExcelFile = readExcelFileModule.default || readExcelFileModule;
const { buildClientCatalogTemplate, buildClientCatalogWorkbook } = require('./client-catalog-export');

test('creates a real catalog template with numeric EAN/GTIN', async () => {
  const buffer = await writeExcelFile(buildClientCatalogTemplate()).toBuffer();
  const sheets = await readExcelFile(buffer);
  const rows = sheets.find((sheet) => sheet.sheet === 'Каталог').data;
  assert.equal(rows[1][0], 1001);
  assert.equal(rows[1][1], 3600531609764);
});

test('exports one client product per row and separates uncertain mappings', async () => {
  const sheets = buildClientCatalogWorkbook({
    selectedStores: ['eva', 'makeup'], capturedAt: '2026-11-29T12:00:00.000Z',
    items: [{
      sku: '1001', barcode: '3600531609764', name: 'Туш', brand: 'Maybelline', ownPrice: 120, rrp: 110,
      matches: {
        eva: { status: 'probable', name: 'Туш Maybelline', url: 'https://eva.ua/x', matchScore: 0.8, priceWithDiscount: 100 },
        makeup: { status: 'out_of_stock', name: 'Туш Maybelline', variant: 'ЄС', url: 'https://makeup.com.ua/x', priceWithDiscount: 90, available: false },
      },
    }],
  });
  assert.equal(sheets[0].sheet, 'Підсумок');
  assert.deepEqual(sheets.map((sheet) => sheet.sheet), ['Підсумок', 'Порівняння цін', 'Статуси і посилання', 'Потребує уваги']);
  const buffer = await writeExcelFile(sheets).toBuffer();
  const workbook = await readExcelFile(buffer);
  const comparison = workbook.find((sheet) => sheet.sheet === 'Порівняння цін').data;
  const statuses = workbook.find((sheet) => sheet.sheet === 'Статуси і посилання').data;
  const review = workbook.find((sheet) => sheet.sheet === 'Потребує уваги').data;
  assert.equal(comparison.length, 2);
  assert.equal(comparison[1][0], 1001);
  assert.equal(comparison[1][1], 3600531609764);
  assert.equal(comparison[1][9], 100);
  assert.equal(comparison[1][10], null);
  assert.equal(comparison[1][11], 100);
  assert.equal(comparison[1][12], 'EVA — найвигідніша');
  assert.equal(statuses[1][10], 'ЄС');
  assert.equal(review.length, 2);
});

test('leaves price position blank when no competitor price is known', () => {
  const sheets = buildClientCatalogWorkbook({
    selectedStores: ['eva'],
    items: [{ sku: '42', barcode: '3600531609764', name: 'Туш', ownPrice: 120, matches: { eva: { status: 'missing' } } }],
  });
  const row = sheets.find((sheet) => sheet.sheet === 'Порівняння цін').data[1];
  assert.equal(row.at(-2), null);
  assert.equal(row.at(-1), '');
});
