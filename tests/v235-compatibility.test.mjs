import test from 'node:test';
import assert from 'node:assert/strict';
import { checkUiCompatibility, assertUiCompatibility } from '../src/ui-compatibility.mjs';

const origin = 'https://127.0.0.1:43123';

function element(tag, className = '', children = '', extra = '') {
  const cleaned = extra.replace(/^,/, '');
  const props = `{${[className ? `className:"${className}"` : '', cleaned].filter(Boolean).join(',')}}`;
  return `A.createElement("${tag}",${props}${children ? `,${children}` : ''})`;
}

function baseFixture() {
  const markers = ['user-input-step', 'planner-response-text', 'pending-user-messages',
    'terminal-active', 'terminal-tab-surface', 'setup-script-output', 'file-title-name',
    'breadcrumb-segment', 'project-selector-item', 'branch-option', 'entity-pill',
    'activity-lane-label', 'subagent-tab-header-title', 'model-selector-item', 'input-attachment']
    .map(name => element('div', '', '', `"data-testid":"${name}"`));
  markers.push(element('div', '', '', '"data-testid":`github-repo-option-${id}`'));
  markers.push(element('div', 'max-w-2xl mx-auto flex-col gap-4'));
  markers.push(element('div', '', element('span', 'truncate text-left', 'model.label'), ',"data-testid":"model-selector-panel"'));
  markers.push(element('span', 'truncate text-left', 'group.base', ',"data-testid":"model-selector-effort-group"'));
  markers.push(element('div', '', 'effort', ',"data-testid":"model-selector-effort-option"'));
  markers.push(element('div', 'relative flex items-center gap-3 p-3 rounded-xl',
    element('div', 'flex-1 min-w-0 flex flex-col gap-0.5 pr-4',
      `${element('div', 'font-medium text-foreground truncate', 'plugin.name')},${element('div', 'text-muted-foreground truncate', 'plugin.description')}`)));
  markers.push(element('section', 'flex flex-col gap-3', element('div', 'flex flex-col gap-1 px-3', 'heading'), ',"aria-label":shelf.title'));
  markers.push(element('div', 'flex flex-col gap-3',
    `${element('h1', 'font-medium tracking-tight leading-tight text-foreground truncate min-w-0', 'plugin.name')},${element('p', 'text-muted-foreground leading-relaxed', 'plugin.description')}`));
  return markers.join(';');
}

function executingClient(source) {
  return {
    async call(method, params) {
      assert.equal(method, 'Runtime.evaluate');
      const run = new Function('window', 'location', 'fetch', `return ${params.expression}`);
      const windowObject = {};
      windowObject.top = windowObject;
      const value = await run(windowObject, { origin, pathname: '/' }, async () => ({ ok: true, text: async () => source }));
      return { result: { value } };
    },
  };
}

function v235Fixture() {
  const userTime = [
    element('div', '', element('div', '', element('div', 'relative p-0.5', 'items', '"data-testid":"user-message-content"'), '"data-testid":"user-message-bubble"'), '"data-testid":"user-input-step"'),
    `var Actions=({formattedTime:t})=>${element('div', '', `t,${element('span', 'text-sm text-muted-foreground select-none px-1 me-1 self-center whitespace-nowrap', 't', '"data-screenshot-volatile":!0')}`, '"data-testid":"user-message-actions"')}`,
  ].join(';');

  const location = [
    element('div', '', element('span', 'flex items-baseline min-w-0', element('span', 'truncate', 'q')), ',"data-testid":"location-local"'),
    element('div', '', '"Remote"', ',"data-testid":"location-cloud"'),
  ].join(';');

  const sharedComponents = [
    `var Details=({rows:a,testId:b})=>${element('dl', '', 'a.map(({label:c,value:d})=>A.createElement(A.Fragment,null,A.createElement("dt",{},c),A.createElement("dd",{className:"font-mono"},d)))', '"data-testid":b')}`,
    `var OptionBtn=({label:b,testId:k})=>${element('button', '', element('span', 'break-words min-w-0', 'b'), '"data-testid":k')}`,
    `var ErrBox=({testId:a,children:b})=>${element('div', 'text-sm text-error', 'b', 'role:"alert","data-testid":a')}`,
  ].join(';');

  const inlineCard = [
    'A.createElement(Details,{rows:a.details,testId:"inline-card-details"})',
    `A.createElement(OptionBtn,{label:r.label,tag:${element('span', 'text-xs font-medium text-primary shrink-0', '"Recommended"')},testId:\`inline-card-option-\${r.id}\`})`,
    'A.createElement(OptionBtn,{label:c.summary,testId:"inline-card-freeform-answer"})',
    element('span', '', 'settled', '"data-testid":"inline-card-settled-label"'),
    element('button', '', '', '"data-testid":"inline-card-dismiss","aria-label":`Dismiss: ${a.title}`'),
    'A.createElement(ErrBox,{testId:"inline-card-error"},k)',
  ].join(';');

  const inlinePerm = [
    'var N=F.reasonText',
    element('div', '', [
      'A.createElement(OptionBtn,{label:Fzc(U.labelParts,U.label),testId:`inline-permission-scope-${U.scope}`})',
      'A.createElement(ErrBox,{testId:"inline-permission-error"},w)',
      element('button', '', element('span', 'truncate', 'h'), '"data-testid":"subagent-permission-source"'),
      element('p', 'm-0 text-sm text-muted-foreground leading-relaxed break-words', 'N'),
    ].join(','), '"data-testid":"inline-permission-card"'),
  ].join(';');

  const pluginPerms = [
    'var rowProps={"data-testid":"plugin-permission-row",title:a.grant}',
    element('span', '', 'f||"Name unavailable"', '"data-testid":"plugin-permission-name"'),
    element('button', '', '', '"aria-label":`Revoke: ${a.grant}`'),
    element('div', '', `${element('button', '', element('span', 'truncate', 'a'), '"aria-label":`Revoke all: ${a}`')}`, '"data-testid":"plugin-permission-group"'),
    'var defProps={"data-testid":"plugin-permission-default-row",title:h.grant}',
    element('div', '', element('button', '', '"Manage permissions"'), '"data-testid":"plugin-grant-card",title:a.grant'),
  ].join(';');

  const agents = [
    element('div', '', `${element('div', '', 'b', '"data-testid":"coordinator-hover-card-title"')},${element('p', '', 'r', '"data-testid":"coordinator-hover-card-description"')}`, '"data-testid":"coordinator-hover-card"'),
    element('div', '', `${element('div', '', 'a.name', '"data-testid":"sidebar-agent-hover-card-title"')},${element('p', '', 'f', '"data-testid":"sidebar-agent-hover-card-description"')}`, '"data-testid":"sidebar-agent-hover-card"'),
    element('a', '', element('span', 'truncate', 'f.name'), '"data-testid":`sidebar-agent-row-${f.id}`,title:A'),
    element('div', '', 'd', '"data-testid":"coordinators-show-item"'),
  ].join(';');

  const dictation = [
    element('div', '', `${element('span', 'text-foreground', 'P.name')},${element('span', 'text-muted-foreground truncate', 'P.nativeName')}`, '"data-testid":`dictation-language-option-${P.code}`'),
    element('div', '', 'P.name', '"data-testid":`dictation-language-pill-${P.code}`'),
  ].join(';');

  const misc = [
    element('div', '', element('span', 'font-mono', 'M'), '"data-testid":"permission-trigger-command",title:M'),
    element('div', '', 'J.label', '"data-testid":`filter-custom-${J.id}`,"aria-label":J.label'),
    element('span', '', 'a', '"data-testid":"doc-row-title"'),
    'A.createElement(CelChip,{testId:`trigger-cel-self-${H}`,description:"Matches this automation\'s active identity."})',
    element('span', '', '"WSL: ",a', '"data-testid":"sidebar-wsl-label"'),
    'const projId=`conversation-project-${w.project.id}`',
  ].join(';');

  return [baseFixture(), userTime, location, sharedComponents, inlineCard, inlinePerm, pluginPerms, agents, dictation, misc].join(';');
}

test('2.35.1 compatibility checks pass for updated and newly added content structures', async () => {
  const source = v235Fixture();
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  assert.equal((await assertUiCompatibility(executingClient(source), origin)).compatible, true);

  for (const [before, after, rule] of [
    ['me-1', 'ml-2', 'user-message-time-control'],
    ['"Remote"', 'env.name', 'location-content'],
    ['"Recommended"', '"Choice"', 'inline-card-content'],
    ['Dismiss: ${a.title}', 'Close', 'inline-card-content'],
    ['F.reasonText', 'F.staticLabel', 'inline-permission-content'],
    ['role:"alert"', 'role:"note"', 'inline-permission-content'],
    ['"Name unavailable"', 'a.label', 'plugin-permission-content'],
    ['"Manage permissions"', '"Open"', 'plugin-permission-content'],
    ['a.name', 'a.title', 'sidebar-agent-content'],
    ['P.nativeName', '"static"', 'dictation-languages-content'],
    ['"WSL: ",a', '"WSL"', 'workspace-trigger-content'],
  ]) {
    assert(checkUiCompatibility(source.replace(before, after)).missing.includes(rule), `${rule}: ${before}`);
  }
});

test('2.36 shared inline-card details component may use a block-bodied arrow', () => {
  const rows = 'a.map(({label:c,value:d})=>A.createElement(A.Fragment,null,A.createElement("dt",{},c),A.createElement("dd",{className:"font-mono"},d)))';
  const expression = `var Details=({rows:a,testId:b})=>${element('dl', '', rows, '"data-testid":b')}`;
  const blockBody = `var Details=({rows:a,testId:b})=>{var v=A.useContext(V);\nreturn ${element('dl', '', rows, '"data-testid":b')}}`;
  const source = v235Fixture().replace(expression, blockBody);
  assert.notEqual(source, v235Fixture());
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  assert(checkUiCompatibility(source.replace('className:"font-mono"', 'className:"text-xs"'))
    .missing.includes('inline-card-content'));
});
