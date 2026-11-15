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
