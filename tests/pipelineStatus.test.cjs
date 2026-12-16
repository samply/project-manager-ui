const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const vm = require('node:vm');

// Exercise the actual TypeScript module without adding a frontend test framework (as bridgeheadRoles.test.cjs)
const source = fs.readFileSync(require.resolve('../src/services/pipelineStatus.ts'), 'utf8');
const compiled = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020}});
const enumOf = values => Object.fromEntries(values.map(value => [value, value]));
const ProjectState = enumOf(['DRAFT', 'REVIEW', 'CENTRAL_APPROVAL', 'LOCAL_APPROVAL', 'DEVELOP', 'PILOT', 'FINAL',
    'FINISHED', 'REJECTED', 'ARCHIVED']);
// The renamable texts (uiTexts.ts) are loaded for real: the tooltips use the deployment's name of the phase
const loadModule = (file, moduleRequire) => {
    const code = ts.transpileModule(fs.readFileSync(require.resolve(file), 'utf8'),
        {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020}}).outputText;
    const moduleContext = {exports: {}, require: moduleRequire, Object};
    vm.runInNewContext(code, moduleContext);
    return moduleContext.exports;
};
const uiTexts = loadModule('../src/services/uiTexts.ts', path => {
    if (path === '@/services/projectManagerBackendService') return {ProjectState};
    throw new Error(`Unexpected import: ${path}`);
});
const {UiText} = uiTexts;
const requireStub = path => {
    if (path === '@/services/uiTexts') return uiTexts;
    if (path === '@/services/projectManagerBackendService') {
        return {ProjectState, ProjectBridgeheadState: enumOf(['ACCEPTED']), UserProjectState: enumOf(['ACCEPTED', 'REJECTED'])};
    }
    throw new Error(`Unexpected import: ${path}`);
};
const context = {exports: {}, require: requireStub, Map, Set, Array};
vm.runInNewContext(compiled.outputText, context);
const {classifyLocalApproval} = context.exports;

test('an uploaded local approval is done', () => {
    assert.equal(classifyLocalApproval(true, 'LOCAL_APPROVAL', true).classification, 'done');
});

test('before the local approval phase it has not started', () => {
    ['REVIEW', 'CENTRAL_APPROVAL', undefined].forEach(state =>
        assert.equal(classifyLocalApproval(false, state, true).classification, 'grey'));
});

test('missing from the local approval phase on: red if required, else not provided', () => {
    ['LOCAL_APPROVAL', 'FINAL'].forEach(state => {
        assert.equal(classifyLocalApproval(false, state, true).classification, 'failed');
        assert.equal(classifyLocalApproval(false, state, false).classification, 'not_required');
    });
});

test('the tooltips of a missing local approval use the name of the phase', () => {
    uiTexts.configureUiTexts({});
    assert.equal(classifyLocalApproval(false, 'FINAL', true).tooltip, 'Local approval missing');
    assert.equal(classifyLocalApproval(false, 'FINAL', false).tooltip, 'No local approval provided');
    uiTexts.configureUiTexts({[`${UiText.PROJECT_STATE_LABEL_PREFIX}LOCAL_APPROVAL`]: ' Site approval '});
    assert.equal(classifyLocalApproval(false, 'FINAL', true).tooltip, 'Site approval missing');
    assert.equal(classifyLocalApproval(false, 'FINAL', false).tooltip, 'No site approval provided');
    uiTexts.configureUiTexts({});
});

test('renamable texts: defaults, configured values, blank values ignored', () => {
    uiTexts.configureUiTexts({[`${UiText.PROJECT_STATE_LABEL_PREFIX}REVIEW`]: 'First approval', [UiText.GLANCE_PANEL_TITLE]: '  ',
        [UiText.PHASE_LABEL]: 'Current phase'});
    assert.equal(uiTexts.projectStateLabel('REVIEW'), 'First approval');
    assert.equal(uiTexts.projectStateInSentence('REVIEW'), 'first approval');
    assert.equal(uiTexts.projectStateLabel('CENTRAL_APPROVAL'), 'Central approval');
    assert.equal(uiTexts.glancePanelTitle(), 'At a Glance');
    assert.equal(uiTexts.sitesPanelTitle(), 'Status');
    assert.equal(uiTexts.phaseLabel(), 'Current phase');
    assert.equal(uiTexts.startLocalApprovalButtonText(), 'Start local approval');
    assert.equal(uiTexts.requestPdfPanelTitle(), 'Request PDF');
    assert.equal(uiTexts.otherDocumentsPanelTitle(), 'Documents');
    uiTexts.configureUiTexts({[UiText.OTHER_DOCUMENTS_PANEL_TITLE]: 'Additional documents'});
    assert.equal(uiTexts.otherDocumentsPanelTitle(), 'Additional documents');
    uiTexts.configureUiTexts({[`${UiText.PROJECT_STATE_LABEL_PREFIX}LOCAL_APPROVAL`]: 'Site approval'});
    assert.equal(uiTexts.startLocalApprovalButtonText(), 'Start site approval');
    uiTexts.configureUiTexts({[UiText.START_LOCAL_APPROVAL_BUTTON_TEXT]: 'Central approval granted'});
    assert.equal(uiTexts.startLocalApprovalButtonText(), 'Central approval granted');
    uiTexts.configureUiTexts({});
});
