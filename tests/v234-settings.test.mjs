import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { loadDesktopLocales } from '../src/locales.mjs';
import { createRuntimeScript } from '../src/runtime-script.mjs';

const locales = await loadDesktopLocales();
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

test('2.34 sentence-case settings labels and Always Proceed coupling translate without generic collisions', () => {
  for (const id of ['v234.settings.enable-terminal-sandbox', 'v234.settings.orchestrator-title', 'v234.marketplace.new-badge']) {
    assert.ok(locales.some(record => record.id === id), id);
  }
  const dom = mount(`<div class="max-w-2xl mx-auto flex-col gap-4">
    <h3 class="m-0 font-medium">Input Box</h3>
    <div id="row-send"><span id="dropdown-label-send">Send message</span><p>Choose which key sends a message in the chat composer.</p><p id="desc-cmd">Press Cmd+Enter to send, Enter for a new line.</p><p id="desc-enter">Press Enter to send, Shift+Enter for a new line.</p></div>
    <div id="row-sandbox"><span>Enable terminal sandbox</span><span>Enable sandbox mode</span></div>
    <div class="py-2 px-3 justify-between">
      <span id="dropdown-label-exec">Terminal command auto execution</span>
      <button aria-labelledby="dropdown-label-exec" aria-controls="exec-popup"><span id="dropdown-value-exec">Always Proceed</span></button>
    </div>
    <div id="exec-popup" role="listbox"><div role="option">Always Proceed</div></div>
    <div id="row-perm"><span>File reads</span><span>File writes</span><span>Terminal commands</span><span>Commands outside sandbox</span><span>MCP tools</span><span>File access rules</span><span>Network access rules</span><span>Tool permissions</span><span>Security preset</span><span>Permission preset</span></div>
    <div id="row-ws"><span>Command setup script</span><span>Setup script</span><span>Default workspace VCS</span><span>Default Cog repository</span><span>Default Cog branch / ref</span><span>Sync JJ worktrees to head</span><span>New conversation button</span></div>
    <div data-testid="labs-switch-demo"><span>Agent Teams (experimental)</span></div>
    <div data-testid="telemetry-setting-row"><p id="tel-desc">When toggled on, Antigravity collects usage data to help Google enhance performance and features.\n\nTelemetry is turned off for your account. This means Antigravity does not collect any of your prompts, content, or model responses, but will still collect general usage patterns (e.g., feature adoption, active user counts).</p></div>
    <div id="sc"><span>Select Sidebar Item 1</span><span>Select Sidebar Item 9</span><div id="sc-c1">Conflicts with "Open" (managed by application menu)</div><div id="sc-c2">Conflicts with "Find"; Conflicts with "Select Sidebar Item 1" (reserved for sidebar switching)</div></div>
    <div id="voice-elmo">Run Jetski Live on the ELMO composite voice actor.</div>
  </div>
  <div role="dialog"><span>CitC workspace type</span></div>
  <div role="tooltip" id="tip-tel">Telemetry is turned off for your account.</div>
  <div role="tooltip" id="tip-mkt">This setting is turned off for your account.</div>
  <div data-testid="onboarding-brand-shell"><p class="text-sm text-muted-foreground leading-normal"></p></div>`);
  const doc = dom.window.document;
  const ob = doc.querySelector('[data-testid="onboarding-brand-shell"] p');
  ob.append(
    doc.createTextNode('Telemetry is turned off for your account. '),
    doc.createTextNode('Antigravity'),
    doc.createTextNode(' does not collect any of your prompts, content, or model responses but will still collect general usage patterns (e.g., feature adoption, active user counts).'),
  );
  dom.window.__AGY_ZH_RUNTIME__.translate(ob);

  assert.equal(text(doc, 'h3'), '输入框');
  assert.equal(text(doc, '#dropdown-label-send'), '发送消息');
  assert.equal(text(doc, '#desc-cmd'), '按 Cmd+Enter 发送，按 Enter 换行。');
  assert.equal(text(doc, '#desc-enter'), '按 Enter 发送，按 Shift+Enter 换行。');
  assert.deepEqual([...doc.querySelectorAll('#row-sandbox span')].map(n => n.textContent), ['启用终端沙盒', '启用沙箱模式']);
  assert.equal(text(doc, '#dropdown-label-exec'), '终端命令自动执行');
  assert.equal(text(doc, '#dropdown-value-exec'), '自动执行');
  assert.equal(text(doc, '#exec-popup [role="option"]'), '自动执行');
  assert.deepEqual([...doc.querySelectorAll('#row-perm span')].map(n => n.textContent),
    ['文件读取', '文件写入', '终端命令', '沙箱外命令', 'MCP 工具', '文件访问规则', '网络访问规则', '工具权限', '安全预设', '权限预设']);
  assert.deepEqual([...doc.querySelectorAll('#row-ws span')].map(n => n.textContent),
    ['命令初始化脚本', '初始化脚本', '默认工作区版本控制系统', '默认 Cog 仓库', '默认 Cog 分支 / 引用', '将 JJ 工作树同步至最新版本', '新建会话按钮']);
  assert.equal(text(doc, '[data-testid="labs-switch-demo"] span'), 'Agent Teams（实验性）');
  assert.equal(text(doc, '#tel-desc'), '开启后，Antigravity 将收集使用数据以帮助 Google 改进性能和功能。\n\n您的账号已关闭遥测。这意味着 Antigravity 不会收集您的任何提示词、内容或模型回复，但仍会收集常规使用模式（例如功能采用率和活跃用户数）。');
  assert.equal(ob.textContent, '您的账号已关闭遥测。Antigravity 不会收集您的任何提示词、内容或模型回复，但仍会收集常规使用模式（例如功能采用率和活跃用户数）。');
  assert.equal(text(doc, '#sc-c1'), '与“Open”冲突（由应用菜单管理）');
  assert.equal(text(doc, '#sc-c2'), '与“Find”冲突；与“Select Sidebar Item 1”冲突（已保留用于侧栏切换）');
  assert.equal(text(doc, '#voice-elmo'), '在 ELMO 复合语音角色上运行 Jetski Live。');
  assert.equal(text(doc, '[role="dialog"] span'), 'CitC 工作区类型');
  assert.equal(text(doc, '#tip-tel'), '您的账号已关闭遥测。');
  assert.equal(text(doc, '#tip-mkt'), '您的账号已关闭此设置。');
  dom.window.close();
});

test('2.34 orchestrator settings and model selector translate fixed labels while protecting dynamic models and efforts', () => {
  const dom = mount(`<div class="max-w-2xl mx-auto flex-col gap-4">
    <h2 id="orch-title">Orchestrator Settings</h2>
    <p id="orch-sub">Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.</p>
    <div data-testid="orchestrator-model">
      <span id="orch-label">Orchestrator Model</span>
      <p id="orch-desc">Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.</p>
      <button><span id="orchestrator-picker-value-1"><span class="min-w-0 truncate" id="orch-default">Default</span></span></button>
    </div>
    <div data-testid="orchestrator-executor-model">
      <span id="exec-label">Executor Model</span>
      <p id="exec-desc">Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.</p>
      <button><span id="orchestrator-picker-value-2"><span class="min-w-0 truncate" id="exec-model">Settings</span><span class="shrink-0 opacity-70" id="exec-effort">High</span></span></button>
    </div>
  </div>
  <div role="menu" data-testid="model-selector-panel">
    <div role="menuitem" data-testid="model-selector-orchestrator">
      <span class="shrink-0 text-sm text-left" id="orch-row">Orchestrator</span>
      <span data-testid="model-selector-orchestrator-model" class="min-w-0 truncate opacity-70 text-sm" id="orch-own">The Orchestrator's own planner</span>
    </div>
    <div role="menuitem" data-testid="model-selector-orchestrator">
      <span data-testid="model-selector-orchestrator-model" class="min-w-0 truncate opacity-70 text-sm" id="orch-custom">Settings</span>
    </div>
    <div data-testid="model-selector-effort-header">
      <span class="whitespace-nowrap" id="effort-hdr">Thinking effort</span>
      <span data-testid="model-selector-effort-info" aria-label="Controls how much time and quota the model spends reasoning before responding. Higher effort improves accuracy on hard problems, at the cost of slower responses and higher quota use."></span>
    </div>
  </div>
  <div role="menu">
    <div role="menuitem" data-testid="orchestrator-picker-row"><span class="truncate" id="pick-model">Settings</span></div>
    <div role="menuitemradio"><span data-testid="orchestrator-picker-effort" id="pick-effort">High</span></div>
  </div>
  <div role="tooltip"><div class="max-w-[200px]" id="orch-tip">Offloads routine steps to a faster executor. Same quality, fewer tokens used.</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="orch-tip-unknown">Settings</div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#orch-title'), 'Orchestrator 设置');
  assert.equal(text(doc, '#orch-label'), 'Orchestrator 模型');
  assert.equal(text(doc, '#exec-label'), '执行模型');
  assert.equal(text(doc, '#orch-default'), '默认');
  assert.equal(text(doc, '#exec-model'), 'Settings');
  assert.equal(text(doc, '#exec-effort'), 'High');
  assert.equal(text(doc, '#orch-row'), 'Orchestrator');
  assert.equal(text(doc, '#orch-own'), 'Orchestrator 默认规划模型');
  assert.equal(text(doc, '#orch-custom'), 'Settings');
  assert.equal(text(doc, '#effort-hdr'), '思考强度');
  assert.equal(doc.querySelector('[data-testid="model-selector-effort-info"]').getAttribute('aria-label'),
    '控制模型在回复前投入推理的时间与额度。更高的思考强度有助于提升难题准确率，但会减慢响应速度并消耗更多额度。');
  assert.equal(text(doc, '#pick-model'), 'Settings');
  assert.equal(text(doc, '#pick-effort'), 'High');
  assert.equal(text(doc, '#orch-tip'), '将常规步骤交给更快的执行模型。同等质量，消耗更少 token。');
  assert.equal(text(doc, '#orch-tip-unknown'), 'Settings');
  dom.window.close();
});

test('2.34 marketplace filter, ranking, new badge, plugins sidebar and connected accounts protect dynamic names', () => {
  const dom = mount(`<div data-testid="customizations-marketplace">
    <button data-testid="marketplace-filter-button" aria-label="Filter plugins"></button>
    <span data-testid="marketplace-category-chip">Settings<button type="button" aria-label="Clear category"></button></span>
    <p data-testid="marketplace-ranking-label" id="rank-1">Most popular matches first</p>
    <p data-testid="marketplace-ranking-label" id="rank-2">Most popular first</p>
    <span data-testid="customization-new-badge" id="new-badge">New</span>
  </div>
  <div role="menu" data-testid="marketplace-filter-menu">
    <div id="cat-hdr">Category</div>
    <div role="menuitemcheckbox" data-testid="marketplace-category-option-dev">Settings</div>
  </div>
  <div data-testid="plugin-detail">
    <div class="p-3 rounded-md border text-foreground flex flex-col gap-2">
      <span class="truncate" id="acc-fallback">Connected account</span>
      <button aria-label="Reconnect account" id="btn-reconn">Reconnect</button>
      <button aria-label="Disconnect account" id="btn-disconn">Disconnect</button>
    </div>
    <div class="p-3 rounded-md border text-foreground flex items-center justify-between">
      <div class="flex items-center gap-2"><span id="no-signin">No sign-in required. This app is ready to use.</span></div>
    </div>
    <h3 id="ui-plugins-h">UI plugins</h3>
    <div data-testid="plugin-extension-list"><span id="ui-plugin-1">UI Plugin 1</span></div>
    <button id="signing-out">Signing out…</button>
  </div>
  <div role="dialog" data-testid="plugin-sidecar-modal">
    <span id="sp-type">UI Plugin (SidePanel)</span>
    <p id="sp-empty">This plugin is currently stopped. Events and stdout streams will appear here once started.</p>
    <button id="sp-start">Start Plugin</button>
  </div>
  <div role="menu">
    <div data-testid="plugins-submenu-empty" id="sub-empty">No plugins available</div>
    <div role="menuitem" data-testid="plugins-submenu-item"><span class="truncate" id="sub-dyn">Settings</span></div>
    <div role="menuitemcheckbox" data-testid="plugins-nav-show-item" data-entry-key="p1" id="nav-show-dyn">Settings</div>
    <div role="menuitemcheckbox"><span data-testid="plugins-visibility-option" id="vis-dyn">Settings</span></div>
    <div role="menuitem" data-testid="plugin-sidebar-move-up-menu-item" id="mv-up">Move Up</div>
    <div role="menuitem" data-testid="plugin-sidebar-move-down-menu-item" id="mv-dn">Move Down</div>
  </div>
  <button data-testid="plugins-nav-more-button" aria-label="Plugins Options"></button>
  <div data-testid="plugin-nav-items">
    <a data-entry-key="p1" id="nav-dyn"><span class="truncate">Settings</span></a>
    <button data-testid="plugin-sidebar-more-button" aria-label="More options for Settings" id="nav-more-dyn"></button>
  </div>
  <div role="alert" id="disconn-err">Couldn't disconnect MyPlugin: network timeout</div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('[data-testid="marketplace-filter-button"]').getAttribute('aria-label'), '筛选插件');
  const chip = doc.querySelector('[data-testid="marketplace-category-chip"]');
  assert.equal(chip.firstChild.nodeValue, 'Settings');
  assert.equal(chip.querySelector('button').getAttribute('aria-label'), '清除分类');
  assert.equal(text(doc, '#rank-1'), '优先显示最热门匹配项');
  assert.equal(text(doc, '#rank-2'), '优先显示最热门项');
  assert.equal(text(doc, '#new-badge'), '新增');
  assert.equal(text(doc, '#cat-hdr'), '分类');
  assert.equal(text(doc, '[data-testid="marketplace-category-option-dev"]'), 'Settings');
  assert.equal(text(doc, '#acc-fallback'), '已连接账号');
  assert.equal(doc.querySelector('#btn-reconn').getAttribute('aria-label'), '重新连接账号');
  assert.equal(doc.querySelector('#btn-disconn').getAttribute('aria-label'), '断开账号连接');
  assert.equal(text(doc, '#no-signin'), '无需登录，此应用已可直接使用。');
  assert.equal(text(doc, '#ui-plugins-h'), 'UI 插件');
  assert.equal(text(doc, '#ui-plugin-1'), 'UI 插件 1');
  assert.equal(text(doc, '#signing-out'), '正在退出登录…');
  assert.equal(text(doc, '#sp-type'), 'UI 插件（侧边面板）');
  assert.equal(text(doc, '#sp-empty'), '此插件当前已停止。启动后，事件和标准输出流将显示在此处。');
  assert.equal(text(doc, '#sp-start'), '启动插件');
  assert.equal(text(doc, '#sub-empty'), '没有可用的插件');
  assert.equal(text(doc, '#sub-dyn'), 'Settings');
  assert.equal(text(doc, '#nav-show-dyn'), 'Settings');
  assert.equal(text(doc, '#vis-dyn'), 'Settings');
  assert.equal(text(doc, '#mv-up'), '上移');
  assert.equal(text(doc, '#mv-dn'), '下移');
  assert.equal(doc.querySelector('[data-testid="plugins-nav-more-button"]').getAttribute('aria-label'), '插件选项');
  assert.equal(text(doc, '#nav-dyn'), 'Settings');
  assert.equal(doc.querySelector('#nav-more-dyn').getAttribute('aria-label'), 'More options for Settings');
  assert.equal(text(doc, '#disconn-err'), '无法断开 MyPlugin：network timeout');
  dom.window.close();
});
