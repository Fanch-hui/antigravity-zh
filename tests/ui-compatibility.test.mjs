import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { assertUiCompatibility, checkUiCompatibility } from '../src/ui-compatibility.mjs';

const origin = 'https://127.0.0.1:47123';
const markers = ['user-input-step', 'planner-response-text', 'pending-user-messages',
  'terminal-active', 'terminal-tab-surface', 'setup-script-output', 'file-title-name',
  'breadcrumb-segment', 'project-selector-item', 'branch-option', 'entity-pill',
  'activity-lane-label', 'subagent-tab-header-title', 'model-selector-item', 'input-attachment'];

function element(tag, classes, children = 'content', props = '') {
  return `A.createElement(${JSON.stringify(tag)},{className:${JSON.stringify(classes)}${props}},${children})`;
}
function fixture({ bundles = true, pluginWrapper = false, legacy = false } = {}) {
  const title = element('div', 'font-medium text-sm text-foreground truncate', 'plugin.name');
  const description = element('div', `${legacy ? 'text-sm' : 'text-xs'} text-muted-foreground truncate`, 'plugin.description');
  const body = element('div', `flex-1 min-w-0 flex flex-col gap-0.5${legacy ? '' : ' pr-4'}`, `${title},${description}`);
  const card = element('div', `relative flex items-center gap-3 p-3 rounded-xl${legacy ? ' h-[72px]' : ''}`,
    pluginWrapper ? element('div', 'wrapper', body) : body);
  const shelf = legacy ? element('div', 'space-y-10', element('section', '',
    `${element('h2', 'text-xl font-medium text-foreground', 'shelf.displayName')},`
      + element('p', 'text-xs text-muted-foreground mt-1', 'shelf.description'), ',"aria-label":shelf.displayName'))
    : element('section', 'flex flex-col gap-3',
    element('div', 'flex flex-col gap-1 px-3', 'shelf.name'), ',"aria-label":shelf.name');
  const bundle = element('div', 'group', element('div', 'min-w-0 flex flex-col gap-2',
    `${element('h3', 'font-medium text-sm text-foreground truncate', 'bundle.name')},`
      + element('div', 'text-xs text-muted-foreground leading-relaxed', 'bundle.description')),
  ',"data-testid":`bundle-card-${bundle.id}`');
  const bundleShelf = element('section', 'flex flex-col gap-3',
    element('div', 'flex flex-col gap-1 px-3'), ',"data-testid":"marketplace-bundles-shelf"');
  const detail = element('div', legacy ? 'mt-2' : 'flex flex-col gap-3',
    `${element('div', 'flex', element('h1',
      `${legacy ? 'text-2xl font-bold' : 'text-lg font-medium'} tracking-tight leading-tight text-foreground truncate min-w-0`, 'plugin.name'))},`
      + element('p', `text-sm text-muted-foreground${legacy ? ' mt-3' : ''} leading-relaxed`, 'plugin.description'));
  const newerMarkers = ['terminal-tab-surface', 'entity-pill', 'subagent-tab-header-title'];
  return [
    ...markers.filter(name => !legacy || !newerMarkers.includes(name))
      .map(name => element('div', '', 'value', `,"data-testid":${JSON.stringify(name)}`)),
    ...(legacy ? [element('div', '', 'terminal', ',"data-testid":"terminal-surface"'),
      element('div', '', 'panes', ',"data-testid":"terminal-split-container"'),
      element('span', '', 'file.name', ',"data-uri":file.uri,"data-quotable-inline":"true"'),
      element('div', '', 'subagent', ',"data-testid":"subagent-node"'),
      element('span', 'text-xs font-medium truncate flex-1 min-w-0', 'agent.toolSummary')]
      : [element('label', '', 'repo.name', ',"data-testid":`github-repo-option-${repo.id}`')]),
    element('div', 'max-w-2xl mx-auto flex-col gap-4'), card, shelf, detail,
    element('div', '', 'models', ',"data-testid":"model-selector-panel"'),
    element('span', 'truncate text-xs text-left', 'model.label'),
    element('span', 'truncate text-xs text-left', 'model.base', ',"data-testid":"model-selector-effort-group"'),
    element('span', '', 'effort.label', ',"data-testid":"model-selector-effort-option"'),
    ...(bundles ? ['const path="/customizations/marketplaces/a/bundles/b"', bundle, bundleShelf] : []),
  ].join(';');
}

function executingClient(source, overrides = {}) {
  const requests = [];
  const calls = [];
  const window = {};
  window.top = window;
  const context = { window, location: { origin, pathname: '/' }, AbortSignal,
    fetch: async (url, options) => {
      requests.push({ url, options });
      return { ok: true, text: async () => source };
    }, ...overrides };
  const client = { call: async (method, params, timeout) => {
    calls.push({ method, params, timeout });
    const value = await vm.runInNewContext(params.expression, context);
    return { result: { value: JSON.parse(JSON.stringify(value)) } };
  } };
  return { client, requests, calls };
}

test('compatible rendering structures accept additional and reordered classes and unrelated UI changes', () => {
  const source = fixture().replace(/className:"([^"]*)"/g, (_, classes) =>
    `className:${JSON.stringify(`new-style ${classes.split(' ').reverse().join(' ')}`)}`);
  assert.deepEqual(checkUiCompatibility(`${source};${element('button', 'extra', '"New feature"')}`),
    { compatible: true, missing: [] });
  assert.deepEqual(checkUiCompatibility(fixture({ bundles: false })), { compatible: true, missing: [] });
});

test('mutually exclusive class branches cannot satisfy a structural selector', () => {
  const source = fixture({ bundles: false }).replace(
    'className:"flex-1 min-w-0 flex flex-col gap-0.5 pr-4"',
    'className:compact?"flex-1 min-w-0 flex flex-col gap-0.5 pr-4":"flex-1 min-w-0 flex flex-col gap-0.5"');
  assert(checkUiCompatibility(source).missing.includes('plugin-card-content'));
});

test('the older customization layout checks its corresponding terminal, reference and subagent protection', () => {
  assert.deepEqual(checkUiCompatibility(fixture({ bundles: false, legacy: true })), { compatible: true, missing: [] });
  for (const [before, after, rule] of [
    ['terminal-surface', 'changed-terminal', 'terminal-tab-surface'],
    ['data-uri', 'changed-uri', 'entity-pill'],
    ['subagent-node', 'changed-subagent', 'subagent-tab-header-title'],
    ['h-[72px]', 'h-[80px]', 'plugin-card-content'],
    ['text-xl font-medium', 'text-lg font-medium', 'marketplace-shelf-content'],
    ['mt-3 leading-relaxed', 'mt-4 leading-relaxed', 'plugin-detail-content'],
  ]) assert(checkUiCompatibility(fixture({ bundles: false, legacy: true }).replaceAll(before, after)).missing.includes(rule), rule);
});

test('legacy security origin leaves retain source checks alongside certificate content', () => {
  const security = [
    element('span', '', 'site.host', ',"data-testid":"url-security-host"'),
    element('span', '', 'site.origin', ',"data-testid":"url-security-origin"'),
    element('span', '', 'site.summary', ',"data-testid":"url-security-summary"'),
    element('dl', '', `${element('dd', 'text-foreground', 'certificate.subjectName')},${element('dd', 'text-foreground', 'certificate.issuer')}`,
      ',"data-testid":"url-security-certificate"'),
  ].join(';');
  assert.deepEqual(checkUiCompatibility(`${fixture()};${security}`), { compatible: true, missing: [] });
  assert(checkUiCompatibility(`${fixture()};${security.replace('site.origin', 'site.unverified')}`).missing.includes('security-certificate-content'));
});

test('missing critical content attributes reject injection even when marker strings remain elsewhere', () => {
  for (const marker of [...markers, 'github-repo-option-']) {
    const source = fixture().replaceAll(marker, `renamed-${marker}`) + `;const example=${JSON.stringify(marker)}`;
    const result = checkUiCompatibility(source);
    assert.equal(result.compatible, false, marker);
    assert(result.missing.some(name => marker.startsWith(name)), marker);
  }
});

test('changed plugin and bundle protection structures reject injection', () => {
  for (const [before, after, rule] of [
    ['gap-0.5 pr-4', 'gap-1 pr-4', 'plugin-card-content'],
    ['gap-1 px-3', 'gap-2 px-3', 'marketplace-shelf-content'],
    ['min-w-0 flex flex-col gap-2', 'min-w-0 flex flex-col gap-4', 'bundle-card-content'],
    ['marketplace-bundles-shelf', 'renamed-bundles-shelf', 'bundle-shelf'],
    ['tracking-tight leading-tight', 'tracking-normal leading-tight', 'plugin-detail-content'],
  ]) {
    const result = checkUiCompatibility(fixture().replaceAll(before, after));
    assert.equal(result.compatible, false, rule);
    assert(result.missing.includes(rule), rule);
  }
  assert(checkUiCompatibility(fixture({ pluginWrapper: true })).missing.includes('plugin-card-content'));
});

test('model names must retain protected leaf structure independently of the group label', () => {
  const source = fixture().replace('text-xs text-left"},model.label', 'text-xs text-right"},model.label');
  assert(checkUiCompatibility(source).missing.includes('model-name-content'));
});

test('CDP validation executes a same-origin credential-free static GET and returns only compatibility', async () => {
  const { client, requests, calls } = executingClient(fixture());
  assert.deepEqual(await assertUiCompatibility(client, origin), { compatible: true, missing: [] });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, 'Runtime.evaluate');
  assert.equal(calls[0].params.awaitPromise, true);
  assert.equal(calls[0].params.returnByValue, true);
  assert.equal(calls[0].timeout, 10000);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, '/main.js');
  const { signal, ...options } = requests[0].options;
  assert(signal instanceof AbortSignal);
  assert.deepEqual(JSON.parse(JSON.stringify(options)), {
    method: 'GET', credentials: 'omit', redirect: 'error', mode: 'same-origin', cache: 'force-cache',
  });
  assert(!calls[0].params.expression.includes('document.'));
});

test('CDP validation refuses incompatible source and failures without returning application text', async () => {
  const { client } = executingClient(fixture().replace('planner-response-text', 'changed-response-text'));
  await assert.rejects(assertUiCompatibility(client, origin), /不兼容：planner-response-text/);
  const failed = executingClient(fixture(), { fetch: async () => { throw new Error('private server detail'); } });
  await assert.rejects(assertUiCompatibility(failed.client, origin), /不兼容：static-script$/);
});

test('a navigated page or iframe cannot trigger any static request', async () => {
  for (const overrides of [{ location: { origin: 'https://example.com', pathname: '/' } },
    { location: { origin, pathname: '/external' } }, { window: { top: {} } }]) {
    const { client, requests } = executingClient(fixture(), overrides);
    await assert.rejects(assertUiCompatibility(client, origin), /application-page/);
    assert.equal(requests.length, 0);
  }
  await assert.rejects(assertUiCompatibility({}, 'https://example.com'), /地址无效/);
});

test('internal settings, history and conversation routes can validate the same static interface', async () => {
  for (const pathname of ['/settings', '/history', '/c/example-conversation']) {
    const { client, requests } = executingClient(fixture(), { location: { origin, pathname } });
    assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
    assert.equal(requests.length, 1);
  }
});

function configurationFixture() {
  const conflict = element('div', '', element('div', 'flex items-start gap-3',
    element('div', 'flex-1 min-w-0',
      element('span', 'font-medium text-sm text-foreground truncate', 'name') + ','
      + element('div', 'text-xs text-muted-foreground truncate', 'description'))), ',"data-testid":testId');
  const variable = element('div', 'flex flex-col gap-1',
    element('div', 'flex', element('label', 'text-xs font-semibold', 'variable.title')) + ','
      + element('span', 'text-xs text-muted-foreground', 'variable.description') + ','
      + element('input', 'w-full', '', ',"data-testid":"mcp-config-variable-input"'),
    ',"data-testid":"mcp-config-variable"');
  const provider = element('div', 'flex flex-col',
    element('div', 'flex', element('span', 'text-sm font-medium text-foreground truncate', 'provider.label')) + ','
      + element('p', 'text-xs text-muted-foreground leading-relaxed', 'provider.description'),
    ',"data-testid":`plugin-context-provider-${provider.id}`');
  return [conflict, variable, element('div', '', provider, ',"data-testid":"plugin-context-provider-list"'),
    element('div', '', 'content', ',"data-testid":"plugin-install-conflict-modal"'),
    'const ids=["conflict-current-plugin","conflict-incoming-plugin"]'].join(';');
}

test('2.26 plugin configuration content structures are checked when the feature exists', () => {
  const source = fixture() + ';' + configurationFixture();
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  for (const [before, after, rule] of [
    ['flex items-start gap-3', 'flex items-center gap-3', 'plugin-conflict-content'],
    ['mcp-config-variable-input', 'changed-variable-input', 'mcp-configuration-content'],
    ['text-sm font-medium text-foreground truncate', 'text-sm font-medium text-foreground', 'context-provider-content'],
  ]) {
    const changed = fixture() + ';' + configurationFixture().replaceAll(before, after);
    assert.ok(checkUiCompatibility(changed).missing.includes(rule), rule);
  }
});

test('runtime compatibility evaluation includes plugin configuration protection checks', async () => {
  const { client } = executingClient(fixture() + ';' + configurationFixture());
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
});

function activityRowsFixture() {
  return [
    'function RowContent({testId:a,icon:b,label:d,labelClassName:f}){return A.createElement(A.Fragment,null,A.createElement("span",{className:f},d))}',
    'const Row=A.forwardRef(({testId:a,icon:b,label:d},ref)=>{const label=A.createElement(A.Fragment,null,A.createElement(RowContent,{testId:a,icon:b,label:d,labelClassName:join("min-w-0 truncate")}));const props={"data-testid":a,ref};return A.createElement("button",{...props},label)});Row.displayName="PanelItemRow"',
    'A.createElement(Row,{testId:`accumulated-item-${section.key}`,label:item.label})',
    'A.createElement(Row,{testId:"background-task-row",label:task.label})',
  ].join(';');
}

test('2.27 activity rows require the shared dynamic label and test-id rendering structure', async () => {
  const source = fixture().replace('activity-lane-label', 'removed-marker') + ';' + activityRowsFixture();
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  for (const [before, after] of [
    ['background-task-row', 'changed-task-row'],
    ['accumulated-item-${', 'changed-item-${'],
    ['min-w-0 truncate', 'min-w-0'],
    ['"data-testid":a', '"data-row-id":a'],
    ['className:f},d', 'className:f},other'],
    ['null,A.createElement(\"span\",{className:f},d)', 'null,A.createElement(\"div\",{},A.createElement(\"span\",{className:f},d))'],
    ['{...props},label)', '{...props},A.createElement(\"div\",{},label))'],
    ['A.createElement(Row,{testId:"background-task-row"', 'A.createElement(Other,{testId:"background-task-row"'],
  ]) {
    const changed = source.replace(before, after);
    assert(checkUiCompatibility(changed).missing.includes('activity-lane-label'), before);
  }
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
});

function activityRows228Fixture() {
  return [
    'function Content({testId:a,label:d,labelClassName:f,detail:h,detailClassName:k,trailing:l}){return A.createElement(A.Fragment,null,A.createElement("span",{className:f},d),h&&A.createElement("span",{"data-testid":a?`${a}-detail`:void 0,className:k},h),l)}',
    'const Row=A.forwardRef(({testId:a,label:d,detail:f,hoverAction:h,href:n,onClick:q,...t},ref)=>{var b=A.createElement(Content,{testId:a,label:d,labelClassName:join("min-w-0 truncate"),detail:f});var v=h?A.createElement("div",{},A.createElement("button",{"aria-label":h.ariaLabel})):null;var props={...t,ref,"data-testid":a};return n?A.createElement("a",{...props,href:n},b):q?v?A.createElement("div",{...props,role:"button"},b,v):A.createElement("button",{...props},b):A.createElement("div",{...props},b,v)});',
    'A.createElement(Row,{testId:`accumulated-item-${section.key}`,label:item.label})',
    'A.createElement(Row,{testId:"background-task-row",label:task.label})',
  ].join(';');
}

test('2.28 rows keep labels as direct spans with optional sibling hover actions', async () => {
  const source = fixture().replace('activity-lane-label', 'removed-marker') + ';' + activityRows228Fixture();
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  for (const [before, after] of [
    ['className:f},d', 'className:f},other'],
    ['"data-testid":a}', '"data-row-id":a}'],
    ['{...props,role:"button"},b,v)', '{...props,role:"button"},A.createElement("div",{},b),v)'],
    ['{...props},b,v)', '{...props},v,b)'],
    ['null,A.createElement("span",{className:f},d)', 'null,A.createElement("div",{},A.createElement("span",{className:f},d))'],
  ]) assert(checkUiCompatibility(source.replace(before, after)).missing.includes('activity-lane-label'), before);
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
});

test('2.29 dynamic settings classes and activity labels retain their protected structure', async () => {
  const settings = 'A.createElement("div",{className:join(compact?"p-4":"p-6","flex flex-col gap-4 w-full max-w-2xl mx-auto")},settings)';
  const rows = activityRows228Fixture().replace('className:f},d', 'className:join("agy-hover-label",f)},d');
  const source = fixture().replace('activity-lane-label', 'removed-marker')
    .replace(element('div', 'max-w-2xl mx-auto flex-col gap-4'), settings) + ';' + rows;
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  assert(checkUiCompatibility(source.replace('"agy-hover-label",f', '"agy-hover-label",other'))
    .missing.includes('activity-lane-label'));
  assert(checkUiCompatibility(source.replace('gap-4 w-full max-w-2xl', 'gap-2 w-full max-w-2xl'))
    .missing.includes('settings-surface'));
  assert(checkUiCompatibility(source.replace('compact?"p-4":"p-6","flex flex-col gap-4 w-full max-w-2xl mx-auto"',
    'compact?"p-4":"p-6 flex flex-col gap-4 w-full max-w-2xl mx-auto"'))
    .missing.includes('settings-surface'));
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
});

function newContentFixture() {
  const primary = element('span', 'truncate text-foreground font-normal', 'item.primaryText');
  const secondary = element('span', 'truncate text-muted-foreground font-normal', '"— ",item.secondaryText');
  const option = element('div', '', element('div', '', `${primary},${secondary}`),
    ',"data-testid":"browser-autocomplete-option","data-suggestion-kind":item.kind');
  const autocomplete = element('div', '', option, ',"data-testid":"browser-autocomplete-dropdown"');
  const filename = element('span', '', 'name', ',"data-testid":"webview-download-filename"');
  const open = element('button', '', filename, ',"data-testid":"webview-download-open",title:name');
  const download = element('div', '', `${open},${element('span', '', 'name',
    ',"data-testid":"webview-download-filename",title:name')}`, ',"data-testid":"webview-download-item"');
  const github = 'A.createElement(MenuItem,{"data-testid":"project-selector-github-loading"},"Loading")'
    + ';A.createElement(MenuItem,{"data-testid":"project-selector-github-repo-item","data-repo-slug":slug},'
    + element('span', 'truncate flex-1 min-w-0', 'repo.displayName||slug') + ')';
  const voice = [element('span', '', 'voice||"Not set"', ',"data-testid":"voice-settings-name"'),
    element('div', '', 'selectedVoice.name', ',"data-testid":"voice-picker-name"'),
    element('button', '', '"Change"', ',"data-testid":"voice-settings-change"'),
    element('div', '', 'A.createElement(Select,{options:items,displayResolver:x=>x.label,ariaLabelledBy:"voice-microphone-label"})',
      ',"data-testid":"voice-settings-mic"'), 'const popup={"data-select-popup":"","aria-expanded":false}'].join(';');
  const running = element('section', '', element('div', 'flex items-center',
    element('span', 'truncate font-medium', 'group.title')) + ','
    + element('div', '', element('span', 'text-sm text-foreground truncate', 'item.title'),
      ',"data-testid":"running-row"'), ',"data-testid":"running-group","aria-label":group.title');
  const automation = ['function Value({children:value,onClick:click,testId:id}){return click?A.createElement(Button,{"data-testid":id,className:"inline"},value):A.createElement("span",{},value)}',
  element('div', 'col-start-1 row-start-1 min-w-0',
    `${element('div', 'flex', element('div', 'truncate', 'name', ',"data-testid":"automation-name"'))},`
      + element('div', 'truncate text-muted-foreground', 'metadata')),
  element('button', '', element('span', 'truncate', 'summary'), ',"data-testid":"automation-run"'),
  element('div', '', element('div', '', 'prompt', ',"data-testid":"automation-instructions-markdown"'),
    ',"data-testid":"automation-instructions-text"'),
  element('div', '', element('p', 'm-0 text-[15px] leading-7 text-secondary-foreground', 'description') + ','
    + element('p', 'm-0 text-[13px] text-muted-foreground', 'error'), ',"data-testid":"sidecar-detail"'),
  element('div', '', element('p', 'm-0 text-[15px] leading-7 text-secondary-foreground',
    '"Runs"," ",A.createElement(Value,{testId:"automation-schedule-value"},schedule),'
    + 'project&&project!==sidecar.sidecarId&&A.createElement(A.Fragment,null," ","in"," ",'
    + 'A.createElement(Value,{testId:"sidecar-project-link"},project))," ","with"," ",'
    + 'A.createElement(Value,{testId:"automation-model-value"},model)," ","on this computer."'),
  ',"data-testid":"automation-settings"')].join(';');
  return [autocomplete, 'const search={kind:"search-web",secondaryText:"Google Search"}', github, download,
    voice, running, automation].join(';');
}

test('new browser, voice, running and automation content retains protective structure', async () => {
  const source = fixture() + ';' + newContentFixture();
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  for (const [before, after, rule] of [
    ['item.primaryText', 'item.title', 'browser-autocomplete-content'],
    ['data-suggestion-kind', 'changed-kind', 'browser-autocomplete-content'],
    ['secondaryText:"Google Search"', 'secondaryText:item.title', 'browser-autocomplete-content'],
    ['repo.displayName||slug', 'repo.displayName||other', 'project-selector-github-content'],
    ['"data-testid":"project-selector-github-repo-item"', '"data-testid":"changed-repo-item"', 'project-selector-github-content'],
    ['"data-testid":"webview-download-filename",title:name', '"data-testid":"webview-download-filename",title:other', 'webview-download-content'],
    ['ariaLabelledBy:"voice-microphone-label"', 'ariaLabelledBy:"other-label"', 'voice-settings-content'],
    ['voice||"Not set"', 'voice', 'voice-settings-content'],
    ['selectedVoice.name', 'selectedVoice', 'voice-picker-content'],
    ['text-sm text-foreground truncate"},item.title', 'text-sm text-foreground"},item.title', 'running-content'],
    ['"aria-label":group.title', '"aria-label":"Running"', 'running-content'],
    ['automation-instructions-markdown', 'changed-instructions', 'automation-content'],
    ['},schedule),project&&', '},schedule),dynamic,project&&', 'automation-settings-sentence'],
  ]) assert(checkUiCompatibility(source.replace(before, after)).missing.includes(rule), before);
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
});

test('protected fixed controls require the observed source and leaf structure', async () => {
  const question = element('span', '', element('span', 'shrink-0', 'flag?"Side Question:":"Side Question"'),
    ',"data-testid":"side-question-question"');
  const card = element('div', '', element('div', 'flex-1 flex flex-col gap-1 min-w-0',
    element('span', 'text-sm font-medium text-foreground', '"Failed to parse settings. Fix and restart."')) + ','
    + element('button', '', '', ',"data-testid":"settings-error-messages-copy-button",'
      + '"aria-label":copied?"Copied":"Copy error messages",title:copied?"Copied":"Copy error messages"'),
  ',"data-testid":"settings-error-messages-card"');
  const source = fixture() + ';const tip=state.revertTooltip;'
    + element('button', '', '', ',"data-testid":"revert-button","aria-label":tip') + ';'
    + element('div', '', question, ',"data-testid":"side-question-panel"') + ';' + card;
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  for (const [before, after, rule] of [
    ['tip=state.revertTooltip', 'tip=message.body', 'revert-control'],
    ['flag?"Side Question:":"Side Question"', 'question.title', 'side-question-label'],
    ['"aria-label":copied?"Copied":"Copy error messages"', '"aria-label":error.message', 'settings-error-controls'],
  ]) assert(checkUiCompatibility(source.replace(before, after)).missing.includes(rule), before);
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
});

test('user message time controls preserve the separate message bodies', async () => {
  const label = element('span', 'text-xs text-muted-foreground select-none px-1 mr-1 self-center whitespace-nowrap',
    'time', ',"data-screenshot-volatile":!0');
  const actions = element('div', '', 'time,copy', ',"data-testid":"user-message-actions"');
  const legacyActions = element('div', 'user-input-buttons-container', 'time,copy');
  const modernBody = element('div', '', 'body', ',"data-testid":"user-message-content"');
  const legacyBody = element('div', 'relative flex-1 p-0.5', 'body');
  const modernBubble = element('div', '', modernBody, ',"data-testid":"user-message-bubble"');
  const legacyBubble = element('div', '', `${legacyBody},${legacyActions}`, ',"data-testid":"user-message-bubble"');
  const source = fixture() + ';'
    + `const Time=({formattedTime:time})=>{time=${label};return ${actions}};`
    + element('div', '', `${modernBubble},${legacyBubble}`, ',"data-testid":"user-input-step"');
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  for (const [before, after] of [
    ['formattedTime:time', 'messageText:time'],
    ['"data-screenshot-volatile":!0', '"data-volatile":!0'],
    ['"data-testid":"user-message-content"', '"data-testid":"changed-content"'],
    ['relative flex-1 p-0.5', 'relative flex-1'],
    ['user-input-buttons-container"},time,copy', 'user-input-buttons-container"},message,copy'],
  ]) assert(checkUiCompatibility(source.replace(before, after)).missing.includes('user-message-time-control'), before);
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
});

test('carousel metadata and active update task names retain their content protection structure', async () => {
  const metadata = 'A.createElement("h3",{"data-testid":shown?"featured-carousel-headline":void 0},plugin.name);'
    + 'A.createElement("p",{"data-testid":shown?"featured-carousel-description":void 0},plugin.description);'
    + 'A.createElement("div",{"data-testid":shown?"featured-carousel-actions":void 0},actions);';
  const taskNames = element('div', 'mt-3 bg-background/50 border border-border/50 rounded p-2 max-h-40 overflow-y-auto',
    element('span', '', '"Active Tasks & Conversations:"') + ',' + element('ul', 'space-y-1',
      element('li', 'text-xs text-muted-foreground truncate max-w-[340px]', 'task.title')));
  const source = fixture() + ';' + metadata + taskNames;
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
  assert(checkUiCompatibility(source.replace('featured-carousel-headline', 'changed-headline')).missing.includes('featured-carousel-content'));
  assert(checkUiCompatibility(source.replace('max-w-[340px]', 'max-w-[360px]')).missing.includes('update-task-content'));
});

test('marketplace ownership requires dynamic shelves to remain nested array children', async () => {
  const fixed = element('section', 'flex flex-col gap-3', '"More Plugins"', ',"aria-label":"More Plugins"');
  const dynamic = element('section', 'flex flex-col gap-3', 'item.displayName', ',key:item.id,"aria-label":item.displayName');
  const dynamicArgument = `items.map(item=>{return ${dynamic}})`;
  const source = fixture() + ';' + element('div', 'flex flex-col gap-10', `banner,${dynamicArgument}`)
    + ';' + element('div', 'flex flex-col gap-10', `banner,${fixed}`);
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
  for (const changed of [source.replace('banner,items.map', 'items.map'),
    source.replace('items.map(item=>', 'items.flatMap(item=>'),
    source.replace('key:item.id', 'key:other.id'), fixture() + ';'
      + element('div', 'flex flex-col gap-10', `banner,${dynamicArgument}`) + ';'
      + element('div', 'flex flex-col gap-10', `banner,wrap(${fixed})`)]) {
    assert(checkUiCompatibility(changed).missing.includes('marketplace-heading-source'));
  }
});

test('system heading ownership validates event mappings and renderer step props together', async () => {
  const system = 'const view={systemMessage:{renderer:({step:s,debugMode:d})=>{const uri=s.metadata?.auto_proceed_uri;return A.createElement(Body,{renderInfo:s.renderInfo,fallbackMarkdown:s.message})}}};'
    + 'function label(s){switch(s.eventType){case "goal_stop":return"Goal Verification";case "idle_no_message":return"Idle Guard Warning";case "fork_notice":return"Fork Environment Notice"}};'
    + 'A.createElement(view.renderer,{step:a.step.value})';
  const source = fixture() + ';' + system;
  const { client } = executingClient(source);
  assert.equal((await assertUiCompatibility(client, origin)).compatible, true);
  for (const [before, after] of [['step:a.step.value', 'step:a.value'], ['goal_stop', 'goal_check'],
    ['fallbackMarkdown', 'bodyMarkdown'], ['systemMessage', 'otherMessage']]) {
    assert(checkUiCompatibility(source.replace(before, after)).missing.includes('system-heading-source'), before);
  }
});

test('2.32 bundle path routing without bundle cards and cloud-only plugin connections remain compatible', () => {
  const withoutBundleCards = fixture({ bundles: false }) + ';const path="/customizations/marketplaces/a/bundles/b"';
  assert.deepEqual(checkUiCompatibility(withoutBundleCards), { compatible: true, missing: [] });

  const cloudOnly = element('div', 'flex items-center gap-2',
    element('div', 'min-w-[10rem]',
      element('div', 'truncate text-muted-foreground', 'identity', ',title:identity')),
    ',"data-testid":"plugin-connection-cloud"');
  const cloudSource = `${fixture()};${cloudOnly}`;
  assert.deepEqual(checkUiCompatibility(cloudSource), { compatible: true, missing: [] });
  assert(checkUiCompatibility(cloudSource.replace(',title:identity', ',title:"fixed"')).missing.includes('plugin-connection-content'));
  assert(checkUiCompatibility(cloudSource.replace('truncate text-muted-foreground', 'text-muted-foreground')).missing.includes('plugin-connection-content'));
  assert(checkUiCompatibility(cloudSource.replace('min-w-[10rem]', 'min-w-[8rem]')).missing.includes('plugin-connection-content'));

  const bundleCardOnly = fixture({ bundles: false }) + ';'
    + element('div', 'group', element('div', 'min-w-0 flex flex-col gap-2',
      `${element('h3', 'font-medium text-sm text-foreground truncate', 'bundle.name')},`
        + element('div', 'text-xs text-muted-foreground leading-relaxed', 'bundle.description')),
    ',"data-testid":`bundle-card-${bundle.id}`');
  assert(checkUiCompatibility(bundleCardOnly).missing.includes('bundle-shelf'));
});
