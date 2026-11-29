const test = require('node:test');
const assert = require('node:assert/strict');
const writeExcelFileModule = require('write-excel-file/node');
const readExcelFileModule = require('read-excel-file/node');
const writeExcelFile = writeExcelFileModule.default || writeExcelFileModule;
const readExcelFile = readExcelFileModule.default || readExcelFileModule;
const { buildClientCatalogTemplate, buildClientCatalogWorkbook } = require('./client-catalog-export');

test('creates a real catalog template with textual EAN/GTIN', async () => {
  const buffer = await writeExcelFile(buildClientCatalogTemplate()).toBuffer();
  const sheets = await readExcelFile(buffer);
  const rows = sheets.find((sheet) => sheet.sheet === 'Каталог').data;
  assert.equal(rows[1][1], '3600531609764');
});

test('exports summary first and separates uncertain mappings', async () => {
  const sheets = buildClientCatalogWorkbook({
    selectedStores: ['eva'], capturedAt: '2026-11-29T12:00:00.000Z',
    items: [{
      sku: 'A-1', barcode: '3600531609764', name: 'Туш', brand: 'Maybelline', ownPrice: 120, rrp: 110,
      matches: { eva: { status: 'probable', name: 'Туш Maybelline', url: 'https://eva.ua/x', matchScore: 0.8, priceWithDiscount: 100 } },
    }],
  });
  assert.equal(sheets[0].sheet, 'Підсумок');
  const buffer = await writeExcelFile(sheets).toBuffer();
  const workbook = await readExcelFile(buffer);
  const comparison = workbook.find((sheet) => sheet.sheet === 'Порівняння').data;
  const review = workbook.find((sheet) => sheet.sheet === 'Потребує перевірки').data;
  assert.equal(comparison[1][1], '3600531609764');
  assert.equal(review.length, 2);
});
