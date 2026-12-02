const { app, BrowserWindow, clipboard, ipcMain, dialog, shell, safeStorage, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { randomUUID, createHash } = require('crypto');
const packageInfo = require('./package.json');
const writeExcelFileModule = require('write-excel-file/node');
const writeExcelFile = writeExcelFileModule.default || writeExcelFileModule;
const readExcelFileModule = require('read-excel-file/node');
const readExcelFile = readExcelFileModule.default || readExcelFileModule;
const { PriceScraper, STORES } = require('./scraper');
const { ComparisonStore } = require('./comparison-store');
const { productDiscount } = require('./result-view');
const { ArchiveStore } = require('./archive-store');
const { compareArchivedChecks } = require('./archive-tools');
const { buildPriceHistoryWorkbook } = require('./price-history-export');
const { buildCombinedArchiveWorkbook, buildFilteredArchiveWorkbook } = require('./multi-store-export');
const { buildCrossStoreChangeReport, buildChangeReportWorkbook } = require('./change-report');
const { buildCrossStoreBarcodeWorkbook } = require('./cross-store-barcode-export');
const { buildMultiStoreLiveWorkbook } = require('./multi-store-live-export');
const { buildMonitoringProjectQueueWorkbook } = require('./monitoring-project-queue-export');
const { buildClientCatalogTemplate, buildClientCatalogWorkbook } = require('./client-catalog-export');
const { DemoAccessStore } = require('./demo-access');
const { LicensedAccessStore } = require('./license-access');
const { DiagnosticEventStore, buildDiagnosticReport } = require('./diagnostic-report');
const { parseDelimitedText, parseMonitoringProjectRows, spreadsheetRows } = require('./monitoring-project-import');
const { parseClientCatalogRows } = require('./client-catalog');

const requestedEdition = String(process.env.PRICE_MONITOR_EDITION || packageInfo.priceMonitorEdition || 'full');
const APP_EDITION = ['demo', 'licensed'].includes(requestedEdition) ? requestedEdition : 'full';
const EDITION_SETTINGS = {
  full: {
    name: 'Price Monitor',
    title: 'Моніторинг цін',
    appId: 'com.vladlen.retailpricemonitor',
    userDataName: '',
  },
  demo: {
    name: 'Price Monitor Demo',
    title: 'Price Monitor Demo',
    appId: 'com.vladlen.retailpricemonitor.demo',
    userDataName: 'Price Monitor Demo',
  },
  licensed: {
    name: 'Price Monitor Licensed',
    title: 'Price Monitor Licensed',
    appId: 'com.vladlen.retailpricemonitor.licensed',
    userDataName: 'Price Monitor Licensed',
  },
};
const editionDefaults = EDITION_SETTINGS[APP_EDITION];
const editionSettings = {
  ...editionDefaults,
  name: String(packageInfo.priceMonitorAppName || editionDefaults.name),
  title: String(packageInfo.priceMonitorWindowTitle || editionDefaults.title),
  appId: String(packageInfo.priceMonitorAppId || editionDefaults.appId),
  userDataName: String(packageInfo.priceMonitorUserDataName || editionDefaults.userDataName),
};
const pilotStatisticsModule = require('./pilot-statistics');
const pilotStatisticsExportModule = require('./pilot-statistics-export');

if (APP_EDITION !== 'full' && typeof app.setPath === 'function' && typeof app.getPath === 'function') {
  const testDataArgument = process.argv.includes('--test-hidden')
    ? process.argv.find((value) => value.startsWith('--test-user-data='))
    : '';
  const testDataPath = testDataArgument ? path.resolve(testDataArgument.slice('--test-user-data='.length)) : '';
  app.setName?.(editionSettings.name);
  app.setPath('userData', testDataPath || path.join(app.getPath('appData'), editionSettings.userDataName));
}

let mainWindow = null;
let scraper = null;
let comparisonStore = null;
let archiveStore = null;
let deletedArchiveBatch = null;
let accessStore = new DemoAccessStore({ edition: 'full' });
let licenseCheckTimer = null;
let latestUpdateDocument = null;
let lastAutomaticUpdateCheckAt = 0;
let diagnosticStore = null;
let pilotStatisticsStore = null;

function debugRenderer(message) {
  const argument = process.argv.find((value) => value.startsWith('--debug-log='));
  if (!argument) return;
  const filePath = argument.slice('--debug-log='.length);
  try {
    fs.appendFileSync(filePath, `${new Date().toISOString()} ${message}\n`, 'utf8');
  } catch (_error) {
    // Діагностика не повинна впливати на роботу програми.
  }
}

async function collectDiagnosticReport() {
  const access = accessStore.getStatus();
  const server = typeof accessStore.probeServer === 'function'
    ? await accessStore.probeServer().catch(() => ({ checked: true, available: false, reason: 'server_unavailable' }))
    : { checked: false, available: false, reason: 'not_configured' };
  const events = diagnosticStore ? await diagnosticStore.list() : [];
  return buildDiagnosticReport({
    appInfo: {
      name: editionSettings.name,
      version: app.getVersion(),
      edition: APP_EDITION,
    },
    system: {
      platform: process.platform,
      release: os.release(),
      arch: process.arch,
      locale: app.getLocale?.() || '',
    },
    access,
    server,
    supportedStores: Object.keys(STORES),
    events,
  });
}

function accessDeniedMessage(reason) {
  if (reason === 'brand_limit') return 'У демо-версії можна перевірити не більше трьох марок за один пошук.';
  if (reason === 'time_expired' && APP_EDITION === 'licensed') {
    return 'Термін ліцензії завершився. Продовжіть ліцензію, щоб запустити новий пошук.';
  }
  if (reason === 'clock_rollback') {
    return 'Не вдалося підтвердити дату на цьому комп’ютері. Перевірте системний час або зверніться до власника ліцензії.';
  }
  if (reason === 'device_mismatch') {
    return 'Цю ліцензію видано для іншого комп’ютера. Зверніться до власника програми для активації.';
  }
  if (reason === 'device_id_unavailable') {
    return 'Не вдалося визначити цей комп’ютер для перевірки ліцензії.';
  }
  if (reason === 'store_not_allowed') {
    return 'Цей магазин не входить до поточної ліцензії.';
  }
  if (reason === 'pending_approval') return 'Цей комп’ютер очікує підтвердження власником ліцензії.';
  if (reason === 'suspended') return 'Ліцензію тимчасово призупинено власником.';
  if (APP_EDITION === 'licensed') {
    return 'Ліцензія відсутня або пошкоджена. Новий пошук недоступний.';
  }
  return 'Демонстраційний доступ завершено. Новий пошук недоступний.';
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    show: !process.argv.includes('--test-hidden'),
    width: 1180,
    height: 820,
    minWidth: 860,
    minHeight: 620,
    backgroundColor: '#f6f7fb',
    title: editionSettings.title,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  mainWindow.removeMenu();
  mainWindow.webContents.on('console-message', (_event, detailsOrLevel, legacyMessage, legacyLine, legacySource) => {
    const details = typeof detailsOrLevel === 'object'
      ? detailsOrLevel
      : { level: detailsOrLevel, message: legacyMessage, lineNumber: legacyLine, sourceId: legacySource };
    debugRenderer(`console level=${details.level} message=${details.message} source=${details.sourceId}:${details.lineNumber}`);
  });
  mainWindow.webContents.on('preload-error', (_event, preloadPath, error) => {
    debugRenderer(`preload-error path=${preloadPath} error=${error?.stack || error}`);
  });
  mainWindow.webContents.on('did-fail-load', (_event, code, description, url) => {
    debugRenderer(`did-fail-load code=${code} description=${description} url=${url}`);
  });
  mainWindow.webContents.on('did-finish-load', () => debugRenderer('did-finish-load'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.loadFile('index.html');
}

function registerIpcHandlers() {
  ipcMain.handle('app:info', () => ({
    version: app.getVersion(),
    name: editionSettings.name,
    edition: APP_EDITION,
  }));
  ipcMain.handle('stores:list', () => STORES);

  ipcMain.handle('access:status', () => accessStore.getStatus());
  ipcMain.handle('access:refresh', async () => {
    if (typeof accessStore.refreshOnline !== 'function') {
      return { checked: false, updated: false, reason: 'not_configured', status: accessStore.getStatus() };
    }
    return accessStore.refreshOnline();
  });
  ipcMain.handle('access:probe-server', async () => {
    if (typeof accessStore.probeServer !== 'function') {
      return { checked: false, available: false, reason: 'not_configured' };
    }
    return accessStore.probeServer();
  });
  ipcMain.handle('access:activate', async (_event, payload = {}) => {
    if (typeof accessStore.activateOnline !== 'function') {
      return { checked: false, updated: false, reason: 'not_configured', status: accessStore.getStatus() };
    }
    const result = await accessStore.activateOnline(String(payload.activationCode || ''));
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('access:changed', result.status);
    return result;
  });
  ipcMain.handle('access:export-request', async () => {
    if (typeof accessStore.getActivationRequest !== 'function') {
      return { saved: false, canceled: false, reason: 'not_supported' };
    }
    const request = accessStore.getActivationRequest();
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти запит на ліцензію',
      defaultPath: `Price-Monitor-запит-${request.deviceCode || 'пристрій'}.json`,
      filters: [{ name: 'Запит на ліцензію', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return { saved: false, canceled: true, reason: '' };
    await fs.promises.writeFile(result.filePath, `${JSON.stringify(request, null, 2)}\n`, 'utf8');
    return { saved: true, canceled: false, reason: '', filePath: result.filePath };
  });
  ipcMain.handle('access:import-license', async () => {
    if (typeof accessStore.installLicenseDocument !== 'function') {
      return { updated: false, canceled: false, reason: 'not_supported', status: accessStore.getStatus() };
    }
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Встановити файл ліцензії',
      properties: ['openFile'],
      filters: [{ name: 'Ліцензія Price Monitor', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePaths[0]) {
      return { updated: false, canceled: true, reason: '', status: accessStore.getStatus() };
    }
    try {
      const document = JSON.parse(await fs.promises.readFile(result.filePaths[0], 'utf8'));
      const installed = accessStore.installLicenseDocument(document, { requireUsable: true });
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('access:changed', installed.status);
      return { ...installed, canceled: false };
    } catch (_error) {
      return { updated: false, canceled: false, reason: 'license_invalid', status: accessStore.getStatus() };
    }
  });
  ipcMain.handle('access:begin-search', (_event, payload = {}) => {
    return accessStore.beginSearch({ brandCount: payload.brandCount, store: payload.store });
  });
  ipcMain.handle('access:finish-search', (_event, payload = {}) => {
    return accessStore.finishSearch(payload.token);
  });
  ipcMain.handle('telemetry:search', async (_event, payload = {}) => {
    if (typeof accessStore.reportSearchTelemetry !== 'function') {
      return { accepted: false, reason: 'not_configured' };
    }
    return accessStore.reportSearchTelemetry(payload);
  });

  ipcMain.handle('pilot:record-search', async (_event, payload = {}) => {
    if (!pilotStatisticsStore) return { recorded: false };
    const event = await pilotStatisticsStore.recordSearch(payload);
    return { recorded: Boolean(event), event };
  });
  ipcMain.handle('pilot:record-export', async (_event, payload = {}) => {
    if (!pilotStatisticsStore) return { recorded: false };
    const event = await pilotStatisticsStore.recordExport(payload);
    return { recorded: Boolean(event), event };
  });
  ipcMain.handle('pilot:summary', async (_event, period = {}) => {
    if (!pilotStatisticsStore) return null;
    return pilotStatisticsStore.summary(period);
  });
  ipcMain.handle('pilot:export', async (_event, period = {}) => {
    if (!pilotStatisticsStore) throw new Error('Статистика роботи ще не готова.');
    const summary = await pilotStatisticsStore.summary(period);
    if (!summary?.totals?.searches) throw new Error('Ще немає завершених пошуків для звіту.');
    const sheets = pilotStatisticsExportModule.buildPilotStatisticsWorkbook(summary);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти підсумок роботи',
      defaultPath: `Price-Monitor-підсумок-роботи-${new Date().toISOString().slice(0, 10)}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('diagnostics:record', async (_event, payload = {}) => {
    if (!diagnosticStore) return { recorded: false };
    try {
      const event = await diagnosticStore.add(payload);
      return { recorded: true, event };
    } catch (_error) {
      return { recorded: false };
    }
  });
  ipcMain.handle('diagnostics:export', async () => {
    const report = await collectDiagnosticReport();
    const access = accessStore.getStatus();
    const deviceCode = access.deviceCode || 'пристрій';
    const date = new Date().toISOString().slice(0, 10);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти діагностику Price Monitor',
      defaultPath: `Price-Monitor-діагностика-${deviceCode}-${date}.json`,
      filters: [{ name: 'Діагностика Price Monitor', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return { saved: false, canceled: true, filePath: '' };
    await fs.promises.writeFile(result.filePath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    return { saved: true, canceled: false, filePath: result.filePath, server: report.server };
  });
  ipcMain.handle('diagnostics:send', async () => {
    if (typeof accessStore.reportSupportDiagnostic !== 'function') {
      return { accepted: false, reason: 'not_configured' };
    }
    const report = await collectDiagnosticReport();
    const result = await accessStore.reportSupportDiagnostic(report);
    if (result.accepted && diagnosticStore) {
      await diagnosticStore.add({ area: 'server', outcome: 'info', code: 'diagnostic_sent' }).catch(() => {});
    }
    return result;
  });

  ipcMain.handle('updates:check', async () => {
    if (typeof accessStore.checkForUpdate !== 'function') return { checked: false, update: null, reason: 'not_configured' };
    const result = await accessStore.checkForUpdate();
    latestUpdateDocument = result.update || null;
    return result;
  });
  ipcMain.handle('updates:download-install', async (_event, payload = {}) => {
    const requestedId = String(payload.releaseId || '');
    const update = latestUpdateDocument;
    if (!update || update.payload.releaseId !== requestedId) return { started: false, reason: 'update_invalid' };
    const downloadUrl = accessStore.resolveServerPath(update.payload.downloadPath);
    if (!downloadUrl) return { started: false, reason: 'update_invalid' };
    try {
      const response = await fetch(downloadUrl);
      if (!response.ok) throw new Error('update_download_failed');
      const updateDirectory = path.join(app.getPath('userData'), 'updates');
      await fs.promises.mkdir(updateDirectory, { recursive: true });
      const installerPath = path.join(updateDirectory, path.basename(update.payload.fileName));
      const partialPath = `${installerPath}.partial`;
      await fs.promises.rm(partialPath, { force: true });
      const handle = await fs.promises.open(partialPath, 'w');
      const hash = createHash('sha256');
      let received = 0;
      try {
        if (!response.body) throw new Error('update_download_failed');
        for await (const chunk of response.body) {
          const buffer = Buffer.from(chunk);
          received += buffer.length;
          if (received > update.payload.size) throw new Error('update_size_mismatch');
          hash.update(buffer);
          await handle.write(buffer);
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('update:download-progress', {
              received, total: update.payload.size, percent: Math.round(received * 100 / update.payload.size),
            });
          }
        }
      } finally {
        await handle.close();
      }
      if (received !== update.payload.size) throw new Error('update_size_mismatch');
      if (hash.digest('hex') !== update.payload.sha256) throw new Error('update_hash_mismatch');
      await fs.promises.rm(installerPath, { force: true });
      await fs.promises.rename(partialPath, installerPath);
      const openError = await shell.openPath(installerPath);
      if (openError) return { started: false, reason: 'update_launch_failed' };
      setTimeout(() => app.quit(), 1200);
      return { started: true, reason: '' };
    } catch (error) {
      const updateDirectory = path.join(app.getPath('userData'), 'updates');
      const installerPath = path.join(updateDirectory, path.basename(update.payload.fileName));
      await fs.promises.rm(`${installerPath}.partial`, { force: true }).catch(() => {});
      return { started: false, reason: String(error?.message || 'update_download_failed') };
    }
  });

  ipcMain.handle('brands:suggest', async (_event, payload = {}) => {
    const store = String(payload.store || 'eva');
    const query = String(payload.query || '').trim();
    return scraper.suggestBrands(store, query);
  });

  ipcMain.handle('products:parse', async (_event, payload = {}) => {
    const store = String(payload.store || 'eva');
    const query = String(payload.query || '').trim();
    const accessToken = String(payload.options?.accessToken || '');
    const access = accessStore.authorizeParse(accessToken, store);
    if (!access.allowed) {
      throw new Error(accessDeniedMessage(access.reason));
    }
    const options = {
      includeVariants: ['eva', 'makeup', 'notino', 'aurora'].includes(store) && Boolean(payload.options?.includeVariants),
      includeSellers: store === 'rozetka' && Boolean(payload.options?.includeSellers),
      includeBarcodes: store === 'makeup' && Boolean(payload.options?.includeBarcodes),
      productSearch: Boolean(payload.options?.productSearch),
      productSearchBrand: String(payload.options?.productSearchBrand || '').trim().slice(0, 120),
      previousProducts: Array.isArray(payload.options?.previousProducts)
        ? payload.options.previousProducts
        : [],
      recoveryQuery: String(payload.options?.recoveryQuery || query).trim(),
    };
    const result = await scraper.parseBrand(store, query, (progress) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('products:progress', progress);
      }
    }, options);
    return accessStore.limitParseResult(accessToken, result);
  });

  ipcMain.handle('products:cancel', () => {
    scraper.cancel();
    return true;
  });

  ipcMain.handle('clipboard:write', (_event, payload = {}) => {
    clipboard.writeText(String(payload.value || ''));
    return true;
  });

  ipcMain.handle('products:recovery:get', () => scraper.getRecovery());
  ipcMain.handle('products:recovery:clear', () => {
    scraper.clearRecovery();
    return true;
  });

  ipcMain.handle('comparison:get', (_event, payload = {}) => {
    return comparisonStore?.get(String(payload.key || '')) || null;
  });

  ipcMain.handle('comparison:save', (_event, payload = {}) => {
    return comparisonStore?.save(payload) || null;
  });

  ipcMain.handle('comparison:list', () => comparisonStore?.all() || []);

  ipcMain.handle('comparison:merge', (_event, payload = []) => {
    return comparisonStore?.merge(payload) || { added: 0, updated: 0, total: 0 };
  });

  ipcMain.handle('archive:save', (_event, payload = {}) => archiveStore.save(payload));
  ipcMain.handle('archive:list', () => archiveStore.list());
  ipcMain.handle('archive:get', (_event, id) => archiveStore.get(id));
  ipcMain.handle('archive:all', () => archiveStore.all());
  ipcMain.handle('archive:merge', (_event, records = []) => archiveStore.merge(records));
  ipcMain.handle('archive:delete', (_event, payload = {}) => {
    const ids = payload.ids;
    if (!Array.isArray(ids) || !ids.length || ids.length > 60
      || ids.some((id) => typeof id !== 'string' || !id || id.length > 100)
      || new Set(ids).size !== ids.length) {
      throw new Error('Не вдалося визначити перевірки для видалення.');
    }
    const all = archiveStore.all();
    const byId = new Map(all.map((record) => [record.id, record]));
    if (ids.some((id) => !byId.has(id))) {
      throw new Error('Одна з вибраних перевірок уже відсутня. Відкрийте архів знову.');
    }
    const result = archiveStore.removeMany(ids);
    const token = randomUUID();
    deletedArchiveBatch = { token, records: result.removed };
    return { removed: result.removed.length, total: result.total, token };
  });
  ipcMain.handle('archive:restore-deleted', (_event, payload = {}) => {
    const token = String(payload.token || '');
    if (!deletedArchiveBatch || !token || token !== deletedArchiveBatch.token) {
      throw new Error('Це видалення вже не можна скасувати.');
    }
    const records = deletedArchiveBatch.records;
    deletedArchiveBatch = null;
    const result = archiveStore.merge(records);
    if (result.added !== records.length) {
      throw new Error(`Відновлено ${result.added} із ${records.length} перевірок через обмеження розміру архіву.`);
    }
    return { restored: result.added, total: result.total };
  });
  ipcMain.handle('archive:product-history', (_event, payload = {}) => {
    return archiveStore.productHistory(String(payload.store || ''), payload.product || {});
  });
  ipcMain.handle('archive:compare', (_event, payload = {}) => {
    const previous = archiveStore.get(payload.previousId);
    const current = archiveStore.get(payload.currentId);
    return { record: current, comparison: compareArchivedChecks(previous, current) };
  });
  ipcMain.handle('archive:history-export', async (_event, payload = {}) => {
    const store = STORES[payload.store];
    if (!store) throw new Error('Невідомий магазин.');
    const product = payload.product || {};
    // Ціни читаються з локального архіву, а не з довільного масиву клієнта.
    const points = archiveStore.productHistory(payload.store, product);
    const sheets = buildPriceHistoryWorkbook({ storeLabel: store.label, product, points });
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти історію ціни товару',
      defaultPath: `${store.filePrefix}_price_history_${safeFilePart(product.name || product.barcode || 'товар')}_${new Date().toISOString().slice(0, 10)}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('archive:combined-export', async (_event, payload = {}) => {
    const ids = payload.ids;
    if (!Array.isArray(ids) || ids.length < 2 || ids.length > 6
      || ids.some((id) => typeof id !== 'string' || !id || id.length > 100)
      || new Set(ids).size !== ids.length) {
      throw new Error('Оберіть від двох до шести різних перевірок.');
    }
    const all = archiveStore.all();
    const byId = new Map(all.map((record) => [record.id, record]));
    const records = ids.map((id) => byId.get(id));
    if (records.some((record) => !record)) {
      throw new Error('Одна з вибраних перевірок уже відсутня в архіві. Відкрийте архів знову.');
    }
    const sheets = buildCombinedArchiveWorkbook(records, STORES);
    const date = new Date().toISOString().slice(0, 10);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти зведений Excel кількох магазинів',
      defaultPath: `price_monitor_stores_${date}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('archive:filtered-export', async (_event, payload = {}) => {
    const ids = payload.ids;
    if (!Array.isArray(ids) || !ids.length || ids.length > 60
      || ids.some((id) => typeof id !== 'string' || !id || id.length > 100)
      || new Set(ids).size !== ids.length) {
      throw new Error('За поточними фільтрами немає дійсних перевірок для експорту.');
    }
    const byId = new Map(archiveStore.all().map((record) => [record.id, record]));
    const records = ids.map((id) => byId.get(id));
    if (records.some((record) => !record)) {
      throw new Error('Одна з показаних перевірок уже відсутня в архіві. Відкрийте архів знову.');
    }
    const sheets = buildFilteredArchiveWorkbook(records, STORES);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти показані перевірки архіву',
      defaultPath: `price_monitor_archive_${new Date().toISOString().slice(0, 10)}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('changes:overview', (_event, period = {}) => buildCrossStoreChangeReport(archiveStore.all(), STORES, period));
  ipcMain.handle('changes:export', async (_event, period = {}) => {
    const report = buildCrossStoreChangeReport(archiveStore.all(), STORES, period);
    const sheets = buildChangeReportWorkbook(report);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти звіт про зміни цін',
      defaultPath: report.period.active
        ? `price_monitor_changes_${report.period.from}_${report.period.to}.xlsx`
        : `price_monitor_changes_${new Date().toISOString().slice(0, 10)}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('saved-lists:export', async (_event, payload = {}) => {
    const contents = JSON.stringify(payload, null, 2);
    if (Buffer.byteLength(contents, 'utf8') > 50_000_000) {
      throw new Error('Резервна копія даних завелика.');
    }
    const date = new Date().toISOString().slice(0, 10);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти резервну копію даних',
      defaultPath: `price-monitor-backup-${date}.json`,
      filters: [{ name: 'Резервна копія даних Price Monitor', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return null;
    await fs.promises.writeFile(result.filePath, contents, 'utf8');
    return result.filePath;
  });

  ipcMain.handle('saved-lists:import', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Відкрити резервну копію даних',
      properties: ['openFile'],
      filters: [{ name: 'Резервна копія даних Price Monitor', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePaths[0]) return null;
    const filePath = result.filePaths[0];
    const stats = await fs.promises.stat(filePath);
    if (stats.size > 50_000_000) throw new Error('Файл резервної копії даних завеликий.');
    return { filePath, contents: await fs.promises.readFile(filePath, 'utf8') };
  });

  ipcMain.handle('products:export', async (_event, payload = {}) => {
    const products = Array.isArray(payload.products) ? payload.products : [];
    if (!products.length) throw new Error('Немає товарів для експорту.');

    const store = STORES[payload.store] || STORES.eva;
    const brand = String(payload.brand || products[0]?.brand || 'товари');
    const header = (value) => ({
      value,
      fontWeight: 'bold',
      textColor: '#FFFFFF',
      backgroundColor: '#2F6F4E',
      alignVertical: 'center',
    });
    const priceCell = (value) => value === ''
      ? null
      : { value, type: Number, format: '#,##0.00' };
    const differenceCell = (value) => value === ''
      ? null
      : { value, type: Number, format: '+#,##0.00;-#,##0.00;0.00' };
    const percentageCell = (value) => value === ''
      ? null
      : { value, type: Number, format: '0.00' };
    const hasPromo = products.some((product) => product.promoPrice || product.promotionCondition);
    const hasVariants = products.some((product) => product.variant);
    const hasSellers = products.some((product) => product.seller);
    const hasBarcodes = Boolean(payload.options?.includeBarcodes)
      || products.some((product) => product.barcode);
    const hasComparison = products.some((product) => product.comparisonStatus);
    const headings = [
      header('Назва товару'),
      header('Торгова марка'),
    ];
    const widths = [72, 28];
    if (hasBarcodes) {
      headings.push(header('Штрихкод'));
      widths.push(19);
    }
    if (hasVariants) {
      headings.push(header('Варіант / відтінок / об’єм'));
      widths.push(34);
    }
    if (hasSellers) {
      headings.push(header('Продавець'));
      widths.push(28);
    }
    headings.push(
      header('Ціна зі знижкою'),
      header('Ціна без знижки'),
      header('Економія'),
      header('Знижка, %'),
    );
    widths.push(19, 19, 17, 15);
    if (hasComparison) {
      headings.push(header('Попередня ціна'), header('Зміна ціни'), header('Статус зміни'));
      widths.push(19, 17, 20);
    }
    if (hasPromo) {
      headings.push(header('Ціна за промокодом'), header('Промокод / умова'));
      widths.push(22, 54);
    }
    headings.push(header('Магазин'), header('Посилання'));
    widths.push(14, 60);

    const data = [
      headings,
      ...products.map((product) => {
        const discount = productDiscount(product);
        const row = [
          product.name || '',
          product.brand || brand,
        ];
        if (hasBarcodes) row.push(String(product.barcode || ''));
        if (hasVariants) row.push(product.variant || '');
        if (hasSellers) row.push(product.seller || '');
        row.push(
          priceCell(numberOrBlank(product.priceWithDiscount)),
          priceCell(numberOrBlank(product.priceWithoutDiscount)),
          priceCell(numberOrBlank(discount?.amount)),
          percentageCell(numberOrBlank(discount?.percent)),
        );
        if (hasComparison) {
          row.push(
            priceCell(numberOrBlank(product.previousPrice)),
            differenceCell(numberOrBlank(product.priceDifference)),
            product.comparisonLabel || comparisonStatusLabel(product.comparisonStatus),
          );
        }
        if (hasPromo) {
          row.push(
            priceCell(numberOrBlank(product.promoPrice)),
            product.promotionCondition || product.promoCode || '',
          );
        }
        row.push(store.label, product.url || '');
        return row;
      }),
    ];
    const columns = widths.map((width) => ({ width }));
    const sheets = [{
      data,
      sheet: 'Моніторинг цін',
      columns,
      stickyRowsCount: 1,
    }];
    const missing = Array.isArray(payload.comparison?.missing) ? payload.comparison.missing : [];
    if (missing.length) {
      const missingData = [
        [
          header('Назва товару'),
          header('Торгова марка'),
          header('Штрихкод'),
          header('Варіант / відтінок / об’єм'),
          header('Продавець'),
          header('Остання відома ціна'),
          header('Магазин'),
          header('Посилання'),
          header('Попередня перевірка'),
        ],
        ...missing.map((product) => [
          product.name || '',
          product.brand || '',
          String(product.barcode || ''),
          product.variant || '',
          product.seller || '',
          priceCell(numberOrBlank(product.previousPrice ?? product.price)),
          store.label,
          product.url || '',
          payload.comparison?.previousCapturedAt || '',
        ]),
      ];
      sheets.push({
        data: missingData,
        sheet: 'Зникли з видачі',
        columns: [
          { width: 72 }, { width: 28 }, { width: 19 }, { width: 34 }, { width: 28 },
          { width: 22 }, { width: 14 }, { width: 60 }, { width: 24 },
        ],
        stickyRowsCount: 1,
      });
    }
    const metadata = payload.capture || {};
    const filters = payload.filters || {};
    sheets.push({
      sheet: 'Параметри перевірки',
      columns: [{ width: 32 }, { width: 95 }],
      data: [
        [header('Параметр'), header('Значення')],
        ['Магазин', store.label],
        ['Запит', metadata.query || brand],
        ['Час перевірки', metadata.capturedAt || 'Не зафіксовано'],
        ['Джерело', metadata.source === 'archive' ? 'Архів — не поточні ціни' : metadata.source === 'recovery' ? 'Відновлений частковий результат' : 'Поточний пошук'],
        ['База порівняння', payload.comparison?.previousCapturedAt || 'Немає'],
        ['Повнота', metadata.complete ? 'Повний успішний пошук' : 'Частковий або відновлений результат'],
        ['Рядків експортовано', products.length],
        ['Рядків у перевірці', metadata.sourceCount || products.length],
        ['Архів скорочено', metadata.truncated ? 'Так — діє ліміт архіву' : 'Ні'],
        ['Варіанти', metadata.options?.includeVariants ? 'Так' : 'Ні'],
        ['Продавці', metadata.options?.includeSellers ? 'Так' : 'Ні'],
        ['Штрихкоди', metadata.options?.includeBarcodes ? 'Так' : 'Ні'],
        ['Текстовий фільтр', filters.query || 'Немає'],
        ['Фільтр знижок', { discounted: 'Лише зі знижкою', regular: 'Лише без знижки' }[filters.sale] || 'Усі'],
        ['Ціна від', filters.minPrice || 'Немає'],
        ['Ціна до', filters.maxPrice || 'Немає'],
        ['Режим експорту', filters.visibleOnly ? 'Показані рядки' : 'Усі рядки'],
      ],
      stickyRowsCount: 1,
    });
    const buffer = await writeExcelFile(sheets).toBuffer();

    const date = new Date().toISOString().slice(0, 10);
    const safeBrand = safeFilePart(brand) || 'brand';
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти моніторинг цін',
      defaultPath: `${store.filePrefix}_${safeBrand}_${date}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });

    if (result.canceled || !result.filePath) return null;
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('products:export-cross-store-barcode', async (_event, payload = {}) => {
    const sheets = buildCrossStoreBarcodeWorkbook(payload);
    const barcode = String(payload.barcode || '').replace(/[^0-9]/g, '').slice(0, 14);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти порівняння цін за штрихкодом',
      defaultPath: `price_monitor_barcode_${barcode || 'товар'}_${new Date().toISOString().slice(0, 10)}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('products:export-multi-store-live', async (_event, payload = {}) => {
    const sheets = buildMultiStoreLiveWorkbook(payload);
    const query = safeFilePart(payload.query) || 'brands';
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти моніторинг кількох магазинів',
      defaultPath: `price_monitor_multi_${query}_${new Date().toISOString().slice(0, 10)}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('projects:auto-export-multi-store-live', async (_event, payload = {}) => {
    const sheets = buildMultiStoreLiveWorkbook(payload);
    const directory = scheduledReportsDirectory();
    await fs.promises.mkdir(directory, { recursive: true });
    const project = safeFilePart(payload.projectName) || 'project';
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filePath = await uniqueFilePath(directory, `price_monitor_${project}_${stamp}.xlsx`);
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(filePath, buffer);
    return { filePath, fileName: path.basename(filePath) };
  });

  ipcMain.handle('projects:auto-export-queue-summary', async (_event, payload = {}) => {
    const sheets = buildMonitoringProjectQueueWorkbook(payload);
    const directory = scheduledReportsDirectory();
    await fs.promises.mkdir(directory, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filePath = await uniqueFilePath(directory, `price_monitor_queue_summary_${stamp}.xlsx`);
    const buffer = await writeExcelFile(sheets).toBuffer();
    await fs.promises.writeFile(filePath, buffer);
    return { filePath, fileName: path.basename(filePath) };
  });

  ipcMain.handle('projects:import', async () => {
    const selected = await dialog.showOpenDialog(mainWindow, {
      title: 'Імпортувати проєкти моніторингу',
      properties: ['openFile'],
      filters: [
        { name: 'Excel або CSV', extensions: ['xlsx', 'csv'] },
        { name: 'Excel', extensions: ['xlsx'] },
        { name: 'CSV', extensions: ['csv'] },
      ],
    });
    if (selected.canceled || !selected.filePaths[0]) return { canceled: true };
    const filePath = selected.filePaths[0];
    const file = await fs.promises.stat(filePath);
    if (file.size > 5 * 1024 * 1024) throw new Error('Файл завеликий. Максимальний розмір — 5 МБ.');
    const extension = path.extname(filePath).toLowerCase();
    let rows;
    if (extension === '.xlsx') rows = spreadsheetRows(await readExcelFile(filePath));
    else if (extension === '.csv') rows = parseDelimitedText(await fs.promises.readFile(filePath, 'utf8'));
    else throw new Error('Підтримуються лише файли XLSX і CSV.');
    return { canceled: false, fileName: path.basename(filePath), ...parseMonitoringProjectRows(rows) };
  });

  ipcMain.handle('projects:save-template', async () => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти шаблон проєктів моніторингу',
      defaultPath: 'Price-Monitor-шаблон-проєктів.xlsx',
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(buildMonitoringProjectTemplate()).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('catalog:import', async () => {
    const selected = await dialog.showOpenDialog(mainWindow, {
      title: 'Імпортувати каталог клієнта',
      properties: ['openFile'],
      filters: [
        { name: 'Excel або CSV', extensions: ['xlsx', 'csv'] },
        { name: 'Excel', extensions: ['xlsx'] },
        { name: 'CSV', extensions: ['csv'] },
      ],
    });
    if (selected.canceled || !selected.filePaths[0]) return { canceled: true };
    const filePath = selected.filePaths[0];
    const file = await fs.promises.stat(filePath);
    if (file.size > 10 * 1024 * 1024) throw new Error('Файл завеликий. Максимальний розмір — 10 МБ.');
    const extension = path.extname(filePath).toLowerCase();
    let rows;
    if (extension === '.xlsx') rows = spreadsheetRows(await readExcelFile(filePath));
    else if (extension === '.csv') rows = parseDelimitedText(await fs.promises.readFile(filePath, 'utf8'));
    else throw new Error('Підтримуються лише файли XLSX і CSV.');
    const parsed = parseClientCatalogRows(rows);
    return {
      canceled: false,
      fileName: path.basename(filePath),
      rows: rows.slice(0, 2_050),
      ...parsed,
    };
  });

  ipcMain.handle('catalog:save-template', async () => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти шаблон каталогу клієнта',
      defaultPath: 'Price-Monitor-шаблон-каталогу.xlsx',
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(buildClientCatalogTemplate()).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('catalog:export', async (_event, payload = {}) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Зберегти порівняння каталогу',
      defaultPath: `price_monitor_catalog_${new Date().toISOString().slice(0, 10)}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const buffer = await writeExcelFile(buildClientCatalogWorkbook(payload)).toBuffer();
    await fs.promises.writeFile(result.filePath, buffer);
    return result.filePath;
  });

  ipcMain.handle('projects:open-reports-folder', async () => {
    const directory = scheduledReportsDirectory();
    await fs.promises.mkdir(directory, { recursive: true });
    const error = await shell.openPath(directory);
    return { opened: !error, error: String(error || '').slice(0, 300) };
  });

  ipcMain.handle('projects:notify', async (_event, payload = {}) => {
    if (!Notification?.isSupported?.()) return false;
    const project = String(payload.projectName || 'Проєкт моніторингу').replace(/\s+/g, ' ').trim().slice(0, 80)
      || 'Проєкт моніторингу';
    const outcome = ['success', 'partial', 'cancelled', 'error'].includes(payload.outcome) ? payload.outcome : 'error';
    const productCount = Math.max(0, Math.min(50_000, Math.floor(Number(payload.productCount) || 0)));
    const reportSaved = Boolean(payload.reportSaved);
    const titles = {
      success: 'Плановий моніторинг завершено',
      partial: 'Моніторинг завершено частково',
      cancelled: 'Моніторинг зупинено',
      error: 'Плановий моніторинг не виконано',
    };
    const reportText = reportSaved ? ' Excel збережено автоматично.' : '';
    new Notification({
      title: titles[outcome],
      body: `${project}: ${productCount} рядків.${reportText}`,
    }).show();
    return true;
  });
}

function buildMonitoringProjectTemplate() {
  const header = (value) => ({
    value, fontWeight: 'bold', textColor: '#FFFFFF', backgroundColor: '#112A46', alignVertical: 'center',
  });
  return [
    {
      sheet: 'Проєкти',
      columns: [34, 48, 38, 18, 18, 14].map((width) => ({ width })),
      data: [
        ['Назва проєкту', 'Торгові марки', 'Магазини', 'Режим', 'Запуск', 'Час'].map(header),
        ['Щоденний догляд', 'Nivea, Dove', 'EVA, MAKEUP, Notino', 'Детально', 'Щодня', '09:00'],
        ['Декоративна косметика', 'Lamel, Maybelline', 'EVA, MAKEUP, Rozetka', 'Швидко', 'Вручну', ''],
      ],
      stickyRowsCount: 1,
    },
    {
      sheet: 'Пояснення',
      columns: [{ width: 28 }, { width: 92 }],
      data: [
        [header('Колонка'), header('Як заповнювати')],
        ['Назва проєкту', 'Обов’язково. Унікальна зрозуміла назва. Якщо така назва вже є у Price Monitor, її налаштування буде оновлено.'],
        ['Торгові марки', 'Обов’язково. Одна або кілька марок через кому.'],
        ['Магазини', 'Обов’язково щонайменше два: EVA, VARUS, MAKEUP, Аврора, Notino, Rozetka.'],
        ['Режим', 'Швидко або Детально. Порожнє значення означає швидкий режим.'],
        ['Запуск', 'Вручну або Щодня. Порожнє значення означає ручний запуск.'],
        ['Час', 'Для щоденного запуску у форматі ГГ:ХХ, наприклад 09:00.'],
        ['Ліміт', 'За один імпорт обробляється та зберігається до 200 заповнених рядків.'],
      ],
      stickyRowsCount: 1,
    },
  ];
}

function numberOrBlank(value) {
  if (value === null || value === undefined || value === '') return '';
  const number = Number(value);
  return Number.isFinite(number) ? number : '';
}

function safeFilePart(value) {
  return String(value)
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 70);
}

function scheduledReportsDirectory() {
  return path.join(app.getPath('documents'), 'Price Monitor', 'Заплановані звіти');
}

async function uniqueFilePath(directory, fileName) {
  const extension = path.extname(fileName);
  const baseName = path.basename(fileName, extension);
  let candidate = path.join(directory, fileName);
  let suffix = 2;
  while (fs.existsSync(candidate)) {
    candidate = path.join(directory, `${baseName}_${suffix}${extension}`);
    suffix += 1;
  }
  return candidate;
}

function comparisonStatusLabel(status) {
  return {
    new: 'Новий товар',
    cheaper: 'Подешевшав',
    expensive: 'Подорожчав',
    unchanged: 'Без змін',
  }[status] || '';
}

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    app.setAppUserModelId?.(editionSettings.appId);
    accessStore = APP_EDITION === 'licensed'
      ? new LicensedAccessStore({
        edition: APP_EDITION,
        licensePath: path.join(app.getPath('userData'), 'license.json'),
        bundledLicensePath: process.env.PRICE_MONITOR_SKIP_BUNDLED_LICENSE === '1' || packageInfo.priceMonitorBundledLicense === false
          ? ''
          : path.join(__dirname, 'paid-license.json'),
        statePath: path.join(app.getPath('userData'), 'license-state.dat'),
        publicKeyPath: path.join(__dirname, String(packageInfo.priceMonitorLicensePublicKey || 'license-public.pem')),
        safeStorage,
        serverUrl: process.env.PRICE_MONITOR_LICENSE_SERVER_URL || packageInfo.priceMonitorLicenseServerUrl || '',
        appVersion: packageInfo.version,
      })
      : new DemoAccessStore({
        edition: APP_EDITION,
        filePath: path.join(app.getPath('userData'), 'demo-access.dat'),
        safeStorage,
      });
    scraper = new PriceScraper({
      BrowserWindow,
      cacheFile: path.join(app.getPath('userData'), 'brands-cache.json'),
      recoveryFile: path.join(app.getPath('userData'), 'search-recovery.json'),
    });
    comparisonStore = new ComparisonStore(path.join(app.getPath('userData'), 'price-comparisons.json'));
    archiveStore = new ArchiveStore(path.join(app.getPath('userData'), 'monitoring-archive.json'));
    diagnosticStore = new DiagnosticEventStore(path.join(app.getPath('userData'), 'diagnostic-events.json'));
    pilotStatisticsStore = new pilotStatisticsModule.PilotStatisticsStore(path.join(app.getPath('userData'), 'pilot-statistics.json'));
    registerIpcHandlers();
    createMainWindow();
    const liveIntervalMs = Number(packageInfo.priceMonitorLiveLicenseIntervalMs) || 0;
    const refreshLicense = async (force = false) => {
      const status = accessStore.getStatus();
      const liveRequired = status?.blockedReason === 'pending_approval' || liveIntervalMs > 0;
      if (!force && !liveRequired && (typeof accessStore.shouldCheckOnline !== 'function' || !accessStore.shouldCheckOnline())) return;
      const result = await accessStore.refreshOnline();
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('access:changed', result.status);
      }
      const updateIntervalMs = liveIntervalMs > 0 ? 30 * 1000 : 24 * 60 * 60 * 1000;
      if (result.status?.allowed && typeof accessStore.checkForUpdate === 'function' && Date.now() - lastAutomaticUpdateCheckAt >= updateIntervalMs) {
        lastAutomaticUpdateCheckAt = Date.now();
        const updateResult = await accessStore.checkForUpdate().catch(() => null);
        if (updateResult?.update) {
          latestUpdateDocument = updateResult.update;
          if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('update:available', updateResult.update);
        }
      }
    };
    refreshLicense().catch(() => {});
    licenseCheckTimer = setInterval(() => refreshLicense().catch(() => {}), liveIntervalMs > 0 ? Math.max(3000, liveIntervalMs) : 60 * 60 * 1000);
    licenseCheckTimer.unref?.();
    scraper.warmBrands('eva').catch(() => {});
  });
}

app.on('window-all-closed', () => {
  if (licenseCheckTimer) clearInterval(licenseCheckTimer);
  if (scraper) scraper.dispose();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
});
