import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { isAppPath } from '../src/app-page.mjs';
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

function v237Fixture() {
  const children = list => list.join(',');
  const mention = element('div', 'absolute', element('div', 'flex', children([
    element('span', 'font-medium text-foreground truncate', '"@",w.handle'),
    element('span', 'min-w-0 truncate text-sm text-muted-foreground', 'w.label'),
    element('span', 'ml-auto shrink-0 rounded-full bg-primary/12', '"Agent"'),
  ]), 'role:"option","data-testid":`chat-mention-option-${w.handle}`'), '"data-testid":"chat-mention-menu"');
  const reactionTip = element('span', 'inline-flex items-center gap-1.5',
    `${element('span', '', 'a.emoji', '"aria-hidden":"true"')},A.createElement("span",null,y)`,
    '"data-testid":"session-reaction-tooltip"');
  const reactionDetails = element('div', 'flex min-w-0 flex-col',
    element('ul', 'm-0 flex list-none flex-col',
      'B.call(A,"li",{"data-testid":"session-reaction-reactor-row","data-reactor-kind":x.kind},'
      + element('div', 'flex min-w-0 flex-1', children([
        element('span', 'truncate font-normal leading-tight text-foreground', 'x.label'),
        element('span', 'min-w-0 truncate leading-tight text-muted-foreground', 'x.secondaryLabel'),
      ])) + ')',
      '"data-testid":"session-reaction-details-list"'),
    '"data-testid":"session-reaction-details"');
  const quotes = [
    element('button', 'mb-1 flex w-full', children([
      element('span', 'truncate font-medium', 'S||"Message"'),
      element('span', 'truncate text-muted-foreground', 'U'),
    ]), '"data-testid":"session-message-quote-block"'),
    element('div', 'mb-1 flex w-full', element('span', 'italic', '"Quoted message"'),
      '"data-testid":"session-message-quote-block","data-quote-unloaded":"true"'),
  ];
  const planFooter = [
    element('div', '', children([
      element('span', 'flex flex-1 min-w-0 flex-col gap-0.5 text-left', children([
        element('span', 'truncate text-sm font-medium leading-tight text-foreground', 'a.planName', '"data-testid":"model-selector-plan-name"'),
        element('span', 'truncate text-xs leading-tight text-muted-foreground', 'a.planSubtitle', '"data-testid":"model-selector-plan-subtitle"'),
      ])),
      element('span', 'shrink-0 rounded-full', 'a.buttonText'),
    ]), '"data-testid":"model-selector-plan-footer"'),
    element('div', '', element('span', 'truncate text-sm font-medium text-left text-foreground', 'b.accessText'),
      '"data-testid":"model-selector-upgrade-for-access"'),
  ];
  return [mention, reactionTip, reactionDetails, ...quotes, ...planFooter].join(';');
}

const fixture = () => [baseFixture(), v237Fixture()].join(';');

test('isAppPath 识别 /feeds 顶层动态流路由并拒绝外部路径', () => {
  assert.equal(isAppPath('/feeds'), true);
  assert.equal(isAppPath('/feeds/extra'), false);
  assert.equal(isAppPath('/external'), false);
});

test('2.37 提及、回应、引用与套餐底栏结构通过本地与页面内兼容检查', async () => {
  const source = fixture();
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  assert.equal((await assertUiCompatibility(executingClient(source), origin)).compatible, true);
  assert.deepEqual(checkUiCompatibility(baseFixture()), { compatible: true, missing: [] });
});

test('2.37 保护结构缺失或改版时报告对应规则', () => {
  const source = fixture();
  for (const [before, after, rule] of [
    ['"Agent"', '"Bot"', 'chat-mention-content'],
    ['min-w-0 truncate text-sm text-muted-foreground', 'min-w-0 text-sm', 'chat-mention-content'],
    ['role:"option"', 'role:"menuitem"', 'chat-mention-content'],
    ['A.createElement("span",null,y)', 'y', 'session-reaction-content'],
    ['x.secondaryLabel', 'x.handle', 'session-reaction-content'],
    ['"data-reactor-kind"', '"data-kind"', 'session-reaction-content'],
    ['"Quoted message"', '"Reply"', 'session-quote-content'],
    ['"data-quote-unloaded":"true"', '"data-unloaded":"true"', 'session-quote-content'],
    ['truncate text-muted-foreground', 'text-muted-foreground', 'session-quote-content'],
    ['a.planName', 'a.title', 'model-plan-footer-content'],
    ['a.planSubtitle', 'a.desc', 'model-plan-footer-content'],
    ['b.accessText', 'b.label', 'model-plan-footer-content'],
  ]) {
    assert(source.includes(before), before);
    assert(checkUiCompatibility(source.replace(before, after)).missing.includes(rule), `${rule}: ${before}`);
  }
});

const bundle = new URL('../.work/2.37/main.js', import.meta.url);
test('2.37.0 官方静态脚本通过兼容检查', { skip: !existsSync(bundle) && '本机未保存 2.37.0 静态脚本' }, () => {
  assert.deepEqual(checkUiCompatibility(readFileSync(bundle, 'utf8')), { compatible: true, missing: [] });
});
