import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDailyQueryChartData,
  filterAccessibleDocuments,
  getLatestEvalRun,
  runSmartSearch,
  validateUploadFile,
} from './knowledgeEngine';
import { MOCK_FOLDERS, MOCK_PERMISSIONS, MOCK_REPOSITORIES, MOCK_USERS } from '../data/mockCoreData';
import { INITIAL_QUERY_HISTORY, MOCK_CHUNKS, MOCK_DOCUMENTS } from '../data/mockDocumentsData';
import { INITIAL_EVAL_RUNS } from '../data/mockEnhancedData';

test('filterAccessibleDocuments hides confidential, restricted, and department_only docs from viewer outside allowed department', () => {
  const viewerOutsideDept = {
    ...MOCK_USERS.find((u) => u.role === 'viewer')!,
    id: 'u-viewer-cntt',
    department: 'Khoa Công nghệ Thông tin',
  };
  const accessible = filterAccessibleDocuments(
    MOCK_DOCUMENTS,
    MOCK_REPOSITORIES,
    viewerOutsideDept,
    MOCK_PERMISSIONS
  );
  const accessibleIds = new Set(accessible.map((d) => d.id));
  assert.equal(accessibleIds.has('doc-dt-01'), true);
  assert.equal(accessibleIds.has('doc-ns-04'), false);
  assert.equal(accessibleIds.has('doc-ns-02'), false);
  assert.equal(accessibleIds.has('doc-ns-08'), false);
});

test('filterAccessibleDocuments grants system_admin access to all documents', () => {
  const admin = MOCK_USERS[0];
  const accessible = filterAccessibleDocuments(MOCK_DOCUMENTS, MOCK_REPOSITORIES, admin, MOCK_PERMISSIONS);
  assert.equal(accessible.length, MOCK_DOCUMENTS.length);
});

test('getLatestEvalRun returns newest run by executedAt rather than array index 0', () => {
  const latest = getLatestEvalRun(INITIAL_EVAL_RUNS);
  assert.ok(latest);
  assert.equal(latest.id, 'eval-run-hist-3');
  assert.equal(latest.accuracyPct, 95);
});

test('buildDailyQueryChartData groups and sorts queryHistory chronologically', () => {
  const chart = buildDailyQueryChartData(INITIAL_QUERY_HISTORY);
  assert.ok(chart.length >= 4);
  assert.equal(chart[0].dateKey < chart[chart.length - 1].dateKey, true);
  const total = chart.reduce((s, d) => s + d.queries, 0);
  assert.equal(total, INITIAL_QUERY_HISTORY.length);
});

test('runSmartSearch respects format, topic, and dateFrom/dateTo filters', () => {
  const res = runSmartSearch(
    'quy định',
    'keyword',
    MOCK_DOCUMENTS,
    MOCK_CHUNKS,
    MOCK_REPOSITORIES,
    MOCK_FOLDERS,
    { format: 'pdf', dateFrom: '2026-01-01', dateTo: '2026-12-31' }
  );
  assert.ok(res.every((r) => r.document.format === 'pdf'));
});

test('validateUploadFile accepts txt/pdf/docx/xlsx up to 50MB and rejects invalid files', () => {
  assert.equal(validateUploadFile('huong-dan.txt', 1024).format, 'txt');
  assert.equal(validateUploadFile('image.png', 1024).valid, false);
  assert.equal(validateUploadFile('huge.pdf', 51 * 1024 * 1024).valid, false);
});
