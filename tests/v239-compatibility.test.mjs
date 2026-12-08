import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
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
      const value = await run(windowObject, { origin, pathname: '/feeds' }, async () => ({ ok: true, text: async () => source }));
      return { result: { value } };
    },
  };
}

const marked = (id, tag = 'div', classes = '', children = '', props = '') =>
  element(tag, classes, children, `"data-testid":${id.startsWith('`') ? id : JSON.stringify(id)}${props ? `,${props}` : ''}`);
const span = (classes, children) => element('span', classes, children);
const nodes = (...values) => values.join(',');

const settings = [
  ['select-plan-content', 'plan.subtitle', 'plan.description', nodes(
    marked('select-plan-card', 'div', '', nodes(
      marked('select-plan-row', 'div', '', nodes(
        span('leading-normal truncate', span('font-medium', 'plan.title')),
        span('text-muted-foreground mt-0.5 leading-normal truncate', 'plan.subtitle'))),
      element('div', 'flex items-center gap-3', element('button', '', '', '"aria-label":upgrade')))),
    marked('select-plan-lookup-error', 'div', '', span('leading-normal break-words', 'error.message')))],
  ['user-mcp-server-content', 'server.displayName', 'server.label',
    marked('`user-mcp-server-${id}`', 'li', '', element('div', 'flex flex-col', nodes(
      span('font-medium text-foreground truncate', 'server.displayName'),
      span('text-sm text-muted-foreground truncate', 'server.mcpServerUrl + (connected ? "Connected" : expired ? "Expired" : "Not signed in")'))))],
  ['media-link-preview-content', 'title:media.title', 'title:media.name',
    marked('media-link-preview-tile', 'button', '', span('max-w-full truncate text-sm', 'media.title'), '"aria-label":describe(media),title:media.title')],
  ['spotlight-member-aria', 'title:member.readableTitle', 'title:member.name',
    marked('featured-carousel-member-tile', 'button', '', '', 'title:member.readableTitle,"aria-label":describe(member)')],
];

const topic = [
  ['topic-route-content', '"data-testid":"topic-route-match-reason"', '"data-testid":"topic-route-explanation"', nodes(
    marked('topic-live-match-hints', 'div', '', marked('`topic-live-match-hint-${id}`', 'button', '',
      span('min-w-0 max-w-64 truncate', 'thread.title || "Untitled thread"'))),
    marked('topic-route-strip-checking', 'div', '', nodes(marked('topic-route-thought-summary'),
      marked('`topic-route-shortlist-item-${id}`', 'button', '', span('truncate', 'thread.title'), 'title:thread.reason'))),
    marked('topic-route-strip-error', 'div', '', marked('topic-route-error-message'), 'role:"alert"'),
    marked('topic-route-strip-match', 'div', '', nodes(marked('topic-route-match-title'), marked('topic-route-match-reason'))),
    marked('topic-route-strip-ambiguous', 'div', '', nodes(
      element('p', 'm-0 mt-1 break-words text-xs text-muted-foreground', 'reason'),
      marked('`topic-route-row-${id}`', 'div', '', nodes(span('truncate font-medium text-foreground', 'thread.title'),
        element('div', 'mt-0.5 break-words text-xs text-muted-foreground', 'thread.reason'))))),
    element('dl', '', nodes(marked('`${details}-about`', 'dd'), marked('`${details}-people`', 'dd', '',
      element('span', '', 'people', '"data-find-ignore":"true"')), marked('`${details}-started`', 'dd')), '"data-testid":details'))],
  ['topic-feed-thread-content', '"data-testid":"topic-feed-thread-summary"', '"data-testid":"topic-feed-summary"',
    marked('topic-feed-thread-row', 'div', '', marked('topic-feed-thread-open', 'button', '', nodes(
      marked('topic-feed-thread-title', 'span', '', 'thread.title || "Untitled thread"'), marked('topic-feed-thread-summary'),
      marked('topic-feed-thread-last-reply'), marked('topic-feed-thread-live'))))],
  ['chat-attachment-content', '"Preview "+filename', '"Show "+filename', nodes(
    marked('agent-remote-session-attachment-error', 'button', '', nodes(span('truncate max-w-[14rem]', 'filename'),
      span('text-muted-foreground', '"· Retry"')), '"aria-label":"Retry loading "+filename,title:error'),
    marked('agent-remote-session-attachment-file', 'button', '', nodes(span('truncate text-sm font-medium text-foreground', 'filename'),
      span('truncate text-xs text-error', '"Download failed · Retry"')), '"aria-label":"Download "+filename,title:filename'),
    marked('agent-remote-session-attachment-tile', 'button', '', '', '"aria-label":"Preview "+filename,title:filename'))],
];

const chat = [
  ['session-model-picker-content', '"data-effort":effort', '"data-level":effort', nodes(
    marked('agent-topics-composer-model-picker'),
    marked('`${picker}-value`', 'span', 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap', 'value'),
    marked('`${id}-group`', 'button', '', nodes(span('truncate text-left text-sm', 'label'),
      span('shrink-0 text-sm opacity-70', 'effort')), '"data-model-base":base'),
    element('button', '', nodes(span('truncate text-left text-sm', 'label'), span('truncate text-xs text-muted-foreground', 'desc')),
      '"data-testid":testId?.(label),"data-model-label":label'),
    element('button', '', '', '"data-testid":testId?.(effort),"data-effort":effort'))],
  ['new-team-agents-content', 'agent.name', 'agent.label',
    marked('new-team-agents-popover', 'div', '', marked('new-team-agents-list', 'div', '', marked('`new-team-agent-row-${id}`', 'div', '',
      nodes(span('truncate text-compact font-medium text-foreground', 'agent.name'), span('rounded-full', '"Member"')))))],
  ['side-question-origin-content', '"Show"', '"Open"',
    marked('side-question-origin', 'button', '', nodes(span('min-w-0 flex-1 truncate text-secondary-foreground', 'summary'),
      span('shrink-0 font-medium text-secondary-foreground', '"Show"')))],
  ['automation-run-content', 'className:"truncate"', 'className:"break-words"', nodes(
    marked('automation-run', 'button', '', span('truncate', 'label'), '"data-outcome":outcome'),
    marked('automation-model-unavailable', 'div', '', 'A.createElement("span",null,model,". Pick a model to change it.")'))],
];

const computer = [
  ['computer-live-window-strip', 'tab.fullLabel', 'tab.description',
    marked('computer-live-window-tab', 'button', '', span('min-w-0 truncate', 'tab.label'), 'title:tab.fullLabel')],
  ['computer-live-viewport-box', 'windowInfo.title', 'windowInfo.label', nodes(
    marked('computer-live-viewport-frame'), element('div', '', '', '"data-agy-content-box":"","aria-label":windowInfo.title'))],
  ['computer-live-pane-headers', 'pane.agentLabel', 'pane.label', nodes(
    element('div', '', span('truncate shrink-0 font-medium', 'pane.title'), '"data-agy-strip-row":""'),
    span('truncate shrink min-w-0 text-muted-foreground', 'pane.agentLabel'))],
  ['computer-live-agent-filter', 'item.title', 'item.label', element('div', '', nodes(
    element('button', '', '"All agents"'), element('button', '', 'item.title')), '"data-agy-agent-filter":""')],
  ['computer-live-chips', 'chip.key', 'chip.label', element('span', '', 'chip.title', '"data-agy-chip":chip.key')],
  ['computer-subagent-step-title', 'title:stepTitle', 'title:"Step"', marked('computer-subagent-step', 'li', '',
    element('span', 'min-w-0 truncate tabular-nums', 'stepTitle', 'title:stepTitle'))],
  ['computer-confirmation-title', ',actionTitle);', ',action.title);', [
    `function Receipt({receipt,detailRows}) { return ${element('dl', '', nodes(
      element('dt', 'whitespace-nowrap text-muted-foreground', 'field'),
      element('dd', 'm-0 min-w-0 text-foreground break-words', 'value'), marked('computer-confirmation-crop', 'img')))}; }`,
    'const note = "Agent note: " + agentText;',
    `${marked('computer-confirmation-card', 'div', '', nodes('A.createElement(Header,{label:"Confirmation",title:actionTitle})',
      marked('computer-confirmation-agent', 'div', '', 'note'), 'A.createElement(Receipt,{receipt:receipt,detailRows:rows})'))};`,
    `${span('text-compact font-semibold text-foreground leading-snug break-words', 'actionTitle')};`,
  ].join('\n')],
];

const workspace = [
  ['declared-permissions-args', 'arg.description', 'arg.summary', marked('declared-permissions-arg', 'div', '', nodes(
    element('label', '', 'arg.key'), span('text-muted-foreground', 'arg.description'),
    span('truncate', 'path || "No folder selected"'), marked('declared-permissions-arg-input', 'input')))],
  ['user-message-attachments', '"aria-label":expandLabel', 'title:expandLabel', [
    'const expandLabel = "Expand message";',
    `${marked('user-input-step', 'div', '', nodes(marked('user-message-content', 'div', '', 'body', '"aria-label":expandLabel'),
      marked('user-message-media-scroll', 'div', '', nodes(
        element('button', '', '', '"aria-label":"View video attachment "+index'),
        element('button', '', '', '"aria-label":"View image attachment "+index')))))};`,
  ].join('\n')],
  ['doc-row-fallback-title', ',ruleTitle)', ',rule.title)',
    `const ruleTitle = rule.title || "Rule "+String(index); ${marked('doc-row-title', 'span', '', 'ruleTitle')}`],
];

const cases = [...settings, ...topic, ...chat, ...computer, ...workspace];
const fixture = () => [baseFixture(), ...cases.map(([, , , source]) => source)].join(';\n');

test('2.39 保护结构通过本地与页面内检查，旧布局不要求新版功能', async () => {
  const source = fixture();
  assert.deepEqual(checkUiCompatibility(baseFixture()), { compatible: true, missing: [] });
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  assert.equal((await assertUiCompatibility(executingClient(source), origin)).compatible, true);
});

for (const [rule, before, after, source] of cases) {
  test(`2.39 结构变化报告 ${rule}`, () => {
    assert.ok(source.includes(before));
    const modified = fixture().replace(source, () => source.replace(before, after));
    assert.ok(checkUiCompatibility(modified).missing.includes(rule));
  });
}

const bundle = new URL('../.work/2.39/main.js', import.meta.url);
test('2.39.0 官方静态脚本通过兼容检查', { skip: !existsSync(bundle) && '本机未保存 2.39.0 静态脚本' }, () => {
  assert.deepEqual(checkUiCompatibility(readFileSync(bundle, 'utf8')), { compatible: true, missing: [] });
});
