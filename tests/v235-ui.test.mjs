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

test('2.35.1 user message me-1 timestamp and static Remote location translate while protecting dynamic content', () => {
  const dom = mount(`<div data-testid="user-input-step">
      <div data-testid="user-message-bubble"><div data-testid="user-message-content" class="relative p-0.5"><p id="u-msg">5m ago</p></div></div>
      <div data-testid="user-message-actions"><span data-screenshot-volatile="true" class="text-sm text-muted-foreground select-none px-1 me-1 self-center whitespace-nowrap" id="u-time">5m ago</span></div>
    </div>
    <div role="menu">
      <div role="menuitem" data-testid="location-cloud" id="loc-plain">Remote</div>
      <div role="menuitem" data-testid="location-cloud" id="loc-desc"><span class="flex min-w-0 flex-col"><span class="truncate" id="loc-desc-title">Remote</span><span class="truncate text-sm text-muted-foreground" id="loc-desc-body">Settings</span></span></div>
      <div role="menuitem" data-testid="location-cloud" data-env-id="env-1" id="loc-dyn">Remote</div>
    </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#u-msg'), '5m ago');
  assert.equal(text(doc, '#u-time'), '5m 前');
  assert.equal(text(doc, '#loc-plain'), '远程');
  assert.equal(text(doc, '#loc-desc-title'), '远程');
  assert.equal(text(doc, '#loc-desc-body'), 'Settings');
  assert.equal(text(doc, '#loc-dyn'), 'Remote');
  dom.window.close();
});

test('2.35.1 inline permission M4 parts and inline card shared components translate chrome while protecting values', () => {
  const dom = mount(`<div data-testid="inline-permission-card">
      <span data-testid="inline-permission-badge"><span>Permission</span></span>
      <div class="flex flex-col min-w-0 flex-1"><span class="text-compact font-semibold text-foreground leading-snug break-words" id="p-title">Allow reading this URL?</span></div>
      <div data-testid="permission-trigger-command" title="Settings" id="p-cmd">Command: <span class="font-mono" id="p-cmd-val">Settings</span></div>
      <div role="group" aria-label="Permission decision" id="p-grp">
        <button data-testid="inline-permission-scope-1"><span class="break-words min-w-0" id="opt-plain">Yes, allow for this task</span></button>
        <button data-testid="inline-permission-scope-2"><span class="break-words min-w-0" id="opt-url">Yes, allow <strong class="font-semibold text-foreground">Settings</strong> in this conversation</span></button>
        <button data-testid="inline-permission-scope-3"><span class="break-words min-w-0" id="opt-rule">Yes, save rule for '<strong class="font-semibold text-foreground">Delete</strong>' globally</span></button>
        <button data-testid="inline-permission-scope-4"><span class="break-words min-w-0" id="opt-dl">Yes, allow downloads from <strong class="font-semibold text-foreground">example.com</strong> for this run</span></button>
        <button data-testid="inline-permission-deny"><span class="break-words min-w-0" id="opt-deny">Deny</span></button>
      </div>
    </div>
    <div data-testid="inline-card" data-inline-card-state="pending">
      <span data-testid="inline-card-settled-label" id="ic-settled">Answered in chat</span>
      <button data-testid="inline-card-dismiss" aria-label="Dismiss: Settings" id="ic-dismiss"></button>
      <button data-testid="inline-card-option-1"><span class="break-words min-w-0">Settings</span><span class="text-xs font-medium text-primary shrink-0" id="ic-rec">Recommended</span></button>
      <button data-testid="inline-card-freeform-answer" id="ic-free"><span class="break-words min-w-0">Settings</span></button>
      <input data-testid="inline-card-freeform-input" placeholder="Type your own answer" aria-label="Type your own answer" id="ic-input" />
    </div>
    <div data-testid="inline-card" data-inline-card-state="cleared" id="ic-cleared"><span>No longer active</span></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '[data-testid="inline-permission-badge"]'), '权限');
  assert.equal(text(doc, '#p-title'), '是否允许读取此网址？');
  assert.equal(doc.querySelector('#p-cmd').getAttribute('title'), 'Settings');
  assert.equal(text(doc, '#p-cmd'), '命令： Settings');
  assert.equal(text(doc, '#p-cmd-val'), 'Settings');
  assert.equal(doc.querySelector('#p-grp').getAttribute('aria-label'), '权限决策');
  assert.equal(text(doc, '#opt-plain'), '是，在当前任务中允许');
  assert.equal(text(doc, '#opt-url'), '是，允许 Settings （在此对话中）');
  assert.equal(text(doc, '#opt-rule'), '是，保存规则‘Delete’（全局）');
  assert.equal(text(doc, '#opt-dl'), '是，允许下载来自 example.com （本次运行）');
  assert.equal(text(doc, '#opt-deny'), '拒绝');
  assert.equal(text(doc, '#ic-settled'), '已在对话中回答');
  assert.equal(doc.querySelector('#ic-dismiss').getAttribute('aria-label'), 'Dismiss: Settings');
  assert.equal(text(doc, '#ic-rec'), '推荐');
  assert.equal(text(doc, '#ic-free'), 'Settings');
  assert.equal(doc.querySelector('#ic-input').getAttribute('placeholder'), '输入您自己的回答');
  assert.equal(doc.querySelector('#ic-input').getAttribute('aria-label'), '输入您自己的回答');
  assert.equal(text(doc, '#ic-cleared'), '已不再活跃');
  dom.window.close();
});

test('2.35.1 plugin permissions, agent hover cards, dictation, and sentence-case settings protect dynamic names', () => {
  const dom = mount(`<div class="max-w-2xl mx-auto flex-col gap-4">
      <div id="s-js" class="py-2 px-3 justify-between"><span id="dropdown-label-js">Browser JavaScript execution policy</span><button aria-labelledby="dropdown-label-js" aria-controls="lb-js">Always Proceed</button></div>
      <div id="lb-js" role="listbox"><div role="option" id="opt-js">Always Proceed</div></div>
      <div data-testid="plugin-permissions-allowed">
        <div>Allowed by you</div>
        <div data-testid="plugin-permission-group">
          <button aria-label="Revoke all: Settings"><span class="truncate" id="pg-name">Settings</span></button>
          <button id="pg-revoke-all">Revoke all</button>
        </div>
        <div data-testid="plugin-permission-row" title="Settings">
          <span data-testid="plugin-permission-name" id="pp-dyn">Settings</span>
          <span data-testid="plugin-permission-name" id="pp-na">Name unavailable</span>
          <span id="pp-scope">Allowed in Settings</span>
        </div>
        <div data-testid="plugin-permission-default-row" title="Settings" id="pp-def">Settings</div>
      </div>
      <div data-testid="voice-settings-dictation-languages">
        <span id="dl-title">Dictation languages</span>
        <div data-testid="dictation-languages-pills" aria-label="Selected dictation languages" id="dl-pills">
          <div data-testid="dictation-language-pill-en"><span id="dl-pill-name">English</span><button aria-label="Remove Settings" id="dl-pill-btn"></button></div>
        </div>
        <div data-testid="dictation-languages-popover" aria-label="Dictation language options" id="dl-pop">
          <div role="option" data-testid="dictation-language-option-en" id="dl-opt"><span>English</span></div>
          <div id="dl-hint">Click items to multi-select · Drag or ‹/› pills to reorder</div>
        </div>
      </div>
    </div>
    <div data-testid="plugin-grant-card" title="Settings" id="pgc"><span>Settings can now Settings</span><button id="pgc-btn">Manage permissions</button></div>
    <div data-testid="coordinator-hover-card">
      <div data-testid="coordinator-hover-card-title" id="ch-title">Settings</div>
      <ul data-testid="coordinator-hover-card-counts"><li><span>2</span> <span class="text-muted-foreground" id="ch-cnt">running</span></li></ul>
    </div>
    <div data-testid="sidebar-agent-hover-card">
      <div data-testid="sidebar-agent-hover-card-title" id="sa-title">Settings</div>
      <div data-testid="sidebar-agent-hover-card-status"><span><span id="sa-st">Active</span></span><span id="sa-wait">2 waiting</span><span class="truncate text-muted-foreground" id="sa-id">Settings</span></div>
    </div>
    <span data-testid="sidebar-wsl-label" id="wsl">WSL: Ubuntu</span>
    <span data-testid="doc-row-title" id="doc-t">Settings</span>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#dropdown-label-js'), '浏览器 JavaScript 执行策略');
  assert.equal(text(doc, '#opt-js'), '自动执行');
  assert.equal(text(doc, '#pg-name'), 'Settings');
  assert.equal(text(doc, '#pg-revoke-all'), '全部撤销');
  assert.equal(text(doc, '#pp-dyn'), 'Settings');
  assert.equal(text(doc, '#pp-na'), '名称不可用');
  assert.equal(text(doc, '#pp-scope'), '已在 Settings 中允许');
  assert.equal(text(doc, '#pp-def'), 'Settings');
  assert.equal(text(doc, '#dl-title'), '听写语言');
  assert.equal(doc.querySelector('#dl-pills').getAttribute('aria-label'), '已选听写语言');
  assert.equal(text(doc, '#dl-pill-name'), 'English');
  assert.equal(doc.querySelector('#dl-pill-btn').getAttribute('aria-label'), 'Remove Settings');
  assert.equal(text(doc, '#dl-opt'), 'English');
  assert.equal(text(doc, '#dl-hint'), '点击选项可多选 · 拖拽标签或点击 ‹/› 可调整优先级顺序');
  assert.equal(doc.querySelector('#pgc').getAttribute('title'), 'Settings');
  assert.equal(text(doc, '#pgc-btn'), '管理权限');
  assert.equal(text(doc, '#ch-title'), 'Settings');
  assert.equal(text(doc, '#ch-cnt'), '运行中');
  assert.equal(text(doc, '#sa-title'), 'Settings');
  assert.equal(text(doc, '#sa-st'), '运行中');
  assert.equal(text(doc, '#sa-wait'), '2 个等待中');
  assert.equal(text(doc, '#sa-id'), 'Settings');
  assert.equal(text(doc, '#wsl'), 'WSL: Ubuntu');
  assert.equal(text(doc, '#doc-t'), 'Settings');
  dom.window.close();
});
