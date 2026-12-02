const state = {
  store: 'eva',
  queryByStore: { eva: '', varus: '', makeup: '', aurora: '', notino: '', rozetka: '' },
  products: [],
  brand: '',
  parsing: false,
  suggestions: [],
  cancelRequested: false,
  detailedMode: false,
  variantMode: false,
  sellerMode: false,
  barcodeMode: false,
  comparison: null,
  capture: null,
  batch: { index: 0, total: 0, query: '' },
};

const SAVED_LISTS_STORAGE_KEY = 'price-monitor:saved-brand-lists:v1';
const SEARCH_HISTORY_STORAGE_KEY = 'price-monitor:search-history:v1';

const storeButtons = [...document.querySelectorAll('[data-store]')];
const brandInput = document.getElementById('brand-query');
const brandQueryLabel = document.getElementById('brand-query-label');
const suggestionList = document.getElementById('brand-suggestions');
const parseButton = document.getElementById('parse-products');
const cancelButton = document.getElementById('cancel-products');
const exportButton = document.getElementById('export-excel');
const statusElement = document.getElementById('status');
const statusSpinner = document.getElementById('status-spinner');
const accessBanner = document.getElementById('demo-access-banner');
const accessBannerTitle = document.getElementById('access-banner-title');
const accessSummary = document.getElementById('demo-access-summary');
const accessDetails = document.getElementById('demo-access-details');
const licenseServerActions = document.getElementById('license-server-actions');
const refreshLicenseButton = document.getElementById('refresh-license');
const licenseRefreshStatus = document.getElementById('license-refresh-status');
const licenseActivation = document.getElementById('license-activation');
const onlineActivation = document.getElementById('online-activation');
const activationCodeInput = document.getElementById('activation-code');
const activateLicenseButton = document.getElementById('activate-license');
const exportLicenseRequestButton = document.getElementById('export-license-request');
const importLicenseButton = document.getElementById('import-license');
const licenseActionStatus = document.getElementById('license-action-status');
const activationServerState = document.getElementById('activation-server-state');
const activationDeviceState = document.getElementById('activation-device-state');
const activationLicenseState = document.getElementById('activation-license-state');
const checkUpdateButton = document.getElementById('check-update');
const updateNotice = document.getElementById('update-notice');
const updateTitle = document.getElementById('update-title');
const updateNotes = document.getElementById('update-notes');
const installUpdateButton = document.getElementById('install-update');
const updateDownloadProgress = document.getElementById('update-download-progress');
let availableUpdate = null;
const resultMeta = document.getElementById('result-meta');
const tableBody = document.querySelector('#product-table tbody');
const promoHeaders = [...document.querySelectorAll('.promo-column')];
const variantHeader = document.querySelector('.variant-column');
const sellerHeader = document.querySelector('.seller-column');
const barcodeHeader = document.querySelector('.barcode-column');
const comparisonHeader = document.querySelector('.comparison-column');
const variantsOption = document.getElementById('variants-option');
const variantsCheckbox = document.getElementById('include-variants');
const sellersOption = document.getElementById('sellers-option');
const sellersCheckbox = document.getElementById('include-sellers');
const barcodesOption = document.getElementById('barcodes-option');
const barcodesCheckbox = document.getElementById('include-barcodes');
const savedListSelect = document.getElementById('saved-list-select');
const savedListName = document.getElementById('saved-list-name');
const applySavedListButton = document.getElementById('apply-saved-list');
const runSavedListButton = document.getElementById('run-saved-list');
const duplicateSavedListButton = document.getElementById('duplicate-saved-list');
const renameSavedListButton = document.getElementById('rename-saved-list');
const deleteSavedListButton = document.getElementById('delete-saved-list');
const saveCurrentListButton = document.getElementById('save-current-list');
const exportSavedListsButton = document.getElementById('export-saved-lists');
const importSavedListsButton = document.getElementById('import-saved-lists');
const searchHistoryList = document.getElementById('search-history-list');
const searchHistoryCount = document.getElementById('search-history-count');
const clearSearchHistoryButton = document.getElementById('clear-search-history');
const emptyState = document.getElementById('empty-state');
const tableWrap = document.getElementById('table-wrap');
const resultTools = document.getElementById('result-tools');
const resultFilter = document.getElementById('result-filter');
const clearResultFilterButton = document.getElementById('clear-result-filter');
const resultSort = document.getElementById('result-sort');
const resultChangeFilter = document.getElementById('result-change-filter');
const resultSaleFilter = document.getElementById('result-sale-filter');
const resultMinPrice = document.getElementById('result-min-price');
const resultMaxPrice = document.getElementById('result-max-price');
const copyResultsButton = document.getElementById('copy-results');
const exportVisibleOnlyCheckbox = document.getElementById('export-visible-only');
const resultVisibleCount = document.getElementById('result-visible-count');
const resultSummary = document.getElementById('result-summary');
const summaryTotal = document.getElementById('summary-total');
const summaryDiscounted = document.getElementById('summary-discounted');
const summaryCheapest = document.getElementById('summary-cheapest');
const summaryLargestDiscount = document.getElementById('summary-largest-discount');
const noFilterResults = document.getElementById('no-filter-results');
const comparisonSummary = document.getElementById('comparison-summary');
const comparisonTitle = document.getElementById('comparison-title');
const comparisonCaption = document.getElementById('comparison-caption');
const comparisonCounts = document.getElementById('comparison-counts');
const missingProducts = document.getElementById('missing-products');
const missingProductsTitle = document.getElementById('missing-products-title');
const missingProductsList = document.getElementById('missing-products-list');
const showCapabilitiesButton = document.getElementById('show-capabilities');
const capabilitiesDialog = document.getElementById('capabilities-dialog');
const showPilotSummaryButton = document.getElementById('show-pilot-summary');
const pilotSummaryDialog = document.getElementById('pilot-summary-dialog');
const pilotPeriod = document.getElementById('pilot-period');
const pilotRefreshButton = document.getElementById('pilot-refresh');
const pilotCopyButton = document.getElementById('pilot-copy');
const pilotExportButton = document.getElementById('pilot-export');
const pilotLoading = document.getElementById('pilot-loading');
const pilotContent = document.getElementById('pilot-content');
const pilotEmpty = document.getElementById('pilot-empty');
const pilotStatus = document.getElementById('pilot-status');
const pilotSearches = document.getElementById('pilot-searches');
const pilotSuccessRate = document.getElementById('pilot-success-rate');
const pilotProducts = document.getElementById('pilot-products');
const pilotDuration = document.getElementById('pilot-duration');
const pilotBrands = document.getElementById('pilot-brands');
const pilotExports = document.getElementById('pilot-exports');
const pilotManualTime = document.getElementById('pilot-manual-time');
const pilotSavedTime = document.getElementById('pilot-saved-time');
const pilotStoreRows = document.getElementById('pilot-store-rows');
const pilotBrandRows = document.getElementById('pilot-brand-rows');
const pilotRecentRows = document.getElementById('pilot-recent-rows');
const showGuideButton = document.getElementById('show-guide');
const saveDiagnosticsButton = document.getElementById('save-diagnostics');
const sendDiagnosticsButton = document.getElementById('send-diagnostics');
const guideDialog = document.getElementById('guide-dialog');
const guideSearch = document.getElementById('guide-search');
const guideClearSearch = document.getElementById('guide-clear-search');
const guideFilterCount = document.getElementById('guide-filter-count');
const guideNav = document.getElementById('guide-nav');
const guideSections = document.getElementById('guide-sections');
const guideEmpty = document.getElementById('guide-empty');
const guideSectionElements = [...document.querySelectorAll('[data-guide-section]')];
const showArchiveButton = document.getElementById('show-archive');
const showBarcodeMonitorButton = document.getElementById('show-barcode-monitor');
const barcodeMonitorDialog = document.getElementById('barcode-monitor-dialog');
const barcodeMonitorQuery = document.getElementById('barcode-monitor-query');
const barcodeMonitorStart = document.getElementById('barcode-monitor-start');
const barcodeMonitorCancel = document.getElementById('barcode-monitor-cancel');
const barcodeMonitorClose = document.getElementById('barcode-monitor-close');
const barcodeMonitorStatus = document.getElementById('barcode-monitor-status');
const barcodeMonitorSpinner = document.getElementById('barcode-monitor-spinner');
const barcodeMonitorReference = document.getElementById('barcode-monitor-reference');
const barcodeMonitorStores = document.getElementById('barcode-monitor-stores');
const barcodeMonitorEmpty = document.getElementById('barcode-monitor-empty');
const barcodeMonitorTableWrap = document.getElementById('barcode-monitor-table-wrap');
const barcodeMonitorRows = document.getElementById('barcode-monitor-rows');
const barcodeMonitorExport = document.getElementById('barcode-monitor-export');
const barcodeMonitorMode = document.getElementById('barcode-monitor-mode');
const barcodeMonitorStorePicker = document.getElementById('barcode-monitor-store-picker');
const barcodeMonitorRetry = document.getElementById('barcode-monitor-retry');
const showMultiStoreMonitorButton = document.getElementById('show-multi-store-monitor');
const multiStoreMonitorDialog = document.getElementById('multi-store-monitor-dialog');
const multiStoreMonitorQuery = document.getElementById('multi-store-monitor-query');
const multiStoreMonitorMode = document.getElementById('multi-store-monitor-mode');
const multiStoreMonitorStorePicker = document.getElementById('multi-store-monitor-store-picker');
const multiStoreMonitorStart = document.getElementById('multi-store-monitor-start');
const multiStoreMonitorCancel = document.getElementById('multi-store-monitor-cancel');
const multiStoreMonitorClose = document.getElementById('multi-store-monitor-close');
const multiStoreMonitorRetry = document.getElementById('multi-store-monitor-retry');
const multiStoreMonitorExport = document.getElementById('multi-store-monitor-export');
const multiStoreMonitorStatus = document.getElementById('multi-store-monitor-status');
const multiStoreMonitorSpinner = document.getElementById('multi-store-monitor-spinner');
const multiStoreMonitorStores = document.getElementById('multi-store-monitor-stores');
const multiStoreMonitorEmpty = document.getElementById('multi-store-monitor-empty');
const multiStoreMonitorTableWrap = document.getElementById('multi-store-monitor-table-wrap');
const multiStoreMonitorRows = document.getElementById('multi-store-monitor-rows');
const showClientCatalogButton = document.getElementById('show-client-catalog');
const clientCatalogDialog = document.getElementById('client-catalog-dialog');
const clientCatalogClose = document.getElementById('client-catalog-close');
const clientCatalogImport = document.getElementById('client-catalog-import');
const clientCatalogTemplate = document.getElementById('client-catalog-template');
const clientCatalogClear = document.getElementById('client-catalog-clear');
const clientCatalogFile = document.getElementById('client-catalog-file');
const clientCatalogMapping = document.getElementById('client-catalog-mapping');
const clientCatalogMappingSummary = document.getElementById('client-catalog-mapping-summary');
const clientCatalogMappingState = document.getElementById('client-catalog-mapping-state');
const clientCatalogMappingRows = document.getElementById('client-catalog-mapping-rows');
const clientCatalogConfirmImport = document.getElementById('client-catalog-confirm-import');
const clientCatalogCancelImport = document.getElementById('client-catalog-cancel-import');
const clientCatalogImportErrors = document.getElementById('client-catalog-import-errors');
const clientCatalogImportErrorCount = document.getElementById('client-catalog-import-error-count');
const clientCatalogImportErrorList = document.getElementById('client-catalog-import-error-list');
const clientCatalogStorePicker = document.getElementById('client-catalog-store-picker');
const clientCatalogMode = document.getElementById('client-catalog-mode');
const clientCatalogStart = document.getElementById('client-catalog-start');
const clientCatalogCancel = document.getElementById('client-catalog-cancel');
const clientCatalogExport = document.getElementById('client-catalog-export');
const clientCatalogFilter = document.getElementById('client-catalog-filter');
const clientCatalogSpinner = document.getElementById('client-catalog-spinner');
const clientCatalogStatus = document.getElementById('client-catalog-status');
const clientCatalogSummary = document.getElementById('client-catalog-summary');
const clientCatalogEmpty = document.getElementById('client-catalog-empty');
const clientCatalogTableWrap = document.getElementById('client-catalog-table-wrap');
const clientCatalogRows = document.getElementById('client-catalog-rows');
const monitoringProjectSelect = document.getElementById('monitor-project-select');
const monitoringProjectName = document.getElementById('monitor-project-name');
const monitoringProjectSchedule = document.getElementById('monitor-project-schedule');
const monitoringProjectTimeField = document.getElementById('monitor-project-time-field');
const monitoringProjectTime = document.getElementById('monitor-project-time');
const monitoringProjectLoad = document.getElementById('monitor-project-load');
const monitoringProjectSave = document.getElementById('monitor-project-save');
const monitoringProjectRun = document.getElementById('monitor-project-run');
const monitoringProjectImport = document.getElementById('monitor-project-import');
const monitoringProjectTemplate = document.getElementById('monitor-project-template');
const monitoringProjectDelete = document.getElementById('monitor-project-delete');
const monitoringProjectStatus = document.getElementById('monitor-project-status');
const monitoringProjectCount = document.getElementById('monitor-project-count');
const monitoringProjectHistoryCount = document.getElementById('monitor-project-history-count');
const monitoringProjectHistoryRows = document.getElementById('monitor-project-history-rows');
const monitoringProjectOpenReports = document.getElementById('monitor-project-open-reports');
const monitoringProjectImportErrors = document.getElementById('monitor-project-import-errors');
const monitoringProjectImportErrorCount = document.getElementById('monitor-project-import-error-count');
const monitoringProjectImportErrorList = document.getElementById('monitor-project-import-error-list');
const monitoringQueueCount = document.getElementById('monitor-queue-count');
const monitoringQueueSelectAll = document.getElementById('monitor-queue-select-all');
const monitoringQueueClear = document.getElementById('monitor-queue-clear');
const monitoringQueueStart = document.getElementById('monitor-queue-start');
const monitoringQueueResume = document.getElementById('monitor-queue-resume');
const monitoringQueueStop = document.getElementById('monitor-queue-stop');
const monitoringQueueRetryErrors = document.getElementById('monitor-queue-retry-errors');
const monitoringQueueProgress = document.getElementById('monitor-queue-progress');
const monitoringQueueStatus = document.getElementById('monitor-queue-status');
const monitoringQueueList = document.getElementById('monitor-queue-list');
const monitoringQueueFilter = document.getElementById('monitor-queue-filter');
const monitoringQueueStoreFilter = document.getElementById('monitor-queue-store-filter');
const monitoringQueueOutcomeFilter = document.getElementById('monitor-queue-outcome-filter');
const monitoringQueueClearFilters = document.getElementById('monitor-queue-clear-filters');
const archiveDialog = document.getElementById('archive-dialog');
const archiveStoreFilter = document.getElementById('archive-store-filter');
const archiveQueryFilter = document.getElementById('archive-query-filter');
const archiveDateFrom = document.getElementById('archive-date-from');
const archiveDateTo = document.getElementById('archive-date-to');
const archiveClearFilters = document.getElementById('archive-clear-filters');
const archiveFilterSummary = document.getElementById('archive-filter-summary');
const archiveFilteredExportHint = document.getElementById('archive-filter-export-hint');
const archiveFilteredExportStatus = document.getElementById('archive-filter-export-status');
const archiveFilteredExportButton = document.getElementById('archive-filter-export-button');
const archiveFilteredDeleteButton = document.getElementById('archive-filter-delete-button');
const archiveDeleteStatus = document.getElementById('archive-delete-status');
const archiveDeleteUndoButton = document.getElementById('archive-delete-undo');
const archiveList = document.getElementById('archive-list');
const archiveCompareBase = document.getElementById('archive-compare-base');
const archiveCompareCurrent = document.getElementById('archive-compare-current');
const archiveCompareButton = document.getElementById('archive-compare');
const archiveCompareHint = document.getElementById('archive-compare-hint');
const combinedExportPanel = document.getElementById('combined-export-panel');
const combinedExportStores = document.getElementById('combined-export-stores');
const combinedExportHint = document.getElementById('combined-export-hint');
const combinedExportStatus = document.getElementById('combined-export-status');
const combinedExportButton = document.getElementById('combined-export-button');
const captureNotice = document.getElementById('capture-notice');
const priceHistoryDialog = document.getElementById('price-history-dialog');
const priceHistoryTitle = document.getElementById('price-history-title');
const priceHistoryContext = document.getElementById('price-history-context');
const priceHistoryStats = document.getElementById('price-history-stats');
const priceHistoryChart = document.getElementById('price-history-chart');
const priceHistoryRows = document.getElementById('price-history-rows');
const priceHistoryTableWrap = document.querySelector('.price-history-table-wrap');
const exportPriceHistoryButton = document.getElementById('export-price-history');
const priceHistoryExportStatus = document.getElementById('price-history-export-status');
const showChangeReportButton = document.getElementById('show-change-report');
const changeReportDialog = document.getElementById('change-report-dialog');
const changeReportDateFrom = document.getElementById('change-report-date-from');
const changeReportDateTo = document.getElementById('change-report-date-to');
const changeReportApplyPeriod = document.getElementById('change-report-apply-period');
const changeReportAllTime = document.getElementById('change-report-all-time');
const changeReportPeriodStatus = document.getElementById('change-report-period-status');
const changeReportPresetButtons = [...document.querySelectorAll('[data-change-report-days]')];
const changeReportStores = document.getElementById('change-report-stores');
const changeReportStoreFilter = document.getElementById('change-report-store-filter');
const changeReportStatusFilter = document.getElementById('change-report-status-filter');
const changeReportTextFilter = document.getElementById('change-report-text-filter');
const changeReportCount = document.getElementById('change-report-count');
const changeReportRows = document.getElementById('change-report-rows');
const changeReportExportStatus = document.getElementById('change-report-export-status');
const exportChangeReportButton = document.getElementById('export-change-report');
const parserApi = window.priceParser;
const batchUtils = window.priceMonitorBatch;
const savedListUtils = window.priceMonitorSavedLists;
const searchHistoryUtils = window.priceMonitorSearchHistory;
const resultViewUtils = window.priceMonitorResultView;
const comparisonUtils = window.priceMonitorComparison;
const archiveTools = window.priceMonitorArchiveTools;
const crossStoreBarcodeUtils = window.priceMonitorCrossStoreBarcode;
const multiStoreSearchUtils = window.priceMonitorMultiStoreSearch;
const monitoringProjectUtils = window.priceMonitorMonitoringProjects;
const monitoringQueueUtils = window.priceMonitorMonitoringProjectQueue;
const clientCatalogUtils = window.priceMonitorClientCatalog;
const parserAvailable = Boolean(parserApi?.parseBrand && parserApi?.exportExcel && batchUtils?.runBrandBatch);
const savedListsAvailable = Boolean(savedListUtils?.parseSavedLists && savedListUtils?.upsertSavedList);
const searchHistoryAvailable = Boolean(searchHistoryUtils?.parseSearchHistory && searchHistoryUtils?.addSearchHistory);
const comparisonAvailable = Boolean(
  comparisonUtils?.createSnapshotKey
  && comparisonUtils?.compareWithSnapshot
  && parserApi?.getComparisonSnapshot
  && parserApi?.saveComparisonSnapshot,
);
const BARCODE_STORE_PREFERENCE_KEY = 'price-monitor:barcode-stores:v1';
const MULTI_STORE_PREFERENCE_KEY = 'price-monitor:multi-stores:v1';
const MONITORING_PROJECTS_STORAGE_KEY = 'price-monitor:monitoring-projects:v1';
const MONITORING_PROJECT_QUEUE_STORAGE_KEY = 'price-monitor:monitoring-project-queue:v1';
const CLIENT_CATALOG_STORAGE_KEY = 'price-monitor:client-catalog:v1';
const CLIENT_CATALOG_PREFERENCE_KEY = 'price-monitor:client-catalog-preferences:v1';

let suggestionTimer = null;
let suggestionRequest = 0;
let pendingStore = null;
let savedLists = readSavedLists();
let searchHistory = readSearchHistory();
let monitoringProjects = readMonitoringProjects();
let archiveSummaries = [];
let filteredArchiveSummaries = [];
let priceHistoryRequest = 0;
let priceHistorySelection = null;
let archiveActionBusy = false;
let archiveDeleteUndoToken = '';
let changeOverview = null;
let changeReportBusy = false;
let accessStatus = { isDemo: false, isLicensed: false, allowed: true };
let currentPilotSummary = null;
let appEdition = '';
let pilotStatisticsEnabled = false;
const crossBarcodeState = {
  running: false,
  cancelled: false,
  currentStore: '',
  barcode: '',
  reference: null,
  searchQuery: '',
  products: [],
  reports: [],
  capturedAt: '',
  selectedStores: [],
  mode: 'fast',
};
const multiStoreState = {
  running: false,
  cancelled: false,
  currentStore: '',
  query: '',
  queries: [],
  mode: 'fast',
  selectedStores: [],
  products: [],
  reports: [],
  capturedAt: '',
  demoLimitReached: false,
};
const clientCatalogState = {
  running: false, cancelled: false, currentStore: '', currentItem: 0, items: readClientCatalog(),
  selectedStores: [], mode: 'fast', capturedAt: '', fileName: '', pendingImport: null,
};

let monitoringProjectTimer = null;
let scheduledProjectRunning = false;
let monitoringQueueRunning = false;
const monitoringQueueSelectedIds = new Set();
let monitoringProjectQueue = readMonitoringProjectQueue();
monitoringProjectQueue?.items?.forEach((item) => monitoringQueueSelectedIds.add(item.projectId));

storeButtons.forEach((button) => {
  button.addEventListener('click', () => selectStore(button.dataset.store));
});

brandInput.addEventListener('input', () => {
  state.queryByStore[state.store] = brandInput.value;
  window.clearTimeout(suggestionTimer);
  suggestionTimer = window.setTimeout(loadSuggestions, 220);
});

brandInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    hideSuggestions();
    startParsing();
  }
  if (event.key === 'Escape') hideSuggestions();
});

brandInput.addEventListener('focus', () => {
  if (state.suggestions.length) renderSuggestions();
});

brandInput.addEventListener('paste', (event) => {
  const pasted = event.clipboardData?.getData('text') || '';
  if (!/[\r\n]/.test(pasted)) return;
  event.preventDefault();
  const replacement = batchUtils.normalizePastedBrands(pasted);
  brandInput.setRangeText(
    replacement,
    brandInput.selectionStart ?? brandInput.value.length,
    brandInput.selectionEnd ?? brandInput.value.length,
    'end',
  );
  brandInput.dispatchEvent(new Event('input', { bubbles: true }));
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.search-field')) hideSuggestions();
});

parseButton.addEventListener('click', startParsing);
refreshLicenseButton.addEventListener('click', refreshLicenseNow);
activateLicenseButton.addEventListener('click', activateLicense);
exportLicenseRequestButton.addEventListener('click', exportLicenseRequest);
importLicenseButton.addEventListener('click', importLicenseFile);
checkUpdateButton.addEventListener('click', checkForUpdateNow);
installUpdateButton.addEventListener('click', installAvailableUpdate);
activationCodeInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') activateLicense();
});
cancelButton.addEventListener('click', async () => {
  if (!parserAvailable) return showLaunchHint();
  if (clientCatalogState.running) return cancelClientCatalogSearch();
  if (crossBarcodeState.running) return cancelCrossStoreBarcodeSearch();
  if (multiStoreState.running) return monitoringQueueRunning ? stopMonitoringProjectQueue() : cancelMultiStoreSearch();
  state.cancelRequested = true;
  cancelButton.disabled = true;
  setStatus('Зупиняю пошук…', 'loading');
  await parserApi.cancel();
});
exportButton.addEventListener('click', exportExcel);
savedListSelect.addEventListener('change', updateSavedListButtons);
applySavedListButton.addEventListener('click', applySavedList);
runSavedListButton.addEventListener('click', runSavedList);
duplicateSavedListButton.addEventListener('click', duplicateSavedList);
renameSavedListButton.addEventListener('click', renameSavedList);
deleteSavedListButton.addEventListener('click', deleteSavedList);
saveCurrentListButton.addEventListener('click', saveCurrentList);
exportSavedListsButton.addEventListener('click', exportSavedLists);
importSavedListsButton.addEventListener('click', importSavedLists);
clearSearchHistoryButton.addEventListener('click', clearStoreSearchHistory);
showPilotSummaryButton.addEventListener('click', openPilotSummary);
pilotPeriod.addEventListener('change', loadPilotSummary);
pilotRefreshButton.addEventListener('click', loadPilotSummary);
pilotCopyButton.addEventListener('click', copyPilotSummary);
pilotExportButton.addEventListener('click', exportPilotSummary);
showGuideButton.addEventListener('click', openGuide);
showBarcodeMonitorButton.addEventListener('click', openBarcodeMonitor);
barcodeMonitorStart.addEventListener('click', startCrossStoreBarcodeSearch);
barcodeMonitorCancel.addEventListener('click', cancelCrossStoreBarcodeSearch);
barcodeMonitorRetry.addEventListener('click', retryCrossStoreBarcodeErrors);
barcodeMonitorExport.addEventListener('click', exportCrossStoreBarcodeResults);
barcodeMonitorMode.addEventListener('change', saveBarcodeMonitorPreferences);
barcodeMonitorStorePicker.addEventListener('change', saveBarcodeMonitorPreferences);
barcodeMonitorQuery.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    startCrossStoreBarcodeSearch();
  }
});
barcodeMonitorDialog.addEventListener('cancel', (event) => {
  if (crossBarcodeState.running) event.preventDefault();
});
showMultiStoreMonitorButton.addEventListener('click', openMultiStoreMonitor);
multiStoreMonitorStart.addEventListener('click', startMultiStoreSearch);
multiStoreMonitorCancel.addEventListener('click', () => (monitoringQueueRunning ? stopMonitoringProjectQueue() : cancelMultiStoreSearch()));
multiStoreMonitorRetry.addEventListener('click', retryMultiStoreErrors);
multiStoreMonitorExport.addEventListener('click', exportMultiStoreResults);
multiStoreMonitorMode.addEventListener('change', saveMultiStorePreferences);
multiStoreMonitorStorePicker.addEventListener('change', saveMultiStorePreferences);
showClientCatalogButton.addEventListener('click', openClientCatalog);
clientCatalogImport.addEventListener('click', importClientCatalogFile);
clientCatalogTemplate.addEventListener('click', saveClientCatalogTemplate);
clientCatalogClear.addEventListener('click', clearClientCatalog);
clientCatalogConfirmImport.addEventListener('click', confirmClientCatalogImport);
clientCatalogCancelImport.addEventListener('click', cancelClientCatalogImport);
clientCatalogMappingRows.addEventListener('change', handleClientCatalogMappingChange);
clientCatalogStart.addEventListener('click', startClientCatalogSearch);
clientCatalogCancel.addEventListener('click', cancelClientCatalogSearch);
clientCatalogExport.addEventListener('click', exportClientCatalogResults);
clientCatalogFilter.addEventListener('change', renderClientCatalog);
clientCatalogMode.addEventListener('change', saveClientCatalogPreferences);
clientCatalogStorePicker.addEventListener('change', saveClientCatalogPreferences);
clientCatalogRows.addEventListener('click', handleClientCatalogAction);
clientCatalogDialog.addEventListener('cancel', (event) => {
  if (clientCatalogState.running) event.preventDefault();
});
monitoringProjectSelect.addEventListener('change', renderMonitoringProjectSelection);
monitoringProjectSchedule.addEventListener('change', () => {
  monitoringProjectTimeField.hidden = monitoringProjectSchedule.value !== 'daily';
});
monitoringProjectLoad.addEventListener('click', applySelectedMonitoringProject);
monitoringProjectSave.addEventListener('click', saveMonitoringProject);
monitoringProjectRun.addEventListener('click', runSelectedMonitoringProject);
monitoringProjectImport.addEventListener('click', importMonitoringProjectFile);
monitoringProjectTemplate.addEventListener('click', saveMonitoringProjectTemplate);
monitoringProjectDelete.addEventListener('click', deleteMonitoringProject);
monitoringProjectOpenReports.addEventListener('click', openMonitoringProjectReportsFolder);
monitoringQueueSelectAll.addEventListener('click', selectAllMonitoringProjectsForQueue);
monitoringQueueClear.addEventListener('click', clearMonitoringProjectQueueSelection);
monitoringQueueStart.addEventListener('click', () => startMonitoringProjectQueue([...monitoringQueueSelectedIds]));
monitoringQueueResume.addEventListener('click', continueMonitoringProjectQueue);
monitoringQueueStop.addEventListener('click', stopMonitoringProjectQueue);
monitoringQueueRetryErrors.addEventListener('click', retryMonitoringProjectQueueErrors);
monitoringQueueList.addEventListener('change', updateMonitoringProjectQueueSelection);
monitoringQueueFilter.addEventListener('input', renderMonitoringProjectQueue);
monitoringQueueStoreFilter.addEventListener('change', renderMonitoringProjectQueue);
monitoringQueueOutcomeFilter.addEventListener('change', renderMonitoringProjectQueue);
monitoringQueueClearFilters.addEventListener('click', clearMonitoringProjectQueueFilters);
multiStoreMonitorQuery.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    startMultiStoreSearch();
  }
});
multiStoreMonitorDialog.addEventListener('cancel', (event) => {
  if (multiStoreState.running || monitoringQueueRunning) event.preventDefault();
});
saveDiagnosticsButton.addEventListener('click', exportDiagnostics);
sendDiagnosticsButton.addEventListener('click', sendDiagnostics);
guideSearch.addEventListener('input', filterGuideSections);
guideClearSearch.addEventListener('click', () => {
  guideSearch.value = '';
  filterGuideSections();
  guideSearch.focus();
});
guideNav.addEventListener('click', navigateGuide);
showCapabilitiesButton.addEventListener('click', () => capabilitiesDialog.showModal());
showArchiveButton.addEventListener('click', openArchiveDialog);
showChangeReportButton.addEventListener('click', openChangeReport);
changeReportApplyPeriod.addEventListener('click', applyChangeReportPeriod);
changeReportAllTime.addEventListener('click', showAllTimeChangeReport);
changeReportPresetButtons.forEach((button) => button.addEventListener('click', () => applyChangeReportPreset(Number(button.dataset.changeReportDays))));
changeReportDateFrom.addEventListener('change', markChangeReportPeriodPending);
changeReportDateTo.addEventListener('change', markChangeReportPeriodPending);
archiveStoreFilter.addEventListener('change', refreshArchiveFilters);
archiveQueryFilter.addEventListener('input', refreshArchiveFilters);
archiveDateFrom.addEventListener('change', refreshArchiveFilters);
archiveDateTo.addEventListener('change', refreshArchiveFilters);
archiveClearFilters.addEventListener('click', () => {
  archiveStoreFilter.value = 'all';
  archiveQueryFilter.value = '';
  archiveDateFrom.value = '';
  archiveDateTo.value = '';
  refreshArchiveFilters();
});
archiveFilteredExportButton.addEventListener('click', exportFilteredArchives);
archiveFilteredDeleteButton.addEventListener('click', deleteFilteredArchives);
archiveDeleteUndoButton.addEventListener('click', restoreDeletedArchives);
archiveCompareBase.addEventListener('change', updateArchiveCompareTargets);
archiveCompareCurrent.addEventListener('change', () => { archiveCompareButton.disabled = archiveActionBusy || !archiveCompareCurrent.value; });
archiveCompareButton.addEventListener('click', compareSelectedArchives);
combinedExportStores.addEventListener('change', updateCombinedExportState);
combinedExportButton.addEventListener('click', exportCombinedArchives);
exportPriceHistoryButton.addEventListener('click', exportPriceHistory);
changeReportStoreFilter.addEventListener('change', renderChangeReportRows);
changeReportStatusFilter.addEventListener('change', renderChangeReportRows);
changeReportTextFilter.addEventListener('input', renderChangeReportRows);
exportChangeReportButton.addEventListener('click', exportChangeReport);
resultFilter.addEventListener('input', renderProducts);
resultSort.addEventListener('change', renderProducts);
resultChangeFilter.addEventListener('change', renderProducts);
resultSaleFilter.addEventListener('change', renderProducts);
resultMinPrice.addEventListener('input', renderProducts);
resultMaxPrice.addEventListener('input', renderProducts);
copyResultsButton.addEventListener('click', copyVisibleResults);
exportVisibleOnlyCheckbox.addEventListener('change', () => updateResultExportState(getVisibleProducts().length));
clearResultFilterButton.addEventListener('click', () => {
  resultFilter.value = '';
  renderProducts();
  resultFilter.focus();
});
savedListName.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    saveCurrentList();
  }
});

window.addEventListener('error', () => recordDiagnosticEvent({ area: 'app', outcome: 'error', code: 'renderer_error' }));
window.addEventListener('unhandledrejection', () => recordDiagnosticEvent({ area: 'app', outcome: 'error', code: 'unhandled_rejection' }));

renderSavedLists();
renderSearchHistory();
renderMonitoringProjects();
renderClientCatalog();
initializeMonitoringProjectQueueUi();
initializeAppInfo().catch(() => {});

if (parserAvailable) {
  parserApi.onProgress((progress) => {
    if (clientCatalogState.running && progress.store === clientCatalogState.currentStore) {
      setClientCatalogStatus(`${storeName(progress.store)} · ${progress.message || 'Триває перевірка…'}`, progress.phase === 'error' ? 'error' : 'loading');
      return;
    }
    if (multiStoreState.running && progress.store === multiStoreState.currentStore) {
      setMultiStoreStatus(`${storeName(progress.store)} · ${progress.message || 'Триває перевірка…'}`, progress.phase === 'error' ? 'error' : 'loading');
      return;
    }
    if (crossBarcodeState.running && progress.store === crossBarcodeState.currentStore) {
      setBarcodeMonitorStatus(`${storeName(progress.store)} · ${progress.message || 'Триває перевірка…'}`, progress.phase === 'error' ? 'error' : 'loading');
      return;
    }
    if (!state.parsing || pendingStore || progress.store !== state.store) return;
    const prefix = state.batch.total > 1
      ? `Запит ${state.batch.index + 1} із ${state.batch.total} · `
      : '';
    setStatus(
      `${prefix}${progress.message || 'Триває завантаження…'}`,
      progress.phase === 'error' ? 'error' : 'loading',
    );
  });
  setStatus('Введіть одну або кілька торгових марок', 'idle');
  initializeAccess().then(startMonitoringProjectScheduler).catch(() => {});
  parserApi.onAccessChanged?.((status) => updateAccessUi(status));
  parserApi.onUpdateAvailable?.((update) => showAvailableUpdate(update));
  parserApi.onUpdateProgress?.((progress) => showUpdateDownloadProgress(progress));
  restoreRecovery().catch(() => {});
} else {
  showLaunchHint();
}

async function initializeAppInfo() {
  const info = await parserApi?.getAppInfo?.();
  const version = String(info?.version || '').trim();
  appEdition = String(info?.edition || '').trim();
  pilotStatisticsEnabled = typeof parserApi?.getPilotSummary === 'function';
  document.querySelectorAll('[data-demo-only]').forEach((element) => {
    element.hidden = !pilotStatisticsEnabled;
  });
  document.querySelectorAll('[data-app-version]').forEach((element) => {
    element.textContent = version || 'поточної версії';
  });
  filterGuideSections();
}

async function initializeAccess() {
  if (typeof parserApi?.getAccessStatus !== 'function') return;
  const status = await parserApi.getAccessStatus();
  updateAccessUi(status);
  if (status?.isLicensed && !status.allowed && status.onlineConfigured) probeActivationServer().catch(() => {});
}

function updateAccessUi(status) {
  accessStatus = status && typeof status === 'object'
    ? status
    : { isDemo: false, isLicensed: false, allowed: true };
  updateLicensedStoreVisibility();
  if (!accessStatus.isDemo && !accessStatus.isLicensed) {
    accessBanner.hidden = true;
    licenseServerActions.hidden = true;
    licenseActivation.hidden = true;
    return;
  }

  accessBanner.hidden = false;
  accessBanner.classList.toggle('is-licensed', Boolean(accessStatus.isLicensed));
  accessBanner.classList.toggle('is-blocked', !accessStatus.allowed);
  if (accessStatus.isLicensed) {
    licenseServerActions.hidden = !accessStatus.onlineConfigured;
    document.title = accessStatus.onlineConfigured ? 'Price Monitor Online' : 'Price Monitor Licensed';
    accessBannerTitle.textContent = 'Ліцензійна версія';
    accessSummary.textContent = accessStatus.allowed
      ? `Оплачено до ${formatLicenseDate(accessStatus.paidUntil || accessStatus.expiresAt)}`
      : licensedBlockedSummary(accessStatus.blockedReason);
    accessDetails.textContent = accessStatus.allowed
      ? `${accessStatus.customerName || 'Тестова ліцензія'} · пристрій ${accessStatus.deviceCode || 'не визначено'} · ${accessStatus.onlineConfigured ? `автономний допуск до ${formatLicenseDate(accessStatus.leaseExpiresAt || accessStatus.expiresAt)}` : 'працює за офлайн-ліцензією'}`
      : accessStatus.blockedReason === 'device_mismatch'
        ? `Ця ліцензія видана для іншого комп’ютера. Код пристрою: ${accessStatus.deviceCode || 'не вдалося визначити'}.`
        : `Нові пошуки заблоковано. Код пристрою: ${accessStatus.deviceCode || 'не вдалося визначити'}.`;
    licenseActivation.hidden = accessStatus.allowed;
    onlineActivation.hidden = !accessStatus.onlineConfigured;
    setActivationFact(activationDeviceState, `Код пристрою: ${accessStatus.deviceCode || 'не визначено'}`, Boolean(accessStatus.deviceCode));
    setActivationFact(
      activationLicenseState,
      accessStatus.allowed
        ? `Ліцензія: ${accessStatus.customerName || 'активна'}`
        : accessStatus.blockedReason === 'pending_approval'
          ? 'Ліцензія: очікує підтвердження'
          : 'Ліцензія: не активована',
      accessStatus.allowed,
      !accessStatus.allowed && accessStatus.blockedReason !== 'pending_approval',
    );
    if (accessStatus.allowed) licenseActionStatus.textContent = '';
  } else if (accessStatus.allowed) {
    licenseServerActions.hidden = true;
    licenseActivation.hidden = true;
    document.title = 'Price Monitor Demo';
    accessBannerTitle.textContent = 'Демонстраційна версія';
    accessSummary.textContent = `Залишилося ${accessStatus.daysRemaining} ${ukPlural(accessStatus.daysRemaining, 'день', 'дні', 'днів')} · ${accessStatus.searchesRemaining} ${ukPlural(accessStatus.searchesRemaining, 'пошук', 'пошуки', 'пошуків')}`;
    accessDetails.textContent = `До ${accessStatus.maxBrands} марок і до ${accessStatus.maxResults} рядків в одному пошуку.`;
  } else {
    licenseServerActions.hidden = true;
    licenseActivation.hidden = true;
    document.title = 'Price Monitor Demo';
    accessBannerTitle.textContent = 'Демонстраційна версія';
    accessSummary.textContent = accessStatus.blockedReason === 'time_expired'
      ? 'Термін демо завершився'
      : accessStatus.blockedReason === 'search_limit'
        ? 'Використано всі демонстраційні пошуки'
        : 'Не вдалося перевірити демонстраційний доступ';
    accessDetails.textContent = 'Нові пошуки заблоковано. Збережені результати та експорт в Excel залишаються доступними.';
  }
  parseButton.disabled = state.parsing || !accessStatus.allowed;
  updateSavedListButtons();
  renderSearchHistory();
}

async function refreshLicenseNow() {
  refreshLicenseButton.disabled = true;
  licenseRefreshStatus.textContent = 'Перевіряю сервер…';
  try {
    const result = await parserApi.refreshAccess();
    if (result?.status) updateAccessUi(result.status);
    if (!result?.checked && ['license_missing', 'license_invalid'].includes(result?.reason)) {
      const probe = await parserApi.probeLicenseServer?.();
      if (!probe?.available) recordDiagnosticEvent({ area: 'server', outcome: 'warning', code: 'server_unavailable' });
      licenseRefreshStatus.textContent = probe?.available
        ? 'Сервер доступний. Для першого запуску введіть код активації.'
        : 'Сервер недоступний. Чинний автономний допуск збережено.';
      return;
    }
    licenseRefreshStatus.textContent = result?.updated
      ? 'Ліцензію та набір магазинів оновлено.'
      : result?.reason === 'server_unavailable'
        ? 'Сервер недоступний. Чинний автономний допуск збережено.'
        : result?.checked
          ? licenseActionError(result.reason)
          : 'Онлайн-перевірка недоступна.';
    if (result?.reason === 'server_unavailable') {
      recordDiagnosticEvent({ area: 'server', outcome: 'warning', code: 'server_unavailable' });
    }
  } catch (_error) {
    licenseRefreshStatus.textContent = 'Не вдалося зв’язатися із сервером.';
    recordDiagnosticEvent({ area: 'server', outcome: 'error', code: 'server_check_failed' });
  } finally {
    refreshLicenseButton.disabled = false;
  }
}

async function activateLicense() {
  const activationCode = activationCodeInput.value.trim();
  if (!activationCode) {
    licenseActionStatus.textContent = 'Вставте довгий код активації, отриманий від власника Price Monitor.';
    activationCodeInput.focus();
    return;
  }
  const compactCode = activationCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const compactDevice = String(accessStatus?.deviceCode || '').replace(/[^A-Z0-9]/g, '');
  if (compactCode.length === 16 || (compactDevice && compactCode === compactDevice)) {
    licenseActionStatus.textContent = 'Це короткий код пристрою. Потрібен довгий код активації формату PM-XXXXX-… від власника програми.';
    setActivationFact(activationLicenseState, 'Ліцензія: потрібен код активації', false, true);
    return;
  }
  setLicenseActionsBusy(true);
  licenseActionStatus.textContent = 'Крок 1 із 3: перевіряю код на сервері…';
  setActivationFact(activationLicenseState, 'Ліцензія: перевіряю код…');
  try {
    const result = await parserApi.activateLicense(activationCode);
    updateAccessUi(result.status);
    if (result.updated) {
      activationCodeInput.value = '';
      if (result.status?.allowed) {
        const successMessage = `Готово: код прийнято, пристрій прив’язано, ліцензію «${result.status.customerName || 'Price Monitor'}» активовано.`;
        licenseActionStatus.textContent = successMessage;
        licenseRefreshStatus.textContent = successMessage;
        setActivationFact(activationServerState, 'Сервер: доступний', true);
        setActivationFact(activationLicenseState, `Ліцензія: ${result.status.customerName || 'активна'}`, true);
      } else {
        licenseActionStatus.textContent = licenseActionError(result.reason || result.status?.blockedReason);
      }
    } else {
      licenseActionStatus.textContent = licenseActionError(result.reason);
      setActivationFact(activationLicenseState, 'Ліцензія: код не прийнято', false, true);
    }
  } catch (_error) {
    licenseActionStatus.textContent = 'Не вдалося зв’язатися із сервером ліцензій.';
    setActivationFact(activationServerState, 'Сервер: недоступний', false, true);
  } finally {
    setLicenseActionsBusy(false);
  }
}

async function probeActivationServer() {
  setActivationFact(activationServerState, 'Сервер: перевіряю…');
  const result = await parserApi.probeLicenseServer?.();
  setActivationFact(
    activationServerState,
    result?.available ? 'Сервер: доступний' : 'Сервер: тимчасово недоступний',
    Boolean(result?.available),
    !result?.available,
  );
}

function setActivationFact(element, text, ok = false, error = false) {
  if (!element) return;
  element.textContent = text;
  element.classList.toggle('is-ok', ok);
  element.classList.toggle('is-error', error);
}

async function exportLicenseRequest() {
  setLicenseActionsBusy(true);
  licenseActionStatus.textContent = 'Готую запит…';
  try {
    const result = await parserApi.exportLicenseRequest();
    licenseActionStatus.textContent = result.saved
      ? 'Запит збережено. Надішліть цей JSON-файл власнику програми.'
      : result.canceled ? '' : 'Не вдалося зберегти запит.';
  } catch (_error) {
    licenseActionStatus.textContent = 'Не вдалося сформувати запит на ліцензію.';
  } finally {
    setLicenseActionsBusy(false);
  }
}

async function importLicenseFile() {
  setLicenseActionsBusy(true);
  licenseActionStatus.textContent = 'Перевіряю файл…';
  try {
    const result = await parserApi.importLicense();
    updateAccessUi(result.status);
    licenseActionStatus.textContent = result.updated
      ? 'Ліцензію встановлено.'
      : result.canceled ? '' : licenseActionError(result.reason);
  } catch (_error) {
    licenseActionStatus.textContent = 'Не вдалося встановити файл ліцензії.';
  } finally {
    setLicenseActionsBusy(false);
  }
}

function setLicenseActionsBusy(value) {
  activateLicenseButton.disabled = value;
  exportLicenseRequestButton.disabled = value;
  importLicenseButton.disabled = value;
  activationCodeInput.disabled = value;
}

function licenseActionError(reason) {
  return {
    activation_code_invalid: 'Код активації неправильний або вже недійсний.',
    device_limit: 'Використано всі дозволені комп’ютери. Власник ліцензії може відв’язати старий пристрій.',
    device_blocked: 'Цей комп’ютер заблоковано власником ліцензії.',
    device_mismatch: 'Файл ліцензії створено для іншого комп’ютера.',
    payment_required: 'Оплачений період завершився.',
    license_blocked: 'Ліцензію заблоковано.',
    pending_approval: 'Запит отримано. Цей комп’ютер очікує підтвердження власником.',
    suspended: 'Ліцензію тимчасово призупинено власником.',
    time_expired: 'Термін дії цього файла ліцензії завершився.',
    revoked: 'Ліцензію відкликано.',
    signature_invalid: 'Підпис файла ліцензії неправильний.',
    not_configured: 'Онлайн-активацію ще не підключено. Збережіть запит або встановіть файл ліцензії.',
    server_unavailable: 'Сервер ліцензій тимчасово недоступний.',
  }[reason] || 'Не вдалося підтвердити ліцензію.';
}

async function checkForUpdateNow() {
  checkUpdateButton.disabled = true;
  licenseRefreshStatus.textContent = 'Перевіряю оновлення…';
  try {
    const result = await parserApi.checkForUpdate();
    if (result?.update) {
      showAvailableUpdate(result.update);
      licenseRefreshStatus.textContent = `Доступна версія ${result.update.payload.version}.`;
    } else {
      updateNotice.hidden = true;
      availableUpdate = null;
      licenseRefreshStatus.textContent = result?.reason ? licenseActionError(result.reason) : 'Встановлено актуальну версію.';
    }
  } catch (_error) {
    licenseRefreshStatus.textContent = 'Не вдалося перевірити оновлення.';
  } finally {
    checkUpdateButton.disabled = false;
  }
}

function showAvailableUpdate(update) {
  if (!update?.payload) return;
  availableUpdate = update;
  updateNotice.hidden = false;
  updateTitle.textContent = `Доступне оновлення ${update.payload.version}${update.payload.required ? ' · обов’язкове' : ''}`;
  updateNotes.textContent = update.payload.notes || 'Нова версія готова до встановлення.';
  updateDownloadProgress.hidden = true;
  updateDownloadProgress.value = 0;
}

function showUpdateDownloadProgress(progress = {}) {
  updateDownloadProgress.hidden = false;
  updateDownloadProgress.value = Math.max(0, Math.min(100, Number(progress.percent) || 0));
  installUpdateButton.textContent = `Завантажую… ${updateDownloadProgress.value}%`;
}

async function installAvailableUpdate() {
  if (!availableUpdate?.payload?.releaseId) return;
  installUpdateButton.disabled = true;
  installUpdateButton.textContent = 'Завантажую…';
  updateDownloadProgress.hidden = false;
  updateDownloadProgress.value = 0;
  const result = await parserApi.installUpdate(availableUpdate.payload.releaseId).catch(() => ({ started: false }));
  installUpdateButton.textContent = result.started ? 'Інсталятор запущено' : 'Повторити завантаження';
  installUpdateButton.disabled = Boolean(result.started);
}

function accessDeniedMessage(reason, status = accessStatus) {
  if (status?.isLicensed) {
    if (reason === 'store_not_allowed') return 'Цей магазин не входить до поточної ліцензії.';
    if (reason === 'time_expired') return 'Термін ліцензії завершився. Продовжіть її, щоб запустити новий пошук.';
    if (reason === 'clock_rollback') return 'Перевірте правильність дати й часу на комп’ютері.';
    if (reason === 'pending_approval') return 'Запит на активацію вже отримано. Дочекайтеся підтвердження власника.';
    if (reason === 'suspended') return 'Ліцензію тимчасово призупинено власником.';
    if (reason === 'revoked') return 'Ліцензію відкликано. Зверніться до власника програми.';
    if (reason === 'device_mismatch') return `Ліцензію видано для іншого комп’ютера. Код цього пристрою: ${status?.deviceCode || 'не визначено'}.`;
    if (reason === 'device_id_unavailable') return 'Не вдалося визначити цей комп’ютер для перевірки ліцензії.';
    return 'Файл ліцензії відсутній або пошкоджений. Зверніться до власника програми.';
  }
  if (reason === 'brand_limit') {
    return `У демо-версії можна перевірити не більше ${status?.maxBrands || 3} марок за один пошук.`;
  }
  if (reason === 'time_expired') return 'Термін демонстраційної версії завершився. Нові пошуки недоступні.';
  if (reason === 'search_limit') return 'Використано всі демонстраційні пошуки.';
  return 'Не вдалося перевірити демонстраційний доступ. Перезапустіть програму або зверніться до автора.';
}

function updateLicensedStoreVisibility() {
  const restricted = Boolean(accessStatus.isLicensed && Array.isArray(accessStatus.stores) && accessStatus.stores.length);
  const allowedStores = new Set(restricted ? accessStatus.stores : storeButtons.map((button) => button.dataset.store));
  storeButtons.forEach((button) => {
    button.hidden = !allowedStores.has(button.dataset.store);
  });
  if (restricted && !allowedStores.has(state.store) && !state.parsing) {
    const firstAllowed = storeButtons.find((button) => allowedStores.has(button.dataset.store));
    if (firstAllowed) applyStore(firstAllowed.dataset.store);
  }
}

function isAccessBlocked() {
  return Boolean((accessStatus.isDemo || accessStatus.isLicensed) && !accessStatus.allowed);
}

function formatLicenseDate(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'невідомої дати';
  return new Intl.DateTimeFormat('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Kyiv',
  }).format(date);
}

function licensedBlockedSummary(reason) {
  if (reason === 'pending_approval') return 'Очікує підтвердження власником';
  if (reason === 'suspended') return 'Ліцензію тимчасово призупинено';
  if (reason === 'time_expired') return 'Термін ліцензії завершився';
  if (reason === 'clock_rollback') return 'Не вдалося підтвердити системну дату';
  if (reason === 'revoked') return 'Ліцензію відкликано';
  if (reason === 'device_mismatch') return 'Ліцензія іншого комп’ютера';
  if (reason === 'device_id_unavailable') return 'Не вдалося визначити пристрій';
  if (reason === 'license_missing') return 'Файл ліцензії не знайдено';
  return 'Ліцензія пошкоджена або недійсна';
}

function pilotPeriodDays() {
  const days = Number(pilotPeriod.value);
  return Number.isFinite(days) && days > 0 ? Math.trunc(days) : 0;
}

function openPilotSummary() {
  if (!pilotStatisticsEnabled) return;
  pilotStatus.textContent = '';
  pilotSummaryDialog.showModal();
  loadPilotSummary();
}

async function loadPilotSummary() {
  if (!pilotStatisticsEnabled || typeof parserApi?.getPilotSummary !== 'function') {
    pilotLoading.hidden = true;
    pilotContent.hidden = true;
    pilotEmpty.hidden = false;
    pilotEmpty.textContent = 'Статистика роботи недоступна у цій збірці.';
    return;
  }
  pilotLoading.hidden = false;
  pilotContent.hidden = true;
  pilotEmpty.hidden = true;
  pilotStatus.textContent = '';
  setPilotActionsBusy(true);
  try {
    currentPilotSummary = await parserApi.getPilotSummary({ days: pilotPeriodDays() });
    renderPilotSummary(currentPilotSummary);
  } catch (_error) {
    currentPilotSummary = null;
    pilotLoading.hidden = true;
    pilotContent.hidden = true;
    pilotEmpty.hidden = false;
    pilotEmpty.textContent = 'Не вдалося прочитати локальну статистику. Перезапустіть програму та спробуйте ще раз.';
  } finally {
    setPilotActionsBusy(false);
  }
}

function setPilotActionsBusy(busy) {
  pilotPeriod.disabled = busy;
  pilotRefreshButton.disabled = busy;
  pilotCopyButton.disabled = busy || !currentPilotSummary?.totals?.searches;
  pilotExportButton.disabled = busy || !currentPilotSummary?.totals?.searches;
}

function renderPilotSummary(summary) {
  const totals = summary?.totals || {};
  const hasSearches = Number(totals.searches) > 0;
  pilotLoading.hidden = true;
  pilotContent.hidden = !hasSearches;
  pilotEmpty.hidden = hasSearches;
  if (!hasSearches) {
    pilotEmpty.textContent = 'Поки що немає завершених пошуків. Після першої перевірки статистика з’явиться автоматично.';
    setPilotActionsBusy(false);
    return;
  }

  pilotSearches.textContent = formatPilotNumber(totals.searches);
  pilotSuccessRate.textContent = `${formatPilotNumber(totals.successRate)}%`;
  pilotProducts.textContent = formatPilotNumber(totals.productCount);
  pilotDuration.textContent = formatPilotDuration(totals.durationMs);
  pilotBrands.textContent = formatPilotNumber(totals.uniqueBrands);
  pilotExports.textContent = formatPilotNumber(totals.excelExports);
  pilotManualTime.textContent = formatPilotDuration(totals.estimatedManualMs);
  pilotSavedTime.textContent = formatPilotDuration(totals.estimatedSavedMs);

  pilotStoreRows.replaceChildren(...(summary.byStore || []).map((row) => createPilotRow([
    storeName(row.store),
    formatPilotNumber(row.searches),
    formatPilotNumber(row.successfulSearches),
    formatPilotNumber(row.productCount),
    formatPilotDuration(row.durationMs),
    formatPilotNumber(row.excelExports),
  ])));
  pilotBrandRows.replaceChildren(...(summary.byBrand || []).slice(0, 100).map((row) => createPilotRow([
    row.brand || '—',
    formatPilotNumber(row.searches),
    formatPilotNumber(row.successfulSearches),
    formatPilotNumber(row.productCount),
    (row.stores || []).map(storeName).join(', ') || '—',
    formatPilotDate(row.lastSearchAt),
  ])));
  pilotRecentRows.replaceChildren(...(summary.recent || []).map((row) => createPilotRow([
    formatPilotDate(row.at),
    (row.stores || []).map(storeName).join(', ') || '—',
    (row.brands || []).join(', ') || '—',
    pilotOutcomeLabel(row.outcome),
    formatPilotNumber(row.productCount),
    formatPilotDuration(row.durationMs),
  ])));
  if ((summary.byBrand || []).length > 100) {
    pilotStatus.textContent = `У вікні показано 100 найактивніших марок із ${summary.byBrand.length}. Повний список буде у звіті Excel.`;
  }
}

function createPilotRow(values) {
  const row = document.createElement('tr');
  for (const value of values) {
    const cell = document.createElement('td');
    cell.textContent = String(value ?? '');
    row.append(cell);
  }
  return row;
}

function formatPilotNumber(value) {
  const number = Number(value);
  return new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 }).format(Number.isFinite(number) ? number : 0);
}

function formatPilotDuration(value) {
  const totalSeconds = Math.max(0, Math.round((Number(value) || 0) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours) return `${hours} год ${minutes} хв`;
  if (minutes) return `${minutes} хв ${seconds} с`;
  return `${seconds} с`;
}

function formatPilotDate(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '—';
  return new Intl.DateTimeFormat('uk-UA', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
}

function pilotOutcomeLabel(value) {
  return { success: 'Успішно', partial: 'Частково', cancelled: 'Зупинено', error: 'Помилка' }[value] || '—';
}

function pilotSummaryText(summary) {
  const totals = summary?.totals || {};
  const period = summary?.period?.days ? `останні ${summary.period.days} днів` : 'увесь період';
  const lines = [
    `Price Monitor — цінність роботи (${period})`,
    `Пошуків: ${formatPilotNumber(totals.searches)}`,
    `Успішність: ${formatPilotNumber(totals.successRate)}%`,
    `Торгових марок: ${formatPilotNumber(totals.uniqueBrands)}`,
    `Підготовлено товарних рядків: ${formatPilotNumber(totals.productCount)}`,
    `Час роботи програми: ${formatPilotDuration(totals.durationMs)}`,
    `Оцінка ручної роботи: ${formatPilotDuration(totals.estimatedManualMs)}`,
    `Орієнтовно зекономлено: ${formatPilotDuration(totals.estimatedSavedMs)}`,
    `Excel-вивантажень: ${formatPilotNumber(totals.excelExports)}`,
  ];
  for (const row of summary?.byStore || []) {
    lines.push(`${storeName(row.store)}: ${formatPilotNumber(row.searches)} пошуків, ${formatPilotNumber(row.productCount)} рядків`);
  }
  lines.push('Назви торгових марок залишаються лише на комп’ютері користувача.');
  return lines.join('\n');
}

async function copyPilotSummary() {
  if (!pilotStatisticsEnabled || !currentPilotSummary?.totals?.searches || typeof parserApi?.copyText !== 'function') return;
  pilotCopyButton.disabled = true;
  try {
    await parserApi.copyText(pilotSummaryText(currentPilotSummary));
    pilotStatus.textContent = 'Підсумок скопійовано. Його можна вставити в лист, месенджер або документ.';
  } catch (_error) {
    pilotStatus.textContent = 'Не вдалося скопіювати підсумок.';
  } finally {
    pilotCopyButton.disabled = false;
  }
}

async function exportPilotSummary() {
  if (!pilotStatisticsEnabled || !currentPilotSummary?.totals?.searches || typeof parserApi?.exportPilotSummary !== 'function') return;
  pilotExportButton.disabled = true;
  pilotStatus.textContent = 'Готую звіт Excel…';
  try {
    const filePath = await parserApi.exportPilotSummary({ days: pilotPeriodDays() });
    pilotStatus.textContent = filePath ? `Звіт збережено: ${filePath}` : 'Збереження скасовано.';
  } catch (error) {
    pilotStatus.textContent = batchUtils.cleanParserError(error);
  } finally {
    pilotExportButton.disabled = false;
  }
}

function openGuide() {
  guideSearch.value = '';
  filterGuideSections();
  guideSections.scrollTop = 0;
  guideDialog.showModal();
  guideSearch.focus();
}

function normalizeGuideText(value) {
  return String(value || '').normalize('NFKC').toLocaleLowerCase('uk');
}

function filterGuideSections() {
  const tokens = normalizeGuideText(guideSearch.value).split(/\s+/).filter(Boolean);
  let visibleCount = 0;
  const availableCount = guideSectionElements.filter((section) => (
    !section.hasAttribute('data-demo-only') || pilotStatisticsEnabled
  )).length;

  guideSectionElements.forEach((section) => {
    const editionAllowed = !section.hasAttribute('data-demo-only') || pilotStatisticsEnabled;
    const matches = editionAllowed && tokens.every((token) => normalizeGuideText(section.textContent).includes(token));
    section.hidden = !matches;
    const navButton = guideNav.querySelector(`[data-guide-target="${section.id}"]`);
    if (navButton) {
      navButton.hidden = !matches;
      if (!matches) navButton.removeAttribute('aria-current');
    }
    if (matches) visibleCount += 1;
  });

  guideEmpty.hidden = visibleCount > 0;
  guideFilterCount.textContent = tokens.length
    ? `Знайдено ${visibleCount} із ${availableCount} розділів.`
    : `Усі ${availableCount} розділів інструкції.`;
}

function navigateGuide(event) {
  const button = event.target.closest('[data-guide-target]');
  if (!button || button.hidden) return;

  guideNav.querySelectorAll('[data-guide-target]').forEach((item) => item.removeAttribute('aria-current'));
  button.setAttribute('aria-current', 'true');
  const target = document.getElementById(button.dataset.guideTarget);
  if (target && !target.hidden) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function selectStore(store) {
  if (store === state.store) return;
  if (state.parsing) {
    pendingStore = store;
    state.cancelRequested = true;
    setStatus('Зупиняю поточний пошук і перемикаю магазин…', 'loading');
    parserApi?.cancel?.().catch(() => {});
    return;
  }

  applyStore(store);
}

function applyStore(store) {
  state.queryByStore[state.store] = brandInput.value;
  state.store = store;
  brandInput.value = state.queryByStore[store] || '';
  brandQueryLabel.textContent = store === 'makeup' ? 'Торгові марки або штрихкод' : 'Торгові марки';
  brandInput.placeholder = store === 'varus'
    ? "Наприклад: Lay's, Coca-Cola, Jacobs"
    : store === 'aurora'
      ? 'Наприклад: Lovit, YES, Jovial Luxe'
      : store === 'notino'
      ? 'Наприклад: Maybelline, Nivea, Dior'
      : store === 'makeup'
        ? 'Наприклад: Maybelline, Nivea або 3600531609764'
      : store === 'rozetka'
          ? 'Наприклад: Maybelline, Nivea, L’Oreal Paris'
      : "Наприклад: Nivea, Dove, L'Oreal Paris";

  storeButtons.forEach((button) => {
    const active = button.dataset.store === store;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  variantsOption.hidden = !['eva', 'makeup', 'notino', 'aurora'].includes(store);
  sellersOption.hidden = store !== 'rozetka';
  barcodesOption.hidden = store !== 'makeup';
  renderSavedLists();
  renderSearchHistory();

  clearResults();
  hideSuggestions();
  setStatus(store === 'makeup'
    ? 'Введіть торгову марку, список марок або штрихкод'
    : 'Введіть одну або кілька торгових марок', 'idle');
  brandInput.focus();
}

async function loadSuggestions() {
  const query = batchUtils.activeBrandSegment(brandInput.value);
  const store = state.store;
  if (!query || state.parsing || looksLikeBarcodeInput(query)) {
    hideSuggestions();
    return;
  }

  const requestId = ++suggestionRequest;
  try {
    const suggestions = await parserApi.suggestBrands(store, query);
    if (requestId !== suggestionRequest || store !== state.store) return;
    state.suggestions = suggestions;
    renderSuggestions();
  } catch (_error) {
    hideSuggestions();
  }
}

function renderSuggestions() {
  suggestionList.replaceChildren();
  if (!state.suggestions.length) {
    hideSuggestions();
    return;
  }

  state.suggestions.forEach((suggestion) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'suggestion';
    button.textContent = suggestion.name;
    button.addEventListener('click', () => {
      brandInput.value = batchUtils.replaceActiveBrandSegment(brandInput.value, suggestion.name);
      state.queryByStore[state.store] = brandInput.value;
      hideSuggestions();
      brandInput.focus();
    });
    suggestionList.appendChild(button);
  });
  suggestionList.hidden = false;
}

function hideSuggestions() {
  suggestionList.hidden = true;
  suggestionList.replaceChildren();
}

function readSavedLists() {
  if (!savedListsAvailable) return [];
  try {
    return savedListUtils.parseSavedLists(localStorage.getItem(SAVED_LISTS_STORAGE_KEY));
  } catch (_error) {
    return [];
  }
}

function writeSavedLists() {
  try {
    localStorage.setItem(SAVED_LISTS_STORAGE_KEY, JSON.stringify(savedLists));
    return true;
  } catch (_error) {
    return false;
  }
}

function renderSavedLists(selectedId = '') {
  const items = savedListsAvailable ? savedListUtils.listsForStore(savedLists, state.store) : [];
  savedListSelect.replaceChildren();
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = items.length
    ? 'Оберіть список для цього магазину'
    : 'Для цього магазину списків ще немає';
  savedListSelect.appendChild(placeholder);
  items.forEach((item) => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = `${item.name} · ${batchUtils.splitBrandQueries(item.query).length}`;
    savedListSelect.appendChild(option);
  });
  savedListSelect.value = items.some((item) => item.id === selectedId) ? selectedId : '';
  updateSavedListButtons();
}

function updateSavedListButtons() {
  const hasSelection = Boolean(savedListSelect.value);
  applySavedListButton.disabled = state.parsing || !hasSelection;
  runSavedListButton.disabled = state.parsing || !hasSelection || isAccessBlocked();
  duplicateSavedListButton.disabled = state.parsing || !hasSelection;
  renameSavedListButton.disabled = state.parsing || !hasSelection;
  deleteSavedListButton.disabled = state.parsing || !hasSelection;
  exportSavedListsButton.disabled = state.parsing;
  importSavedListsButton.disabled = state.parsing;
}

function saveCurrentList() {
  if (state.parsing || !savedListsAvailable) return;
  const name = savedListName.value.trim();
  const query = brandInput.value.trim();
  if (!name) {
    setStatus('Введіть назву списку.', 'error');
    savedListName.focus();
    return;
  }
  if (!batchUtils.splitBrandQueries(query).length) {
    setStatus('Спочатку введіть марки або штрихкод у поле пошуку.', 'error');
    brandInput.focus();
    return;
  }

  const options = {
    includeVariants: ['eva', 'makeup', 'notino', 'aurora'].includes(state.store)
      && variantsCheckbox.checked,
    includeSellers: state.store === 'rozetka' && sellersCheckbox.checked,
    includeBarcodes: state.store === 'makeup' && barcodesCheckbox.checked,
  };
  const result = savedListUtils.upsertSavedList(savedLists, {
    store: state.store,
    name,
    query,
    options,
  });
  if (!result.item) return;
  savedLists = result.lists;
  if (!writeSavedLists()) {
    setStatus('Не вдалося зберегти список на цьому комп’ютері.', 'error');
    return;
  }
  renderSavedLists(result.item.id);
  savedListName.value = result.item.name;
  setStatus(`Список «${result.item.name}» збережено.`, 'success');
}

function applySavedList() {
  if (state.parsing) return false;
  const item = savedLists.find((entry) => entry.id === savedListSelect.value && entry.store === state.store);
  if (!item) return false;
  brandInput.value = item.query;
  state.queryByStore[state.store] = item.query;
  variantsCheckbox.checked = ['eva', 'makeup', 'notino', 'aurora'].includes(state.store)
    && item.options.includeVariants;
  sellersCheckbox.checked = state.store === 'rozetka' && item.options.includeSellers;
  barcodesCheckbox.checked = state.store === 'makeup' && item.options.includeBarcodes;
  hideSuggestions();
  setStatus(`Список «${item.name}» підставлено. Можна починати пошук.`, 'success');
  brandInput.focus();
  return true;
}

function runSavedList() {
  if (applySavedList()) startParsing();
}

function duplicateSavedList() {
  if (state.parsing || !savedListsAvailable) return;
  const item = savedLists.find((entry) => entry.id === savedListSelect.value && entry.store === state.store);
  if (!item) return;
  let suggestion = `${item.name} — копія`;
  let suffix = 2;
  while (savedLists.some((entry) => entry.store === state.store
    && entry.name.toLocaleLowerCase('uk') === suggestion.toLocaleLowerCase('uk'))) {
    suggestion = `${item.name} — копія ${suffix}`;
    suffix += 1;
  }
  const name = window.prompt('Назва копії списку:', suggestion)?.trim();
  if (!name) return;
  const result = savedListUtils.duplicateSavedList(savedLists, item.id, name);
  if (result.conflict) {
    setStatus(`Список «${name}» у цьому магазині вже існує.`, 'error');
    return;
  }
  if (result.full || !result.item) {
    setStatus('Не вдалося створити копію списку.', 'error');
    return;
  }
  savedLists = result.lists;
  if (!writeSavedLists()) {
    setStatus('Не вдалося зберегти копію списку.', 'error');
    return;
  }
  renderSavedLists(result.item.id);
  savedListName.value = result.item.name;
  setStatus(`Створено копію «${result.item.name}».`, 'success');
}

function renameSavedList() {
  if (state.parsing || !savedListsAvailable) return;
  const item = savedLists.find((entry) => entry.id === savedListSelect.value && entry.store === state.store);
  if (!item) return;
  const name = window.prompt('Нова назва списку:', item.name)?.trim();
  if (!name || name === item.name) return;
  const result = savedListUtils.renameSavedList(savedLists, item.id, name);
  if (result.conflict) {
    setStatus(`Список «${name}» у цьому магазині вже існує.`, 'error');
    return;
  }
  if (!result.item) {
    setStatus('Не вдалося перейменувати список.', 'error');
    return;
  }
  savedLists = result.lists;
  if (!writeSavedLists()) {
    setStatus('Не вдалося зберегти нову назву списку.', 'error');
    return;
  }
  renderSavedLists(result.item.id);
  savedListName.value = result.item.name;
  setStatus(`Список перейменовано на «${result.item.name}».`, 'success');
}

function deleteSavedList() {
  if (state.parsing) return;
  const item = savedLists.find((entry) => entry.id === savedListSelect.value && entry.store === state.store);
  if (!item || !window.confirm(`Видалити список «${item.name}»?`)) return;
  savedLists = savedListUtils.removeSavedList(savedLists, item.id);
  if (!writeSavedLists()) {
    setStatus('Не вдалося оновити збережені списки.', 'error');
    return;
  }
  renderSavedLists();
  setStatus(`Список «${item.name}» видалено.`, 'warning');
}

async function exportSavedLists() {
  if (state.parsing || !savedListsAvailable) return;
  exportSavedListsButton.disabled = true;
  setStatus('Готую резервну копію даних…', 'loading');
  try {
    const comparisonSnapshots = typeof parserApi?.listComparisonSnapshots === 'function'
      ? await parserApi.listComparisonSnapshots()
      : [];
    const archives = typeof parserApi?.getAllArchives === 'function' ? await parserApi.getAllArchives() : [];
    const backup = savedListUtils.createSavedListsBackup(
      savedLists,
      new Date().toISOString(),
      searchHistory,
      comparisonSnapshots,
      archives,
      monitoringProjects,
    );
    const filePath = await parserApi.exportSavedLists(backup);
    setStatus(
      filePath ? `Резервну копію збережено: ${filePath}` : 'Створення копії скасовано.',
      filePath ? 'success' : 'idle',
    );
  } catch (error) {
    setStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    updateSavedListButtons();
  }
}

async function importSavedLists() {
  if (state.parsing || !savedListsAvailable) return;
  importSavedListsButton.disabled = true;
  setStatus('Відкриваю резервну копію даних…', 'loading');
  try {
    const selected = await parserApi.importSavedLists();
    if (!selected) {
      setStatus('Відновлення з копії скасовано.', 'idle');
      return;
    }
    const imported = savedListUtils.parsePriceMonitorBackup(selected.contents);
    const listResult = savedListUtils.mergeSavedLists(savedLists, imported.lists);
    const historyResult = searchHistoryUtils.mergeSearchHistory(searchHistory, imported.searchHistory);
    const projectResult = monitoringProjectUtils.mergeMonitoringProjects(monitoringProjects, imported.monitoringProjects);
    const comparisonResult = typeof parserApi?.mergeComparisonSnapshots === 'function'
      ? await parserApi.mergeComparisonSnapshots(imported.comparisonSnapshots)
      : { added: 0, updated: 0 };
    const archiveResult = typeof parserApi?.mergeArchives === 'function'
      ? await parserApi.mergeArchives(imported.archives)
      : { added: 0 };
    savedLists = listResult.lists;
    searchHistory = historyResult.history;
    monitoringProjects = projectResult.projects;
    if (!writeSavedLists() || !writeSearchHistory() || !writeMonitoringProjects()) {
      throw new Error('Не вдалося зберегти відновлені дані на цьому комп’ютері.');
    }
    renderSavedLists();
    renderSearchHistory();
    renderMonitoringProjects();
    const details = [
      listResult.added ? `списків додано ${listResult.added}` : '',
      listResult.updated ? `списків оновлено ${listResult.updated}` : '',
      historyResult.added ? `пошуків додано ${historyResult.added}` : '',
      historyResult.updated ? `пошуків оновлено ${historyResult.updated}` : '',
      projectResult.added ? `проєктів додано ${projectResult.added}` : '',
      projectResult.updated ? `проєктів оновлено ${projectResult.updated}` : '',
      comparisonResult.added ? `порівнянь додано ${comparisonResult.added}` : '',
      comparisonResult.updated ? `порівнянь оновлено ${comparisonResult.updated}` : '',
      archiveResult.added ? `перевірок додано ${archiveResult.added}` : '',
      listResult.skipped ? `пропущено ${listResult.skipped}` : '',
      projectResult.skipped ? `проєктів пропущено ${projectResult.skipped}` : '',
    ].filter(Boolean).join(', ');
    const hasData = imported.lists.length || imported.searchHistory.length || imported.comparisonSnapshots.length
      || imported.archives.length || imported.monitoringProjects.length;
    setStatus(hasData
      ? `Відновлення завершено: ${details || 'змін немає'}.`
      : 'Резервна копія не містить списків, проєктів, історії, порівнянь або архіву.', hasData ? 'success' : 'warning');
  } catch (error) {
    setStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    importSavedListsButton.disabled = false;
    updateSavedListButtons();
  }
}

async function openArchiveDialog() {
  if (state.parsing || archiveActionBusy || typeof parserApi?.listArchives !== 'function') return;
  archiveStoreFilter.value = state.store;
  archiveQueryFilter.value = '';
  archiveDateFrom.value = '';
  archiveDateTo.value = '';
  combinedExportPanel.open = false;
  combinedExportStatus.textContent = '';
  archiveFilteredExportStatus.textContent = '';
  if (archiveDeleteUndoToken) {
    archiveDeleteStatus.textContent = 'Останнє видалення можна скасувати до закриття програми або наступного видалення.';
    archiveDeleteUndoButton.hidden = false;
  }
  archiveList.textContent = 'Завантажую архів…';
  if (!archiveDialog.open) archiveDialog.showModal();
  try {
    archiveSummaries = await parserApi.listArchives();
    renderCombinedExportControls();
    renderArchiveList();
  } catch (_error) { archiveList.textContent = 'Не вдалося відкрити архів.'; }
}

function renderCombinedExportControls() {
  combinedExportStores.replaceChildren();
  for (const store of ['eva', 'varus', 'makeup', 'aurora', 'notino', 'rozetka']) {
    const records = archiveSummaries.filter((record) => record.store === store);
    const row = document.createElement('label');
    row.className = 'combined-export-row';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'combined-export-check';
    checkbox.checked = Boolean(records.length);
    checkbox.disabled = !records.length;
    checkbox.setAttribute('aria-label', `Додати ${storeName(store)} до зведеного Excel`);
    const name = document.createElement('strong');
    name.textContent = storeName(store);
    const select = document.createElement('select');
    select.className = 'combined-export-select';
    select.dataset.store = store;
    select.setAttribute('aria-label', `Перевірка ${storeName(store)}`);
    select.disabled = !records.length;
    if (!records.length) {
      const option = document.createElement('option');
      option.textContent = 'Немає збережених перевірок';
      select.appendChild(option);
    }
    for (const record of records) {
      const option = archiveSelectOption(record);
      option.textContent = `${formatComparisonDate(record.capturedAt)} · ${record.query} · ${record.productCount} ${ukPlural(record.productCount, 'рядок', 'рядки', 'рядків')}${record.truncated ? ' · скорочено' : ''}`;
      select.appendChild(option);
    }
    row.append(checkbox, name, select);
    combinedExportStores.appendChild(row);
  }
  updateCombinedExportState();
}

function combinedArchiveIds() {
  return [...combinedExportStores.querySelectorAll('.combined-export-row')]
    .filter((row) => row.querySelector('.combined-export-check').checked)
    .map((row) => row.querySelector('.combined-export-select').value);
}

function updateCombinedExportState() {
  for (const row of combinedExportStores.querySelectorAll('.combined-export-row')) {
    const checkbox = row.querySelector('.combined-export-check');
    const select = row.querySelector('.combined-export-select');
    select.disabled = archiveActionBusy || checkbox.disabled || !checkbox.checked;
  }
  const ids = combinedArchiveIds();
  const selected = ids.map((id) => archiveSummaries.find((record) => record.id === id)).filter(Boolean);
  const count = selected.length;
  const rows = selected.reduce((sum, record) => sum + record.productCount, 0);
  const truncated = selected.filter((record) => record.truncated).length;
  combinedExportButton.disabled = archiveActionBusy || state.parsing || count < 2;
  combinedExportHint.textContent = count < 2
    ? 'Виберіть щонайменше два магазини зі збереженими перевірками.'
    : `${count} ${ukPlural(count, 'магазин', 'магазини', 'магазинів')} · ${rows} ${ukPlural(rows, 'рядок', 'рядки', 'рядків')}${truncated ? ` · ${truncated} ${ukPlural(truncated, 'скорочений архів', 'скорочені архіви', 'скорочених архівів')}` : ''}. Час кожної перевірки буде в кожному рядку Excel.`;
}

async function exportCombinedArchives() {
  if (state.parsing || archiveActionBusy) return;
  const ids = combinedArchiveIds();
  if (ids.length < 2) return;
  setArchiveActionBusy(true);
  combinedExportStatus.textContent = 'Готую зведений Excel…';
  try {
    const filePath = await parserApi.exportCombinedArchives(ids);
    combinedExportStatus.textContent = filePath
      ? `Зведений Excel збережено: ${filePath}` : 'Збереження скасовано.';
  } catch (error) {
    combinedExportStatus.textContent = batchUtils.cleanParserError(error);
  } finally {
    setArchiveActionBusy(false);
  }
}

function renderArchiveList() {
  archiveList.replaceChildren();
  const query = archiveQueryFilter.value.normalize('NFKC').trim().toLocaleLowerCase('uk');
  const from = archiveDateFrom.value;
  const to = archiveDateTo.value;
  const records = archiveSummaries.filter((record) => {
    if (archiveStoreFilter.value !== 'all' && record.store !== archiveStoreFilter.value) return false;
    if (query && !`${record.query} ${record.brand || ''}`.normalize('NFKC').toLocaleLowerCase('uk').includes(query)) return false;
    const day = record.capturedAt.slice(0, 10);
    return (!from || day >= from) && (!to || day <= to);
  });
  filteredArchiveSummaries = records;
  archiveFilterSummary.textContent = `Показано ${records.length} із ${archiveSummaries.length} ${ukPlural(archiveSummaries.length, 'перевірки', 'перевірок', 'перевірок')}${from && to && from > to ? ' · дата «від» пізніше за «до»' : ''}. Дати фільтру — UTC.`;
  updateFilteredArchiveExportState();
  renderArchiveCompareControls(records);
  if (!records.length) {
    archiveList.textContent = archiveSummaries.length
      ? 'За цими фільтрами перевірок не знайдено. Очистіть фільтри або виберіть інший магазин.'
      : 'Ще немає збережених перевірок. Зробіть повний успішний пошук — він з’явиться тут автоматично.';
    return;
  }
  for (const record of records) {
    const row = document.createElement('div');
    row.className = 'archive-item';
    const description = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${storeName(record.store)} · ${record.query}`;
    const caption = document.createElement('small');
    const modes = historyModeLabels(record.options);
    caption.textContent = `${formatComparisonDate(record.capturedAt)} · ${record.productCount} ${ukPlural(record.productCount, 'рядок', 'рядки', 'рядків')}${modes ? ` · ${modes}` : ''}${record.truncated ? ` · скорочено з ${record.sourceCount}` : ''}`;
    description.append(title, caption);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'compact-button archive-open';
    button.textContent = 'Відкрити';
    button.disabled = state.parsing;
    button.addEventListener('click', () => openArchivedResult(record.id));
    const repeatButton = document.createElement('button');
    repeatButton.type = 'button';
    repeatButton.className = 'compact-button archive-repeat';
    repeatButton.textContent = 'Повторити пошук';
    repeatButton.title = 'Новий пошук з тим самим магазином, запитом і режимами';
    repeatButton.disabled = state.parsing || archiveActionBusy || isAccessBlocked();
    repeatButton.addEventListener('click', () => repeatArchivedSearch(record.id));
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'compact-button danger-button archive-delete';
    deleteButton.textContent = 'Видалити';
    deleteButton.title = 'Видалити цю перевірку з архіву та історії ціни';
    deleteButton.disabled = state.parsing || archiveActionBusy;
    deleteButton.addEventListener('click', () => deleteArchiveRecords([record]));
    const actions = document.createElement('div');
    actions.className = 'archive-actions';
    actions.append(button, repeatButton, deleteButton);
    row.append(description, actions);
    archiveList.appendChild(row);
  }
}

function refreshArchiveFilters() {
  archiveFilteredExportStatus.textContent = '';
  renderArchiveList();
}

function updateFilteredArchiveExportState() {
  const count = filteredArchiveSummaries.length;
  const rows = filteredArchiveSummaries.reduce((sum, record) => sum + Number(record.productCount || 0), 0);
  archiveFilteredExportButton.disabled = archiveActionBusy || state.parsing || !count;
  archiveFilteredDeleteButton.disabled = archiveActionBusy || state.parsing || !count;
  archiveFilteredExportHint.textContent = count
    ? `${count} ${ukPlural(count, 'перевірка', 'перевірки', 'перевірок')} · ${rows} ${ukPlural(rows, 'рядок', 'рядки', 'рядків')}. Кожен рядок матиме магазин, дату UTC й запит.`
    : 'За поточними фільтрами немає перевірок для експорту.';
}

function deleteFilteredArchives() {
  if (state.parsing || archiveActionBusy || !filteredArchiveSummaries.length) return;
  deleteArchiveRecords(filteredArchiveSummaries);
}

async function deleteArchiveRecords(records) {
  if (state.parsing || archiveActionBusy || !records.length) return;
  const count = records.length;
  const rows = records.reduce((sum, record) => sum + Number(record.productCount || 0), 0);
  const subject = count === 1
    ? `${storeName(records[0].store)} · ${records[0].query} · ${formatComparisonDate(records[0].capturedAt)}`
    : `${count} ${ukPlural(count, 'показану перевірку', 'показані перевірки', 'показаних перевірок')}`;
  const confirmed = window.confirm(`Видалити ${subject}?\n\nЗ архіву та історії ціни зникне ${rows} ${ukPlural(rows, 'рядок', 'рядки', 'рядків')}. Списки, історія запитів і база порівняння не зміняться. Видалення можна одразу скасувати.`);
  if (!confirmed) return;
  setArchiveActionBusy(true);
  archiveDeleteStatus.textContent = 'Видаляю вибрані перевірки…';
  archiveDeleteUndoButton.hidden = true;
  try {
    const result = await parserApi.deleteArchives(records.map((record) => record.id));
    archiveDeleteUndoToken = result.token;
    archiveSummaries = await parserApi.listArchives();
    renderCombinedExportControls();
    renderArchiveList();
    archiveDeleteStatus.textContent = `Видалено ${result.removed} ${ukPlural(result.removed, 'перевірку', 'перевірки', 'перевірок')}. В архіві залишилося ${result.total}.`;
    archiveDeleteUndoButton.hidden = false;
  } catch (error) {
    archiveDeleteStatus.textContent = batchUtils.cleanParserError(error);
  } finally {
    setArchiveActionBusy(false);
  }
}

async function restoreDeletedArchives() {
  if (state.parsing || archiveActionBusy || !archiveDeleteUndoToken) return;
  setArchiveActionBusy(true);
  archiveDeleteStatus.textContent = 'Відновлюю видалені перевірки…';
  try {
    const result = await parserApi.restoreDeletedArchives(archiveDeleteUndoToken);
    archiveDeleteUndoToken = '';
    archiveDeleteUndoButton.hidden = true;
    archiveSummaries = await parserApi.listArchives();
    renderCombinedExportControls();
    renderArchiveList();
    archiveDeleteStatus.textContent = `Відновлено ${result.restored} ${ukPlural(result.restored, 'перевірку', 'перевірки', 'перевірок')}.`;
  } catch (error) {
    archiveDeleteStatus.textContent = batchUtils.cleanParserError(error);
  } finally {
    setArchiveActionBusy(false);
  }
}

async function exportFilteredArchives() {
  if (state.parsing || archiveActionBusy || !filteredArchiveSummaries.length) return;
  const ids = filteredArchiveSummaries.map((record) => record.id);
  setArchiveActionBusy(true);
  archiveFilteredExportStatus.textContent = 'Готую Excel з показаних перевірок…';
  try {
    const filePath = await parserApi.exportFilteredArchives(ids);
    archiveFilteredExportStatus.textContent = filePath
      ? `Архівний Excel збережено: ${filePath}` : 'Збереження скасовано.';
  } catch (error) {
    archiveFilteredExportStatus.textContent = batchUtils.cleanParserError(error);
  } finally {
    setArchiveActionBusy(false);
  }
}

async function openChangeReport() {
  if (state.parsing || changeReportBusy || typeof parserApi?.getChangeOverview !== 'function') return;
  changeReportStoreFilter.value = 'all';
  changeReportStatusFilter.value = 'all';
  changeReportTextFilter.value = '';
  changeReportDateFrom.value = '';
  changeReportDateTo.value = '';
  changeReportPeriodStatus.textContent = 'Показано найновішу сумісну пару за весь час.';
  if (!changeReportDialog.open) changeReportDialog.showModal();
  await loadChangeReport({});
}

async function loadChangeReport(period) {
  if (changeReportBusy || typeof parserApi?.getChangeOverview !== 'function') return;
  changeReportBusy = true;
  setChangeReportPeriodBusy(true);
  changeOverview = null;
  changeReportStores.textContent = 'Завантажую збережені перевірки…';
  changeReportRows.replaceChildren();
  changeReportCount.textContent = '';
  changeReportExportStatus.textContent = '';
  exportChangeReportButton.disabled = true;
  try {
    const report = await parserApi.getChangeOverview(period);
    if (!changeReportDialog.open) return;
    changeOverview = report;
    renderChangeReportStores();
    renderChangeReportRows();
    changeReportPeriodStatus.textContent = report.period?.active
      ? `Період: ${report.period.from} — ${report.period.to} включно (UTC). Для кожного магазину використано найранішу та найпізнішу сумісні перевірки всередині цих меж.`
      : 'Показано найновішу сумісну пару за весь час.';
    exportChangeReportButton.disabled = !report.storeReports.some((item) => item.comparable);
  } catch (error) {
    changeReportStores.textContent = `Не вдалося побудувати звіт: ${batchUtils.cleanParserError(error)}`;
    changeReportPeriodStatus.textContent = batchUtils.cleanParserError(error);
  } finally {
    changeReportBusy = false;
    setChangeReportPeriodBusy(false);
  }
}

function selectedChangeReportPeriod() {
  const from = changeReportDateFrom.value;
  const to = changeReportDateTo.value;
  if ((from && !to) || (!from && to)) throw new Error('Оберіть обидві дати періоду або очистьте їх.');
  if (from && from > to) throw new Error('Дата «від» не може бути пізнішою за дату «до».');
  return from && to ? { from, to } : {};
}

function applyChangeReportPeriod() {
  try {
    loadChangeReport(selectedChangeReportPeriod());
  } catch (error) {
    changeReportPeriodStatus.textContent = error.message;
  }
}

function applyChangeReportPreset(days) {
  if (!Number.isInteger(days) || days < 2) return;
  const today = new Date();
  const to = today.toISOString().slice(0, 10);
  today.setUTCDate(today.getUTCDate() - (days - 1));
  changeReportDateFrom.value = today.toISOString().slice(0, 10);
  changeReportDateTo.value = to;
  loadChangeReport({ from: changeReportDateFrom.value, to: changeReportDateTo.value });
}

function showAllTimeChangeReport() {
  changeReportDateFrom.value = '';
  changeReportDateTo.value = '';
  loadChangeReport({});
}

function markChangeReportPeriodPending() {
  if (!changeReportBusy) changeReportPeriodStatus.textContent = 'Дати змінено. Натисніть «Побудувати звіт», щоб застосувати період.';
}

function setChangeReportPeriodBusy(busy) {
  changeReportDateFrom.disabled = busy;
  changeReportDateTo.disabled = busy;
  changeReportApplyPeriod.disabled = busy;
  changeReportAllTime.disabled = busy;
  changeReportPresetButtons.forEach((button) => { button.disabled = busy; });
}

function renderChangeReportStores() {
  changeReportStores.replaceChildren();
  for (const item of changeOverview?.storeReports || []) {
    const card = document.createElement('div');
    card.className = 'change-report-store';
    const title = document.createElement('strong');
    title.textContent = item.label;
    card.appendChild(title);
    if (item.comparable) {
      const dates = document.createElement('small');
      dates.textContent = `${formatComparisonDate(item.previousCapturedAt)} → ${formatComparisonDate(item.currentCapturedAt)}`;
      const query = document.createElement('small');
      query.textContent = `Запит: ${item.currentQuery}`;
      const counts = document.createElement('span');
      counts.textContent = `Нові ${item.summary.new} · дешевші ${item.summary.cheaper} · дорожчі ${item.summary.expensive} · без змін ${item.summary.unchanged} · зникли з видачі ${item.summary.missing}`;
      card.append(dates, query, counts);
    } else {
      const reason = document.createElement('span');
      reason.textContent = item.reason;
      card.appendChild(reason);
    }
    changeReportStores.appendChild(card);
  }
}

function renderChangeReportRows() {
  changeReportRows.replaceChildren();
  if (!changeOverview) return;
  const query = changeReportTextFilter.value.normalize('NFKC').trim().toLocaleLowerCase('uk');
  const matches = changeOverview.rows.filter((row) =>
    (changeReportStoreFilter.value === 'all' || row.store === changeReportStoreFilter.value)
    && (changeReportStatusFilter.value === 'all' || row.status === changeReportStatusFilter.value)
    && (!query || [row.name, row.brand, row.barcode, row.variant, row.seller].join(' ').normalize('NFKC').toLocaleLowerCase('uk').includes(query)));
  changeReportCount.textContent = `${matches.length} ${ukPlural(matches.length, 'зміна', 'зміни', 'змін')} за фільтрами${matches.length > 200 ? ' · на екрані перші 200; Excel містить увесь звіт' : ''}.`;
  const labels = { new: 'Новий у видачі', cheaper: 'Подешевшав', expensive: 'Подорожчав', missing: 'Зник із видачі' };
  for (const row of matches.slice(0, 200)) {
    const tr = document.createElement('tr');
    const product = textCell(row.name);
    const detail = document.createElement('small');
    detail.textContent = [row.brand, row.barcode, row.variant, row.seller].filter(Boolean).join(' · ');
    product.appendChild(detail);
    tr.append(textCell(row.storeLabel), product, textCell(labels[row.status] || row.status),
      priceCell(row.previousPrice), priceCell(row.currentPrice),
      priceCell(row.difference));
    changeReportRows.appendChild(tr);
  }
  if (!matches.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 6;
    cell.textContent = 'За цими фільтрами змін немає. Дані про сумісні й пропущені магазини наведено вище.';
    row.appendChild(cell);
    changeReportRows.appendChild(row);
  }
}

async function exportChangeReport() {
  if (changeReportBusy || exportChangeReportButton.disabled || !changeOverview) return;
  changeReportBusy = true;
  exportChangeReportButton.disabled = true;
  changeReportExportStatus.textContent = 'Готую повний Excel-звіт…';
  try {
    const filePath = await parserApi.exportChangeOverview(changeOverview.period || {});
    changeReportExportStatus.textContent = filePath ? `Звіт збережено: ${filePath}` : 'Збереження скасовано.';
  } catch (error) {
    changeReportExportStatus.textContent = batchUtils.cleanParserError(error);
  } finally {
    changeReportBusy = false;
    exportChangeReportButton.disabled = !changeOverview?.storeReports.some((item) => item.comparable);
  }
}

function renderArchiveCompareControls(records) {
  const previousId = archiveCompareBase.value;
  archiveCompareBase.replaceChildren();
  const eligible = records.filter((previous) => records.some((current) => archiveTools.canCompareArchives(previous, current)));
  for (const record of eligible) archiveCompareBase.appendChild(archiveSelectOption(record));
  if (eligible.some((record) => record.id === previousId)) archiveCompareBase.value = previousId;
  archiveCompareBase.disabled = archiveActionBusy || !eligible.length;
  updateArchiveCompareTargets();
}

function archiveSelectOption(record) {
  const option = document.createElement('option');
  option.value = record.id;
  option.textContent = `${formatComparisonDate(record.capturedAt)} · ${storeName(record.store)} · ${record.query}`;
  return option;
}

function updateArchiveCompareTargets() {
  const previous = archiveSummaries.find((record) => record.id === archiveCompareBase.value);
  const selectedId = archiveCompareCurrent.value;
  archiveCompareCurrent.replaceChildren();
  const later = archiveSummaries.filter((record) => archiveTools.canCompareArchives(previous, record));
  for (const record of later) archiveCompareCurrent.appendChild(archiveSelectOption(record));
  if (later.some((record) => record.id === selectedId)) archiveCompareCurrent.value = selectedId;
  archiveCompareCurrent.disabled = archiveActionBusy || !later.length;
  archiveCompareButton.disabled = archiveActionBusy || !later.length;
  archiveCompareHint.textContent = later.length
    ? 'Однаковий магазин, запит і режими. Ціни й зміни стосуються вибраних дат, не сьогоднішніх залишків. База наступного нового пошуку не змінюється.'
    : 'Потрібні дві повні перевірки однакового запиту й режимів в одному магазині. Скорочені архіви не порівнюються.';
}

function setArchiveActionBusy(busy) {
  archiveActionBusy = busy;
  archiveStoreFilter.disabled = busy;
  archiveCompareBase.disabled = busy || !archiveCompareBase.options.length;
  archiveCompareCurrent.disabled = busy || !archiveCompareCurrent.options.length;
  archiveCompareButton.disabled = busy || !archiveCompareCurrent.value;
  archiveList.querySelectorAll('button').forEach((button) => { button.disabled = busy || state.parsing; });
  combinedExportStores.querySelectorAll('.combined-export-check').forEach((checkbox) => {
    checkbox.disabled = busy || !archiveSummaries.some((record) => record.store === checkbox.parentElement.querySelector('.combined-export-select').dataset.store);
  });
  updateCombinedExportState();
  updateFilteredArchiveExportState();
  archiveDeleteUndoButton.disabled = busy || !archiveDeleteUndoToken;
}

async function compareSelectedArchives() {
  if (state.parsing || archiveActionBusy || !archiveCompareBase.value || !archiveCompareCurrent.value) return;
  setArchiveActionBusy(true);
  try {
    const result = await parserApi.compareArchives(archiveCompareBase.value, archiveCompareCurrent.value);
    if (state.parsing) return;
    displayArchivedResult(result.record, result.comparison);
  } catch (error) { archiveCompareHint.textContent = batchUtils.cleanParserError(error); }
  finally { setArchiveActionBusy(false); }
}

async function repeatArchivedSearch(id) {
  if (state.parsing || archiveActionBusy) return;
  setArchiveActionBusy(true);
  try {
    const record = await parserApi.getArchive(id);
    if (!record) throw new Error('Ця перевірка вже відсутня в архіві.');
    if (state.parsing) return;
    applyStore(record.store);
    if (applySearchHistoryItem(record)) {
      archiveDialog.close();
      await startParsing();
    }
  } catch (error) { archiveCompareHint.textContent = batchUtils.cleanParserError(error); }
  finally { setArchiveActionBusy(false); }
}

async function openArchivedResult(id) {
  if (state.parsing || archiveActionBusy) return;
  setArchiveActionBusy(true);
  try {
    const record = await parserApi.getArchive(id);
    if (!record || state.parsing) return;
    displayArchivedResult(record);
  } catch (_error) { setStatus('Не вдалося відкрити збережений результат.', 'error'); }
  finally { setArchiveActionBusy(false); }
}

function displayArchivedResult(record, comparison = null) {
    applyStore(record.store);
    brandInput.value = record.query;
    state.queryByStore[record.store] = record.query;
    state.brand = record.brand;
    state.products = comparison?.products || record.products;
    state.comparison = comparison;
    state.variantMode = record.options.includeVariants || record.products.some((product) => product.variant);
    state.sellerMode = record.options.includeSellers;
    state.barcodeMode = record.options.includeBarcodes;
    state.detailedMode = state.variantMode || state.sellerMode || state.barcodeMode;
    variantsCheckbox.checked = record.options.includeVariants;
    sellersCheckbox.checked = record.options.includeSellers;
    barcodesCheckbox.checked = record.options.includeBarcodes;
    state.capture = {
      source: 'archive', capturedAt: record.capturedAt, complete: true,
      sourceCount: record.sourceCount, truncated: record.truncated,
      query: record.query, options: record.options,
    };
    archiveDialog.close();
    renderProducts();
    updateResultMeta(1, 1);
    setStatus(`Відкрито архів від ${formatComparisonDate(record.capturedAt)}. Для актуальних цін запустіть новий пошук.`, 'warning');
}

async function showProductPriceHistory(product) {
  if (state.parsing || typeof parserApi?.getProductPriceHistory !== 'function') return;
  const request = ++priceHistoryRequest;
  const store = state.store;
  priceHistorySelection = null;
  exportPriceHistoryButton.disabled = true;
  priceHistoryExportStatus.textContent = '';
  priceHistoryTitle.textContent = product.name || 'Історія ціни';
  priceHistoryContext.textContent = [storeName(store), product.brand, product.variant, product.seller].filter(Boolean).join(' · ');
  priceHistoryRows.replaceChildren();
  priceHistoryChart.replaceChildren();
  priceHistoryStats.textContent = 'Завантажую історію…';
  priceHistoryTableWrap.hidden = true;
  if (!priceHistoryDialog.open) priceHistoryDialog.showModal();
  try {
    const points = await parserApi.getProductPriceHistory(store, product);
    if (request !== priceHistoryRequest || !priceHistoryDialog.open) return;
    if (!points.length) {
      priceHistoryStats.textContent = 'Ще немає збережених цін для цієї точної позиції. Історія з’явиться після повного успішного пошуку.';
      return;
    }
    priceHistorySelection = { store, product };
    exportPriceHistoryButton.disabled = false;
    const prices = points.map((point) => point.price);
    const difference = Math.round((prices.at(-1) - prices[0]) * 100) / 100;
    priceHistoryStats.textContent = `${points.length} ${ukPlural(points.length, 'перевірка', 'перевірки', 'перевірок')} · Мінімум ${formatPrice(Math.min(...prices))} · Максимум ${formatPrice(Math.max(...prices))} · Зміна ${difference > 0 ? '+' : difference < 0 ? '−' : ''}${formatPrice(Math.abs(difference))}`;
    drawPriceHistoryChart(points);
    for (const point of [...points].reverse()) {
      const row = document.createElement('tr');
      row.append(textCell(formatComparisonDate(point.capturedAt)), priceCell(point.price), priceCell(point.regularPrice), textCell(point.query));
      priceHistoryRows.appendChild(row);
    }
    priceHistoryTableWrap.hidden = false;
  } catch (_error) { priceHistoryStats.textContent = 'Не вдалося завантажити історію ціни.'; }
}

async function exportPriceHistory() {
  const selected = priceHistorySelection;
  if (!selected || exportPriceHistoryButton.disabled || state.parsing) return;
  exportPriceHistoryButton.disabled = true;
  priceHistoryExportStatus.textContent = 'Готую Excel…';
  try {
    const filePath = await parserApi.exportProductPriceHistory(selected.store, selected.product);
    if (priceHistorySelection === selected && priceHistoryDialog.open) {
      priceHistoryExportStatus.textContent = filePath ? 'Історію ціни збережено в Excel.' : 'Збереження скасовано.';
    }
  } catch (error) {
    if (priceHistorySelection === selected) priceHistoryExportStatus.textContent = batchUtils.cleanParserError(error);
  } finally {
    if (priceHistorySelection === selected) exportPriceHistoryButton.disabled = false;
  }
}

function drawPriceHistoryChart(points) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 720 250');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Графік поточної ціни: ${points.length} збережених перевірок. Точні значення наведено у таблиці нижче.`);
  const prices = points.map((point) => point.price);
  const minimum = Math.min(...prices);
  const maximum = Math.max(...prices);
  const padding = Math.max((maximum - minimum) * 0.1, maximum * 0.02, 1);
  const lower = Math.max(0, minimum - padding);
  const upper = maximum + padding;
  const dates = points.map((point) => Date.parse(point.capturedAt));
  const span = dates.at(-1) - dates[0];
  const x = (index) => span > 0 ? 62 + ((dates[index] - dates[0]) / span) * 626 : 375;
  const y = (value) => 210 - ((value - lower) / (upper - lower)) * 180;
  const add = (name, attributes, text) => {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    svg.appendChild(node);
    return node;
  };
  for (let index = 0; index < 3; index += 1) {
    const value = lower + (upper - lower) * index / 2;
    add('line', { x1: 62, x2: 688, y1: y(value), y2: y(value), class: 'chart-grid' });
    add('text', { x: 55, y: y(value) + 4, 'text-anchor': 'end', class: 'chart-label' }, new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 }).format(value));
  }
  const path = points.map((point, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(point.price)}`).join(' ');
  add('path', { d: path, class: 'chart-line' });
  points.forEach((point, index) => {
    const circle = add('circle', { cx: x(index), cy: y(point.price), r: 4, class: 'chart-point' });
    const title = document.createElementNS(ns, 'title');
    title.textContent = `${formatComparisonDate(point.capturedAt)} — ${formatPrice(point.price)}`;
    circle.appendChild(title);
  });
  add('text', { x: 62, y: 237, class: 'chart-label' }, formatComparisonDate(points[0].capturedAt));
  if (points.length > 1) add('text', { x: 688, y: 237, 'text-anchor': 'end', class: 'chart-label' }, formatComparisonDate(points.at(-1).capturedAt));
  priceHistoryChart.appendChild(svg);
}

function readSearchHistory() {
  if (!searchHistoryAvailable) return [];
  try {
    return searchHistoryUtils.parseSearchHistory(localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY));
  } catch (_error) {
    return [];
  }
}

function writeSearchHistory() {
  try {
    localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(searchHistory));
    return true;
  } catch (_error) {
    return false;
  }
}

function renderSearchHistory() {
  const items = searchHistoryAvailable
    ? searchHistoryUtils.historyForStore(searchHistory, state.store)
    : [];
  searchHistoryList.replaceChildren();
  searchHistoryCount.textContent = items.length ? `· ${items.length}` : '';
  clearSearchHistoryButton.disabled = state.parsing || !items.length;

  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'history-empty';
    empty.textContent = 'У цьому магазині історія ще порожня.';
    searchHistoryList.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'history-item';
    const description = document.createElement('div');
    description.className = 'history-description';
    const title = document.createElement('strong');
    title.textContent = item.query;
    title.title = item.query;
    const meta = document.createElement('small');
    const resultText = item.outcome === 'stopped'
      ? `зупинено · зібрано ${formatProductCount(item.productCount, item.store)}`
      : item.outcome === 'error'
        ? 'завершено з помилкою'
        : formatProductCount(item.productCount, item.store);
    const modes = historyModeLabels(item.options);
    meta.textContent = `${formatHistoryDate(item.searchedAt)} · ${resultText}${modes ? ` · ${modes}` : ''}`;
    description.append(title, meta);
    const actions = document.createElement('div');
    actions.className = 'history-actions';
    const applyButton = document.createElement('button');
    applyButton.type = 'button';
    applyButton.className = 'compact-button history-apply';
    applyButton.textContent = 'Підставити';
    applyButton.disabled = state.parsing;
    applyButton.addEventListener('click', () => applySearchHistoryItem(item));
    const repeatButton = document.createElement('button');
    repeatButton.type = 'button';
    repeatButton.className = 'compact-button accent-button history-repeat';
    repeatButton.textContent = 'Повторити';
    repeatButton.disabled = state.parsing || isAccessBlocked();
    repeatButton.addEventListener('click', () => repeatSearchHistoryItem(item));
    actions.append(applyButton, repeatButton);
    row.append(description, actions);
    searchHistoryList.appendChild(row);
  });
}

function recordSearchHistory(query, productCount, outcome, options) {
  if (!searchHistoryAvailable) return;
  const result = searchHistoryUtils.addSearchHistory(searchHistory, {
    store: state.store,
    query,
    productCount,
    outcome,
    options,
  });
  if (!result.item) return;
  searchHistory = result.history;
  writeSearchHistory();
  renderSearchHistory();
  updateSavedListButtons();
}

function applySearchHistoryItem(item) {
  if (state.parsing || item.store !== state.store) return false;
  brandInput.value = item.query;
  state.queryByStore[state.store] = item.query;
  variantsCheckbox.checked = ['eva', 'makeup', 'notino', 'aurora'].includes(state.store)
    && item.options.includeVariants;
  sellersCheckbox.checked = state.store === 'rozetka' && item.options.includeSellers;
  barcodesCheckbox.checked = state.store === 'makeup' && item.options.includeBarcodes;
  hideSuggestions();
  setStatus('Запит з історії підставлено. Можна починати пошук.', 'success');
  brandInput.focus();
  return true;
}

function repeatSearchHistoryItem(item) {
  if (applySearchHistoryItem(item)) startParsing();
}

function clearStoreSearchHistory() {
  if (state.parsing || !searchHistoryAvailable) return;
  if (!window.confirm(`Очистити історію пошуків магазину ${storeName(state.store)}?`)) return;
  searchHistory = searchHistoryUtils.clearSearchHistoryStore(searchHistory, state.store);
  writeSearchHistory();
  renderSearchHistory();
  updateSavedListButtons();
  setStatus('Історію пошуків цього магазину очищено.', 'warning');
}

function historyModeLabels(options) {
  const modes = [];
  if (options?.includeVariants) modes.push('варіанти');
  if (options?.includeSellers) modes.push('продавці');
  if (options?.includeBarcodes) modes.push('штрихкоди');
  return modes.join(', ');
}

function formatHistoryDate(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'невідома дата';
  return new Intl.DateTimeFormat('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatProductCount(value, store) {
  const count = Math.max(0, Number(value) || 0);
  const word = store === 'rozetka'
    ? ukPlural(count, 'пропозиція', 'пропозиції', 'пропозицій')
    : ukPlural(count, 'товар', 'товари', 'товарів');
  return `${count} ${word}`;
}

function ukPlural(value, one, few, many) {
  const count = Math.abs(Math.trunc(Number(value) || 0));
  const lastTwo = count % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  const last = count % 10;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

function looksLikeBarcodeInput(value) {
  const compact = String(value || '').replace(/[\s-]+/g, '');
  return /^\d+$/.test(compact) && [8, 12, 13, 14].includes(compact.length);
}

function allowedMultiStoreIds() {
  const order = multiStoreSearchUtils?.STORE_ORDER || ['eva', 'varus', 'makeup', 'aurora', 'notino', 'rozetka'];
  if (!accessStatus.isLicensed || !Array.isArray(accessStatus.stores)) return [...order];
  return order.filter((store) => accessStatus.stores.includes(store));
}

function readMonitorPreference(key, fallbackStores, fallbackMode = 'fast') {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}');
    return {
      stores: Array.isArray(value.stores) ? value.stores : fallbackStores,
      mode: value.mode === 'detailed' ? 'detailed' : fallbackMode,
    };
  } catch (_error) {
    return { stores: fallbackStores, mode: fallbackMode };
  }
}

function renderMonitorStorePicker(container, selected, { required = [] } = {}) {
  const allowed = allowedMultiStoreIds();
  const selectedSet = new Set(selected);
  const requiredSet = new Set(required);
  container.replaceChildren(...allowed.map((store) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = store;
    input.checked = selectedSet.has(store) || requiredSet.has(store);
    input.disabled = requiredSet.has(store);
    const text = document.createElement('span');
    text.textContent = storeName(store);
    label.append(input, text);
    return label;
  }));
}

function selectedMonitorStores(container, { required = [] } = {}) {
  const values = [...container.querySelectorAll('input[type="checkbox"]:checked')].map((input) => input.value);
  return multiStoreSearchUtils.normalizeStoreSelection(values, allowedMultiStoreIds(), { required });
}

function saveBarcodeMonitorPreferences() {
  const stores = selectedMonitorStores(barcodeMonitorStorePicker, { required: ['makeup'] });
  localStorage.setItem(BARCODE_STORE_PREFERENCE_KEY, JSON.stringify({ stores, mode: barcodeMonitorMode.value }));
}

function saveMultiStorePreferences() {
  const stores = selectedMonitorStores(multiStoreMonitorStorePicker);
  localStorage.setItem(MULTI_STORE_PREFERENCE_KEY, JSON.stringify({ stores, mode: multiStoreMonitorMode.value }));
}

function readMonitoringProjects() {
  if (!monitoringProjectUtils?.parseMonitoringProjects) return [];
  return monitoringProjectUtils.parseMonitoringProjects(localStorage.getItem(MONITORING_PROJECTS_STORAGE_KEY) || '[]');
}

function writeMonitoringProjects() {
  try {
    localStorage.setItem(MONITORING_PROJECTS_STORAGE_KEY, JSON.stringify(monitoringProjects));
    return true;
  } catch (_error) {
    return false;
  }
}

function readMonitoringProjectQueue() {
  if (!monitoringQueueUtils?.normalizeQueue) return null;
  try {
    const stored = JSON.parse(localStorage.getItem(MONITORING_PROJECT_QUEUE_STORAGE_KEY) || '{}');
    return monitoringQueueUtils.recoverMonitoringProjectQueue(stored);
  } catch (_error) {
    return monitoringQueueUtils.createMonitoringProjectQueue([], []);
  }
}

function writeMonitoringProjectQueue() {
  if (!monitoringProjectQueue) return false;
  try {
    localStorage.setItem(MONITORING_PROJECT_QUEUE_STORAGE_KEY, JSON.stringify(monitoringProjectQueue));
    return true;
  } catch (_error) {
    return false;
  }
}

function initializeMonitoringProjectQueueUi() {
  if (!monitoringQueueUtils || !monitoringProjectQueue) return;
  const pending = monitoringQueueUtils.pendingQueueProjectIds(monitoringProjectQueue).length;
  if (monitoringProjectQueue.status === 'interrupted' && pending) {
    writeMonitoringProjectQueue();
    setMonitoringQueueStatus(
      `Попередню чергу перервано закриттям програми. Готові звіти збережені, незавершених проєктів: ${pending}.`,
      'warning',
    );
  } else if (monitoringProjectQueue.status === 'stopped' && pending) {
    setMonitoringQueueStatus(`Чергу було зупинено. Незавершених проєктів: ${pending}.`, 'warning');
  } else if (monitoringProjectQueue.summaryFileName) {
    setMonitoringQueueStatus(`Останню чергу завершено. Зведення: ${monitoringProjectQueue.summaryFileName}`, 'success');
  }
  renderMonitoringProjectQueue();
}

function renderMonitoringProjects(selectedId = monitoringProjectSelect.value) {
  if (!monitoringProjectUtils) return;
  const availableIds = new Set(monitoringProjects.map((project) => project.id));
  for (const projectId of monitoringQueueSelectedIds) {
    if (!availableIds.has(projectId)) monitoringQueueSelectedIds.delete(projectId);
  }
  monitoringProjectSelect.replaceChildren(
    optionElement('', 'Новий проєкт'),
    ...monitoringProjects.map((project) => optionElement(project.id, project.name)),
  );
  monitoringProjectSelect.value = monitoringProjects.some((project) => project.id === selectedId) ? selectedId : '';
  monitoringProjectCount.textContent = `${monitoringProjects.length} ${ukPlural(monitoringProjects.length, 'проєкт', 'проєкти', 'проєктів')}`;
  renderMonitoringProjectSelection();
  renderMonitoringProjectQueue();
}

function renderMonitoringProjectSelection() {
  const project = selectedMonitoringProject();
  const busy = multiStoreState.running || monitoringQueueRunning;
  monitoringProjectLoad.disabled = !project || busy;
  monitoringProjectRun.disabled = !project || busy || isAccessBlocked();
  monitoringProjectImport.disabled = busy;
  monitoringProjectTemplate.disabled = busy;
  monitoringProjectDelete.disabled = !project || busy;
  if (!project) {
    monitoringProjectName.value = '';
    monitoringProjectSchedule.value = 'manual';
    monitoringProjectTime.value = '09:00';
    monitoringProjectTimeField.hidden = true;
    renderMonitoringProjectHistory(null);
    setMonitoringProjectStatus('Створіть проєкт із поточного запиту, магазинів і режиму. Розклад працює, коли Price Monitor відкритий.', 'idle');
    return;
  }
  monitoringProjectName.value = project.name;
  monitoringProjectSchedule.value = project.schedule.kind;
  monitoringProjectTime.value = project.schedule.time;
  monitoringProjectTimeField.hidden = project.schedule.kind !== 'daily';
  const stores = project.stores.map(storeName).join(', ');
  const lastRun = project.lastCompletedAt ? formatMonitoringProjectDate(project.lastCompletedAt) : 'ще не запускався';
  const outcomes = {
    success: `успішно · ${project.lastProductCount} рядків`,
    partial: `частково · ${project.lastProductCount} рядків`,
    cancelled: `зупинено · ${project.lastProductCount} рядків`,
    error: 'помилка',
    running: 'виконується',
  };
  let schedule = 'лише вручну';
  if (project.schedule.kind === 'daily') {
    const due = monitoringProjectUtils.findDueProject([project], new Date());
    const next = monitoringProjectUtils.nextRunAt(project, new Date());
    schedule = due ? `щодня о ${project.schedule.time} · очікує запуску`
      : `щодня о ${project.schedule.time}${next ? ` · наступний: ${formatMonitoringProjectDate(next)}` : ''}`;
  }
  setMonitoringProjectStatus(
    `${stores} · ${schedule}. Останній запуск: ${lastRun}${project.lastOutcome ? ` · ${outcomes[project.lastOutcome] || project.lastOutcome}` : ''}.`,
    project.lastOutcome === 'error' ? 'warning' : 'idle',
  );
  renderMonitoringProjectHistory(project);
}

function renderMonitoringProjectQueue() {
  if (!monitoringQueueUtils) return;
  const queue = monitoringQueueUtils.normalizeQueue(monitoringProjectQueue);
  const summary = monitoringQueueUtils.queueSummary(queue);
  const queueItems = new Map(queue.items.map((item) => [item.projectId, item]));
  const finished = summary.total - summary.pending - summary.running;
  const selectedCount = monitoringQueueSelectedIds.size;
  const visibleProjects = filteredMonitoringProjectsForQueue();
  monitoringQueueCount.textContent = monitoringQueueRunning
    ? `${finished}/${summary.total} готово`
    : `${selectedCount} вибрано · ${visibleProjects.length} показано`;
  monitoringQueueProgress.max = Math.max(1, summary.total);
  monitoringQueueProgress.value = Math.max(0, finished);
  monitoringQueueSelectAll.disabled = monitoringQueueRunning || !visibleProjects.length;
  monitoringQueueClear.disabled = monitoringQueueRunning || !selectedCount;
  monitoringQueueStart.disabled = monitoringQueueRunning || state.parsing || !selectedCount || isAccessBlocked();
  const pendingIds = monitoringQueueUtils.pendingQueueProjectIds(queue);
  monitoringQueueResume.hidden = monitoringQueueRunning || !pendingIds.length
    || !['ready', 'stopped', 'interrupted'].includes(queue.status);
  monitoringQueueResume.disabled = monitoringQueueRunning || state.parsing || isAccessBlocked();
  monitoringQueueStop.hidden = !monitoringQueueRunning;
  monitoringQueueStop.disabled = queue.status === 'stopping';
  const failedIds = monitoringQueueUtils.failedQueueProjectIds(queue);
  monitoringQueueRetryErrors.hidden = monitoringQueueRunning || !failedIds.length;
  monitoringQueueRetryErrors.disabled = monitoringQueueRunning || isAccessBlocked();

  if (!monitoringProjects.length || !visibleProjects.length) {
    const empty = document.createElement('p');
    empty.className = 'monitor-project-history-empty';
    empty.textContent = monitoringProjects.length
      ? 'За вибраними фільтрами проєктів немає.'
      : 'Спочатку створіть або імпортуйте проєкти моніторингу.';
    monitoringQueueList.replaceChildren(empty);
    return;
  }

  const statusLabels = {
    pending: 'Очікує', running: 'Виконується', success: 'Готово', partial: 'Частково',
    cancelled: 'Зупинено', error: 'Помилка',
  };
  monitoringQueueList.replaceChildren(...visibleProjects.map((project) => {
    const item = queueItems.get(project.id);
    const row = document.createElement('div');
    row.className = 'monitor-project-queue-row';
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.dataset.projectId = project.id;
    checkbox.checked = monitoringQueueSelectedIds.has(project.id);
    checkbox.disabled = monitoringQueueRunning;
    const name = document.createElement('span');
    name.textContent = project.name;
    label.append(checkbox, name);
    const status = document.createElement('span');
    status.className = item ? `is-${item.status}` : '';
    status.textContent = item ? statusLabels[item.status] || item.status : 'Не запускався';
    const detail = document.createElement('small');
    detail.title = item?.reportFileName || '';
    detail.textContent = item
      ? item.reportFileName || (item.productCount ? `${item.productCount} рядків` : 'Без Excel')
      : project.stores.map(storeName).join(', ');
    row.append(label, status, detail);
    return row;
  }));
}

function selectAllMonitoringProjectsForQueue() {
  if (monitoringQueueRunning) return;
  const visibleProjects = filteredMonitoringProjectsForQueue();
  visibleProjects.forEach((project) => monitoringQueueSelectedIds.add(project.id));
  setMonitoringQueueStatus(`Додано показаних проєктів: ${visibleProjects.length}. Усього вибрано: ${monitoringQueueSelectedIds.size}.`, 'idle');
  renderMonitoringProjectQueue();
}

function filteredMonitoringProjectsForQueue() {
  if (!monitoringQueueUtils?.filterMonitoringProjectsForQueue) return monitoringProjects;
  return monitoringQueueUtils.filterMonitoringProjectsForQueue(monitoringProjects, {
    search: monitoringQueueFilter.value,
    store: monitoringQueueStoreFilter.value,
    outcome: monitoringQueueOutcomeFilter.value,
  });
}

function clearMonitoringProjectQueueFilters() {
  monitoringQueueFilter.value = '';
  monitoringQueueStoreFilter.value = 'all';
  monitoringQueueOutcomeFilter.value = 'all';
  renderMonitoringProjectQueue();
  monitoringQueueFilter.focus();
}

function clearMonitoringProjectQueueSelection() {
  if (monitoringQueueRunning) return;
  monitoringQueueSelectedIds.clear();
  setMonitoringQueueStatus('Вибір знято.', 'idle');
  renderMonitoringProjectQueue();
}

function updateMonitoringProjectQueueSelection(event) {
  const checkbox = event.target.closest('input[data-project-id]');
  if (!checkbox || monitoringQueueRunning) return;
  if (checkbox.checked) monitoringQueueSelectedIds.add(checkbox.dataset.projectId);
  else monitoringQueueSelectedIds.delete(checkbox.dataset.projectId);
  setMonitoringQueueStatus(
    monitoringQueueSelectedIds.size ? `Вибрано проєктів: ${monitoringQueueSelectedIds.size}.` : 'Оберіть проєкти у списку нижче.',
    'idle',
  );
  renderMonitoringProjectQueue();
}

async function startMonitoringProjectQueue(projectIds) {
  if (!monitoringQueueUtils || monitoringQueueRunning || state.parsing || isAccessBlocked()) return;
  const queue = monitoringQueueUtils.createMonitoringProjectQueue(monitoringProjects, projectIds);
  if (!queue.items.length) {
    setMonitoringQueueStatus('Оберіть хоча б один проєкт.', 'error');
    return;
  }
  monitoringProjectQueue = queue;
  writeMonitoringProjectQueue();
  await executeMonitoringProjectQueue();
}

async function continueMonitoringProjectQueue() {
  if (!monitoringQueueUtils || monitoringQueueRunning || state.parsing || isAccessBlocked()) return;
  const pendingIds = monitoringQueueUtils.pendingQueueProjectIds(monitoringProjectQueue);
  if (!pendingIds.length) return;
  monitoringQueueSelectedIds.clear();
  monitoringProjectQueue.items.forEach((item) => monitoringQueueSelectedIds.add(item.projectId));
  await executeMonitoringProjectQueue();
}

async function executeMonitoringProjectQueue() {
  monitoringProjectQueue = monitoringQueueUtils.startMonitoringProjectQueue(monitoringProjectQueue);
  monitoringQueueRunning = true;
  writeMonitoringProjectQueue();
  const pendingAtStart = monitoringQueueUtils.pendingQueueProjectIds(monitoringProjectQueue).length;
  setMonitoringQueueStatus(`Черга запущена: до виконання ${pendingAtStart} ${ukPlural(pendingAtStart, 'проєкт', 'проєкти', 'проєктів')}.`, 'success');
  renderMonitoringProjectQueue();
  renderMonitoringProjectSelection();

  try {
    for (const queueItem of monitoringProjectQueue.items) {
      if (monitoringProjectQueue.stopRequested) break;
      if (queueItem.status !== 'pending') continue;
      const project = monitoringProjects.find((candidate) => candidate.id === queueItem.projectId);
      monitoringProjectQueue = monitoringQueueUtils.markQueueItemRunning(monitoringProjectQueue, queueItem.projectId);
      writeMonitoringProjectQueue();
      setMonitoringQueueStatus(`Виконується «${queueItem.name}»…`, 'idle');
      renderMonitoringProjectQueue();
      let result = { outcome: 'error', productCount: 0, reportFileName: '' };
      if (project) {
        try {
          result = await runMonitoringProject(project, { scheduled: false, queue: true }) || result;
        } catch (_error) {
          result = { outcome: 'error', productCount: 0, reportFileName: '' };
        }
      }
      monitoringProjectQueue = monitoringQueueUtils.finishQueueItem(monitoringProjectQueue, queueItem.projectId, result);
      writeMonitoringProjectQueue();
      renderMonitoringProjectQueue();
      if (isAccessBlocked()) {
        monitoringProjectQueue = monitoringQueueUtils.requestMonitoringProjectQueueStop(monitoringProjectQueue);
        writeMonitoringProjectQueue();
      }
    }
  } finally {
    monitoringProjectQueue = monitoringQueueUtils.finishMonitoringProjectQueue(monitoringProjectQueue);
    writeMonitoringProjectQueue();
    monitoringQueueRunning = false;
    const summary = monitoringQueueUtils.queueSummary(monitoringProjectQueue);
    const stopped = monitoringProjectQueue.status === 'stopped';
    let summaryFileName = '';
    let summarySaveFailed = false;
    const finishedCount = summary.completed + summary.failed + summary.cancelled;
    if (finishedCount && typeof parserApi?.autoExportMonitoringQueueSummary === 'function') {
      try {
        const report = await parserApi.autoExportMonitoringQueueSummary(monitoringProjectQueue);
        summaryFileName = String(report?.fileName || '').trim();
        monitoringProjectQueue = monitoringQueueUtils.attachQueueSummaryReport(monitoringProjectQueue, summaryFileName);
        writeMonitoringProjectQueue();
      } catch (_error) {
        summarySaveFailed = true;
      }
    }
    const detail = [
      `${summary.completed} завершено`,
      summary.failed ? `${summary.failed} з помилкою` : '',
      summary.cancelled ? `${summary.cancelled} зупинено` : '',
      `${summary.reportCount} Excel`,
      summaryFileName ? `зведення: ${summaryFileName}` : '',
    ].filter(Boolean).join(' · ');
    const warning = summary.failed || stopped || summarySaveFailed;
    const saveNote = summarySaveFailed ? ' Зведений Excel не вдалося зберегти, але окремі звіти залишилися.' : '';
    setMonitoringQueueStatus(`${stopped ? 'Чергу зупинено' : 'Чергу завершено'}: ${detail}.${saveNote}`, warning ? 'warning' : 'success');
    renderMonitoringProjectQueue();
    renderMonitoringProjectSelection();
  }
}

async function stopMonitoringProjectQueue() {
  if (!monitoringQueueRunning || !monitoringQueueUtils) return;
  monitoringProjectQueue = monitoringQueueUtils.requestMonitoringProjectQueueStop(monitoringProjectQueue);
  writeMonitoringProjectQueue();
  setMonitoringQueueStatus('Зупиняю поточний проєкт. Уже готові Excel та історія залишаться.', 'warning');
  renderMonitoringProjectQueue();
  if (multiStoreState.running) await cancelMultiStoreSearch();
}

async function retryMonitoringProjectQueueErrors() {
  if (monitoringQueueRunning || !monitoringQueueUtils) return;
  const failedIds = monitoringQueueUtils.failedQueueProjectIds(monitoringProjectQueue);
  if (!failedIds.length) return;
  monitoringQueueSelectedIds.clear();
  failedIds.forEach((projectId) => monitoringQueueSelectedIds.add(projectId));
  await startMonitoringProjectQueue(failedIds);
}

function setMonitoringQueueStatus(message, type = 'idle') {
  monitoringQueueStatus.textContent = message;
  monitoringQueueStatus.dataset.type = type;
}

async function importMonitoringProjectFile() {
  if (multiStoreState.running || monitoringQueueRunning || typeof parserApi?.importMonitoringProjects !== 'function') return;
  monitoringProjectImport.disabled = true;
  monitoringProjectTemplate.disabled = true;
  setMonitoringProjectStatus('Читаю файл і перевіряю кожен рядок…', 'idle');
  try {
    const imported = await parserApi.importMonitoringProjects();
    if (imported?.canceled) {
      setMonitoringProjectStatus('Імпорт скасовано. Збережені проєкти не змінено.', 'idle');
      return;
    }
    const projects = Array.isArray(imported?.projects) ? imported.projects : [];
    const merged = monitoringProjectUtils.mergeMonitoringProjects(monitoringProjects, projects);
    monitoringProjects = merged.projects;
    if ((merged.added || merged.updated) && !writeMonitoringProjects()) {
      throw new Error('Не вдалося записати імпортовані проєкти на цьому комп’ютері.');
    }
    renderMonitoringProjects(merged.projects.at(-1)?.id || '');
    renderMonitoringProjectImportErrors(imported?.errors || []);
    const parts = [
      merged.added ? `додано ${merged.added}` : '',
      merged.updated ? `оновлено ${merged.updated}` : '',
      merged.skipped ? `не вмістилося ${merged.skipped}` : '',
      imported?.errors?.length ? `потребують виправлення ${imported.errors.length}` : '',
    ].filter(Boolean);
    const message = parts.length ? parts.join(' · ') : 'у файлі немає придатних рядків';
    setMonitoringProjectStatus(`${imported?.fileName || 'Файл'}: ${message}.`, imported?.errors?.length ? 'warning' : 'success');
  } catch (error) {
    renderMonitoringProjectImportErrors([]);
    setMonitoringProjectStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    monitoringProjectImport.disabled = multiStoreState.running || monitoringQueueRunning;
    monitoringProjectTemplate.disabled = multiStoreState.running || monitoringQueueRunning;
  }
}

async function saveMonitoringProjectTemplate() {
  if (multiStoreState.running || monitoringQueueRunning || typeof parserApi?.saveMonitoringProjectTemplate !== 'function') return;
  monitoringProjectTemplate.disabled = true;
  try {
    const filePath = await parserApi.saveMonitoringProjectTemplate();
    setMonitoringProjectStatus(filePath ? `Шаблон збережено: ${filePath}` : 'Збереження шаблону скасовано.', filePath ? 'success' : 'idle');
  } catch (error) {
    setMonitoringProjectStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    monitoringProjectTemplate.disabled = multiStoreState.running || monitoringQueueRunning;
  }
}

function renderMonitoringProjectImportErrors(errors) {
  const items = Array.isArray(errors) ? errors.slice(0, 200) : [];
  monitoringProjectImportErrors.hidden = !items.length;
  monitoringProjectImportErrors.open = Boolean(items.length);
  monitoringProjectImportErrorCount.textContent = String(items.length);
  monitoringProjectImportErrorList.replaceChildren(...items.map((item) => {
    const row = document.createElement('li');
    row.textContent = `Рядок ${Math.max(1, Number(item?.row) || 1)}: ${String(item?.message || 'невідома помилка')}`;
    return row;
  }));
}

function renderMonitoringProjectHistory(project) {
  const history = Array.isArray(project?.runHistory) ? project.runHistory : [];
  monitoringProjectHistoryCount.textContent = String(history.length);
  monitoringProjectOpenReports.disabled = multiStoreState.running || monitoringQueueRunning
    || (!history.some((run) => run.reportFileName) && !monitoringProjectQueue?.summaryFileName);
  if (!history.length) {
    const empty = document.createElement('p');
    empty.className = 'monitor-project-history-empty';
    empty.textContent = project ? 'Проєкт ще не запускався.' : 'Спочатку оберіть збережений проєкт.';
    monitoringProjectHistoryRows.replaceChildren(empty);
    return;
  }
  const outcomeLabels = { success: 'Успішно', partial: 'Частково', cancelled: 'Зупинено', error: 'Помилка' };
  monitoringProjectHistoryRows.replaceChildren(...history.map((run) => {
    const row = document.createElement('div');
    row.className = 'monitor-project-history-row';
    const time = document.createElement('strong');
    time.textContent = formatMonitoringProjectDate(run.completedAt);
    const trigger = document.createElement('span');
    trigger.textContent = run.trigger === 'scheduled' ? 'За розкладом' : run.trigger === 'queue' ? 'Пакетна черга' : 'Вручну';
    const outcome = document.createElement('span');
    outcome.className = `is-${run.outcome}`;
    outcome.textContent = `${outcomeLabels[run.outcome] || run.outcome} · ${run.productCount} рядків`;
    const report = document.createElement('small');
    report.title = run.reportFileName || '';
    report.textContent = run.reportFileName || 'Без автоматичного Excel';
    row.append(time, trigger, outcome, report);
    return row;
  }));
}

function saveMonitoringProject() {
  if (multiStoreState.running || monitoringQueueRunning || !monitoringProjectUtils) return;
  const name = monitoringProjectName.value.trim();
  const query = multiStoreMonitorQuery.value.trim();
  const stores = selectedMonitorStores(multiStoreMonitorStorePicker);
  if (!name) return setMonitoringProjectStatus('Введіть назву проєкту.', 'error');
  if (!batchUtils.splitBrandQueries(query).length) return setMonitoringProjectStatus('Введіть хоча б одну торгову марку.', 'error');
  if (stores.length < 2) return setMonitoringProjectStatus('Оберіть щонайменше два магазини.', 'error');
  const existing = selectedMonitoringProject();
  const result = monitoringProjectUtils.upsertMonitoringProject(monitoringProjects, {
    ...existing,
    id: existing?.id,
    name,
    query,
    stores,
    mode: multiStoreMonitorMode.value,
    schedule: { kind: monitoringProjectSchedule.value, time: monitoringProjectTime.value },
  });
  if (!result.item) return setMonitoringProjectStatus(result.full ? 'Збережено максимальну кількість проєктів.' : 'Не вдалося зберегти проєкт.', 'error');
  monitoringProjects = result.projects;
  if (!writeMonitoringProjects()) return setMonitoringProjectStatus('Не вдалося записати проєкт на цьому комп’ютері.', 'error');
  renderMonitoringProjects(result.item.id);
  setMonitoringProjectStatus(`Проєкт «${result.item.name}» збережено разом із запитом, режимом і магазинами.`, 'success');
}

function applySelectedMonitoringProject() {
  const project = selectedMonitoringProject();
  if (!project) return;
  if (applyMonitoringProject(project)) {
    setMonitoringProjectStatus(`Проєкт «${project.name}» застосовано. Можна запускати моніторинг.`, 'success');
  }
}

function applyMonitoringProject(project) {
  const allowed = allowedMultiStoreIds();
  const stores = project.stores.filter((store) => allowed.includes(store));
  if (stores.length < 2) {
    setMonitoringProjectStatus('Для цього проєкту поточна ліцензія дозволяє менше двох магазинів.', 'error');
    return false;
  }
  multiStoreMonitorQuery.value = project.query;
  multiStoreMonitorMode.value = project.mode;
  renderMonitorStorePicker(multiStoreMonitorStorePicker, stores);
  saveMultiStorePreferences();
  return true;
}

async function runSelectedMonitoringProject() {
  const project = selectedMonitoringProject();
  if (project && !monitoringQueueRunning) await runMonitoringProject(project, { scheduled: false, queue: false });
}

async function runMonitoringProject(project, { scheduled = false, queue = false } = {}) {
  if (state.parsing || scheduledProjectRunning || isAccessBlocked()) return;
  scheduledProjectRunning = true;
  try {
    if (!multiStoreMonitorDialog.open) multiStoreMonitorDialog.showModal();
    if (!applyMonitoringProject(project)) {
      return recordMonitoringProjectFailure(project, { scheduled, queue });
    }
    const queries = batchUtils.splitBrandQueries(project.query);
    const stores = project.stores.filter((store) => allowedMultiStoreIds().includes(store));
    if (!queries.length || stores.length < 2 || !validateMultiStoreDemoCalls(stores, queries.length, setMultiStoreStatus)) {
      return recordMonitoringProjectFailure(project, { scheduled, queue });
    }
    const startedAt = new Date();
    monitoringProjects = monitoringProjectUtils.markMonitoringProjectStarted(monitoringProjects, project.id, startedAt);
    writeMonitoringProjects();
    renderMonitoringProjects(project.id);
    const launchType = scheduled ? 'Плановий' : queue ? 'Пакетний' : 'Ручний';
    setMonitoringProjectStatus(`${launchType} запуск проєкту «${project.name}» розпочато.`, 'success');
    const result = await runMultiStoreSearch(stores, queries, { reset: true });
    let reportFileName = '';
    let reportSaveFailed = false;
    if ((scheduled || queue) && result?.productCount > 0 && typeof parserApi?.autoExportMonitoringProject === 'function') {
      try {
        const report = await parserApi.autoExportMonitoringProject({
          projectName: project.name,
          query: multiStoreState.query,
          mode: multiStoreState.mode,
          products: multiStoreState.products,
          reports: multiStoreState.reports,
          capturedAt: multiStoreState.capturedAt,
          limited: multiStoreState.demoLimitReached,
        });
        reportFileName = String(report?.fileName || '').trim();
        if (pilotStatisticsEnabled && reportFileName && typeof parserApi?.recordPilotExport === 'function') {
          parserApi.recordPilotExport({
            mode: queue ? 'queue_project' : 'scheduled_project', stores, productCount: result.productCount,
            rowCount: result.productCount, brands: queries,
          }).catch(() => {});
        }
      } catch (_error) {
        reportSaveFailed = true;
      }
    }
    monitoringProjects = monitoringProjectUtils.markMonitoringProjectFinished(monitoringProjects, project.id, {
      outcome: result?.outcome || 'error',
      productCount: result?.productCount || 0,
      startedAt,
      completedAt: new Date(),
      trigger: scheduled ? 'scheduled' : queue ? 'queue' : 'manual',
      reportFileName,
    });
    writeMonitoringProjects();
    renderMonitoringProjects(project.id);
    if (scheduled && typeof parserApi?.notifyMonitoringProject === 'function') {
      parserApi.notifyMonitoringProject({
        projectName: project.name,
        outcome: result?.outcome || 'error',
        productCount: result?.productCount || 0,
        reportSaved: Boolean(reportFileName),
      }).catch(() => {});
    }
    if (reportSaveFailed) {
      setMonitoringProjectStatus(`Проєкт «${project.name}» завершено, але автоматичний Excel не вдалося зберегти. Результати залишилися в таблиці.`, 'warning');
    } else if (reportFileName) {
      setMonitoringProjectStatus(`Проєкт «${project.name}» завершено. Excel автоматично збережено: ${reportFileName}`, 'success');
    }
    return {
      outcome: result?.outcome || 'error',
      productCount: result?.productCount || 0,
      reportFileName,
      reportSaveFailed,
    };
  } finally {
    scheduledProjectRunning = false;
  }
}

async function recordMonitoringProjectFailure(project, { scheduled = false, queue = false } = {}) {
  const startedAt = new Date();
  monitoringProjects = monitoringProjectUtils.markMonitoringProjectStarted(monitoringProjects, project.id, startedAt);
  monitoringProjects = monitoringProjectUtils.markMonitoringProjectFinished(monitoringProjects, project.id, {
    outcome: 'error', productCount: 0, startedAt, completedAt: new Date(),
    trigger: scheduled ? 'scheduled' : queue ? 'queue' : 'manual',
  });
  writeMonitoringProjects();
  renderMonitoringProjects(project.id);
  if (scheduled && typeof parserApi?.notifyMonitoringProject === 'function') {
    await parserApi.notifyMonitoringProject({
      projectName: project.name, outcome: 'error', productCount: 0, reportSaved: false,
    }).catch(() => {});
  }
  return { outcome: 'error', productCount: 0, reportFileName: '', reportSaveFailed: false };
}

async function openMonitoringProjectReportsFolder() {
  if (typeof parserApi?.openScheduledReportsFolder !== 'function') return;
  monitoringProjectOpenReports.disabled = true;
  try {
    const result = await parserApi.openScheduledReportsFolder();
    if (!result?.opened) throw new Error(result?.error || 'Не вдалося відкрити папку звітів.');
  } catch (error) {
    setMonitoringProjectStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    renderMonitoringProjectSelection();
  }
}

function deleteMonitoringProject() {
  const project = selectedMonitoringProject();
  if (!project || multiStoreState.running || monitoringQueueRunning || !window.confirm(`Видалити проєкт «${project.name}»?`)) return;
  monitoringProjects = monitoringProjectUtils.removeMonitoringProject(monitoringProjects, project.id);
  if (!writeMonitoringProjects()) return setMonitoringProjectStatus('Не вдалося видалити проєкт на цьому комп’ютері.', 'error');
  renderMonitoringProjects();
  setMonitoringProjectStatus(`Проєкт «${project.name}» видалено.`, 'warning');
}

function selectedMonitoringProject() {
  return monitoringProjects.find((project) => project.id === monitoringProjectSelect.value) || null;
}

function startMonitoringProjectScheduler() {
  if (!monitoringProjectUtils || monitoringProjectTimer) return;
  window.setTimeout(() => checkScheduledMonitoringProjects().catch(() => {}), 2500);
  monitoringProjectTimer = window.setInterval(() => checkScheduledMonitoringProjects().catch(() => {}), 60_000);
}

async function checkScheduledMonitoringProjects() {
  if (state.parsing || scheduledProjectRunning || monitoringQueueRunning || isAccessBlocked()) return;
  const openDialog = document.querySelector('dialog[open]');
  if (openDialog && openDialog !== multiStoreMonitorDialog) return;
  const project = monitoringProjectUtils.findDueProject(monitoringProjects, new Date());
  if (!project) return;
  monitoringProjectSelect.value = project.id;
  renderMonitoringProjectSelection();
  await runMonitoringProject(project, { scheduled: true });
}

function setMonitoringProjectStatus(message, type = 'idle') {
  monitoringProjectStatus.textContent = message;
  monitoringProjectStatus.dataset.type = type;
}

function formatMonitoringProjectDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('uk-UA', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

function optionElement(value, label) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = label;
  return option;
}

function validateMultiStoreDemoCalls(stores, queryCount, setMessage) {
  if (!accessStatus.isDemo) return true;
  const callCount = multiStoreSearchUtils.totalParseCalls(stores, Array.from({ length: queryCount }));
  const maximum = Math.max(1, Number(accessStatus.maxBrands) || 3);
  if (callCount <= maximum) return true;
  setMessage(`Демо дозволяє до ${maximum} звернень до магазинів за один запуск. Зараз: ${stores.length} × ${queryCount} = ${callCount}. Зменште кількість магазинів або марок.`, 'error');
  return false;
}

function openBarcodeMonitor() {
  if (!crossStoreBarcodeUtils || !multiStoreSearchUtils || typeof parserApi?.exportCrossStoreBarcode !== 'function') {
    setStatus('Міжмагазинний пошук за штрихкодом недоступний у цій збірці.', 'error');
    return;
  }
  const allowed = allowedMultiStoreIds();
  const defaults = ['makeup', 'eva', 'notino'].filter((store) => allowed.includes(store));
  const preference = readMonitorPreference(BARCODE_STORE_PREFERENCE_KEY, defaults.length ? defaults : allowed);
  const selected = multiStoreSearchUtils.normalizeStoreSelection(preference.stores, allowed, { required: ['makeup'] });
  renderMonitorStorePicker(barcodeMonitorStorePicker, selected, { required: ['makeup'] });
  barcodeMonitorMode.value = preference.mode;
  const currentBarcode = crossStoreBarcodeUtils.normalizeBarcode(brandInput.value);
  if (currentBarcode) barcodeMonitorQuery.value = currentBarcode;
  renderCrossStoreBarcodeResults();
  barcodeMonitorDialog.showModal();
  barcodeMonitorQuery.focus();
  barcodeMonitorQuery.select();
}

async function startCrossStoreBarcodeSearch() {
  if (!parserAvailable || !crossStoreBarcodeUtils || !multiStoreSearchUtils || state.parsing) return;
  const barcode = crossStoreBarcodeUtils.normalizeBarcode(barcodeMonitorQuery.value);
  if (!barcode) {
    setBarcodeMonitorStatus('Штрихкод має містити 8, 12, 13 або 14 цифр і правильну контрольну цифру.', 'error');
    barcodeMonitorQuery.focus();
    return;
  }
  if (!allowedMultiStoreIds().includes('makeup')) {
    setBarcodeMonitorStatus('Для точного старту ліцензія має містити модуль MAKEUP.', 'error');
    return;
  }
  const selected = selectedMonitorStores(barcodeMonitorStorePicker, { required: ['makeup'] });
  let stores = ['makeup', ...selected.filter((store) => store !== 'makeup')];
  if (!stores.includes('makeup')) {
    setBarcodeMonitorStatus('Для точного старту потрібен модуль MAKEUP: саме він підтверджує EAN/GTIN у картці товару.', 'error');
    return;
  }
  if (!stores.length) {
    setBarcodeMonitorStatus('Оберіть хоча б один магазин.', 'error');
    return;
  }
  if (!validateMultiStoreDemoCalls(stores, 1, setBarcodeMonitorStatus)) return;
  saveBarcodeMonitorPreferences();
  await runCrossStoreBarcodeSearch(barcode, stores, { reset: true });
}

async function retryCrossStoreBarcodeErrors() {
  if (state.parsing || !crossBarcodeState.barcode || !crossBarcodeState.selectedStores.length) return;
  const failed = multiStoreSearchUtils.failedStoreIds(crossBarcodeState.reports);
  const stores = crossBarcodeState.reference
    ? failed
    : crossBarcodeState.selectedStores;
  if (!stores.length) return setBarcodeMonitorStatus('Немає магазинів із помилками для повторної перевірки.', 'idle');
  if (!validateMultiStoreDemoCalls(stores, 1, setBarcodeMonitorStatus)) return;
  await runCrossStoreBarcodeSearch(crossBarcodeState.barcode, stores, { reset: false });
}

async function runCrossStoreBarcodeSearch(barcode, requestedStores, { reset }) {
  const stores = ['makeup', ...requestedStores.filter((store) => store !== 'makeup')]
    .filter((store, index, values) => values.indexOf(store) === index)
    .filter((store) => reset || !crossBarcodeState.reference || requestedStores.includes(store));

  let searchAccess = { allowed: true, token: '', status: accessStatus };
  if (typeof parserApi?.beginSearchAccess === 'function') {
    searchAccess = await parserApi.beginSearchAccess('makeup', stores.length).catch(() => null);
    if (searchAccess?.status) updateAccessUi(searchAccess.status);
  }
  if (!searchAccess?.allowed) {
    setBarcodeMonitorStatus(accessDeniedMessage(searchAccess?.reason, searchAccess?.status), 'error');
    return;
  }

  const accessToken = String(searchAccess.token || '');
  const selectedStores = reset ? stores : crossBarcodeState.selectedStores;
  if (reset) {
    Object.assign(crossBarcodeState, {
      barcode, reference: null, searchQuery: '', products: [],
      reports: selectedStores.map((store) => ({
        store, storeLabel: storeName(store), status: 'pending', statusLabel: 'Очікує перевірки', matchCount: 0,
      })),
      capturedAt: new Date().toISOString(), selectedStores, mode: barcodeMonitorMode.value,
    });
  } else {
    for (const store of stores) {
      updateCrossStoreReport({ store, storeLabel: storeName(store), status: 'pending', statusLabel: 'Очікує повторної перевірки', matchCount: 0 });
    }
  }
  Object.assign(crossBarcodeState, { running: true, cancelled: false, currentStore: stores[0] || '' });
  state.parsing = true;
  state.cancelRequested = false;
  pendingStore = null;
  setControlsBusy(true);
  setBarcodeMonitorBusy(true);
  renderCrossStoreBarcodeResults();
  setBarcodeMonitorStatus('MAKEUP · підтверджую точний штрихкод у картці товару…', 'loading');
  const pilotStartedAt = Date.now();

  try {
    for (const store of stores) {
      if (crossBarcodeState.cancelled) break;
      crossBarcodeState.currentStore = store;
      const isExactSource = store === 'makeup';
      if (!isExactSource && !crossBarcodeState.reference) break;
      const query = isExactSource ? barcode : crossBarcodeState.searchQuery;
      updateCrossStoreReport({
        store, storeLabel: storeName(store), query, status: 'loading',
        statusLabel: isExactSource ? 'Підтверджую штрихкод…' : 'Шукаю за назвою…', matchCount: 0,
      });
      const startedAt = Date.now();
      let selected = [];
      let outcome = 'error';
      let errorCode = 'search_error';
      try {
        const detailOptions = multiStoreSearchUtils.searchOptions(store, crossBarcodeState.mode, { barcodeReference: true });
        const result = await parserApi.parseBrand(store, query, {
          accessToken,
          productSearch: !isExactSource,
          productSearchBrand: isExactSource ? '' : crossBarcodeState.reference?.brand || '',
          ...detailOptions,
        });
        if (crossBarcodeState.cancelled || result?.cancelled) break;
        if (isExactSource) {
          const reference = (result.products || []).find((product) => (
            crossStoreBarcodeUtils.normalizeBarcode(product.barcode) === barcode
          ));
          if (!reference) throw new Error(`MAKEUP не підтвердив штрихкод ${barcode} у картці доступного товару.`);
          crossBarcodeState.reference = reference;
          crossBarcodeState.searchQuery = crossStoreBarcodeUtils.buildProductSearchQuery(reference);
          if (!crossBarcodeState.searchQuery) throw new Error('Не вдалося сформувати назву товару для інших магазинів.');
          selected = crossStoreBarcodeUtils.selectCandidateMatches(reference, result.products, {
            store, storeLabel: storeName(store), minimumScore: 0.99, limit: 20,
          }).filter((product) => product.matchType === 'exact_barcode');
        } else {
          selected = crossStoreBarcodeUtils.selectCandidateMatches(
            crossBarcodeState.reference,
            result.products,
            { store, storeLabel: storeName(store), minimumScore: 0.4, limit: 8 },
          );
        }
        crossBarcodeState.products = (reset
          ? multiStoreSearchUtils.replaceStoreProducts
          : multiStoreSearchUtils.mergeStoreProducts)(
          crossBarcodeState.products, store, selected, storeName(store),
        );
        outcome = 'success';
        errorCode = '';
        updateCrossStoreReport({
          store, storeLabel: storeName(store), query,
          status: selected.length ? 'success' : 'empty',
          statusLabel: isExactSource
            ? `${selected.length} ${ukPlural(selected.length, 'точний збіг', 'точні збіги', 'точних збігів')}`
            : selected.length
              ? `${selected.length} ${ukPlural(selected.length, 'неточний збіг', 'неточні збіги', 'неточних збігів')}`
              : 'Схожих доступних товарів не знайдено',
          matchCount: selected.length,
        });
      } catch (error) {
        errorCode = classifyTelemetryError(error);
        updateCrossStoreReport({
          store, storeLabel: storeName(store), query, status: 'error',
          statusLabel: batchUtils.cleanParserError(error), matchCount: 0,
        });
        if (isExactSource) throw error;
      } finally {
        parserApi.reportSearchTelemetry?.({
          store,
          outcome: crossBarcodeState.cancelled ? 'cancelled' : outcome,
          durationMs: Date.now() - startedAt,
          productCount: selected.length,
          errorCode: crossBarcodeState.cancelled ? 'user_cancelled' : errorCode,
        }).catch(() => {});
      }
      renderCrossStoreBarcodeResults();
    }

    if (crossBarcodeState.cancelled) {
      setBarcodeMonitorStatus(`Пошук зупинено. Збережено ${crossBarcodeState.products.length} рядків — їх уже можна експортувати.`, 'warning');
    } else {
      const exact = crossBarcodeState.products.filter((product) => product.matchType === 'exact_barcode').length;
      const probable = crossBarcodeState.products.length - exact;
      const failedStores = crossBarcodeState.reports
        .filter((report) => report.status === 'error')
        .map((report) => report.storeLabel || storeName(report.store));
      const demoNote = accessStatus.isDemo
        ? ` У цьому запуску перевірено ${stores.length} ${ukPlural(stores.length, 'магазин', 'магазини', 'магазинів')}.`
        : '';
      const matchSummary = `${exact} ${ukPlural(exact, 'точний збіг', 'точні збіги', 'точних збігів')} і ${probable} ${ukPlural(probable, 'неточний збіг', 'неточні збіги', 'неточних збігів')}`;
      const failureNote = failedStores.length ? ` Не вдалося перевірити: ${failedStores.join(', ')}.` : '';
      setBarcodeMonitorStatus(
        `${failedStores.length ? 'Завершено з помилками' : 'Готово'}: ${matchSummary}.${failureNote}${demoNote}`,
        failedStores.length ? 'warning' : 'success',
      );
    }
  } catch (error) {
    if (!crossBarcodeState.cancelled) setBarcodeMonitorStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    await parserApi.clearRecovery?.().catch(() => {});
    if (accessToken && typeof parserApi?.finishSearchAccess === 'function') {
      const finished = await parserApi.finishSearchAccess(accessToken).catch(() => null);
      if (finished?.status) updateAccessUi(finished.status);
    }
    if (pilotStatisticsEnabled && typeof parserApi?.recordPilotSearch === 'function') {
      const reports = crossBarcodeState.reports.filter((report) => stores.includes(report.store));
      const hasResult = reports.some((report) => ['success', 'empty', 'partial'].includes(report.status));
      const hasError = reports.some((report) => ['error', 'partial', 'pending'].includes(report.status));
      const outcome = crossBarcodeState.cancelled
        ? 'cancelled'
        : hasResult && hasError ? 'partial' : hasResult ? 'success' : 'error';
      const products = crossBarcodeState.products.filter((product) => stores.includes(product.store));
      parserApi.recordPilotSearch({
        mode: 'barcode',
        stores,
        outcome,
        durationMs: Date.now() - pilotStartedAt,
        productCount: products.length,
        errorCode: hasError ? 'store_search_error' : '',
        brands: [{
          query: barcode,
          brand: crossBarcodeState.reference?.brand || barcode,
          outcome,
          productCount: products.length,
        }],
      }).catch(() => {});
    }
    crossBarcodeState.running = false;
    crossBarcodeState.currentStore = '';
    state.parsing = false;
    state.cancelRequested = false;
    setControlsBusy(false);
    setBarcodeMonitorBusy(false);
    renderCrossStoreBarcodeResults();
  }
}

async function cancelCrossStoreBarcodeSearch() {
  if (!crossBarcodeState.running) return;
  crossBarcodeState.cancelled = true;
  state.cancelRequested = true;
  barcodeMonitorCancel.disabled = true;
  cancelButton.disabled = true;
  setBarcodeMonitorStatus('Зупиняю поточний магазин і зберігаю вже знайдені рядки…', 'loading');
  await parserApi.cancel().catch(() => {});
}

async function exportCrossStoreBarcodeResults() {
  if (!crossBarcodeState.products.length || typeof parserApi?.exportCrossStoreBarcode !== 'function') return;
  barcodeMonitorExport.disabled = true;
  setBarcodeMonitorStatus('Готую Excel із поясненням точності кожного збігу…', 'loading');
  try {
    const filePath = await parserApi.exportCrossStoreBarcode({
      barcode: crossBarcodeState.barcode,
      reference: crossBarcodeState.reference,
      products: crossBarcodeState.products,
      reports: crossBarcodeState.reports,
      capturedAt: crossBarcodeState.capturedAt,
    });
    if (pilotStatisticsEnabled && filePath && typeof parserApi?.recordPilotExport === 'function') {
      parserApi.recordPilotExport({
        mode: 'barcode',
        stores: crossBarcodeState.selectedStores,
        productCount: crossBarcodeState.products.length,
        rowCount: crossBarcodeState.products.length,
        brands: [crossBarcodeState.reference?.brand || crossBarcodeState.barcode],
      }).catch(() => {});
    }
    setBarcodeMonitorStatus(filePath ? `Excel збережено: ${filePath}` : 'Збереження скасовано.', filePath ? 'success' : 'idle');
  } catch (error) {
    setBarcodeMonitorStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    barcodeMonitorExport.disabled = crossBarcodeState.running || !crossBarcodeState.products.length;
  }
}

function updateCrossStoreReport(report) {
  const index = crossBarcodeState.reports.findIndex((item) => item.store === report.store);
  if (index >= 0) crossBarcodeState.reports[index] = report;
  else crossBarcodeState.reports.push(report);
  renderCrossStoreBarcodeResults();
}

function renderCrossStoreBarcodeResults() {
  const reference = crossBarcodeState.reference;
  barcodeMonitorReference.hidden = !reference;
  barcodeMonitorReference.replaceChildren();
  if (reference) {
    const title = document.createElement('strong');
    title.textContent = `${reference.brand || ''} ${reference.name || ''}`.replace(/\s+/g, ' ').trim();
    const detail = document.createElement('span');
    detail.textContent = [reference.variant, crossBarcodeState.barcode, `Пошук в інших магазинах: ${crossBarcodeState.searchQuery}`].filter(Boolean).join(' · ');
    barcodeMonitorReference.append(title, detail);
  }

  barcodeMonitorStores.hidden = !crossBarcodeState.reports.length;
  barcodeMonitorStores.replaceChildren(...crossBarcodeState.reports.map((report) => {
    const item = document.createElement('div');
    item.className = `barcode-monitor-store is-${report.status || 'idle'}`;
    const title = document.createElement('strong');
    title.textContent = report.storeLabel || storeName(report.store);
    const detail = document.createElement('small');
    detail.textContent = report.statusLabel || '';
    item.append(title, detail);
    return item;
  }));

  barcodeMonitorRows.replaceChildren(...crossBarcodeState.products.map((product) => {
    const row = document.createElement('tr');
    const storeCell = document.createElement('td');
    storeCell.textContent = product.storeLabel || storeName(product.store);
    const matchCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `barcode-match-badge ${product.matchType === 'exact_barcode' ? 'is-exact' : 'is-probable'}`;
    badge.textContent = product.matchLabel || 'Неточно: знайдено за назвою';
    const score = document.createElement('small');
    score.textContent = `${Math.round((Number(product.matchScore) || 0) * 100)}% схожості`;
    matchCell.append(badge, score);
    const productCell = document.createElement('td');
    const link = document.createElement('a');
    link.href = product.url || '#';
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.textContent = product.name || 'Товар';
    const productDetail = document.createElement('small');
    productDetail.textContent = [product.brand, product.barcode].filter(Boolean).join(' · ');
    productCell.append(link, productDetail);
    const variantCell = document.createElement('td');
    variantCell.textContent = [product.variant, product.seller].filter(Boolean).join(' · ') || '—';
    const current = [product.priceWithDiscount, product.priceWithoutDiscount, product.currentPrice]
      .find((value) => value !== null && value !== undefined && String(value).trim() !== '');
    row.append(storeCell, matchCell, productCell, variantCell, priceCell(current), priceCell(product.priceWithoutDiscount));
    return row;
  }));
  barcodeMonitorTableWrap.hidden = !crossBarcodeState.products.length;
  barcodeMonitorEmpty.hidden = Boolean(crossBarcodeState.products.length || crossBarcodeState.running || crossBarcodeState.reports.length);
  barcodeMonitorExport.disabled = crossBarcodeState.running || !crossBarcodeState.products.length;
  barcodeMonitorRetry.hidden = crossBarcodeState.running
    || !(multiStoreSearchUtils?.failedStoreIds(crossBarcodeState.reports).length);
}

function setBarcodeMonitorBusy(busy) {
  barcodeMonitorQuery.disabled = busy;
  barcodeMonitorMode.disabled = busy;
  barcodeMonitorStorePicker.querySelectorAll('input').forEach((input) => { input.disabled = busy || input.value === 'makeup'; });
  barcodeMonitorStart.hidden = busy;
  barcodeMonitorStart.disabled = busy || isAccessBlocked();
  barcodeMonitorCancel.hidden = !busy;
  barcodeMonitorCancel.disabled = false;
  barcodeMonitorClose.disabled = busy;
  barcodeMonitorRetry.disabled = busy;
  barcodeMonitorDialog.querySelectorAll('form[method="dialog"] button').forEach((button) => { button.disabled = busy; });
  barcodeMonitorSpinner.hidden = !busy;
}

function setBarcodeMonitorStatus(message, type = 'idle') {
  barcodeMonitorStatus.textContent = message;
  barcodeMonitorStatus.dataset.type = type;
}

function openMultiStoreMonitor() {
  if (!multiStoreSearchUtils || typeof parserApi?.exportMultiStoreLive !== 'function') {
    setStatus('Багатомагазинний моніторинг недоступний у цій збірці.', 'error');
    return;
  }
  const allowed = allowedMultiStoreIds();
  const defaults = ['eva', 'makeup', 'notino'].filter((store) => allowed.includes(store));
  const preference = readMonitorPreference(MULTI_STORE_PREFERENCE_KEY, defaults.length ? defaults : allowed.slice(0, 2));
  const selected = multiStoreSearchUtils.normalizeStoreSelection(preference.stores, allowed);
  renderMonitorStorePicker(multiStoreMonitorStorePicker, selected);
  multiStoreMonitorMode.value = preference.mode;
  if (!multiStoreMonitorQuery.value.trim() && brandInput.value.trim() && !looksLikeBarcodeInput(brandInput.value)) {
    multiStoreMonitorQuery.value = brandInput.value;
  }
  renderMultiStoreResults();
  renderMonitoringProjects(monitoringProjectSelect.value);
  if (!multiStoreMonitorDialog.open) multiStoreMonitorDialog.showModal();
  multiStoreMonitorQuery.focus();
  multiStoreMonitorQuery.select();
}

async function startMultiStoreSearch() {
  if (!parserAvailable || !multiStoreSearchUtils || state.parsing || monitoringQueueRunning) return;
  const queries = batchUtils.splitBrandQueries(multiStoreMonitorQuery.value);
  if (!queries.length) {
    setMultiStoreStatus('Введіть одну або кілька торгових марок.', 'error');
    multiStoreMonitorQuery.focus();
    return;
  }
  const stores = selectedMonitorStores(multiStoreMonitorStorePicker);
  if (stores.length < 2) {
    setMultiStoreStatus('Оберіть щонайменше два магазини.', 'error');
    return;
  }
  if (!validateMultiStoreDemoCalls(stores, queries.length, setMultiStoreStatus)) return;
  saveMultiStorePreferences();
  await runMultiStoreSearch(stores, queries, { reset: true });
}

async function retryMultiStoreErrors() {
  if (state.parsing || monitoringQueueRunning || !multiStoreState.queries.length) return;
  const stores = multiStoreSearchUtils.failedStoreIds(multiStoreState.reports);
  if (!stores.length) return setMultiStoreStatus('Немає магазинів із помилками для повторної перевірки.', 'idle');
  if (!validateMultiStoreDemoCalls(stores, multiStoreState.queries.length, setMultiStoreStatus)) return;
  await runMultiStoreSearch(stores, multiStoreState.queries, { reset: false });
}

async function runMultiStoreSearch(stores, queries, { reset }) {
  const parseCalls = multiStoreSearchUtils.totalParseCalls(stores, queries);
  let searchAccess = { allowed: true, token: '', status: accessStatus };
  if (typeof parserApi?.beginSearchAccess === 'function') {
    searchAccess = await parserApi.beginSearchAccess(stores[0], parseCalls).catch(() => null);
    if (searchAccess?.status) updateAccessUi(searchAccess.status);
  }
  if (!searchAccess?.allowed) {
    setMultiStoreStatus(accessDeniedMessage(searchAccess?.reason, searchAccess?.status), 'error');
    return { outcome: 'error', productCount: 0 };
  }
  const accessToken = String(searchAccess.token || '');
  if (reset) {
    Object.assign(multiStoreState, {
      query: multiStoreMonitorQuery.value.trim(), queries: [...queries], mode: multiStoreMonitorMode.value,
      selectedStores: [...stores], products: [], capturedAt: new Date().toISOString(),
      demoLimitReached: false,
      reports: stores.map((store) => ({
        store, storeLabel: storeName(store), status: 'pending', statusLabel: 'Очікує перевірки',
        productCount: 0, failureCount: 0,
      })),
    });
  } else {
    for (const store of stores) {
      updateMultiStoreReport({
        store, storeLabel: storeName(store), status: 'pending', statusLabel: 'Очікує повторної перевірки',
        productCount: 0, failureCount: 0,
      });
    }
  }
  Object.assign(multiStoreState, { running: true, cancelled: false, currentStore: stores[0] || '' });
  state.parsing = true;
  state.cancelRequested = false;
  pendingStore = null;
  setControlsBusy(true);
  setMultiStoreBusy(true);
  renderMultiStoreResults();
  setMultiStoreStatus(`Починаю перевірку: ${stores.map(storeName).join(', ')}…`, 'loading');
  const pilotStartedAt = Date.now();

  try {
    for (const store of stores) {
      if (multiStoreState.cancelled) break;
      multiStoreState.currentStore = store;
      updateMultiStoreReport({
        store, storeLabel: storeName(store), status: 'loading', statusLabel: 'Завантажую каталог…',
        productCount: 0, failureCount: 0,
      });
      const startedAt = Date.now();
      let storeProducts = [];
      let outcome = 'error';
      let errorCode = 'search_error';
      try {
        const detailOptions = multiStoreSearchUtils.searchOptions(store, multiStoreState.mode);
        const result = await batchUtils.runBrandBatch(
          queries,
          async (query) => {
            const result = await parserApi.parseBrand(store, query, {
              accessToken,
              ...detailOptions,
              previousProducts: storeProducts,
              recoveryQuery: multiStoreState.query,
            });
            if (result?.demoLimitReached) multiStoreState.demoLimitReached = true;
            return result;
          },
          {
            shouldStop: () => multiStoreState.cancelled,
            onStart: ({ query, index, total }) => {
              setMultiStoreStatus(`${storeName(store)} · марка ${index + 1} із ${total} · «${query}»…`, 'loading');
            },
            onSuccess: ({ products }) => {
              storeProducts = products;
              multiStoreState.products = (reset
                ? multiStoreSearchUtils.replaceStoreProducts
                : multiStoreSearchUtils.mergeStoreProducts)(
                multiStoreState.products, store, storeProducts, storeName(store),
              );
              renderMultiStoreResults();
            },
          },
        );
        storeProducts = result.products;
        if (multiStoreState.cancelled || result.stopped) {
          updateMultiStoreReport({
            store, storeLabel: storeName(store), status: storeProducts.length ? 'partial' : 'stopped',
            statusLabel: `Зупинено · зібрано ${formatProductCount(storeProducts.length, store)}`,
            productCount: storeProducts.length, failureCount: result.failures.length,
          });
          outcome = 'cancelled';
          errorCode = 'user_cancelled';
          break;
        }
        multiStoreState.products = (reset
          ? multiStoreSearchUtils.replaceStoreProducts
          : multiStoreSearchUtils.mergeStoreProducts)(
          multiStoreState.products, store, storeProducts, storeName(store),
        );
        const status = result.failures.length
          ? (result.successes.length ? 'partial' : 'error')
          : (storeProducts.length ? 'success' : 'empty');
        const failedNames = result.failures.slice(0, 2).map((item) => item.query).join(', ');
        const statusLabel = result.failures.length
          ? result.successes.length
            ? `${formatProductCount(storeProducts.length, store)} · не оброблено: ${failedNames}`
            : result.failures[0]?.message || 'Не вдалося завантажити каталог'
          : storeProducts.length ? `Готово · ${formatProductCount(storeProducts.length, store)}` : 'Доступних товарів не знайдено';
        updateMultiStoreReport({
          store, storeLabel: storeName(store), status, statusLabel,
          productCount: storeProducts.length, failureCount: result.failures.length,
        });
        outcome = status === 'error' ? 'error' : 'success';
        errorCode = result.failures.length ? classifyTelemetryError(result.failures[0]?.message) : '';
      } catch (error) {
        errorCode = classifyTelemetryError(error);
        const retainedCount = multiStoreState.products.filter((product) => product.store === store).length;
        updateMultiStoreReport({
          store, storeLabel: storeName(store), status: 'error', statusLabel: batchUtils.cleanParserError(error),
          productCount: retainedCount, failureCount: queries.length,
        });
      } finally {
        parserApi.reportSearchTelemetry?.({
          store,
          outcome: multiStoreState.cancelled ? 'cancelled' : outcome,
          durationMs: Date.now() - startedAt,
          productCount: storeProducts.length,
          errorCode: multiStoreState.cancelled ? 'user_cancelled' : errorCode,
        }).catch(() => {});
      }
      renderMultiStoreResults();
    }

    if (multiStoreState.cancelled) {
      setMultiStoreStatus(`Пошук зупинено. Збережено ${multiStoreState.products.length} рядків — їх можна експортувати.`, 'warning');
    } else {
      const failed = multiStoreSearchUtils.failedStoreIds(multiStoreState.reports);
      const pending = multiStoreState.reports.filter((report) => report.status === 'pending').map((report) => report.storeLabel);
      const problemStores = [...new Set([...failed.map(storeName), ...pending])];
      const prefix = problemStores.length ? 'Завершено з помилками' : 'Готово';
      const problemNote = problemStores.length ? ` Не вдалося повністю перевірити: ${problemStores.join(', ')}.` : '';
      const limitNote = multiStoreState.demoLimitReached
        ? ` Демо-ліміт: показано не більше ${accessStatus.maxResults || 1000} рядків.` : '';
      setMultiStoreStatus(
        `${prefix}: ${multiStoreState.products.length} ${ukPlural(multiStoreState.products.length, 'рядок', 'рядки', 'рядків')}.${problemNote}${limitNote}`,
        problemStores.length || multiStoreState.demoLimitReached ? 'warning' : 'success',
      );
    }
  } catch (error) {
    if (!multiStoreState.cancelled) setMultiStoreStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    if (!multiStoreState.cancelled) await parserApi.clearRecovery?.().catch(() => {});
    if (accessToken && typeof parserApi?.finishSearchAccess === 'function') {
      const finished = await parserApi.finishSearchAccess(accessToken).catch(() => null);
      if (finished?.status) updateAccessUi(finished.status);
    }
    if (pilotStatisticsEnabled && typeof parserApi?.recordPilotSearch === 'function') {
      const reports = multiStoreState.reports.filter((report) => stores.includes(report.store));
      const hasResult = reports.some((report) => ['success', 'empty', 'partial'].includes(report.status));
      const hasError = reports.some((report) => ['error', 'partial', 'pending'].includes(report.status));
      const outcome = multiStoreState.cancelled
        ? 'cancelled'
        : hasResult && hasError ? 'partial' : hasResult ? 'success' : 'error';
      const products = multiStoreState.products.filter((product) => stores.includes(product.store));
      parserApi.recordPilotSearch({
        mode: 'multi_store',
        stores,
        outcome,
        durationMs: Date.now() - pilotStartedAt,
        productCount: products.length,
        errorCode: hasError ? 'store_search_error' : '',
        brands: queries.map((query) => {
          const brandProducts = products.filter((product) => normalizeGuideText(product.brand) === normalizeGuideText(query));
          return { query, brand: brandProducts[0]?.brand || query, outcome, productCount: brandProducts.length };
        }),
      }).catch(() => {});
    }
    multiStoreState.running = false;
    multiStoreState.currentStore = '';
    state.parsing = false;
    state.cancelRequested = false;
    setControlsBusy(false);
    setMultiStoreBusy(false);
    renderMultiStoreResults();
  }
  const completedReports = multiStoreState.reports.filter((report) => stores.includes(report.store));
  const hasCompleted = completedReports.some((report) => ['success', 'empty', 'partial'].includes(report.status));
  const hasProblems = completedReports.some((report) => ['error', 'partial', 'pending', 'stopped'].includes(report.status));
  return {
    outcome: multiStoreState.cancelled ? 'cancelled' : hasCompleted && hasProblems ? 'partial' : hasCompleted ? 'success' : 'error',
    productCount: multiStoreState.products.filter((product) => stores.includes(product.store)).length,
  };
}

async function cancelMultiStoreSearch() {
  if (!multiStoreState.running) return;
  multiStoreState.cancelled = true;
  state.cancelRequested = true;
  multiStoreMonitorCancel.disabled = true;
  cancelButton.disabled = true;
  setMultiStoreStatus('Зупиняю поточний магазин і зберігаю вже знайдені рядки…', 'loading');
  await parserApi.cancel().catch(() => {});
}

async function exportMultiStoreResults() {
  if (!multiStoreState.products.length || typeof parserApi?.exportMultiStoreLive !== 'function') return;
  multiStoreMonitorExport.disabled = true;
  setMultiStoreStatus('Готую спільний Excel із джерелами та станом магазинів…', 'loading');
  try {
    const filePath = await parserApi.exportMultiStoreLive({
      query: multiStoreState.query,
      mode: multiStoreState.mode,
      products: multiStoreState.products,
      reports: multiStoreState.reports,
      capturedAt: multiStoreState.capturedAt,
      limited: multiStoreState.demoLimitReached,
    });
    if (pilotStatisticsEnabled && filePath && typeof parserApi?.recordPilotExport === 'function') {
      parserApi.recordPilotExport({
        mode: 'multi_store',
        stores: multiStoreState.selectedStores,
        productCount: multiStoreState.products.length,
        rowCount: multiStoreState.products.length,
        brands: multiStoreState.queries,
      }).catch(() => {});
    }
    setMultiStoreStatus(filePath ? `Excel збережено: ${filePath}` : 'Збереження скасовано.', filePath ? 'success' : 'idle');
  } catch (error) {
    setMultiStoreStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    multiStoreMonitorExport.disabled = multiStoreState.running || !multiStoreState.products.length;
  }
}

function updateMultiStoreReport(report) {
  const index = multiStoreState.reports.findIndex((item) => item.store === report.store);
  if (index >= 0) multiStoreState.reports[index] = report;
  else multiStoreState.reports.push(report);
  renderMultiStoreResults();
}

function renderMultiStoreResults() {
  multiStoreMonitorStores.hidden = !multiStoreState.reports.length;
  multiStoreMonitorStores.replaceChildren(...multiStoreState.reports.map((report) => {
    const item = document.createElement('div');
    item.className = `barcode-monitor-store is-${report.status || 'idle'}`;
    const title = document.createElement('strong');
    title.textContent = report.storeLabel || storeName(report.store);
    const detail = document.createElement('small');
    detail.textContent = report.statusLabel || '';
    item.append(title, detail);
    return item;
  }));
  multiStoreMonitorRows.replaceChildren(...multiStoreState.products.map((product) => {
    const row = document.createElement('tr');
    const storeCell = textCell(product.storeLabel || storeName(product.store));
    const productCell = document.createElement('td');
    const link = document.createElement('a');
    link.href = product.url || '#';
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.textContent = product.name || 'Товар';
    productCell.append(link);
    if (product.barcode) {
      const code = document.createElement('small');
      code.textContent = product.barcode;
      productCell.append(code);
    }
    const variantCell = textCell([product.variant, product.seller].filter(Boolean).join(' · ') || '—');
    const current = [product.priceWithDiscount, product.priceWithoutDiscount, product.currentPrice]
      .find((value) => value !== null && value !== undefined && String(value).trim() !== '');
    row.append(storeCell, productCell, textCell(product.brand), variantCell, priceCell(current), priceCell(product.priceWithoutDiscount));
    return row;
  }));
  multiStoreMonitorTableWrap.hidden = !multiStoreState.products.length;
  multiStoreMonitorEmpty.hidden = Boolean(multiStoreState.products.length || multiStoreState.running || multiStoreState.reports.length);
  multiStoreMonitorExport.disabled = multiStoreState.running || !multiStoreState.products.length;
  multiStoreMonitorRetry.hidden = multiStoreState.running
    || !(multiStoreSearchUtils?.failedStoreIds(multiStoreState.reports).length);
}

function setMultiStoreBusy(busy) {
  const locked = busy || monitoringQueueRunning;
  multiStoreMonitorQuery.disabled = locked;
  multiStoreMonitorMode.disabled = locked;
  monitoringProjectSelect.disabled = locked;
  monitoringProjectName.disabled = locked;
  monitoringProjectSchedule.disabled = locked;
  monitoringProjectTime.disabled = locked;
  monitoringProjectLoad.disabled = locked || !selectedMonitoringProject();
  monitoringProjectSave.disabled = locked;
  monitoringProjectRun.disabled = locked || !selectedMonitoringProject() || isAccessBlocked();
  monitoringProjectDelete.disabled = locked || !selectedMonitoringProject();
  monitoringProjectOpenReports.disabled = locked
    || (!selectedMonitoringProject()?.runHistory?.some((run) => run.reportFileName)
      && !monitoringProjectQueue?.summaryFileName);
  multiStoreMonitorStorePicker.querySelectorAll('input').forEach((input) => { input.disabled = locked; });
  multiStoreMonitorStart.hidden = busy;
  multiStoreMonitorStart.disabled = locked || isAccessBlocked();
  multiStoreMonitorCancel.hidden = !busy;
  multiStoreMonitorCancel.disabled = false;
  multiStoreMonitorClose.disabled = busy;
  multiStoreMonitorRetry.disabled = busy;
  multiStoreMonitorDialog.querySelectorAll('form[method="dialog"] button').forEach((button) => { button.disabled = busy; });
  multiStoreMonitorSpinner.hidden = !busy;
  if (!busy) {
    renderMonitoringProjectSelection();
    renderMonitoringProjectQueue();
  }
}

function setMultiStoreStatus(message, type = 'idle') {
  multiStoreMonitorStatus.textContent = message;
  multiStoreMonitorStatus.dataset.type = type;
}

function classifyTelemetryError(value) {
  const message = String(value?.message || value || '').toLocaleLowerCase('uk-UA');
  if (/скас|зупин|cancel/.test(message)) return 'cancelled';
  if (/каталог не завантаж|catalog/.test(message)) return 'catalog_unavailable';
  if (/не знайден|нічого не знайден|no products/.test(message)) return 'no_results';
  if (/timeout|час очікування|надто довго/.test(message)) return 'timeout';
  if (/network|мереж|err_connection|err_name|err_internet/.test(message)) return 'network_error';
  if (/доступ|ліценз|license/.test(message)) return 'access_error';
  return 'search_error';
}

async function startParsing() {
  if (!parserAvailable) return showLaunchHint();
  const queries = batchUtils.splitBrandQueries(brandInput.value);
  if (!queries.length) {
    setStatus('Введіть одну або кілька торгових марок', 'error');
    brandInput.focus();
    return;
  }
  if (state.parsing) return;

  let searchAccess = { allowed: true, token: '', status: accessStatus };
  if (typeof parserApi?.beginSearchAccess === 'function') {
    try {
      searchAccess = await parserApi.beginSearchAccess(state.store, queries.length);
      if (searchAccess?.status) updateAccessUi(searchAccess.status);
    } catch (_error) {
      setStatus('Не вдалося перевірити доступ. Перезапустіть програму.', 'error');
      return;
    }
  }
  if (!searchAccess?.allowed) {
    setStatus(accessDeniedMessage(searchAccess?.reason, searchAccess?.status), 'error');
    return;
  }
  const accessToken = String(searchAccess.token || '');

  hideSuggestions();
  clearResults();
  state.parsing = true;
  state.cancelRequested = false;
  state.batch = { index: 0, total: queries.length, query: queries[0] };
  pendingStore = null;
  setControlsBusy(true);
  const requestedStore = state.store;
  const telemetryStartedAt = Date.now();
  let telemetryOutcome = 'error';
  let telemetryErrorCode = 'search_error';
  let pilotOutcome = 'error';
  let pilotBrandResults = queries.map((query) => ({ query, brand: query, outcome: 'error', productCount: 0 }));
  const barcodeSearch = requestedStore === 'makeup' && queries.some(looksLikeBarcodeInput);
  const includeVariants = ['eva', 'makeup', 'notino', 'aurora'].includes(requestedStore) && variantsCheckbox.checked;
  const includeSellers = requestedStore === 'rozetka' && sellersCheckbox.checked;
  const includeBarcodes = requestedStore === 'makeup' && (barcodesCheckbox.checked || barcodeSearch);
  const searchQuery = brandInput.value.trim();
  const historyOptions = { includeVariants, includeSellers, includeBarcodes };
  state.capture = {
    source: 'live',
    query: searchQuery,
    options: historyOptions,
    capturedAt: new Date().toISOString(),
    complete: false,
    sourceCount: 0,
  };
  const snapshotKey = comparisonAvailable
    ? comparisonUtils.createSnapshotKey(requestedStore, searchQuery, historyOptions)
    : '';
  const previousSnapshotPromise = comparisonAvailable
    ? parserApi.getComparisonSnapshot(snapshotKey).catch(() => null)
    : Promise.resolve(null);
  let comparisonSaveFailed = false;
  let archiveSaveFailed = false;
  setStatus(queries.length > 1
    ? `Запит 1 із ${queries.length} · починаю пошук…`
    : barcodeSearch ? 'Шукаю товар за штрихкодом…' : 'Шукаю торгову марку…', 'loading');
  state.detailedMode = includeVariants || includeSellers || includeBarcodes;
  state.variantMode = includeVariants || barcodeSearch;
  state.sellerMode = includeSellers;
  state.barcodeMode = includeBarcodes;

  try {
    const result = await batchUtils.runBrandBatch(
      queries,
      (query) => parserApi.parseBrand(requestedStore, query, {
        includeVariants,
        includeSellers,
        includeBarcodes,
        accessToken,
        previousProducts: state.products,
        recoveryQuery: brandInput.value,
      }),
      {
        shouldStop: () => state.cancelRequested || Boolean(pendingStore) || requestedStore !== state.store,
        onStart: ({ query, index, total }) => {
          state.batch = { query, index, total };
          const barcodeItem = requestedStore === 'makeup' && looksLikeBarcodeInput(query);
          setStatus(
            total > 1
              ? `Запит ${index + 1} із ${total} · ${barcodeItem ? 'перевіряю штрихкод' : 'шукаю марку'} «${query}»…`
              : barcodeItem ? 'Шукаю товар за штрихкодом…' : 'Шукаю торгову марку…',
            'loading',
          );
        },
        onSuccess: ({ products, brand, index, total }) => {
          if (pendingStore || requestedStore !== state.store) return;
          state.products = products;
          state.brand = appendBrand(state.brand, brand);
          renderProducts();
          updateResultMeta(index + 1, total);
        },
        onError: ({ query, message, index, total }) => {
          if (pendingStore || requestedStore !== state.store) return;
          setStatus(
            total > 1
              ? `Запит ${index + 1} із ${total} · «${query}»: ${message}. Продовжую…`
              : message,
            total > 1 ? 'warning' : 'error',
          );
        },
      },
    );
    telemetryOutcome = result.stopped
      ? 'cancelled'
      : result.successes.length ? 'success' : 'error';
    pilotOutcome = result.stopped
      ? 'cancelled'
      : result.successes.length && result.failures.length
        ? 'partial'
        : result.successes.length ? 'success' : 'error';
    pilotBrandResults = result.queries.map((query) => {
      const success = result.successes.find((item) => item.query === query);
      const failure = result.failures.find((item) => item.query === query);
      return {
        query,
        brand: success?.brand || query,
        outcome: success ? 'success' : result.stopped && !failure ? 'cancelled' : 'error',
        productCount: success?.count || 0,
      };
    });
    telemetryErrorCode = result.stopped
      ? 'user_cancelled'
      : result.failures.length ? classifyTelemetryError(result.failures[0]?.message) : '';
    if (pendingStore || requestedStore !== state.store) return;
    state.products = result.products;
    state.brand = result.successes.map((item) => item.brand).join(', ') || queries.join(', ');
    const completeResult = !result.stopped
      && result.failures.length === 0
      && result.successes.length === result.queries.length
      && state.products.length > 0;
    state.capture.complete = completeResult;
    state.capture.sourceCount = state.products.length;
    state.capture.capturedAt = new Date().toISOString();
    if (completeResult && comparisonAvailable) {
      const previousSnapshot = await previousSnapshotPromise;
      const compared = comparisonUtils.compareWithSnapshot(state.products, previousSnapshot);
      state.products = compared.products;
      state.comparison = { ...compared, snapshotKey };
      const snapshot = comparisonUtils.createComparisonSnapshot({
        key: snapshotKey,
        store: requestedStore,
        query: searchQuery,
        options: historyOptions,
        products: state.products,
      });
      try {
        await parserApi.saveComparisonSnapshot(snapshot);
      } catch (_error) {
        comparisonSaveFailed = true;
      }
    }
    if (completeResult && typeof parserApi.saveArchive === 'function') {
      try {
        await parserApi.saveArchive({
          ...state.capture,
          store: requestedStore,
          brand: state.brand,
          products: state.products,
        });
      } catch (_error) { archiveSaveFailed = true; }
    }
    renderProducts();
    updateResultMeta(result.successes.length, result.queries.length);

    if (!result.stopped) await parserApi.clearRecovery?.().catch(() => {});

    if (result.stopped) {
      setStatus(`Пошук зупинено. Зібрано ${formatProductCount(state.products.length, state.store)}`, state.products.length ? 'warning' : 'idle');
    } else if (result.failures.length && result.successes.length) {
      const failedNames = result.failures.slice(0, 3).map((item) => item.query).join(', ');
      const more = result.failures.length > 3 ? ` та ще ${result.failures.length - 3}` : '';
      setStatus(
        `Готово: ${formatProductCount(state.products.length, state.store)}. Не вдалося обробити: ${failedNames}${more}`,
        'warning',
      );
    } else if (result.failures.length) {
      setStatus(result.failures[0].message, 'error');
    } else {
      setStatus(`Готово: знайдено ${formatProductCount(state.products.length, state.store)}`, 'success');
    }
    if (comparisonSaveFailed) {
      setStatus(`${statusElement.textContent}. Не вдалося зберегти знімок для наступного порівняння.`, 'warning');
    }
    if (archiveSaveFailed) {
      setStatus(`${statusElement.textContent}. Не вдалося зберегти результат в архів.`, 'warning');
    }
    if (accessStatus.isDemo && state.products.length >= Number(accessStatus.maxResults || 1000)) {
      setStatus(`${statusElement.textContent}. Демо-ліміт: показано не більше ${accessStatus.maxResults || 1000} рядків.`, 'warning');
    }
    recordSearchHistory(
      searchQuery,
      state.products.length,
      result.stopped ? 'stopped' : result.successes.length ? 'success' : 'error',
      historyOptions,
    );
  } catch (error) {
    telemetryOutcome = state.cancelRequested || pendingStore ? 'cancelled' : 'error';
    pilotOutcome = telemetryOutcome;
    telemetryErrorCode = telemetryOutcome === 'cancelled' ? 'user_cancelled' : classifyTelemetryError(error);
    if (!pendingStore) {
      setStatus(batchUtils.cleanParserError(error), 'error');
      recordSearchHistory(searchQuery, state.products.length, 'error', historyOptions);
    }
  } finally {
    if (pendingStore || requestedStore !== state.store || state.cancelRequested) {
      telemetryOutcome = 'cancelled';
      pilotOutcome = 'cancelled';
      telemetryErrorCode = pendingStore ? 'store_switched' : 'user_cancelled';
    }
    if (typeof parserApi?.reportSearchTelemetry === 'function') {
      parserApi.reportSearchTelemetry({
        store: requestedStore,
        outcome: telemetryOutcome,
        durationMs: Date.now() - telemetryStartedAt,
        productCount: state.products.length,
        errorCode: telemetryErrorCode,
      }).catch(() => {});
    }
    if (pilotStatisticsEnabled && typeof parserApi?.recordPilotSearch === 'function') {
      parserApi.recordPilotSearch({
        mode: 'single',
        store: requestedStore,
        outcome: pilotOutcome,
        durationMs: Date.now() - telemetryStartedAt,
        productCount: state.products.length,
        errorCode: telemetryErrorCode,
        brands: pilotBrandResults,
      }).catch(() => {});
    }
    if (telemetryOutcome === 'error') {
      recordDiagnosticEvent({
        area: 'search',
        store: requestedStore,
        outcome: 'error',
        code: telemetryErrorCode,
      });
    }
    if (accessToken && typeof parserApi?.finishSearchAccess === 'function') {
      try {
        const finished = await parserApi.finishSearchAccess(accessToken);
        if (finished?.status) updateAccessUi(finished.status);
      } catch (_error) {
        // Помилка оновлення лічильника не повинна приховувати вже зібрані результати.
      }
    }
    state.parsing = false;
    state.cancelRequested = false;
    state.batch = { index: 0, total: 0, query: '' };
    setControlsBusy(false);
    if (pendingStore) {
      const nextStore = pendingStore;
      pendingStore = null;
      applyStore(nextStore);
    }
  }
}

async function restoreRecovery() {
  const saved = await parserApi.getRecovery?.();
  if (!saved?.products?.length || state.parsing) return;
  const store = storeButtons.some((button) => button.dataset.store === saved.store)
    ? saved.store
    : 'eva';
  applyStore(store);
  const query = String(saved.query || saved.brand || '').trim();
  state.queryByStore[store] = query;
  brandInput.value = query;
  state.products = saved.products;
  state.capture = { source: 'recovery', query, capturedAt: saved.updatedAt || '', options: saved.options || {}, complete: false, sourceCount: saved.products.length };
  state.brand = String(saved.brand || query);
  state.detailedMode = Boolean(saved.options?.includeVariants || saved.options?.includeSellers || saved.options?.includeBarcodes);
  state.variantMode = Boolean(saved.options?.includeVariants);
  state.sellerMode = Boolean(saved.options?.includeSellers);
  state.barcodeMode = Boolean(saved.options?.includeBarcodes);
  variantsCheckbox.checked = Boolean(saved.options?.includeVariants);
  sellersCheckbox.checked = Boolean(saved.options?.includeSellers);
  barcodesCheckbox.checked = Boolean(saved.options?.includeBarcodes);
  renderProducts();
  const brands = batchUtils.splitBrandQueries(query);
  updateResultMeta(Math.max(1, brands.length), Math.max(1, brands.length));
  setStatus(
    `Відновлено автозбереження: ${formatProductCount(state.products.length, state.store)}. Їх можна експортувати в Excel.`,
    'warning',
  );
}

function renderProducts() {
  tableBody.replaceChildren();
  const fragment = document.createDocumentFragment();
  const visibleProducts = getVisibleProducts();
  const hasPromo = state.products.some((product) => product.promoPrice || product.promotionCondition);
  const hasVariants = state.products.some((product) => product.variant);
  const hasSellers = state.products.some((product) => product.seller);
  const hasBarcodes = state.barcodeMode || state.products.some((product) => product.barcode);
  const hasComparison = Boolean(state.comparison && !state.comparison.baseline);
  promoHeaders.forEach((header) => { header.hidden = !hasPromo; });
  variantHeader.hidden = !hasVariants;
  sellerHeader.hidden = !hasSellers;
  barcodeHeader.hidden = !hasBarcodes;
  comparisonHeader.hidden = !hasComparison;
  resultChangeFilter.hidden = !hasComparison;
  visibleProducts.forEach((product) => {
    const discount = resultViewUtils.productDiscount(product);
    const row = document.createElement('tr');
    row.append(
      cellWithLink(product.name, product.url),
      textCell(product.brand || state.brand),
    );
    if (typeof parserApi?.getProductPriceHistory === 'function') {
      const historyButton = document.createElement('button');
      historyButton.type = 'button';
      historyButton.className = 'product-history-button';
      historyButton.textContent = 'Історія ціни';
      historyButton.disabled = state.parsing;
      historyButton.addEventListener('click', () => showProductPriceHistory(product));
      row.firstElementChild.appendChild(historyButton);
    }
    if (hasBarcodes) row.append(textCell(product.barcode));
    if (hasVariants) row.append(textCell(product.variant));
    if (hasSellers) row.append(textCell(product.seller));
    if (hasComparison) row.append(comparisonCell(product));
    row.append(
      priceCell(product.priceWithDiscount, product.onSale ? 'sale-price' : ''),
      priceCell(product.priceWithoutDiscount),
      priceCell(discount?.amount, discount ? 'saving-price' : ''),
      textCell(discount ? formatPercent(discount.percent) : '', discount ? 'discount-percent' : ''),
    );
    if (hasPromo) {
      row.append(
        priceCell(product.promoPrice, 'promo-price'),
        textCell(product.promotionCondition),
      );
    }
    fragment.appendChild(row);
  });
  tableBody.appendChild(fragment);
  const hasProducts = state.products.length > 0;
  resultTools.hidden = !hasProducts;
  resultSummary.hidden = !hasProducts;
  tableWrap.hidden = !visibleProducts.length;
  emptyState.hidden = hasProducts;
  noFilterResults.hidden = !hasProducts || visibleProducts.length > 0;
  clearResultFilterButton.disabled = !resultFilter.value;
  resultVisibleCount.textContent = visibleProducts.length === state.products.length
    ? `${state.products.length} ${ukPlural(state.products.length, 'рядок', 'рядки', 'рядків')}`
    : `Показано ${visibleProducts.length} із ${state.products.length}`;
  const summary = resultViewUtils.summarizeProducts(visibleProducts);
  summaryTotal.textContent = String(summary.total);
  summaryDiscounted.textContent = String(summary.discountedCount);
  summaryCheapest.textContent = summary.cheapestPrice === null ? '—' : formatPrice(summary.cheapestPrice);
  summaryLargestDiscount.textContent = summary.largestDiscountPercent === null
    ? '—'
    : formatPercent(summary.largestDiscountPercent);
  copyResultsButton.disabled = visibleProducts.length === 0;
  updateResultExportState(visibleProducts.length);
  renderComparisonSummary();
  captureNotice.hidden = !state.capture || state.capture.source === 'live';
  if (!captureNotice.hidden) {
    captureNotice.textContent = state.capture.source === 'archive'
      ? `Архів від ${formatComparisonDate(state.capture.capturedAt)} — ціни й наявність не перевірялися сьогодні.${state.capture.truncated ? ` Збережено ${state.products.length} із ${state.capture.sourceCount} рядків через ліміт архіву.` : ''}`
      : 'Відновлений частковий результат — це не нова повна перевірка.';
  }
}

function getVisibleProducts() {
  return resultViewUtils.filterAndSortProducts(
    state.products,
    resultFilter.value,
    resultSort.value,
    resultChangeFilter.value,
    resultSaleFilter.value,
    resultMinPrice.value,
    resultMaxPrice.value,
  );
}

function updateResultExportState(visibleCount) {
  const exportCount = exportVisibleOnlyCheckbox.checked ? visibleCount : state.products.length;
  exportButton.disabled = exportCount === 0;
}

function cellWithLink(text, href) {
  const cell = document.createElement('td');
  const link = document.createElement('a');
  link.textContent = text || 'Без назви';
  link.href = href || '#';
  link.target = '_blank';
  link.rel = 'noreferrer';
  cell.appendChild(link);
  return cell;
}

function comparisonCell(product) {
  const cell = document.createElement('td');
  const badge = document.createElement('span');
  badge.className = 'comparison-status';
  badge.dataset.status = product.comparisonStatus || 'unchanged';
  const difference = Number(product.priceDifference);
  const hasDifference = product.priceDifference !== '' && Number.isFinite(difference) && Math.abs(difference) >= 0.005;
  badge.textContent = hasDifference
    ? `${product.comparisonLabel} ${difference > 0 ? '+' : '−'}${formatPrice(Math.abs(difference))}`
    : product.comparisonLabel || 'Без змін';
  if (product.previousPrice !== '' && product.previousPrice !== null && product.previousPrice !== undefined) {
    badge.title = `Попередня ціна: ${formatPrice(product.previousPrice)}`;
  }
  cell.appendChild(badge);
  return cell;
}

function renderComparisonSummary() {
  const comparison = state.comparison;
  comparisonCounts.replaceChildren();
  missingProductsList.replaceChildren();
  if (!comparison) {
    comparisonSummary.hidden = true;
    return;
  }

  comparisonSummary.hidden = false;
  if (comparison.baseline) {
    comparisonTitle.textContent = 'Перший знімок цього пошуку збережено';
    comparisonCaption.textContent = 'Під час наступного повного пошуку програма покаже нові товари та зміни цін.';
    missingProducts.hidden = true;
    return;
  }

  comparisonTitle.textContent = comparison.source === 'archive'
    ? `Архів: ${formatComparisonDate(comparison.previousCapturedAt)} → ${formatComparisonDate(comparison.comparedCapturedAt)}`
    : `Порівняння з ${formatComparisonDate(comparison.previousCapturedAt)}`;
  comparisonCaption.textContent = comparison.source === 'archive'
    ? 'Порівняння двох збережених перевірок. Це не поточні ціни чи залишки; база наступного нового пошуку не змінена. «Зник» означає лише відсутність у пізнішій видачі.'
    : 'Поточний успішний результат автоматично збережено як основу для наступного порівняння.';
  const labels = {
    new: 'Нові',
    cheaper: 'Подешевшали',
    expensive: 'Подорожчали',
    unchanged: 'Без змін',
    missing: 'Зникли з видачі',
  };
  for (const status of ['new', 'cheaper', 'expensive', 'unchanged', 'missing']) {
    const pill = document.createElement('span');
    pill.className = 'comparison-pill';
    pill.dataset.status = status;
    pill.textContent = `${labels[status]}: ${comparison.summary?.[status] || 0}`;
    comparisonCounts.appendChild(pill);
  }

  const missing = Array.isArray(comparison.missing) ? comparison.missing : [];
  missingProducts.hidden = !missing.length;
  if (!missing.length) return;
  missingProductsTitle.textContent = `Окремо: ${formatMissingCount(missing.length)}`;
  const shown = missing.slice(0, 100);
  shown.forEach((product) => {
    const row = document.createElement('div');
    row.className = 'missing-product';
    const link = document.createElement('a');
    link.textContent = [product.name, product.variant, product.seller].filter(Boolean).join(' · ') || 'Без назви';
    link.href = product.url || '#';
    link.target = '_blank';
    link.rel = 'noreferrer';
    const price = document.createElement('span');
    price.textContent = product.previousPrice === '' ? 'ціна невідома' : `було ${formatPrice(product.previousPrice)}`;
    row.append(link, price);
    missingProductsList.appendChild(row);
  });
  if (missing.length > shown.length) {
    const more = document.createElement('div');
    more.className = 'history-empty';
    more.textContent = `Та ще ${missing.length - shown.length}. Повний список буде в Excel.`;
    missingProductsList.appendChild(more);
  }
}

function formatComparisonDate(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'попереднім пошуком';
  return new Intl.DateTimeFormat('uk-UA', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
}

function formatMissingCount(value) {
  return `${value} ${ukPlural(value, 'товар зник', 'товари зникли', 'товарів зникли')} з поточної видачі`;
}

function textCell(value, className = '') {
  const cell = document.createElement('td');
  cell.className = className;
  cell.textContent = value || '—';
  return cell;
}

function priceCell(value, className = '') {
  const cell = document.createElement('td');
  cell.className = `price-cell ${className}`.trim();
  const hasPrice = value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
  cell.textContent = hasPrice ? formatPrice(value) : '—';
  return cell;
}

function formatPrice(value) {
  return `${new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: Number(value) % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(Number(value))} ₴`;
}

function formatPercent(value) {
  return `${new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: Number(value) % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(Number(value))}%`;
}

async function copyVisibleResults() {
  const products = getVisibleProducts();
  if (!products.length || !parserApi?.copyText || !resultViewUtils?.productsToTsv) return;
  try {
    await parserApi.copyText(resultViewUtils.productsToTsv(products, storeName(state.store)));
    setStatus(`Скопійовано: ${products.length} ${ukPlural(products.length, 'рядок', 'рядки', 'рядків')}. Можна вставляти в Excel.`, 'success');
  } catch (error) {
    setStatus('Не вдалося скопіювати таблицю.', 'error');
  }
}

async function exportExcel() {
  if (!parserAvailable) return showLaunchHint();
  const products = exportVisibleOnlyCheckbox.checked ? getVisibleProducts() : state.products;
  if (!products.length) return;
  exportButton.disabled = true;
  setStatus('Готую файл Excel…', 'loading');
  try {
    const filePath = await parserApi.exportExcel({
      store: state.store,
      brand: state.brand,
      products,
      comparison: state.comparison,
      options: { includeBarcodes: state.barcodeMode },
      capture: state.capture,
      filters: {
        visibleOnly: exportVisibleOnlyCheckbox.checked,
        query: exportVisibleOnlyCheckbox.checked ? resultFilter.value : '',
        sale: exportVisibleOnlyCheckbox.checked ? resultSaleFilter.value : 'all',
        minPrice: exportVisibleOnlyCheckbox.checked ? resultMinPrice.value : '',
        maxPrice: exportVisibleOnlyCheckbox.checked ? resultMaxPrice.value : '',
      },
    });
    if (pilotStatisticsEnabled && filePath && typeof parserApi?.recordPilotExport === 'function') {
      parserApi.recordPilotExport({
        mode: 'single',
        store: state.store,
        productCount: products.length,
        rowCount: products.length,
        brands: batchUtils.splitBrandQueries(state.capture?.query || state.brand),
      }).catch(() => {});
    }
    setStatus(filePath ? `Excel збережено: ${filePath}` : 'Збереження скасовано', filePath ? 'success' : 'idle');
  } catch (error) {
    setStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    updateResultExportState(getVisibleProducts().length);
  }
}

function clearResults() {
  state.products = [];
  state.brand = '';
  tableBody.replaceChildren();
  promoHeaders.forEach((header) => { header.hidden = true; });
  variantHeader.hidden = true;
  sellerHeader.hidden = true;
  barcodeHeader.hidden = true;
  comparisonHeader.hidden = true;
  state.comparison = null;
  state.capture = null;
  captureNotice.hidden = true;
  tableWrap.hidden = true;
  resultTools.hidden = true;
  resultSummary.hidden = true;
  emptyState.hidden = false;
  noFilterResults.hidden = true;
  exportButton.disabled = true;
  resultFilter.value = '';
  resultSort.value = 'original';
  resultChangeFilter.value = 'all';
  resultChangeFilter.hidden = true;
  resultSaleFilter.value = 'all';
  resultMinPrice.value = '';
  resultMaxPrice.value = '';
  exportVisibleOnlyCheckbox.checked = true;
  resultVisibleCount.textContent = '';
  summaryTotal.textContent = '0';
  summaryDiscounted.textContent = '0';
  summaryCheapest.textContent = '—';
  summaryLargestDiscount.textContent = '—';
  copyResultsButton.disabled = true;
  clearResultFilterButton.disabled = true;
  resultMeta.textContent = '';
  comparisonSummary.hidden = true;
  comparisonCounts.replaceChildren();
  missingProductsList.replaceChildren();
}

function appendBrand(current, brand) {
  const brands = batchUtils.splitBrandQueries(`${current || ''},${brand || ''}`);
  return brands.join(', ');
}

function updateResultMeta(processed, total) {
  if (!state.products.length) {
    resultMeta.textContent = '';
    return;
  }
  const unit = state.store === 'rozetka'
    ? ukPlural(state.products.length, 'пропозиція', 'пропозиції', 'пропозицій')
    : ukPlural(state.products.length, 'товар', 'товари', 'товарів');
  const modes = [];
  if (state.variantMode) modes.push('з варіантами');
  if (state.sellerMode) modes.push('з продавцями');
  if (state.barcodeMode) modes.push('зі штрихкодами');
  const detail = modes.length ? ` · ${modes.join(' · ')}` : '';
  resultMeta.textContent = total > 1
    ? `${storeName(state.store)} · ${processed} із ${total} марок · ${state.products.length} ${unit}${detail}`
    : `${storeName(state.store)} · ${state.brand} · ${state.products.length} ${unit}${detail}`;
  if (state.capture?.source === 'archive') resultMeta.textContent += ` · Архів ${formatComparisonDate(state.capture.capturedAt)}`;
}

function setControlsBusy(busy) {
  showArchiveButton.disabled = busy;
  showBarcodeMonitorButton.disabled = busy;
  showMultiStoreMonitorButton.disabled = busy;
  showClientCatalogButton.disabled = busy;
  showChangeReportButton.disabled = busy;
  saveDiagnosticsButton.disabled = busy;
  sendDiagnosticsButton.disabled = busy;
  document.querySelectorAll('.product-history-button').forEach((button) => { button.disabled = busy; });
  parseButton.hidden = busy;
  parseButton.disabled = busy || isAccessBlocked();
  cancelButton.hidden = !busy;
  cancelButton.disabled = false;
  brandInput.disabled = busy;
  variantsCheckbox.disabled = busy;
  sellersCheckbox.disabled = busy;
  barcodesCheckbox.disabled = busy;
  savedListSelect.disabled = busy;
  savedListName.disabled = busy;
  saveCurrentListButton.disabled = busy;
  updateSavedListButtons();
  renderSearchHistory();
}

function readClientCatalog() {
  if (!clientCatalogUtils?.sanitizeCatalogItems) return [];
  try {
    return clientCatalogUtils.sanitizeCatalogItems(JSON.parse(localStorage.getItem(CLIENT_CATALOG_STORAGE_KEY) || '[]'));
  } catch (_error) {
    return [];
  }
}

function writeClientCatalog() {
  try {
    clientCatalogState.items = clientCatalogUtils.sanitizeCatalogItems(clientCatalogState.items);
    localStorage.setItem(CLIENT_CATALOG_STORAGE_KEY, JSON.stringify(clientCatalogState.items));
    return true;
  } catch (_error) {
    setClientCatalogStatus('Не вдалося зберегти каталог локально. Експортуйте наявний результат в Excel.', 'error');
    return false;
  }
}

function readClientCatalogPreferences() {
  return readMonitorPreference(CLIENT_CATALOG_PREFERENCE_KEY, allowedMultiStoreIds(), 'fast');
}

function saveClientCatalogPreferences() {
  if (!clientCatalogStorePicker) return;
  const stores = selectedMonitorStores(clientCatalogStorePicker);
  localStorage.setItem(CLIENT_CATALOG_PREFERENCE_KEY, JSON.stringify({ stores, mode: clientCatalogMode.value }));
}

function openClientCatalog() {
  if (!clientCatalogUtils || typeof parserApi?.importClientCatalog !== 'function') {
    setStatus('Каталог клієнта недоступний у цій збірці.', 'error');
    return;
  }
  const preference = readClientCatalogPreferences();
  renderMonitorStorePicker(clientCatalogStorePicker, preference.stores.length ? preference.stores : allowedMultiStoreIds());
  clientCatalogMode.value = preference.mode;
  renderClientCatalog();
  if (!clientCatalogDialog.open) clientCatalogDialog.showModal();
}

async function importClientCatalogFile() {
  if (clientCatalogState.running) return;
  setClientCatalogStatus('Читаю файл і перевіряю рядки…', 'loading');
  try {
    const imported = await parserApi.importClientCatalog();
    if (imported?.canceled) return setClientCatalogStatus('Імпорт скасовано.', 'idle');
    clientCatalogState.pendingImport = imported;
    renderClientCatalogMapping(imported.analysis);
    clientCatalogFile.textContent = imported.fileName || 'Обраний файл';
    setClientCatalogStatus(imported.analysis?.message || 'Перевірте призначення колонок перед імпортом.', imported.analysis?.status === 'error' ? 'error' : 'warning');
  } catch (error) {
    setClientCatalogStatus(batchUtils.cleanParserError(error), 'error');
  }
}

function renderClientCatalogMapping(analysis = {}) {
  const mapping = Array.isArray(analysis.mapping) ? analysis.mapping : [];
  clientCatalogMapping.hidden = !mapping.length;
  clientCatalogMappingSummary.textContent = mapping.length
    ? `Заголовки знайдено в рядку ${analysis.headerRowNumber || 1}. Розпізнано ${analysis.recognizedCount || 0} із ${analysis.totalColumns || mapping.length} колонок.`
    : '';
  clientCatalogMappingState.className = `catalog-mapping-state is-${analysis.status || 'error'}`;
  clientCatalogMappingState.textContent = analysis.status === 'ready' ? 'Можна імпортувати'
    : analysis.status === 'review' ? 'Потрібна перевірка' : 'Потрібне уточнення';
  clientCatalogMappingRows.replaceChildren(...mapping.map((entry) => {
    const row = document.createElement('tr');
    const headerCell = textCell(entry.header || `Колонка ${entry.index + 1}`);
    const sampleCell = document.createElement('td');
    const samples = document.createElement('span');
    samples.className = 'catalog-mapping-samples';
    samples.textContent = (entry.samples || []).join(' · ') || 'Порожньо';
    sampleCell.append(samples);
    const mappingCell = document.createElement('td');
    const select = document.createElement('select');
    select.dataset.columnIndex = String(entry.index);
    const ignore = document.createElement('option');
    ignore.value = '';
    ignore.textContent = 'Не використовувати';
    select.append(ignore, ...clientCatalogUtils.FIELD_ORDER.map((field) => {
      const option = document.createElement('option');
      option.value = field;
      option.textContent = clientCatalogUtils.FIELD_LABELS[field];
      return option;
    }));
    select.value = entry.field || '';
    mappingCell.append(select);
    const confidenceCell = document.createElement('td');
    confidenceCell.className = `catalog-mapping-confidence ${entry.confidence >= 0.8 ? 'is-high' : entry.confidence ? 'is-medium' : 'is-none'}`;
    confidenceCell.textContent = entry.confidence >= 0.8 ? 'Висока' : entry.confidence ? 'Перевірте' : 'Не визначено';
    if (entry.reason) confidenceCell.title = entry.reason;
    row.append(headerCell, sampleCell, mappingCell, confidenceCell);
    return row;
  }));
  clientCatalogConfirmImport.disabled = !mapping.length;
}

function handleClientCatalogMappingChange(event) {
  const select = event.target.closest('select[data-column-index]');
  if (!select?.value) return;
  clientCatalogMappingRows.querySelectorAll('select[data-column-index]').forEach((other) => {
    if (other !== select && other.value === select.value) other.value = '';
  });
}

function confirmClientCatalogImport() {
  const pending = clientCatalogState.pendingImport;
  if (!pending?.rows?.length) return;
  const columns = {};
  clientCatalogMappingRows.querySelectorAll('select[data-column-index]').forEach((select) => {
    if (select.value) columns[select.value] = Number(select.dataset.columnIndex);
  });
  if (columns.barcode === undefined && columns.name === undefined) {
    setClientCatalogStatus('Вкажіть колонку з назвою товару або EAN/GTIN.', 'error');
    return;
  }
  const imported = clientCatalogUtils.parseClientCatalogRows(pending.rows, {
    headerRow: pending.analysis?.headerRow || 0,
    columns,
  });
  clientCatalogState.items = clientCatalogUtils.mergeCatalogItems(clientCatalogState.items, imported.items);
  clientCatalogState.fileName = pending.fileName || '';
  clientCatalogState.pendingImport = null;
  clientCatalogMapping.hidden = true;
  writeClientCatalog();
  renderClientCatalogImportMessages(imported);
  renderClientCatalog();
  const errors = Number(imported.invalidRows) || 0;
  setClientCatalogStatus(
    `Імпортовано ${imported.validRows || 0} ${ukPlural(imported.validRows, 'товар', 'товари', 'товарів')}${errors ? ` · пропущено ${errors}` : ''}. Раніше підтверджені відповідності збережено.`,
    errors ? 'warning' : 'success',
  );
}

function cancelClientCatalogImport() {
  clientCatalogState.pendingImport = null;
  clientCatalogMapping.hidden = true;
  clientCatalogFile.textContent = clientCatalogState.fileName || (clientCatalogState.items.length ? 'Збережений локальний каталог' : 'Файл ще не імпортовано');
  setClientCatalogStatus('Імпорт скасовано. Попередній каталог не змінено.', 'idle');
}

function renderClientCatalogImportMessages(imported = {}) {
  const messages = [...(imported.errors || []), ...(imported.warnings || [])].slice(0, 30);
  clientCatalogImportErrors.hidden = !messages.length;
  clientCatalogImportErrorCount.textContent = messages.length ? `Зауваження до ${messages.length} ${ukPlural(messages.length, 'рядка', 'рядків', 'рядків')}` : '';
  clientCatalogImportErrorList.replaceChildren(...messages.map((entry) => {
    const item = document.createElement('li');
    item.textContent = `Рядок ${entry.row}: ${entry.message}`;
    return item;
  }));
}

async function saveClientCatalogTemplate() {
  try {
    const filePath = await parserApi.saveClientCatalogTemplate();
    setClientCatalogStatus(filePath ? `Шаблон збережено: ${filePath}` : 'Збереження шаблону скасовано.', filePath ? 'success' : 'idle');
  } catch (error) {
    setClientCatalogStatus(batchUtils.cleanParserError(error), 'error');
  }
}

function clearClientCatalog() {
  if (clientCatalogState.running || !clientCatalogState.items.length) return;
  if (!window.confirm('Очистити імпортований каталог і всі збережені відповідності? Цю дію не можна скасувати.')) return;
  clientCatalogState.items = [];
  clientCatalogState.fileName = '';
  clientCatalogState.pendingImport = null;
  clientCatalogMapping.hidden = true;
  localStorage.removeItem(CLIENT_CATALOG_STORAGE_KEY);
  renderClientCatalogImportMessages();
  renderClientCatalog();
  setClientCatalogStatus('Каталог очищено.', 'idle');
}

async function startClientCatalogSearch() {
  if (state.parsing || clientCatalogState.running || !clientCatalogState.items.length) return;
  const stores = selectedMonitorStores(clientCatalogStorePicker);
  if (!stores.length) return setClientCatalogStatus('Оберіть хоча б один магазин.', 'error');
  const groups = clientCatalogUtils.buildCatalogSearchGroups(clientCatalogState.items);
  const plannedCalls = stores.length * groups.length;
  const itemChecks = stores.length * clientCatalogState.items.length;
  if (!validateMultiStoreDemoCalls(stores, groups.length, setClientCatalogStatus)) return;
  let searchAccess = { allowed: true, token: '', status: accessStatus };
  if (typeof parserApi?.beginSearchAccess === 'function') {
    searchAccess = await parserApi.beginSearchAccess(stores[0], plannedCalls).catch(() => null);
    if (searchAccess?.status) updateAccessUi(searchAccess.status);
  }
  if (!searchAccess?.allowed) return setClientCatalogStatus(accessDeniedMessage(searchAccess?.reason, searchAccess?.status), 'error');
  const accessToken = String(searchAccess.token || '');
  Object.assign(clientCatalogState, {
    running: true, cancelled: false, currentStore: '', currentItem: 0,
    selectedStores: [...stores], mode: clientCatalogMode.value, capturedAt: new Date().toISOString(),
  });
  state.parsing = true;
  state.cancelRequested = false;
  setControlsBusy(true);
  setClientCatalogBusy(true);
  const startedAt = Date.now();
  let completed = 0;
  let networkCalls = 0;
  try {
    const orderedStores = [...stores].sort((left, right) => {
      if (left === 'makeup') return -1;
      if (right === 'makeup') return 1;
      return stores.indexOf(left) - stores.indexOf(right);
    });
    for (const store of orderedStores) {
      if (clientCatalogState.cancelled) break;
      clientCatalogState.currentStore = store;
      const fallbackIndexes = [];
      for (let groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
        if (clientCatalogState.cancelled) break;
        const group = groups[groupIndex];
        const firstItem = clientCatalogState.items[group.itemIndexes[0]] || {};
        const firstReference = clientCatalogUtils.buildCatalogReference(firstItem);
        const exactSingle = group.type === 'item' && store === 'makeup' && Boolean(firstReference.barcode);
        const query = exactSingle ? firstReference.barcode
          : group.type === 'brand' ? group.query
            : crossStoreBarcodeUtils.buildProductSearchQuery(firstReference);
        setClientCatalogStatus(
          `${storeName(store)} · група ${groupIndex + 1} із ${groups.length} · ${group.type === 'brand' ? `${group.query} (${group.itemIndexes.length} товарів)` : firstItem.name || firstItem.barcode}…`,
          'loading',
        );
        if (!query) {
          for (const itemIndex of group.itemIndexes) {
            clientCatalogState.items[itemIndex].matches[store] = clientCatalogUtils.sanitizeMatch({ status: 'missing', statusLabel: 'Потрібна назва товару', checkedAt: new Date().toISOString() });
            completed += 1;
          }
          continue;
        }
        const callStartedAt = Date.now();
        try {
          const options = multiStoreSearchUtils.searchOptions(store, clientCatalogState.mode, { barcodeReference: exactSingle });
          if (group.type === 'brand' && store === 'makeup' && group.itemIndexes.some((index) => clientCatalogState.items[index]?.barcode)) {
            options.includeBarcodes = true;
          }
          networkCalls += 1;
          const response = await parserApi.parseBrand(store, query, {
            accessToken, ...options, productSearch: group.type === 'item' && !exactSingle,
            productSearchBrand: firstReference.brand,
            recoveryQuery: `Каталог · ${group.type === 'brand' ? group.query : firstItem.sku || firstItem.barcode || firstItem.name}`,
          });
          let found = 0;
          for (const itemIndex of group.itemIndexes) {
            clientCatalogState.currentItem = itemIndex;
            const matched = applyClientCatalogCandidates(itemIndex, store, response?.products, query);
            if (matched) found += 1;
            else if (group.type === 'brand' && store === 'makeup' && clientCatalogState.items[itemIndex]?.barcode) fallbackIndexes.push(itemIndex);
            completed += 1;
          }
          parserApi.reportSearchTelemetry?.({
            store, outcome: 'success', durationMs: Date.now() - callStartedAt,
            productCount: found, errorCode: '',
          }).catch(() => {});
        } catch (error) {
          for (const itemIndex of group.itemIndexes) {
            clientCatalogState.items[itemIndex].matches[store] = clientCatalogUtils.sanitizeMatch({
              status: 'error', statusLabel: 'Не вдалося перевірити', query,
              checkedAt: new Date().toISOString(), error: batchUtils.cleanParserError(error),
            });
            completed += 1;
          }
          parserApi.reportSearchTelemetry?.({
            store, outcome: clientCatalogState.cancelled ? 'cancelled' : 'error',
            durationMs: Date.now() - callStartedAt, productCount: 0,
            errorCode: clientCatalogState.cancelled ? 'user_cancelled' : classifyTelemetryError(error),
          }).catch(() => {});
        }
        writeClientCatalog();
        renderClientCatalog();
      }

      for (let fallbackIndex = 0; fallbackIndex < fallbackIndexes.length; fallbackIndex += 1) {
        if (clientCatalogState.cancelled) break;
        const itemIndex = fallbackIndexes[fallbackIndex];
        const item = clientCatalogState.items[itemIndex];
        const reference = clientCatalogUtils.buildCatalogReference(item);
        const query = store === 'makeup' && reference.barcode
          ? reference.barcode : crossStoreBarcodeUtils.buildProductSearchQuery(reference);
        if (!query) continue;
        setClientCatalogStatus(
          `${storeName(store)} · уточнюю ${fallbackIndex + 1} із ${fallbackIndexes.length} не знайдених позицій · ${item.name || item.barcode}…`,
          'loading',
        );
        const callStartedAt = Date.now();
        try {
          const exactBarcodeSearch = store === 'makeup' && Boolean(reference.barcode);
          networkCalls += 1;
          const response = await parserApi.parseBrand(store, query, {
            accessToken,
            ...multiStoreSearchUtils.searchOptions(store, clientCatalogState.mode, { barcodeReference: exactBarcodeSearch }),
            productSearch: !exactBarcodeSearch,
            productSearchBrand: reference.brand,
            recoveryQuery: `Каталог · уточнення · ${item.sku || item.barcode || item.name}`,
          });
          applyClientCatalogCandidates(itemIndex, store, response?.products, query);
          parserApi.reportSearchTelemetry?.({
            store, outcome: 'success', durationMs: Date.now() - callStartedAt,
            productCount: item.matches?.[store]?.name ? 1 : 0, errorCode: '',
          }).catch(() => {});
        } catch (error) {
          item.matches[store] = clientCatalogUtils.sanitizeMatch({
            status: 'error', statusLabel: 'Не вдалося уточнити', query,
            checkedAt: new Date().toISOString(), error: batchUtils.cleanParserError(error),
          });
        }
        writeClientCatalog();
        renderClientCatalog();
      }
    }
    if (clientCatalogState.cancelled) {
      setClientCatalogStatus(`Пошук зупинено. Збережено ${completed} із ${itemChecks} перевірок. Виконано ${networkCalls} звернень до магазинів — результат уже можна експортувати.`, 'warning');
    } else {
      setClientCatalogStatus(`Готово: перевірено ${completed} позицій через ${networkCalls} ${ukPlural(networkCalls, 'звернення', 'звернення', 'звернень')} до магазинів. Ймовірні збіги залишено на підтвердження.`, 'success');
    }
  } catch (error) {
    if (!clientCatalogState.cancelled) setClientCatalogStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    if (accessToken && typeof parserApi?.finishSearchAccess === 'function') {
      const finished = await parserApi.finishSearchAccess(accessToken).catch(() => null);
      if (finished?.status) updateAccessUi(finished.status);
    }
    if (pilotStatisticsEnabled && typeof parserApi?.recordPilotSearch === 'function') {
      const matched = clientCatalogState.items.reduce((count, item) => count + stores.filter((store) => item.matches?.[store]?.name).length, 0);
      parserApi.recordPilotSearch({
        mode: 'catalog', stores, outcome: clientCatalogState.cancelled ? 'cancelled' : 'success',
        durationMs: Date.now() - startedAt, productCount: matched,
        brands: clientCatalogState.items.slice(0, 200).map((item) => ({ query: item.brand || item.name || item.barcode, brand: item.brand || '', outcome: 'success', productCount: 1 })),
      }).catch(() => {});
    }
    clientCatalogState.running = false;
    clientCatalogState.currentStore = '';
    state.parsing = false;
    state.cancelRequested = false;
    setControlsBusy(false);
    setClientCatalogBusy(false);
    writeClientCatalog();
    renderClientCatalog();
  }
}

function applyClientCatalogCandidates(itemIndex, store, products, query) {
  const item = clientCatalogState.items[itemIndex];
  const reference = clientCatalogUtils.buildCatalogReference(item);
  const candidate = crossStoreBarcodeUtils.selectCandidateMatches(reference, products, {
    store, storeLabel: storeName(store), limit: 8, minimumScore: 0.4, includeUnavailable: true,
  })[0];
  if (!candidate) {
    item.matches[store] = clientCatalogUtils.sanitizeMatch({
      status: 'missing', statusLabel: 'Доступний товар не знайдено', query, checkedAt: new Date().toISOString(),
    });
    return false;
  }
  const previous = item.matches?.[store];
  const status = candidate.available === false ? 'out_of_stock'
    : candidate.matchType === 'exact_barcode' ? 'exact'
    : previous?.status === 'confirmed' && previous.url && previous.url === candidate.url ? 'confirmed'
      : candidate.matchScore >= 0.68 ? 'probable' : 'review';
  item.matches[store] = clientCatalogUtils.sanitizeMatch({
    ...candidate, status, statusLabel: candidate.matchLabel, query, checkedAt: new Date().toISOString(),
  });
  return true;
}

async function cancelClientCatalogSearch() {
  if (!clientCatalogState.running) return;
  clientCatalogState.cancelled = true;
  state.cancelRequested = true;
  clientCatalogCancel.disabled = true;
  cancelButton.disabled = true;
  setClientCatalogStatus('Зупиняю поточний магазин. Усе вже знайдене залишиться в каталозі…', 'loading');
  await parserApi.cancel().catch(() => {});
}

async function exportClientCatalogResults() {
  if (!clientCatalogState.items.length) return;
  clientCatalogExport.disabled = true;
  setClientCatalogStatus('Формую Excel із підсумком, порівнянням і окремим листом для перевірки…', 'loading');
  try {
    const stores = selectedMonitorStores(clientCatalogStorePicker);
    const filePath = await parserApi.exportClientCatalog({
      items: clientCatalogState.items, selectedStores: stores.length ? stores : allowedMultiStoreIds(),
      capturedAt: clientCatalogState.capturedAt,
    });
    setClientCatalogStatus(filePath ? `Excel збережено: ${filePath}` : 'Збереження скасовано.', filePath ? 'success' : 'idle');
  } catch (error) {
    setClientCatalogStatus(batchUtils.cleanParserError(error), 'error');
  } finally {
    renderClientCatalog();
  }
}

function handleClientCatalogAction(event) {
  const button = event.target.closest('button[data-catalog-action]');
  if (!button || clientCatalogState.running) return;
  event.preventDefault();
  const item = clientCatalogState.items.find((entry) => entry.key === button.dataset.itemKey);
  const match = item?.matches?.[button.dataset.store];
  if (!match) return;
  match.status = button.dataset.catalogAction === 'confirm' ? 'confirmed' : 'rejected';
  match.statusLabel = clientCatalogUtils.matchStatusLabel(match);
  writeClientCatalog();
  renderClientCatalog();
  setClientCatalogStatus(
    button.dataset.catalogAction === 'confirm' ? 'Збіг підтверджено й збережено.' : 'Збіг відхилено й збережено.',
    'success',
  );
}

function renderClientCatalog() {
  if (!clientCatalogRows) return;
  const items = clientCatalogState.items || [];
  const stores = clientCatalogState.selectedStores.length
    ? clientCatalogState.selectedStores : selectedMonitorStores(clientCatalogStorePicker || document.createElement('div'));
  const visibleStores = stores.length ? stores : allowedMultiStoreIds();
  const filter = clientCatalogFilter?.value || 'all';
  const rows = [];
  const counts = { exact: 0, review: 0, problems: 0, pending: 0 };
  for (const item of items) {
    for (const store of visibleStores) {
      const match = item.matches?.[store] || {};
      const group = ['exact', 'confirmed'].includes(match.status) ? 'exact'
        : ['probable', 'review'].includes(match.status) ? 'review'
          : ['out_of_stock', 'missing', 'error', 'rejected'].includes(match.status) ? 'problems' : 'pending';
      counts[group] += 1;
      if (filter !== 'all' && filter !== group) continue;
      const comparison = clientCatalogUtils.compareCatalogPrice(item, match);
      const row = document.createElement('tr');
      const idCell = document.createElement('td');
      idCell.textContent = item.sku || '—';
      const barcode = document.createElement('small');
      barcode.textContent = item.barcode || 'без EAN/GTIN';
      idCell.append(barcode);
      const itemCell = document.createElement('td');
      itemCell.textContent = item.name || 'Назву буде уточнено';
      const itemDetail = document.createElement('small');
      itemDetail.textContent = [item.brand, item.variant].filter(Boolean).join(' · ') || '—';
      itemCell.append(itemDetail);
      const ownCell = document.createElement('td');
      const ownPrice = clientCatalogUtils.effectiveOwnPrice(item);
      ownCell.textContent = `${formatCatalogMoney(ownPrice)} / ${formatCatalogMoney(item.rrp)}`;
      const storeCell = document.createElement('td');
      storeCell.textContent = storeName(store);
      const matchCell = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `catalog-status is-${match.status || 'pending'}`;
      badge.textContent = clientCatalogUtils.matchStatusLabel(match);
      matchCell.append(badge);
      if (match.name) {
        const link = document.createElement('a');
        link.className = 'catalog-match-link';
        link.href = match.url || '#';
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.textContent = match.name;
        const detail = document.createElement('small');
        detail.textContent = [match.variant, match.seller, `${Math.round((match.matchScore || 0) * 100)}%`].filter(Boolean).join(' · ');
        matchCell.append(link, detail);
      } else if (match.error) {
        const detail = document.createElement('small');
        detail.textContent = match.error;
        matchCell.append(detail);
      }
      const competitorCell = document.createElement('td');
      competitorCell.textContent = formatCatalogMoney(comparison.competitor);
      const differenceCell = document.createElement('td');
      differenceCell.textContent = comparison.ownDifference === null ? '—' : `${comparison.ownDifference > 0 ? '+' : ''}${comparison.ownDifference.toFixed(2)} грн`;
      const actionCell = document.createElement('td');
      actionCell.className = 'catalog-action-group';
      if (match.name && ['probable', 'review'].includes(match.status)) {
        actionCell.append(catalogActionButton('Підтвердити', 'confirm', item.key, store));
        actionCell.append(catalogActionButton('Відхилити', 'reject', item.key, store));
      }
      row.append(idCell, itemCell, ownCell, storeCell, matchCell, competitorCell, differenceCell, actionCell);
      rows.push(row);
    }
  }
  clientCatalogRows.replaceChildren(...rows);
  clientCatalogFile.textContent = clientCatalogState.fileName || (items.length ? 'Збережений локальний каталог' : 'Файл ще не імпортовано');
  clientCatalogEmpty.hidden = Boolean(items.length);
  clientCatalogTableWrap.hidden = !items.length;
  clientCatalogSummary.hidden = !items.length;
  clientCatalogSummary.replaceChildren(...[
    `${items.length} товарів`, `${counts.exact} точних / підтверджених`, `${counts.review} потребують перевірки`,
    `${counts.problems} не знайдено / помилки`, `${counts.pending} ще не перевірено`,
  ].map((text) => { const element = document.createElement('span'); element.textContent = text; return element; }));
  clientCatalogStart.disabled = clientCatalogState.running || !items.length || isAccessBlocked();
  clientCatalogExport.disabled = clientCatalogState.running || !items.length || !items.some((item) => Object.keys(item.matches || {}).length);
  clientCatalogClear.disabled = clientCatalogState.running || !items.length;
}

function catalogActionButton(label, action, itemKey, store) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'compact-button';
  button.textContent = label;
  button.dataset.catalogAction = action;
  button.dataset.itemKey = itemKey;
  button.dataset.store = store;
  return button;
}

function formatCatalogMoney(value) {
  return value === null || value === undefined || !Number.isFinite(Number(value)) ? '—' : `${Number(value).toFixed(2)} грн`;
}

function setClientCatalogBusy(busy) {
  clientCatalogImport.disabled = busy;
  clientCatalogTemplate.disabled = busy;
  clientCatalogClear.disabled = busy;
  clientCatalogConfirmImport.disabled = busy || !clientCatalogState.pendingImport;
  clientCatalogCancelImport.disabled = busy;
  clientCatalogMappingRows.querySelectorAll('select').forEach((select) => { select.disabled = busy; });
  clientCatalogMode.disabled = busy;
  clientCatalogFilter.disabled = busy;
  clientCatalogStorePicker.querySelectorAll('input').forEach((input) => { input.disabled = busy; });
  clientCatalogStart.hidden = busy;
  clientCatalogCancel.hidden = !busy;
  clientCatalogCancel.disabled = false;
  clientCatalogClose.disabled = busy;
  clientCatalogSpinner.hidden = !busy;
  clientCatalogDialog.querySelectorAll('form[method="dialog"] button').forEach((button) => { button.disabled = busy; });
}

function setClientCatalogStatus(message, type = 'idle') {
  clientCatalogStatus.textContent = message;
  clientCatalogStatus.dataset.type = type;
}

function recordDiagnosticEvent(event) {
  if (typeof parserApi?.recordDiagnosticEvent !== 'function') return;
  parserApi.recordDiagnosticEvent(event).catch(() => {});
}

async function exportDiagnostics() {
  if (!parserAvailable || typeof parserApi?.exportDiagnostics !== 'function') return showLaunchHint();
  if (state.parsing) return;
  saveDiagnosticsButton.disabled = true;
  setStatus('Перевіряю ліцензію, сервер і технічний журнал…', 'loading');
  try {
    const result = await parserApi.exportDiagnostics();
    if (result?.saved) {
      setStatus(`Діагностику збережено: ${result.filePath}. Передайте файл власнику Price Monitor.`, 'success');
    } else if (result?.canceled) {
      setStatus('Збереження діагностики скасовано.', 'idle');
    } else {
      setStatus('Не вдалося сформувати діагностичний файл.', 'error');
      recordDiagnosticEvent({ area: 'storage', outcome: 'error', code: 'diagnostic_export_failed' });
    }
  } catch (_error) {
    setStatus('Не вдалося сформувати діагностичний файл.', 'error');
    recordDiagnosticEvent({ area: 'storage', outcome: 'error', code: 'diagnostic_export_failed' });
  } finally {
    saveDiagnosticsButton.disabled = state.parsing;
  }
}

async function sendDiagnostics() {
  if (!parserAvailable || typeof parserApi?.sendDiagnostics !== 'function') return showLaunchHint();
  if (state.parsing) return;
  sendDiagnosticsButton.disabled = true;
  setStatus('Формую безпечний звіт і надсилаю власнику…', 'loading');
  try {
    const result = await parserApi.sendDiagnostics();
    if (result?.accepted) {
      const repeated = result.repeated ? ` · повторне звернення №${result.repeatCount}` : '';
      setStatus(`Діагностику надіслано. Номер звернення: ${result.caseId}${repeated}`, 'success');
    } else if (result?.reason === 'server_unavailable') {
      setStatus('Сервер тимчасово недоступний. Збережіть діагностику у файл і передайте її вручну.', 'warning');
    } else {
      setStatus('Не вдалося надіслати діагностику. Скористайтеся збереженням у файл.', 'error');
    }
  } catch (_error) {
    setStatus('Не вдалося надіслати діагностику. Скористайтеся збереженням у файл.', 'error');
  } finally {
    sendDiagnosticsButton.disabled = state.parsing;
  }
}

function setStatus(message, type) {
  statusElement.textContent = message;
  statusElement.dataset.type = type;
  statusSpinner.hidden = type !== 'loading';
}

function storeName(store) {
  return { eva: 'EVA', varus: 'VARUS', makeup: 'MAKEUP', aurora: 'Аврора', notino: 'Notino', rozetka: 'Rozetka' }[store] || store;
}

function showLaunchHint() {
  setStatus('Це файл програми. Запустіть Price Monitor через інсталятор або готовий .exe з папки release.', 'error');
}
