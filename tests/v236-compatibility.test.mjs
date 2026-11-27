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
      const value = await run(windowObject, { origin, pathname: '/' }, async () => ({ ok: true, text: async () => source }));
      return { result: { value } };
    },
  };
}

function feedFixture() {
  const children = list => list.join(',');
  const body = element('div', '', children([
    element('div', 'flex items-start gap-3 min-w-0', element('div', 'min-w-0 flex-1', children([
      element('div', 'flex items-center gap-1.5 min-w-0', element('h3', 'min-w-0 truncate text-base font-medium text-foreground', 'x')),
      element('div', 'flex items-center gap-1.5 text-sm text-muted-foreground', element('span', 'truncate', 'y.join(" \\u00b7 ")')),
    ]))),
    element('p', 'pl-11 text-base', 'Q', '"data-testid":"feed-card-latest-reply"'),
    element('span', 'min-w-0 flex-1 truncate', 'A.createElement(IY,null,aa)', '"data-testid":"feed-card-now-doing"'),
    element('div', 'pl-11 pt-1', element('div', 'flex items-center gap-3', element('div', 'min-w-0 flex-1', children([
      element('div', 'truncate text-compact font-medium text-foreground', 'a.artifactName'),
      element('div', 'truncate text-sm text-muted-foreground', 'a.detail'),
    ])))),
  ]), '"data-testid":"feed-card-body"');
  const shimmer = `var IY=({children:d})=>${element('span', 'animate-shimmer-text',
    element('span', 'shimmer-text-mask', element('span', 'shimmer-text-content', 'd')))}`;
  const blocker = element('div', '', element('button', '', element('span', 'min-w-0 flex-1', 'xa')), '"data-testid":"feed-card-blocker"');
  return [body, shimmer, blocker].join(';');
}

function detailsFixture() {
  const children = list => list.join(',');
  const spawned = element('p', 'text-compact text-secondary-foreground',
    `a.workerRole??"Worker"," spawned from"," ",${element('span', 'font-medium text-foreground', 'a.parentTitle??"parent conversation"')},"."`);
  return element('aside', '', children([
    element('header', '', children([
      element('div', 'flex items-center gap-2', element('span', 'truncate text-sm text-muted-foreground', 'n')),
      element('h2', 'text-lg font-medium text-foreground line-clamp-2 break-words', 'm'),
    ])),
    element('section', '', spawned),
    element('div', 'p-4', element('div', 'flex flex-col gap-1.5 rounded-xl border p-3', element('p', 'text-compact text-foreground', 'A'))),
    element('div', 'min-w-0 flex-1', children([
      element('div', 'truncate text-compact font-medium text-foreground', 'a.artifactName'),
      element('div', 'truncate text-sm text-muted-foreground', 'x'),
    ])),
    element('section', '', element('h3', 'text-xs', '"Steps"'), '"data-testid":"feed-details-step-plan"'),
    element('section', '', 'x', '"data-testid":"feed-details-plan-content"'),
    element('footer', '', element('span', 'truncate text-sm text-muted-foreground', 'a.artifactName')),
  ]), '"data-testid":"feed-details"');
}

function chatFixture() {
  const children = list => list.join(',');
  const badge = element('span', 'inline-flex', element('span', 'truncate', 'Ga||"In thread"'),
    '"data-testid":"agent-remote-session-search-thread-badge",title:Ga?`Thread: ${Ga}`:"Thread reply"');
  const result = element('button', '', children([
    element('span', 'truncate font-medium text-foreground', 'wa'), badge,
    element('p', 'm-0 line-clamp-2 text-sm text-muted-foreground', 'ra'),
  ]), '"data-testid":"agent-remote-session-search-result"');
  const errors = [
    element('div', '', element('span', 'min-w-0 truncate', 'I.error'), 'role:"alert","data-testid":"agent-remote-session-search-error"'),
    element('span', 'text-sm text-error', 'I.error', 'role:"alert","data-testid":"agent-remote-session-search-error"'),
  ];
  const agents = `A.createElement(GQ,{"data-testid":"sidebar-agents-show-item"},${element('span', 'truncate', 'B.name')},${element('span', 'shrink-0 text-sm text-muted-foreground', '"Non-admin"')})`;
  const message = 'A.createElement(JNb,{contentTestId:"teammate-message-content",contentClassName:"min-w-0"},a)';
  const refs = [
    element('span', 'truncate text-compact font-semibold text-foreground', 'p', '"data-testid":"session-ref-title"'),
    element('span', 'truncate text-sm text-muted-foreground', 'l.snippet', '"data-testid":"session-ref-snippet"'),
    element('button', '', element('span', '', element('span', 'truncate text-sm text-muted-foreground', 'l.metaText')), '"data-testid":"session-ref-card-trigger"'),
    element('button', '', element('span', 'max-w-52 truncate font-medium text-foreground', 'p'), '"data-testid":"session-ref-pill"'),
    element('div', 'flex flex-col gap-2 text-compact', children([
      element('div', 'flex items-center justify-between gap-2 border-b border-border pb-1.5', element('span', 'truncate font-medium text-foreground', 'c')),
      element('div', '', 'x', '"data-testid":"session-ref-hover-messages"'),
      element('p', 'm-0 line-clamp-3', 'l.snippet'),
      element('span', 'truncate text-sm text-muted-foreground', 'n'),
    ]), '"data-testid":"session-ref-hover-popover"'),
  ];
  return [result, ...errors, agents, message, ...refs].join(';');
}

const fixture = () => [baseFixture(), feedFixture(), detailsFixture(), chatFixture()].join(';');

test('2.36 动态流、聊天搜索、Agents 显示菜单与链接预览的保护结构通过兼容检查', async () => {
  const source = fixture();
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  assert.equal((await assertUiCompatibility(executingClient(source), origin)).compatible, true);
  assert.deepEqual(checkUiCompatibility(baseFixture()), { compatible: true, missing: [] });
});

test('2.36 保护结构缺失或改版时报告对应规则', () => {
  const source = fixture();
  for (const [before, after, rule] of [
    ['text-base font-medium', 'text-lg font-medium', 'feed-card-content'],
    ['y.join(" \\u00b7 ")', 'y[0]', 'feed-card-content'],
    ['A.createElement(IY,null,aa)', 'aa', 'feed-card-content'],
    ['shimmer-text-mask', 'shimmer-mask', 'feed-card-content'],
    ['feed-card-latest-reply', 'feed-card-reply', 'feed-card-content'],
    ['"data-testid":"feed-card-blocker"', '"data-testid":"feed-card-options"', 'feed-card-content'],
    ['text-lg font-medium text-foreground line-clamp-2', 'text-xl font-medium text-foreground line-clamp-2', 'feed-details-content'],
    ['a.parentTitle??"parent conversation"', '"parent conversation"', 'feed-details-content'],
    ['rounded-xl border p-3', 'rounded-xl border p-4', 'feed-details-content'],
    ['feed-details-plan-content', 'feed-details-plan', 'feed-details-content'],
    ['m-0 line-clamp-2 text-sm', 'm-0 text-sm', 'chat-search-content'],
    ['Ga||"In thread"', 'Ga||"Thread"', 'chat-search-content'],
    ['"Non-admin"', '"Guest"', 'agent-message-content'],
    ['contentTestId:"teammate-message-content"', 'contentTestId:"message-body"', 'agent-message-content'],
    ['max-w-52', 'max-w-48', 'session-ref-content'],
    ['session-ref-hover-messages', 'session-ref-hover-list', 'session-ref-content'],
  ]) {
    assert(source.includes(before), before);
    assert(checkUiCompatibility(source.replace(before, after)).missing.includes(rule), `${rule}: ${before}`);
  }
});

const bundle = new URL('../.work/2.36/main.js', import.meta.url);
test('2.36.0 官方静态脚本通过兼容检查', { skip: !existsSync(bundle) && '本机未保存 2.36.0 静态脚本' }, () => {
  assert.deepEqual(checkUiCompatibility(readFileSync(bundle, 'utf8')), { compatible: true, missing: [] });
});
