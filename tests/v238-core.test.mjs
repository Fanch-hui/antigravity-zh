import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createRuntimeScript } from '../src/runtime-script.mjs';

const script = await createRuntimeScript();

function mount(html) {
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`, {
    url: 'https://127.0.0.1:42000/',
    runScripts: 'outside-only',
  });
  dom.window.eval(script);
  return dom;
}

const text = (doc, selector) => doc.querySelector(selector).textContent;

test('2.38 位置菜单机器列表仅翻译本机标签并保护远程机器名与不可用原因', () => {
  const dom = mount(`
    <button data-testid="location-selector-trigger" aria-label="Where the agent runs, current: This computer" id="trig">
      <span class="truncate flex-1 min-w-0" id="trig-text">This computer</span>
    </button>
    <div role="menu">
      <div role="menuitem" data-testid="location-machine" data-location-id="local" id="m-local">This computer</div>
      <div role="menuitem" data-testid="location-machine" data-location-id="rc~a" id="m-remote">Settings</div>
      <div role="menuitem" data-testid="location-machine" data-location-id="rc~b">
        <span class="flex min-w-0 flex-col">
          <span class="truncate" id="m-off">This computer</span>
          <span class="truncate text-sm text-muted-foreground" id="m-off-desc">Settings</span>
        </span>
      </div>
      <div role="menuitem" data-testid="location-cloud" data-location-id="cloud" id="m-cloud">Remote</div>
    </div>
  `);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('#trig').getAttribute('aria-label'), '智能体运行位置，当前：此电脑');
  assert.equal(text(doc, '#trig-text'), '此电脑');
  assert.equal(text(doc, '#m-local'), '此电脑');
  assert.equal(text(doc, '#m-remote'), 'Settings');
  assert.equal(text(doc, '#m-off'), 'This computer');
  assert.equal(text(doc, '#m-off-desc'), 'Settings');
  assert.equal(text(doc, '#m-cloud'), '远程');
  dom.window.close();
});

test('2.38 自动化设置句子翻译运行位置与同一会话链接并保护模型和项目名', () => {
  const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://127.0.0.1:42000/', runScripts: 'outside-only' });
  const doc = dom.window.document;
  const element = (tag, attrs, value) => Object.assign(doc.createElement(tag), attrs, { textContent: value });
  const button = (testId, value) => {
    const node = element('button', { className: 'inline' }, value);
    node.dataset.testid = testId;
    return node;
  };
  // React 将句子中每个字面量渲染为独立文本节点。
  const sentence = element('p', { className: 'm-0 text-[15px] leading-7 text-secondary-foreground', id: 'sentence' });
  sentence.append('Runs', ' ', button('automation-schedule-value', 'every hour'), ' ', 'in', ' ',
    button('sidecar-project-link', 'Settings'), ' ', 'with', ' ', button('automation-model-value', 'Settings'),
    ' ', 'on this computer', ',', ' ', button('automation-conversation-mode-value', 'in the same conversation'), '.');
  const settings = element('div');
  settings.dataset.testid = 'automation-settings';
  settings.append(sentence);
  const detail = element('div');
  detail.dataset.testid = 'sidecar-detail';
  detail.append(settings);
  doc.body.append(detail);
  dom.window.eval(script);
  assert.equal(text(doc, '[data-testid="automation-conversation-mode-value"]'), '在同一会话中');
  assert.equal(text(doc, '[data-testid="sidecar-project-link"]'), 'Settings');
  assert.equal(text(doc, '[data-testid="automation-model-value"]'), 'Settings');
  assert.equal(text(doc, '#sentence'), '执行计划： 每小时 项目： Settings 模型： Settings 在此电脑上， 在同一会话中。');
  dom.window.close();
});

test('2.38 自动化页流水线卡片翻译字段标签与固定后缀并保留模型和来源名称', () => {
  const row = (id, label, value) => `<div class="flex min-w-0 items-center p-3"${id ? ` data-testid="${id}"` : ''}>
    <span class="flex min-w-0 items-center gap-3"><span class="flex h-8 w-8"></span>
      <span class="flex min-w-0 flex-col text-left"><span class="text-[11px] uppercase tracking-wide text-muted-foreground">${label}</span><span class="leading-5 text-foreground">${value}</span></span>
    </span></div>`;
  const dom = mount(`
    <div data-testid="automation-settings" class="flex flex-col gap-1">
      <div class="mb-2 flex min-h-6 items-center justify-between px-1"><h2 class="m-0 text-compact" id="heading">Settings</h2></div>
      <div data-testid="automation-settings-edit" class="grid">
        ${row('automation-schedule-value', 'Schedule', 'every hour')}
        ${row('automation-model-value', 'Agent', 'Settings · This computer · Same conversation')}
        ${row('automation-command-host', 'Command', 'This computer')}
        ${row('', 'Reads', 'Gmail, Docs and Drive, read-only')}
      </div>
    </div>
  `);
  const doc = dom.window.document;
  const values = [...doc.querySelectorAll('span.leading-5')].map(node => node.textContent);
  const labels = [...doc.querySelectorAll('span[class~="text-[11px]"]')].map(node => node.textContent);
  assert.equal(text(doc, '#heading'), '设置');
  assert.deepEqual(labels, ['计划', '智能体', '命令', '读取']);
  assert.deepEqual(values.slice(1), ['Settings · 此电脑 · 同一会话', '此电脑', 'Gmail, Docs 和 Drive（只读）']);
  dom.window.close();
});

test('2.38 发送禁用提示按项目或工作区翻译所选对象缺失说明', () => {
  const dom = mount(`
    <div role="tooltip" id="tip">The selected workspace can't be found. Pick another workspace from the workspace selector to send.</div>
    <div data-testid="toast-notification" data-notification-tag="send-disabled-reason"><div class="font-medium leading-normal" id="toast">The selected project can't be found. Pick another project from the project selector to send.</div></div>
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#tip'), '找不到所选工作区。请从工作区选择器中另选一个工作区后再发送。');
  assert.equal(text(doc, '#toast'), '找不到所选项目。请从项目选择器中另选一个项目后再发送。');
  dom.window.close();
});

test('2.38 侧栏个人与团队智能体分组按钮翻译无障碍标签', () => {
  const dom = mount(`
    <button data-testid="coordinators-more-button" aria-label="Personal Agents Options" id="p-more"></button>
    <button data-testid="team-agents-more-button" aria-label="Team Agents Options" id="t-more"></button>
    <button aria-label="New personal agent" id="p-new"></button>
    <button data-testid="new-team-agent-button" aria-label="New team agent" id="t-new"></button>
  `);
  const label = id => dom.window.document.querySelector(id).getAttribute('aria-label');
  assert.deepEqual(['#p-more', '#t-more', '#p-new', '#t-new'].map(label),
    ['个人智能体选项', '团队智能体选项', '新建个人智能体', '新建团队智能体']);
  dom.window.close();
});

test('2.38 侧栏渲染为链接的插件与自定义配置导航项翻译固定标签', () => {
  const link = (attrs, label) => `<a ${attrs} class="group/sidebar-button select-none rounded-lg py-1.5"><span class="flex shrink-0"><svg></svg></span><span class="truncate">${label}</span></a>`;
  const dom = mount(`
    ${link('href="/customizations"', 'Customizations')}
    <div class="group/plugin-row relative flex w-full items-center">${link('data-testid="plugins-button" href="/customizations"', 'Plugins')}</div>
    ${link('href="/view/plugins"', 'Plugins')}
  `);
  const labels = [...dom.window.document.querySelectorAll('span.truncate')].map(node => node.textContent);
  assert.deepEqual(labels, ['自定义配置', '插件', 'Plugins']);
  dom.window.close();
});
