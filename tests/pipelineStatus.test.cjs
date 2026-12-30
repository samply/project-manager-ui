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
const LocalApprovalState = enumOf(['CREATED', 'ACCEPTED', 'REJECTED']);
// The renamable texts (uiTexts.ts) are loaded for real: the tooltips use the deployment's name of the phase
const loadModule = (file, moduleRequire) => {
    const code = ts.transpileModule(fs.readFileSync(require.resolve(file), 'utf8'),
        {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020}}).outputText;
    const moduleContext = {exports: {}, require: moduleRequire, Object};
    vm.runInNewContext(code, moduleContext);
    return moduleContext.exports;
};
const uiTexts = loadModule('../src/services/uiTexts.ts', path => {
    if (path === '@/services/projectManagerBackendService') return {LocalApprovalState, ProjectState};
    throw new Error(`Unexpected import: ${path}`);
});
const {UiText} = uiTexts;
const requireStub = path => {
    if (path === '@/services/uiTexts') return uiTexts;
    if (path === '@/services/projectManagerBackendService') {
        return {LocalApprovalState, ProjectState, ProjectBridgeheadState: enumOf(['ACCEPTED']), UserProjectState: enumOf(['ACCEPTED', 'REJECTED'])};
    }
    throw new Error(`Unexpected import: ${path}`);
};
const context = {exports: {}, require: requireStub, Map, Set, Array};
vm.runInNewContext(compiled.outputText, context);
const {classifyLocalApproval, isBlockedByLocalApproval} = context.exports;

test('an accepted local approval is done, a rejected one failed, required or not', () => {
    [true, false].forEach(required => {
        assert.equal(classifyLocalApproval('ACCEPTED', 'LOCAL_APPROVAL', required).classification, 'done');
        assert.equal(classifyLocalApproval('REJECTED', 'LOCAL_APPROVAL', required).classification, 'failed');
    });
    assert.equal(classifyLocalApproval('REJECTED', 'FINAL', false).tooltip, 'Local approval rejected');
});

test('a rejection always blocks the query, a missing decision only if it is required', () => {
    assert.equal(isBlockedByLocalApproval('REJECTED', false), true);
    assert.equal(isBlockedByLocalApproval('REJECTED', true), true);
    assert.equal(isBlockedByLocalApproval('CREATED', true), true);
    assert.equal(isBlockedByLocalApproval('CREATED', false), false);
    assert.equal(isBlockedByLocalApproval('ACCEPTED', true), false);
});

test('without local approval in the deployment nothing blocks the query', () => {
    assert.equal(isBlockedByLocalApproval(undefined, true), false);
});

test('before the local approval phase it has not started', () => {
    ['REVIEW', 'CENTRAL_APPROVAL', undefined].forEach(state =>
        assert.equal(classifyLocalApproval('CREATED', state, true).classification, 'grey'));
});

test('without decision from the local approval phase on: pending if required, else not provided', () => {
    ['LOCAL_APPROVAL', 'FINAL'].forEach(state => {
        assert.equal(classifyLocalApproval('CREATED', state, true).classification, 'warning');
        assert.equal(classifyLocalApproval('CREATED', state, false).classification, 'not_required');
    });
});

test('the tooltips of a local approval without decision use the name of the phase', () => {
    uiTexts.configureUiTexts({});
    assert.equal(classifyLocalApproval('CREATED', 'FINAL', true).tooltip, 'Local approval pending');
    assert.equal(classifyLocalApproval('CREATED', 'FINAL', false).tooltip, 'No local approval provided');
    uiTexts.configureUiTexts({[`${UiText.PROJECT_STATE_LABEL_PREFIX}LOCAL_APPROVAL`]: ' Site approval '});
    assert.equal(classifyLocalApproval('CREATED', 'FINAL', true).tooltip, 'Site approval pending');
    assert.equal(classifyLocalApproval('CREATED', 'FINAL', false).tooltip, 'No site approval provided');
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
