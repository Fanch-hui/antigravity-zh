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

function shimmerRow(prefix, detail) {
  return `<div class="group flex w-full min-w-0 items-center min-h-8 py-1 px-2 select-none">
    <div class="flex min-w-0 items-center gap-x-1">
      <span class="truncate">
        <span class="shimmer-text-mask">
          <span class="shimmer-text-content">
            <div class="flex flex-row items-center gap-1 overflow-hidden whitespace-nowrap text-muted-foreground">
              <span class="text-muted-foreground">${prefix}</span>
              <span class="truncate">${detail}</span>
            </div>
          </span>
        </span>
      </span>
    </div>
  </div>`;
}

test('2.32 locale records load and shimmer work-feedback rows translate prefixes only', () => {
  assert.ok(locales.some(record => record.id === 'v232.accounts.intro-local'));
  assert.ok(locales.some(record => record.id === 'v232.cel.anchor-clause'));

  const dom = mount([
    shimmerRow('Editing', 'Settings.tsx'),
    shimmerRow('Edited', 'README.md'),
    shimmerRow('Analyzed', 'Cancel'),
    shimmerRow('Searched', 'Delete'),
    shimmerRow('Ran', 'git status'),
    shimmerRow('Deleted', 'temp.log'),
  ].join(''));

  const rows = [...dom.window.document.querySelectorAll('.group')].map(row =>
    [...row.querySelectorAll('.flex-row > span')].map(span => span.textContent));
  assert.deepEqual(rows, [
    ['正在编辑', 'Settings.tsx'],
    ['已编辑', 'README.md'],
    ['已分析', 'Cancel'],
    ['已搜索', 'Delete'],
    ['已运行', 'git status'],
    ['已删除', 'temp.log'],
  ]);
  dom.window.close();
});

test('2.32 updated text-sm, py-1.5 and dual automation schedule selectors keep translating', () => {
  const dom = mount(`
    <div role="tooltip"><div class="text-sm"><span>Settings</span></div></div>
    <div class="h-full w-full flex flex-col bg-sidebar">
      <div class="flex-1 flex flex-col gap-1 py-3 overflow-y-auto">
        <div class="px-4"><h1 class="m-0 text-sm font-medium text-muted-foreground select-none">Settings</h1></div>
      </div>
    </div>
    <section aria-label="Accounts">
      <p class="mt-1 text-sm text-muted-foreground">Enable this plugin to manage its accounts.</p>
    </section>
    <div data-testid="automation-runs">
      <p class="m-0 px-3 py-2.5 text-muted-foreground">No runs yet</p>
    </div>
    <div data-testid="sidecar-detail">
      <div data-testid="automation-settings">
        <p class="m-0 text-[15px] leading-7 text-secondary-foreground">Runs <button data-testid="automation-schedule-value" class="inline">every hour</button> in <button data-testid="sidecar-project-link" class="inline">Inbox</button> with <span data-testid="automation-model-value">Gemini</span> on this computer.</p>
        <p class="m-0 text-[15px] leading-7 text-secondary-foreground">Runs <span data-testid="automation-schedule-value">every 15 minutes</span> with <span data-testid="automation-model-value">Settings</span> on this computer.</p>
      </div>
    </div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('[role="tooltip"] span').textContent, '设置');
  assert.equal(doc.querySelector('h1').textContent, '设置');
  assert.equal(doc.querySelector('section > p').textContent, '启用此插件后才能管理其账户。');
  assert.equal(doc.querySelector('[data-testid="automation-runs"] p').textContent, '暂无运行记录');
  assert.equal(doc.querySelector('button[data-testid="automation-schedule-value"]').textContent, '每小时');
  assert.equal(doc.querySelector('span[data-testid="automation-schedule-value"]').textContent, '每 15 分钟');
  assert.equal(doc.querySelector('[data-testid="sidecar-project-link"]').textContent, 'Inbox');
  assert.equal(doc.querySelectorAll('[data-testid="automation-model-value"]')[1].textContent, 'Settings');
  dom.window.close();
});

test('2.32 accounts, onboarding, mcp, delete modal, permissions and ssh UI translate safely', () => {
  const dom = mount(`
    <section aria-label="Accounts">
      <p class="text-sm text-muted-foreground">Services this plugin connects to on your behalf. Sign-ins to Google are kept in the cloud with your account. Other credentials stay on this machine. Credentials are only sent to the domains listed. If you add multiple accounts, MCP servers use the one marked Default.</p>
      <div data-testid="plugin-connection-cloud" class="flex items-center">
        <div class="min-w-[10rem]"><div class="truncate text-muted-foreground" title="github.com">github.com</div></div>
        <span>Signed in</span>
        <button aria-label="More for GitHub (Remote)"></button>
      </div>
    </section>
    <div data-testid="mcp-app-pane-error">Could not load Drive: Connection refused</div>
    <div class="p-6 flex flex-col gap-4 w-full max-w-2xl mx-auto">
      <div class="font-medium">Your Plan: Google AI Pro (ADC)</div>
      <span class="text-foreground">Project ID: my-gcp-proj</span>
    </div>
    <div role="dialog" data-testid="delete-skill-modal">
      <div class="text-secondary-foreground mb-3">Delete <strong>my-skill</strong>? This removes it from your config directory.</div>
    </div>
    <div data-testid="computer-permissions-card">
      <span>Enable macOS Permissions</span>
      <span role="status">Click <strong>Open ↗</strong> to open macOS Privacy &amp; Security.</span>
      <button>Continue Task →</button>
    </div>
    <div data-testid="ssh-connect-dialog">
      <p class="text-sm text-muted-foreground">Enter [user@]host[:port], or pick a host from your SSH config. Then create the project in its window.</p>
      <input aria-label="SSH host">
      <div data-testid="ssh-connect-host-group-label">Recent</div>
      <div data-testid="ssh-connect-host-group-label">SSH Config (~/.ssh/config)</div>
      <div data-testid="ssh-host-project-item"><span title="prod-box">prod-box</span></div>
      <span>SSH config: <code>~/.ssh/config (default)</code></span>
      <button>Choose File…</button>
    </div>
    <div data-testid="csv-file-viewer"><div>Empty table</div><input placeholder="Filter rows..." aria-label="Filter rows"><span>12 / 30 rows</span></div>
    <input data-testid="file-tree-filter-input" placeholder="Filter files..." aria-label="Filter files">
    <div data-testid="lsp-peek-references-panel"><div><span>References</span><span class="truncate">— Showing first 250 references</span></div></div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('section[aria-label="Accounts"] > p').textContent,
    '此插件将代表您连接以下服务。Google 的登录状态会随您的账户保存在云端，其他凭据保留在本机。凭据仅发送至所列域名。如果您添加了多个账户，MCP 服务器将使用标记为默认的账户。');
  assert.equal(doc.querySelector('[data-testid="plugin-connection-cloud"] .text-muted-foreground').textContent, 'github.com');
  assert.equal(doc.querySelector('[data-testid="plugin-connection-cloud"] > span').textContent, '已登录');
  assert.equal(doc.querySelector('[data-testid="plugin-connection-cloud"] button').getAttribute('aria-label'), 'GitHub 的远程连接更多选项');
  assert.equal(doc.querySelector('[data-testid="mcp-app-pane-error"]').textContent, '无法加载 Drive: Connection refused');
  assert.equal(doc.querySelector('.font-medium').textContent, '你的方案：Google AI Pro (ADC)');
  assert.equal(doc.querySelector('span.text-foreground').textContent, '项目 ID：my-gcp-proj');
  assert.equal(doc.querySelector('[data-testid="delete-skill-modal"] > div').textContent, '确定删除此技能吗？这会将其从配置目录中移除：my-skill');
  assert.equal(doc.querySelector('[data-testid="computer-permissions-card"] span').textContent, '启用 macOS 权限');
  assert.equal(doc.querySelector('[data-testid="computer-permissions-card"] [role="status"]').textContent, '要打开 macOS“隐私与安全性”，请点击打开 ↗');
  assert.equal(doc.querySelector('[data-testid="computer-permissions-card"] button').textContent, '继续任务 →');
  assert.equal(doc.querySelector('[data-testid="ssh-connect-dialog"] p').textContent, '请输入 [user@]host[:port]，或从您的 SSH 配置中选择主机，然后在该主机的窗口中创建项目。');
  assert.equal(doc.querySelector('[data-testid="ssh-connect-dialog"] input').getAttribute('aria-label'), 'SSH 主机');
  assert.deepEqual([...doc.querySelectorAll('[data-testid="ssh-connect-host-group-label"]')].map(el => el.textContent),
    ['最近连接', 'SSH 配置（~/.ssh/config）']);
  assert.equal(doc.querySelector('[data-testid="ssh-host-project-item"] span').textContent, 'prod-box');
  assert.equal(doc.querySelector('[data-testid="csv-file-viewer"] input').getAttribute('placeholder'), '筛选行...');
  assert.equal(doc.querySelector('[data-testid="file-tree-filter-input"]').getAttribute('placeholder'), '筛选文件...');
  assert.equal(doc.querySelector('[data-testid="lsp-peek-references-panel"] .truncate').textContent, '— 仅显示前 250 处引用');
  dom.window.close();
});

test('2.32 navigator, agent chip, voice, browser interstitial, agents pane and CEL rules enforce boundaries', () => {
  const dom = mount(`
    <button data-testid="conversation-navigator-card"><span class="line-clamp-2"><span class="text-muted-foreground">No message text</span></span></button>
    <button data-testid="conversation-navigator-card"><span class="line-clamp-2"><span class="text-muted-foreground">Open</span></span></button>
    <button data-testid="conversation-navigator-card"><span class="line-clamp-2">User message Open</span></button>
    <button data-testid="selected-agent-chip"><span class="truncate"><span class="sr-only">Agent: </span>Settings</span></button>
    <div role="tooltip">Agent: Settings. Change it in the model menu.</div>
    <span data-testid="agent-selector-label">Main Agent</span>
    <span data-testid="agent-selector-option" title="Main Agent">Main Agent</span>
    <span data-testid="agent-selector-option" title="Custom Reviewer">Custom Reviewer</span>
    <div role="dialog">
      <button data-testid="voice-picker-use">Use Aoede</button>
      <div class="mt-1 text-sm text-muted-foreground">Powered by Gemini Live · You can change this in <button type="button" data-testid="voice-picker-settings-link">Settings</button> later.</div>
    </div>
    <div data-testid="browser-loopback-unavailable-state">
      <div>Nothing is running on port 3000</div>
      <p>No server is listening on port 3000 inside the remote workspace. Start it, or ask the agent to, then retry.</p>
    </div>
    <div data-testid="browser-cert-interstitial">
      <h1>Your connection is not private</h1>
      <p class="text-secondary-foreground leading-relaxed mb-3">Attackers might be trying to steal your information from <strong class="font-medium text-foreground">bad.example.test</strong> (for example, passwords, messages, or credit cards).</p>
      <div data-testid="browser-cert-error-code">ERR_CERT_AUTHORITY_INVALID</div>
      <div data-testid="browser-cert-advanced-panel">
        <p>bad.example.test normally uses encryption to protect your information. When the browser tried to connect to bad.example.test this time, the website sent back unusual and incorrect credentials.</p>
        <button data-testid="browser-cert-proceed-button">Proceed to bad.example.test (unsafe)</button>
      </div>
    </div>
    <div data-agy-agents-pane="true">
      <div aria-label="Layout"><span>Stage</span><span>Grid</span></div>
      <button title="Pause this agent; it keeps its place and streams. Resume to continue.">Pause</button>
      <div>No agent is working right now.</div>
    </div>
    <div data-testid="trigger-cel-section">
      <span>Match Condition (CEL)</span>
      <span data-testid="trigger-scope-status">Set at least one scope filter</span>
      <span class="text-secondary-foreground leading-snug">Include at least one positive <code class="rounded bg-secondary px-1 py-0.5 font-mono">&amp;&amp;</code> anchor clause on <span class="font-mono">assignee</span>.</span>
      <input data-testid="trigger-cel-input" value="status == 'Open'">
      <div data-testid="trigger-cel-error">Settings</div>
    </div>
    <div role="alert" data-testid="pending-coordinator-error"><span class="min-w-0">Couldn't start the coordinator: timeout after 30s</span></div>
    <div class="flex flex-row items-center gap-1 overflow-hidden whitespace-nowrap text-muted-foreground"><span class="truncate text-muted-foreground" title="Generating with Gemini 🍌">Generating with Gemini 🍌</span></div>`);
  const doc = dom.window.document;
  const navCards = doc.querySelectorAll('[data-testid="conversation-navigator-card"]');
  assert.equal(navCards[0].textContent, '无消息文本');
  assert.equal(navCards[1].textContent, 'Open');
  assert.equal(navCards[2].textContent, 'User message Open');
  assert.equal(doc.querySelector('[role="tooltip"]').textContent, '智能体：Settings。可在模型菜单中切换。');
  assert.equal(doc.querySelector('[data-testid="selected-agent-chip"]').textContent, '智能体： Settings');
  assert.equal(doc.querySelector('[data-testid="agent-selector-label"]').textContent, '主智能体');
  const options = doc.querySelectorAll('[data-testid="agent-selector-option"]');
  assert.equal(options[0].textContent, '主智能体');
  assert.equal(options[0].getAttribute('title'), '主智能体');
  assert.equal(options[1].textContent, 'Custom Reviewer');
  assert.equal(doc.querySelector('[data-testid="voice-picker-settings-link"]').parentElement.textContent,
    '由 Gemini Live 提供支持 · 稍后可前往 设置 更改。');
  assert.equal(doc.querySelector('[data-testid="browser-loopback-unavailable-state"] div').textContent, '端口 3000 上当前没有正在运行的服务');
  assert.equal(doc.querySelector('[data-testid="browser-cert-interstitial"] h1').textContent, '您的连接不是私密连接');
  assert.equal(doc.querySelector('[data-testid="browser-cert-interstitial"] > p').textContent,
    '攻击者可能正试图从以下网站窃取您的信息（例如密码、消息或信用卡信息）：bad.example.test');
  assert.equal(doc.querySelector('[data-testid="browser-cert-error-code"]').textContent, 'ERR_CERT_AUTHORITY_INVALID');
  assert.equal(doc.querySelector('[data-testid="browser-cert-advanced-panel"] > p').textContent,
    'bad.example.test 通常会使用加密技术保护您的信息。但本次浏览器尝试连接 bad.example.test 时，该网站发回了异常且不正确的凭据。');
  assert.equal(doc.querySelector('[data-testid="browser-cert-proceed-button"]').textContent, '继续前往 bad.example.test（不安全）');
  assert.equal(doc.querySelector('[data-agy-agents-pane] [aria-label]').getAttribute('aria-label'), '布局');
  assert.equal(doc.querySelector('[data-agy-agents-pane] button').textContent, '暂停');
  assert.equal(doc.querySelector('[data-testid="trigger-scope-status"]').textContent, '请至少设置一个范围筛选条件');
  assert.equal(doc.querySelector('[data-testid="trigger-cel-section"] .leading-snug').textContent, '请包含至少一个正向条件：&&assignee');
  assert.equal(doc.querySelector('[data-testid="trigger-cel-error"]').textContent, 'Settings');
  assert.equal(doc.querySelector('[data-testid="pending-coordinator-error"] span').textContent, '无法启动协调者：timeout after 30s');
  const genSpan = doc.body.lastElementChild.querySelector('span.truncate');
  assert.equal(genSpan.textContent, '正在使用 Gemini 生成 🍌');
  assert.equal(genSpan.getAttribute('title'), '正在使用 Gemini 生成 🍌');
  dom.window.close();
});

test('2.32 overview, new-tab, sidebar timestamps and pre-login onboarding translate with real multi-text nodes', async () => {
  const dom = mount(`
    <div role="menu">
      <div role="menuitemcheckbox">Subagents</div>
      <div role="menuitemcheckbox">Side Questions</div>
      <div role="menuitemcheckbox">Extensions</div>
    </div>
    <div data-testid="overview-panel">
      <div><span class="agy-hover-label text-sm opacity-50 font-medium select-none">Overview</span></div>
      <button type="button"><span class="agy-hover-label text-sm opacity-50 font-medium select-none">Side Questions</span></button>
      <div class="p-1"><div class="text-muted-foreground text-sm px-2">No subagents</div></div>
      <div data-testid="overview-panel-row-item"><span class="truncate">Side Questions notes.md</span></div>
    </div>
    <div data-testid="side-panel-new-tab-view">
      <div><span class="agy-hover-label text-sm opacity-50 font-medium select-none">Side Questions</span></div>
      <div class="p-1"><div class="text-muted-foreground text-sm px-2">No artifacts generated</div></div>
      <div class="p-1"><div class="text-muted-foreground text-sm px-2">No uploads</div></div>
      <button type="button" data-testid="new-tab-card-side-question"><span>Side Question</span></button>
      <button type="button" data-testid="new-tab-card-extensions"><span class="flex-1 truncate">Extensions</span></button>
      <div data-testid="plugins-section-header">Extensions</div>
      <div data-testid="plugins-submenu-empty">No extensions available</div>
      <div data-testid="new-tab-group-Actions">Actions</div>
      <div data-testid="new-tab-group-Open Tabs">Open Tabs</div>
      <div data-testid="new-tab-group-Files">Files</div>
      <div data-testid="new-tab-group-Extensions">Extensions</div>
      <div data-testid="new-tab-group-Side Questions">Side Questions</div>
      <div data-testid="new-tab-group-Web">Web</div>
      <button type="button" data-testid="new-tab-result-action__side-question"><span>Side Question</span></button>
      <div data-testid="new-tab-result-file__1"><span>Side Question.md</span></div>
      <div class="flex-grow"><div class="text-muted-foreground px-3">No results</div></div>
    </div>
    <div role="tooltip">Send a message in the main conversation first to start a side question</div>
    <div data-testid="conversation-row-sidebar">
      <span class="truncate" data-testid="sidebar-conv-title">now</span>
      <span data-screenshot-volatile="true" class="text-sm text-foreground opacity-60 min-w-4 shrink-0 text-right tabular-nums">now</span>
    </div>
    <div data-testid="conversation-row-history">
      <span class="truncate" data-testid="history-conv-title">fix 4d bug</span>
      <span data-screenshot-volatile="true" class="text-sm text-foreground opacity-60 min-w-4 shrink-0 text-right tabular-nums">12h</span>
      <span data-screenshot-volatile="true" class="text-sm text-foreground opacity-60 min-w-4 shrink-0 text-right tabular-nums">4d</span>
      <span data-screenshot-volatile="true" class="text-sm text-foreground opacity-60 min-w-4 shrink-0 text-right tabular-nums">3mo</span>
      <span data-screenshot-volatile="true" class="text-sm text-foreground opacity-60 min-w-4 shrink-0 text-right tabular-nums">1y</span>
    </div>
  `);
  const doc = dom.window.document;

  const add = (parent, ...children) => {
    for (const child of children) {
      parent.appendChild(typeof child === 'string' ? doc.createTextNode(child) : child);
    }
    return parent;
  };
  const el = (tag, attrs = {}, ...children) => {
    const node = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
    return add(node, ...children);
  };

  const shell = el('div', { 'data-testid': 'onboarding-brand-shell' });
  shell.append(
    el('div', { 'data-testid': 'onboarding-logo-caption' }, el('span', {}, 'On ', 'Antigravity')),
    el('div', { role: 'alert' }, 'Authorization code was rejected. Paste a fresh code and try again.'),
    el('div', { role: 'alert' }, 'Authorization code sign-in is unavailable in this version.'),
    el('div', { class: 'text-xl font-medium mb-1' }, 'There was an unexpected issue setting up your account.'),
    el('button', { type: 'button' }, 'Continue with different account'),
    el('button', { type: 'button' }, 'Having trouble signing in?'),
    el('div', { class: 'text-xl font-medium mb-2' }, 'Further action is required to use ', 'Antigravity'),
    el('div', { class: 'text-xl font-medium mb-1', 'data-testid': 'ineligible-heading' }, 'Sorry, this account is ineligible to use ', 'Antigravity'),
    el('p', { class: 'mb-4 text-muted-foreground', 'data-testid': 'verify-faq' }, 'Please verify your account, then sign in again to continue. Learn more by visiting our', ' ', el('a', { href: 'https://antigravity.google/docs/faq' }, 'FAQ'), '.'),
    el('p', { class: 'mb-4 text-muted-foreground', 'data-testid': 'reason-faq' }, 'Org policy blocked', '. ', 'Learn more by visiting our', ' ', el('a', { href: 'https://antigravity.google/docs/faq' }, 'FAQ'), '.'),
    el('a', { href: '#verify', 'data-testid': 'verify-btn' }, 'Verify'),
    el('button', { type: 'button', 'data-testid': 'signin-again-btn' }, 'Sign in again'),
    el('button', { type: 'button', 'data-testid': 'appeal-btn' }, 'Submit Appeal'),
    el('div', { role: 'alert', class: 'mt-2 text-error', 'data-testid': 'gcp-alert' }, 'This Google Cloud project is not supported. Input a different project, or sign in with another account.', ' ', el('a', { href: '#learn' }, 'Learn more')),
    el('div', { role: 'radiogroup', 'aria-label': 'Available licenses' },
      el('span', { class: 'text-base', 'data-testid': 'license-tier' }, 'Gemini Code Assist - proj-123'),
      el('span', { class: 'text-sm text-muted-foreground mt-0.5 leading-normal', 'data-testid': 'license-loc' }, 'Location: ', 'Global'),
      el('span', { class: 'text-sm text-muted-foreground mt-0.5 leading-normal', 'data-testid': 'license-loc-region' }, 'Location: ', 'us-central1')
    ),
    el('div', {},
      el('span', { class: 'text-sm text-muted-foreground mt-0.5 leading-normal', 'data-testid': 'license-proj' }, 'Available for ', 'my-gcp-project', ' project')
    ),
    el('div', { 'data-testid': 'license-err' }, 'Failed to inspect license for this project'),
    el('button', { type: 'button', 'data-testid': 'persona-option-custom' }, el('span', {}, 'Other')),
    el('div', { 'data-testid': 'persona-description' }, 'Backend APIs and Light scripts'),
    el('div', { class: 'font-medium mb-8 text-xl' }, 'Select Antigravity Theme'),
    el('button', { type: 'button', 'data-testid': 'theme-light' }, 'Light'),
    el('button', { type: 'button', 'data-testid': 'theme-dark' }, 'Dark'),
    el('button', { type: 'button', 'data-testid': 'theme-system' }, 'System'),
    el('span', { 'data-testid': 'theme-import' }, 'Use theme to be imported with settings'),
    el('p', { class: 'mb-8 px-4 text-muted-foreground max-w-[468px] text-center', 'data-testid': 'plugins-intro-editor' }, 'Plugins are packaged collections of skills and MCPs to help the Agent', ' ', 'in VS Code ', 'work with Google developer products. You can always change your choices in Settings.'),
    el('p', { class: 'mb-8 px-4 text-muted-foreground max-w-[468px] text-center', 'data-testid': 'plugins-intro-plain' }, 'Plugins are packaged collections of skills and MCPs to help the Agent', ' ', '', 'work with Google developer products. You can always change your choices in Settings.'),
    el('p', { 'data-testid': 'safeguards-body' }, 'Automated safeguards help to protect your conversations from insecure or unsafe content. That being said, users should be aware of potential agentic risks, including data exfiltration.'),
    el('p', { 'data-testid': 'gcp-telemetry' }, 'Antigravity', ' does not collect any of your prompts, content, or model responses but does collect general usage patterns such as feature adoption and active user counts (“product analytics”). Telemetry data will be handled in accordance with the Google Privacy Policy.'),
    el('ul', {}, el('li', {}, el('a', { href: '#privacy', 'data-testid': 'gcp-privacy-link' }, 'Privacy Notice', ' '), '(excluding product analytics data)')),
    el('p', { class: 'text-sm text-muted-foreground leading-normal', 'data-testid': 'summary-telemetry' }, 'For ', 'your plan', ', ', 'Antigravity', ' does not collect any of your prompts, content, or model responses but will still collect general usage patterns (e.g., feature adoption, active user counts).'),
    el('span', { class: 'text-sm leading-normal text-muted-foreground', 'data-testid': 'ruc-interactions' },
      el('span', { class: 'font-medium text-secondary-foreground' }, 'Help us improve ', 'Antigravity', '.'),
      ' ',
      'Allow Google to collect and use your Interactions data, subject to the',
      ' ',
      el('a', { href: 'https://antigravity.google/terms' }, 'Google ', 'Antigravity', ' Terms of Service'),
      ' ',
      'and',
      ' ',
      el('a', { href: 'https://policies.google.com/privacy' }, 'Google Privacy Policy'),
      '. You can control this from your settings at any point.'
    ),
    el('span', { class: 'text-sm leading-normal text-muted-foreground', 'data-testid': 'ruc-newsletter' },
      el('span', { class: 'font-medium text-secondary-foreground' }, 'Stay up to date.'),
      ' ',
      'Sign up for newsletters, tips and tricks, and other notifications about ',
      'Antigravity',
      '.'
    )
  );

  const accountSettings = el('div', { class: 'max-w-2xl mx-auto flex-col gap-4' },
    el('div', { id: 'dropdown-description-account' }, 'Sign in from the Antigravity panel.'),
    el('button', { type: 'button', 'data-testid': 'open-panel-btn' }, 'Open ', 'Antigravity', ' panel'),
    el('div', { class: 'text-sm text-muted-foreground mt-auto pt-4', 'data-testid': 'account-terms' }, 'By using this app, you agree to its', ' ', el('a', { href: '#tos' }, 'Terms of Service'))
  );

  const authErrBanner = el('div', { 'data-testid': 'feature-banner' },
    el('div', { class: 'min-w-0 flex-1 text-foreground', 'data-testid': 'banner-auth-err' }, 'There was an error with your authentication. To log in, click', ' ', el('button', { type: 'button' }, 'here'))
  );
  const loginBanner = el('div', { 'data-testid': 'feature-banner' },
    el('div', { class: 'min-w-0 flex-1 text-foreground', 'data-testid': 'banner-login' }, 'To use the agent, please login', ' ', el('button', { type: 'button' }, 'here'))
  );

  doc.body.append(shell, accountSettings, authErrBanner, loginBanner);
  await new Promise((resolve) => setTimeout(resolve, 40));

  const menuChecks = [...doc.querySelectorAll('[role="menuitemcheckbox"]')].map((n) => n.textContent);
  assert.deepEqual(menuChecks, ['子智能体', '附加问题', '扩展']);
  assert.equal(doc.querySelector('[data-testid="overview-panel"] span.agy-hover-label').textContent, '概览');
  assert.equal(doc.querySelector('[data-testid="overview-panel"] button span.agy-hover-label').textContent, '附加问题');
  assert.equal(doc.querySelector('[data-testid="overview-panel"] .text-muted-foreground').textContent, '没有子智能体');
  assert.equal(doc.querySelector('[data-testid="overview-panel-row-item"] span').textContent, 'Side Questions notes.md');

  assert.equal(doc.querySelector('[data-testid="side-panel-new-tab-view"] span.agy-hover-label').textContent, '附加问题');
  assert.deepEqual([...doc.querySelectorAll('[data-testid="side-panel-new-tab-view"] .p-1 .text-muted-foreground')].map((n) => n.textContent), ['尚未生成产物', '暂无上传文件']);
  assert.equal(doc.querySelector('[data-testid="new-tab-card-side-question"] span').textContent, '附加问题');
  assert.equal(doc.querySelector('[data-testid="new-tab-card-extensions"] span').textContent, '扩展');
  assert.equal(doc.querySelector('[data-testid="plugins-section-header"]').textContent, '扩展');
  assert.equal(doc.querySelector('[data-testid="plugins-submenu-empty"]').textContent, '暂无可用扩展');
  assert.equal(doc.querySelector('[data-testid="new-tab-group-Open Tabs"]').textContent, '打开的标签页');
  assert.equal(doc.querySelector('[data-testid="new-tab-group-Side Questions"]').textContent, '附加问题');
  assert.equal(doc.querySelector('[data-testid="new-tab-group-Web"]').textContent, '网页');
  assert.equal(doc.querySelector('[data-testid="new-tab-result-action__side-question"] span').textContent, '附加问题');
  assert.equal(doc.querySelector('[data-testid="new-tab-result-file__1"] span').textContent, 'Side Question.md');
  assert.equal(doc.querySelector('[data-testid="side-panel-new-tab-view"] .flex-grow .text-muted-foreground').textContent, '无结果');
  assert.equal(doc.querySelector('[role="tooltip"]').textContent, '请先在主对话中发送一条消息，然后再发起附加问题');

  assert.equal(doc.querySelector('[data-testid="sidebar-conv-title"]').textContent, 'now');
  assert.equal(doc.querySelector('[data-testid="history-conv-title"]').textContent, 'fix 4d bug');
  assert.deepEqual([...doc.querySelectorAll('span[data-screenshot-volatile]')].map((n) => n.textContent), ['刚刚', '12 小时', '4 天', '3 个月', '1 年']);

  assert.equal(doc.querySelector('[data-testid="onboarding-logo-caption"]').textContent, '在 Antigravity 上');
  assert.deepEqual([...shell.querySelectorAll('[role="alert"]')].map((n) => n.textContent), [
    '授权码已被拒绝。请粘贴新的授权码后重试。',
    '此版本暂不支持通过授权码登录。',
    '不支持此 Google Cloud 项目。请输入其他项目，或使用其他账号登录。 了解更多'
  ]);
  assert.equal(shell.querySelector('.text-xl.font-medium.mb-1').textContent, '设置您的账号时出现意外问题。');
  assert.equal(shell.querySelector('.text-xl.font-medium.mb-2').textContent, '需要进一步操作才能使用 Antigravity');
  assert.equal(shell.querySelector('[data-testid="ineligible-heading"]').textContent, '抱歉，此账号不符合使用 Antigravity 的条件');
  assert.equal(shell.querySelector('[data-testid="verify-faq"]').textContent, '请先验证您的账号，然后重新登录以继续。如需了解更多信息，请访问我们的 常见问题.');
  assert.equal(shell.querySelector('[data-testid="verify-faq"] a').textContent, '常见问题');
  assert.equal(shell.querySelector('[data-testid="reason-faq"]').textContent, 'Org policy blocked。如需了解更多信息，请访问我们的 常见问题.');
  assert.equal(shell.querySelector('[data-testid="verify-btn"]').textContent, '验证');
  assert.equal(shell.querySelector('[data-testid="signin-again-btn"]').textContent, '重新登录');
  assert.equal(shell.querySelector('[data-testid="appeal-btn"]').textContent, '提交申诉');
  assert.equal(shell.querySelector('[data-testid="license-tier"]').textContent, 'Gemini Code Assist - proj-123');
  assert.equal(shell.querySelector('[data-testid="license-loc"]').textContent, '位置：全球');
  assert.equal(shell.querySelector('[data-testid="license-loc-region"]').textContent, '位置：us-central1');
  assert.equal(shell.querySelector('[data-testid="license-proj"]').textContent, '可用于 my-gcp-project 项目');
  assert.equal(shell.querySelector('[data-testid="license-err"]').textContent, '无法检查此项目的许可证');
  assert.equal(shell.querySelector('[data-testid="persona-option-custom"] span').textContent, '其他');
  assert.equal(shell.querySelector('[data-testid="persona-description"]').textContent, 'Backend APIs and Light scripts');
  assert.equal(shell.querySelector('[data-testid="theme-light"]').textContent, '浅色');
  assert.equal(shell.querySelector('[data-testid="theme-dark"]').textContent, '深色');
  assert.equal(shell.querySelector('[data-testid="theme-system"]').textContent, '系统');
  assert.equal(shell.querySelector('[data-testid="theme-import"]').textContent, '使用随设置一起导入的主题');
  assert.equal(shell.querySelector('[data-testid="plugins-intro-editor"]').textContent, '插件是技能与 MCP 的打包合集，可帮助 VS Code 中的智能体配合 Google 开发者产品协同工作。您随时可以在设置中更改选择。');
  assert.equal(shell.querySelector('[data-testid="plugins-intro-plain"]').textContent, '插件是技能与 MCP 的打包合集，可帮助智能体配合 Google 开发者产品协同工作。您随时可以在设置中更改选择。');
  assert.equal(shell.querySelector('[data-testid="safeguards-body"]').textContent, '自动化安全防护机制有助于保护您的对话免受不安全或存在风险的内容影响。尽管如此，用户仍应留意智能体操作可能带来的潜在风险，包括数据外泄等。');
  assert.equal(shell.querySelector('[data-testid="gcp-telemetry"]').textContent, 'Antigravity 不会收集您的任何提示、内容或模型回复，但会收集常规使用模式，例如功能采用情况和活跃用户数（“产品分析”）。遥测数据将依据 Google 隐私权政策进行处理。');
  assert.equal(shell.querySelector('[data-testid="gcp-privacy-link"]').textContent, '隐私声明 ');
  assert.equal(shell.querySelector('[data-testid="summary-telemetry"]').textContent, '对于 您的方案，Antigravity 不会收集您的任何提示、内容或模型回复，但仍会收集常规使用模式（例如功能采用情况、活跃用户数）。');
  assert.deepEqual([...shell.querySelectorAll('[data-testid="ruc-interactions"] a')].map((n) => n.textContent), ['Google Antigravity 服务条款', 'Google 隐私权政策']);
  assert.equal(shell.querySelector('[data-testid="ruc-interactions"]').textContent, '帮助我们改进 Antigravity。 允许 Google 根据 Google Antigravity 服务条款 和 Google 隐私权政策收集并使用您的交互数据。您随时可以在设置中更改此项设置。');
  assert.equal(shell.querySelector('[data-testid="ruc-newsletter"]').textContent, '及时获取更新。 订阅有关 Antigravity 的新闻资讯、实用技巧及其他通知。');

  assert.equal(accountSettings.querySelector('#dropdown-description-account').textContent, '请从 Antigravity 面板登录。');
  assert.equal(accountSettings.querySelector('[data-testid="open-panel-btn"]').textContent, '打开 Antigravity 面板');
  assert.equal(accountSettings.querySelector('[data-testid="account-terms"]').textContent, '使用此应用，即表示您同意其 服务条款');
  assert.equal(accountSettings.querySelector('[data-testid="account-terms"] a').textContent, '服务条款');
  assert.equal(doc.querySelector('[data-testid="banner-auth-err"]').textContent, '身份验证出错。要登录，请点击 这里');
  assert.equal(doc.querySelector('[data-testid="banner-login"]').textContent, '要使用智能体，请登录 这里');
  dom.window.close();
});
