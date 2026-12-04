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
const attribute = (doc, selector, name) => doc.querySelector(selector).getAttribute(name);

// React 会把相邻的字符串子节点渲染为多个文本节点；这里按官方组件的子节点顺序还原。
function setNodes(doc, selector, ...parts) {
  const element = doc.querySelector(selector);
  element.textContent = '';
  for (const part of parts) element.append(typeof part === 'string' ? doc.createTextNode(part) : part);
  return element;
}
const retranslate = dom => dom.window.__AGY_ZH_RUNTIME__.translate(dom.window.document.body);

test('2.38 站点信息弹窗的 Chrome 导入翻译固定提示并保留站点与个人资料名称', () => {
  const dom = mount(`
    <div data-testid="url-security-popover" class="flex flex-col gap-0.5 pb-1 text-sm">
      <div data-testid="url-security-chrome-import" class="flex flex-col gap-2.5 px-3 py-2.5">
        <div class="flex items-center gap-2 text-secondary-foreground" data-testid="url-security-chrome-import-loading"><svg></svg><span id="loading">Checking Chrome profiles...</span></div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-secondary-foreground" id="label">Chrome profile</label>
          <button type="button" data-testid="url-security-chrome-profile-select" aria-expanded="true"><span id="profile">Default</span></button>
        </div>
        <button type="button" data-testid="url-security-chrome-import-button"><svg></svg><span id="import-btn"></span></button>
        <div class="flex items-start gap-1.5 rounded-lg border border-success/30"><svg></svg><span data-testid="url-security-chrome-import-success" id="success">Imported 3 cookies from Chrome Work and reloaded example.com.</span></div>
        <div class="flex items-start gap-1.5 rounded-lg border border-success/30"><span data-testid="url-security-chrome-import-success" id="success-one">Imported 1 cookie from Chrome and reloaded example.com.</span></div>
        <span data-testid="url-security-chrome-import-empty" class="text-secondary-foreground" id="empty">No cookies found for example.com in Chrome.</span>
        <span role="alert" data-testid="url-security-chrome-import-error" class="text-error" id="error">Could not check Chrome profiles.</span>
        <span role="alert" data-testid="url-security-chrome-import-outcome-error" class="text-error" id="outcome">Could not import cookies for example.com.</span>
        <span data-testid="url-security-chrome-import-no-profiles" class="text-secondary-foreground" id="no-profiles">No local Chrome profile available. Managed and work profiles are excluded.</span>
        <span class="text-error" id="other-error">Could not check Chrome profiles.</span>
        <div data-testid="url-security-chrome-import-remote-debugging" class="flex flex-col gap-2 rounded-lg border border-border p-2.5">
          <span class="text-secondary-foreground leading-relaxed" id="debug"></span>
          <button type="button" aria-label="Copy Chrome remote debugging link" data-testid="url-security-chrome-import-copy-debug-url" id="copy"><svg></svg><span id="copy-text">Copy link</span></button>
          <button type="button" aria-label="Copied Chrome remote debugging link" data-testid="url-security-chrome-import-copy-debug-url" id="copied"><span>Copied</span></button>
        </div>
      </div>
    </div>
    <div data-testid="url-security-popover"><div class="px-3 py-2.5" data-testid="url-security-chrome-import"><span class="text-secondary-foreground leading-relaxed" data-testid="url-security-chrome-import-excluded" id="excluded">Sign in directly on Google.</span></div></div>
    <div data-testid="url-security-popover"><span class="text-secondary-foreground leading-relaxed" id="foreign">Sign in directly on Google.</span></div>
  `);
  const doc = dom.window.document;
  const code = doc.createElement('code');
  code.className = 'text-foreground font-mono whitespace-nowrap';
  code.textContent = 'chrome://inspect/#remote-debugging';
  setNodes(doc, '#debug', 'Chrome blocked cookie access while running. Open', ' ', code, ' ', 'in Chrome, turn on remote debugging, then try again.');
  setNodes(doc, '#import-btn', 'Import cookies from Chrome (', 'example.com', ')');
  retranslate(dom);
  assert.equal(text(doc, '#loading'), '正在检查 Chrome 个人资料…');
  assert.equal(text(doc, '#label'), 'Chrome 个人资料');
  assert.equal(text(doc, '#profile'), 'Default');
  assert.equal(text(doc, '#import-btn'), '从 Chrome 导入 Cookie（example.com）');
  assert.equal(text(doc, '#success'), '已从 Chrome Work 导入 3 个 Cookie，并重新加载 example.com。');
  assert.equal(text(doc, '#success-one'), '已从 Chrome 导入 1 个 Cookie，并重新加载 example.com。');
  assert.equal(text(doc, '#empty'), '在 Chrome 中未找到 example.com 的 Cookie。');
  assert.equal(text(doc, '#error'), '无法检查 Chrome 个人资料。');
  assert.equal(text(doc, '#outcome'), '无法导入 example.com 的 Cookie。');
  assert.equal(text(doc, '#no-profiles'), '没有可用的本地 Chrome 个人资料。已排除受管理的个人资料和工作个人资料。');
  assert.equal(text(doc, '#other-error'), 'Could not check Chrome profiles.');
  assert.equal(text(doc, '#excluded'), '请直接在 Google 上登录。');
  assert.equal(text(doc, '#foreign'), 'Sign in directly on Google.');
  assert.equal(text(doc, '#debug'), 'Chrome 在运行时阻止了 Cookie 访问。请在 Chrome 中打开 chrome://inspect/#remote-debugging 并启用远程调试，然后重试。');
  assert.equal(doc.querySelector('#debug code').textContent, 'chrome://inspect/#remote-debugging');
  assert.equal(attribute(doc, '#copy', 'aria-label'), '复制 Chrome 远程调试链接');
  assert.equal(attribute(doc, '#copied', 'aria-label'), '已复制 Chrome 远程调试链接');
  assert.equal(text(doc, '#copy-text'), '复制链接');
  dom.window.close();
});

test('2.38 Cookie 对话框的 Chrome 站点视图翻译固定文案并保护站点域名与搜索词', () => {
  const dom = mount(`
    <div role="dialog"><div data-testid="browser-site-data-dialog" class="flex flex-col gap-3">
      <div class="flex items-start justify-between gap-3">
        <p class="text-muted-foreground leading-relaxed" id="intro">Choose sites to sign into using your Chrome sessions. Nothing is selected until you choose it.</p>
        <button data-testid="browser-site-data-chrome-back" id="back">Back to Cookies by Site</button>
      </div>
      <div class="flex items-center justify-end gap-2">
        <div><input type="text" placeholder="Search sites..." aria-label="Search Chrome sites" id="search"></div>
        <span class="sr-only" id="profile-label">Chrome profile</span>
        <button data-testid="browser-site-data-open-chrome-import" id="open">Import from Chrome</button>
      </div>
      <p data-testid="browser-site-data-chrome-import-success" id="n-sites">Imported 6 cookies for 2 sites from Chrome Work.</p>
      <p data-testid="browser-site-data-chrome-import-success" id="n-site">Imported 1 cookie for example.com from Chrome.</p>
      <p data-testid="browser-site-data-chrome-import-success" id="n-site-empty">Imported 4 cookies for example.com from Chrome Personal. No cookies found for a.com, b.org in Chrome.</p>
      <p data-testid="browser-site-data-chrome-import-success" id="n-sites-empty">Imported 9 cookies for 3 sites from Chrome. No cookies found for a.com in Chrome.</p>
      <p data-testid="browser-site-data-chrome-import-error" id="n-partial">Imported 1 cookie for 1 site; couldn't import a.com, b.org.</p>
      <p data-testid="browser-site-data-chrome-import-error" id="n-partial-many">Imported 7 cookies for 2 sites; couldn't import c.net.</p>
      <p data-testid="browser-site-data-chrome-import-error" id="n-failed">Couldn't import cookies for example.com. Try again.</p>
      <p data-testid="browser-site-data-chrome-import-error" id="n-failed-many">Couldn't import cookies for 4 sites. Try again.</p>
      <p data-testid="browser-site-data-chrome-import-empty" id="n-empty">No cookies found for example.com in Chrome.</p>
      <p data-testid="browser-site-data-chrome-import-empty" id="n-empty-many">No cookies found for the selected sites in Chrome.</p>
      <div data-testid="browser-site-data-chrome-loading" class="flex items-center gap-2 p-3" id="loading-wrap"><svg></svg>Loading Chrome sites…</div>
      <p role="alert" data-testid="browser-site-data-chrome-error" id="err-profiles">Couldn't load Chrome profiles.</p>
      <p data-testid="browser-site-data-chrome-empty" id="empty">No sites have cookies in this Chrome profile.</p>
      <p data-testid="browser-site-data-chrome-no-match" id="no-match"></p>
      <ul aria-label="Sites in Chrome" data-testid="browser-site-data-chrome-list" id="list">
        <li data-testid="browser-site-data-chrome-site" data-site="example.com">
          <label><span class="flex flex-col gap-0.5 min-w-0"><span class="truncate" id="site-a">example.com</span><span class="text-sm text-muted-foreground" id="status-a">Signed in here · Available in Chrome</span></span></label>
          <button aria-label="Update cookies for example.com" id="btn-a">Update</button>
        </li>
        <li data-testid="browser-site-data-chrome-site" data-site="docs.org">
          <label><span class="flex flex-col gap-0.5 min-w-0"><span class="truncate" id="site-b">docs.org</span><span class="text-sm text-muted-foreground" id="status-b">Signed in in Chrome</span></span></label>
          <button aria-label="Import cookies for docs.org" id="btn-b">Import</button>
        </li>
        <li data-testid="browser-site-data-chrome-site" data-site="accounts.google.com">
          <label><span class="flex flex-col gap-0.5 min-w-0"><span class="truncate" id="site-c">accounts.google.com</span><span class="text-sm text-muted-foreground" id="status-c">Sign in directly on Google.</span></span></label>
          <button disabled aria-label="Import cookies for accounts.google.com" id="btn-c">Import</button>
        </li>
      </ul>
      <div data-testid="browser-site-data-chrome-remote-debugging" class="flex flex-col gap-2 p-3 text-sm"><p class="text-muted-foreground leading-relaxed" id="debug"></p>
        <div><button data-testid="browser-site-data-chrome-copy-debug-url" id="copy">Copy link</button><button data-testid="browser-site-data-chrome-retry" id="retry">Retry</button></div></div>
      <button data-testid="browser-site-data-chrome-import-selected" id="import-selected">Import selected</button>
    </div></div>
  `);
  const doc = dom.window.document;
  setNodes(doc, '#no-match', 'No sites match “', 'my site', '”.');
  const code = doc.createElement('code');
  code.className = 'font-mono text-foreground whitespace-nowrap';
  code.textContent = 'chrome://inspect/#remote-debugging';
  setNodes(doc, '#debug', 'Chrome blocked cookie access while running. Open', ' ', code, ' ', 'in Chrome, turn on remote debugging, then try again.');
  retranslate(dom);
  assert.equal(text(doc, '#intro'), '选择要使用你的 Chrome 登录状态登录的网站。在你选择之前，不会预先勾选任何网站。');
  assert.equal(text(doc, '#back'), '返回“按网站管理 Cookie”');
  assert.equal(attribute(doc, '#search', 'aria-label'), '搜索 Chrome 网站');
  assert.equal(attribute(doc, '#search', 'placeholder'), '搜索网站...');
  assert.equal(text(doc, '#profile-label'), 'Chrome 个人资料');
  assert.equal(text(doc, '#open'), '从 Chrome 导入');
  assert.equal(text(doc, '#import-selected'), '导入所选');
  assert.equal(text(doc, '#n-sites'), '已从 Chrome Work 导入 2 个网站的 6 个 Cookie。');
  assert.equal(text(doc, '#n-site'), '已从 Chrome 导入 example.com 的 1 个 Cookie。');
  assert.equal(text(doc, '#n-site-empty'), '已从 Chrome Personal 导入 example.com 的 4 个 Cookie。未在 Chrome 中找到 a.com, b.org 的 Cookie。');
  assert.equal(text(doc, '#n-sites-empty'), '已从 Chrome 导入 3 个网站的 9 个 Cookie。未在 Chrome 中找到 a.com 的 Cookie。');
  assert.equal(text(doc, '#n-partial'), '已导入 1 个网站的 1 个 Cookie，但无法导入 a.com, b.org。');
  assert.equal(text(doc, '#n-partial-many'), '已导入 2 个网站的 7 个 Cookie，但无法导入 c.net。');
  assert.equal(text(doc, '#n-failed'), '无法导入 example.com 的 Cookie，请重试。');
  assert.equal(text(doc, '#n-failed-many'), '无法导入 4 个网站的 Cookie，请重试。');
  assert.equal(text(doc, '#n-empty'), '在 Chrome 中未找到 example.com 的 Cookie。');
  assert.equal(text(doc, '#n-empty-many'), '在 Chrome 中未找到所选网站的 Cookie。');
  assert.equal(text(doc, '#loading-wrap'), '正在加载 Chrome 网站…');
  assert.equal(text(doc, '#err-profiles'), '无法加载 Chrome 个人资料。');
  assert.equal(text(doc, '#empty'), '此 Chrome 个人资料中没有任何网站存有 Cookie。');
  assert.equal(text(doc, '#no-match'), '没有与“my site”匹配的网站。');
  assert.equal(attribute(doc, '#list', 'aria-label'), 'Chrome 中的网站');
  assert.equal(text(doc, '#site-a'), 'example.com');
  assert.equal(text(doc, '#site-b'), 'docs.org');
  assert.equal(text(doc, '#site-c'), 'accounts.google.com');
  assert.equal(text(doc, '#status-a'), '已在此处登录 · Chrome 中可用');
  assert.equal(text(doc, '#status-b'), '已在 Chrome 中登录');
  assert.equal(text(doc, '#status-c'), '请直接在 Google 上登录。');
  assert.equal(text(doc, '#btn-a'), '更新');
  assert.equal(text(doc, '#btn-b'), '导入');
  assert.equal(attribute(doc, '#btn-a', 'aria-label'), '更新 example.com 的 Cookie');
  assert.equal(attribute(doc, '#btn-b', 'aria-label'), '导入 docs.org 的 Cookie');
  assert.equal(text(doc, '#debug'), 'Chrome 在运行时阻止了 Cookie 访问。请在 Chrome 中打开 chrome://inspect/#remote-debugging 并启用远程调试，然后重试。');
  assert.equal(text(doc, '#copy'), '复制链接');
  assert.equal(text(doc, '#retry'), '重试');
  dom.window.close();
});

test('2.38 已批准网站页与浏览器设置行翻译标题、说明、校验错误与来源说明', () => {
  const dom = mount(`
    <div class="p-6 flex flex-col gap-4 w-full max-w-2xl mx-auto">
      <div class="flex flex-col gap-2 w-full mb-2">
        <button aria-label="Back to General" id="back-general"><span class="font-medium" id="back-general-text">Back to General</span></button>
        <h2 id="title">Approved Sites</h2>
        <div id="desc">One list for all websites the agent can visit or read. Accessible from both General → Permissions and Browser.</div>
      </div>
      <div class="flex flex-col gap-4">
        <div class="py-2 px-3 w-full flex justify-between gap-4 items-center">
          <div class="min-w-0 flex-1 flex flex-col gap-0.5">
            <div class="flex min-w-0 items-center gap-1.5"><span class="min-w-0" id="access-label">Site Access</span><span data-testid="settings-row-badge">3</span></div>
            <span class="text-sm text-muted-foreground whitespace-pre-wrap" id="access-desc">Websites allowed, asked, or blocked for the agent. Clicking "Always allow" on a prompt adds the site here.</span>
          </div>
          <div class="shrink-0"><button id="add">Add site</button></div>
        </div>
        <div role="alert" class="text-sm text-error px-3" id="wildcard">Wildcard (*) sites are not supported. Enter a specific site like example.com.</div>
        <div class="py-2 px-3 w-full flex justify-between gap-4 items-center">
          <div class="min-w-0 flex-1 flex flex-col gap-0.5"><span class="min-w-0" id="downloads-label">Browser File Downloads</span></div>
        </div>
      </div>
      <p class="m-0 text-sm text-muted-foreground" id="footnote"></p>
      <p class="m-0 text-sm text-muted-foreground" id="footnote-browser"></p>
    </div>
    <div class="max-w-2xl mx-auto flex-col gap-4">
      <div class="py-2 px-3 w-full flex justify-between gap-4 items-center">
        <div class="min-w-0 flex-1 flex flex-col gap-0.5">
          <span class="min-w-0" id="row-label">Approved Sites</span>
          <span class="text-sm text-muted-foreground whitespace-pre-wrap" id="row-desc-builtin">Allow, ask, or block websites the agent can visit in the browser or read directly (same list as General → Permissions). Browser subagent runs in the built-in browser, so no separate browser install is needed.</span>
        </div>
      </div>
      <div class="py-2 px-3 w-full flex justify-between gap-4 items-center">
        <div class="min-w-0 flex-1 flex flex-col gap-0.5"><span class="text-sm text-muted-foreground whitespace-pre-wrap" id="row-desc-external"></span></div>
      </div>
      <div class="py-2 px-3 w-full flex justify-between gap-4 items-center">
        <div class="min-w-0 flex-1 flex flex-col gap-0.5"><span class="text-sm text-muted-foreground whitespace-pre-wrap" id="row-desc-general">Configure the websites the agent can visit or read.</span></div>
      </div>
      <select><option id="host-option">Electron (Gemini App, Browser Enabled)</option></select>
      <button aria-label="Back to Browser" id="back-browser"><span class="font-medium">Back to Browser</span></button>
    </div>
  `);
  const doc = dom.window.document;
  const path = label => {
    const span = doc.createElement('span');
    span.className = 'font-medium text-foreground';
    span.textContent = label;
    return span;
  };
  setNodes(doc, '#footnote', 'Opened from ', path('Settings → General → Permissions'), ' ', '— edits here update the single shared list.');
  setNodes(doc, '#footnote-browser', 'Opened from ', path('Settings → Browser → Browser Subagent'), ' ', '— edits here update the single shared list.');
  const link = doc.createElement('span');
  link.innerHTML = '<a class="text-link hover:underline" href="https://www.google.com/chrome/">Google Chrome</a>';
  setNodes(doc, '#row-desc-external', 'Allow, ask, or block websites the agent can visit in the browser or read directly (same list as General → Permissions). Browser subagent requires ', link, '.');
  retranslate(dom);
  assert.equal(attribute(doc, '#back-general', 'aria-label'), '返回常规');
  assert.equal(text(doc, '#back-general-text'), '返回常规');
  assert.equal(text(doc, '#title'), '已批准网站');
  assert.equal(text(doc, '#desc'), '智能体可访问或读取的所有网站共用同一份列表，可从“常规 → 权限”和“浏览器”两处进入。');
  assert.equal(text(doc, '#access-label'), '网站访问');
  assert.equal(text(doc, '#access-desc'), '智能体可访问、需先询问或被禁止访问的网站。在权限提示中点击“始终允许”会将该网站添加到此处。');
  assert.equal(text(doc, '#add'), '添加网站');
  assert.equal(text(doc, '#wildcard'), '不支持通配符（*）网站。请输入具体网站，例如 example.com。');
  assert.equal(text(doc, '#downloads-label'), '浏览器文件下载');
  assert.equal(text(doc, '#footnote'), '当前打开位置： 设置 → 常规 → 权限 — 此处的修改会同步更新这份共用列表。');
  assert.equal(text(doc, '#footnote-browser'), '当前打开位置： 设置 → 浏览器 → 浏览器子智能体 — 此处的修改会同步更新这份共用列表。');
  assert.equal(text(doc, '#row-label'), '已批准网站');
  assert.equal(text(doc, '#row-desc-builtin'), '允许、询问或禁止智能体在浏览器中访问或直接读取的网站（与“常规 → 权限”中的列表相同）。浏览器子智能体在内置浏览器中运行，无需另行安装浏览器。');
  assert.equal(text(doc, '#row-desc-external'), '允许、询问或禁止智能体在浏览器中访问或直接读取的网站（与“常规 → 权限”中的列表相同）。浏览器子智能体需要安装 Google Chrome。');
  assert.equal(doc.querySelector('#row-desc-external a').textContent, 'Google Chrome');
  assert.equal(text(doc, '#row-desc-general'), '配置智能体可访问或读取的网站。');
  assert.equal(text(doc, '#host-option'), 'Electron（Gemini 应用，已启用浏览器）');
  assert.equal(attribute(doc, '#back-browser', 'aria-label'), '返回浏览器');
  dom.window.close();
});

test('2.38 许可证副标题、套餐组织说明与浏览器指引按语境翻译', () => {
  const dom = mount(`
    <div role="dialog"><div role="radiogroup" aria-label="Available licenses">
      <div role="radio"><div class="flex flex-col flex-grow"><span class="text-base leading-normal"><span class="font-medium">Standard - </span><span class="text-muted-foreground" id="project">my-project-123</span></span>
        <span class="text-sm text-muted-foreground mt-0.5 leading-normal" id="managed-org">Managed by Acme Corp</span></div></div>
      <div role="radio"><span class="text-sm text-muted-foreground" id="managed-default">Managed by your organization</span></div>
      <div role="radio"><span class="text-sm text-muted-foreground" id="location">Location: Global</span></div>
    </div></div>
    <div class="max-w-2xl mx-auto flex-col gap-4"><span class="text-foreground" id="org">Organization: Acme Corp</span></div>
    <div role="dialog">
      <p id="ssh-named">Browser tools run on devbox, the SSH host this window is connected to, and Chrome there isn't accepting remote debugging. Complete these steps on devbox, not on this computer:</p>
      <p id="ssh-unknown">Browser tools run on the SSH host this window is connected to, and Chrome there isn't accepting remote debugging. Complete these steps on the SSH host, not on this computer:</p>
      <span id="open-named">Open Google Chrome on devbox.</span>
      <span id="open-unknown">Open Google Chrome on the SSH host.</span>
      <span id="open-local">Open Google Chrome on the machine running Antigravity.</span>
    </div>
    <div role="dialog"><div data-testid="dynamic-oauth-ready-modal"><p id="oauth">Your sign-in page was opened in a new browser tab. If your browser blocked the popup, open it directly below.</p><p id="oauth-other">Your sign-in page was opened in a new browser tab. If your browser blocked the popup, open it directly below.</p></div></div>
    <div data-testid="computer-permissions-card">
      <div class="flex items-center justify-between gap-2 border-t pt-2 text-xs text-muted-foreground"><span id="already"></span>
        <button aria-label="Relaunch Antigravity for Screen Recording" data-testid="computer-permissions-relaunch-hint" id="relaunch-named">Relaunch ↻</button>
        <button aria-label="Relaunch the app for Screen Recording" data-testid="computer-permissions-relaunch-hint" id="relaunch-app">Relaunch ↻</button></div>
    </div>
  `);
  const doc = dom.window.document;
  setNodes(doc, '#already', 'Already turned on ', 'Screen Recording', '?');
  retranslate(dom);
  assert.equal(text(doc, '#managed-org'), '由 Acme Corp 管理');
  assert.equal(text(doc, '#managed-default'), '由你的组织管理');
  assert.equal(text(doc, '#location'), '位置：全球');
  assert.equal(text(doc, '#project'), 'my-project-123');
  assert.equal(text(doc, '#org'), '组织：Acme Corp');
  assert.equal(text(doc, '#ssh-named'), '浏览器工具运行在 devbox 上（此窗口所连接的 SSH 主机），而该主机上的 Chrome 未开启远程调试。请在 devbox 上而不是在本机完成以下步骤：');
  assert.equal(text(doc, '#ssh-unknown'), '浏览器工具运行在此窗口所连接的 SSH 主机上，而该主机上的 Chrome 未开启远程调试。请在 SSH 主机上而不是在本机完成以下步骤：');
  assert.equal(text(doc, '#open-named'), '在 devbox 上打开 Google Chrome。');
  assert.equal(text(doc, '#open-unknown'), '在 SSH 主机上打开 Google Chrome。');
  assert.equal(text(doc, '#open-local'), '在运行 Antigravity 的计算机上打开 Google Chrome。');
  assert.equal(text(doc, '#oauth'), '你的登录页面已在新的浏览器标签页中打开。如果浏览器拦截了弹出窗口，请直接点击下方按钮打开。');
  assert.equal(text(doc, '#already'), '已开启 Screen Recording？');
  assert.equal(attribute(doc, '#relaunch-named', 'aria-label'), '重新启动 Antigravity 以使 Screen Recording 生效');
  assert.equal(attribute(doc, '#relaunch-app', 'aria-label'), '重新启动 应用 以使 Screen Recording 生效');
  dom.window.close();
});

test('2.38 实时浏览器视图翻译状态、接管提示与重启提示并保护标签名称、页面标题与网址', () => {
  const dom = mount(`
    <div data-testid="live-browser-view" data-status="live" class="flex h-full w-full min-h-0 flex-col bg-background">
      <div class="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3">
        <div role="status" data-testid="live-browser-status" class="flex min-w-0 items-center gap-1.5 text-sm"><span class="h-2 w-2 shrink-0 rounded-full"></span><span class="truncate" id="status">Live</span></div>
        <div class="flex-1"></div>
        <button data-testid="live-browser-take-control" id="take"><span class="shrink-0 flex items-center"><svg></svg></span>Take control</button>
        <button data-testid="live-browser-done" id="done">Done</button>
      </div>
      <div role="tablist" aria-label="Browser agents" data-testid="live-browser-tab-strip" id="strip">
        <button role="tab" data-testid="live-browser-tab" title="Browser 1 — Settings"><span class="h-2 w-2"></span><span class="truncate font-medium" id="tab-name">Browser 1</span><span class="truncate text-muted-foreground" id="tab-page">Settings</span></button>
        <button role="tab" data-testid="live-browser-tab" title="Researcher — Done"><span class="truncate font-medium" id="tab-agent">Idle</span><span class="truncate text-muted-foreground" id="tab-page-b">Done</span></button>
      </div>
      <div class="shrink-0 border-b border-border bg-secondary px-3 py-1 text-sm text-secondary-foreground" id="banner-running">Researcher waits while you use its tab; other agents keep working. Select Done to hand the tab back.</div>
      <div class="shrink-0 border-b border-border bg-secondary px-3 py-1 text-sm text-secondary-foreground" id="banner-stopped">Researcher has stopped; other agents keep working. The tab is yours until you select Done.</div>
      <div role="status" data-testid="live-browser-session-reset" class="flex shrink-0 items-center gap-2 border-b border-border bg-secondary px-3 py-1 text-sm"><span class="min-w-0 flex-1" id="reset">The browser was restarted. Pages that were open, text typed into them and sign-ins from before are gone.</span><button id="dismiss">Dismiss</button></div>
      <div role="status" data-testid="live-browser-session-reset"><span id="reset-tile">The browser session restarted; earlier tabs were closed.</span></div>
      <div role="status" data-testid="live-browser-tab-held-elsewhere" class="shrink-0 border-b border-border bg-secondary px-3 py-1 text-sm text-secondary-foreground" id="held">Someone else is controlling this tab.</div>
      <div role="status" data-testid="live-browser-control-error" id="idle-return">Control went back to the agent: no input for two minutes.</div>
      <div role="status" data-testid="live-browser-control-error" id="max-hold">Control went back to the agent: the time limit was reached.</div>
      <div role="status" data-testid="live-browser-control-error" id="closed">The tab was closed.</div>
      <div data-testid="live-browser-tab-stage" class="relative min-h-0 flex-1 overflow-hidden bg-muted">
        <div data-testid="live-browser-tab-address" title="https://example.com/"><svg></svg><span class="shrink-0 truncate font-medium" id="addr-title">Settings</span><span class="min-w-0 truncate text-muted-foreground" id="addr-url">https://example.com/</span></div>
        <div data-testid="live-browser-tab-address"><span class="shrink-0 truncate font-medium" id="addr-untitled">Untitled</span></div>
        <canvas data-testid="live-browser-tab-picture" aria-label="Live tab of Researcher" id="canvas"></canvas>
        <textarea data-testid="live-browser-tab-keys" aria-label="Keyboard input for Researcher" id="keys"></textarea>
        <div data-testid="live-browser-starting" class="absolute inset-0 flex flex-col items-center justify-center"><svg></svg><div class="text-sm text-muted-foreground" id="waiting">The page shows here once the agent opens one.</div></div>
        <div class="absolute inset-0 flex flex-col"><div class="text-sm text-muted-foreground" id="starting">Starting the browser…</div></div>
      </div>
      <div data-testid="live-browser-starting"><div class="text-sm text-muted-foreground" id="connecting">Connecting…</div></div>
      <div data-testid="live-browser-message" id="m1">The browser view is not available for this conversation</div>
      <div data-testid="live-browser-message" id="m2">The environment is not running</div>
      <div data-testid="live-browser-message" id="m3">The browser has not started yet</div>
    </div>
    <div role="status" data-testid="live-browser-status"><span class="truncate" id="status-control">You’re in control</span></div>
    <div role="status" data-testid="live-browser-status"><span class="truncate" id="status-starting">Starting the browser…</span></div>
    <div role="status" data-testid="live-browser-status"><span class="truncate" id="status-idle">Idle</span></div>
    <div role="status" data-testid="live-browser-status"><span class="truncate" id="status-connecting">Connecting…</span></div>
    <span class="truncate" id="foreign-live">Live</span>
  `);
  const doc = dom.window.document;
  retranslate(dom);
  assert.equal(text(doc, '#status'), '实时');
  assert.equal(text(doc, '#status-control'), '由你控制');
  assert.equal(text(doc, '#status-starting'), '正在启动浏览器…');
  assert.equal(text(doc, '#status-idle'), '空闲');
  assert.equal(text(doc, '#status-connecting'), '正在连接…');
  assert.equal(text(doc, '#foreign-live'), 'Live');
  assert.equal(text(doc, '#take'), '接管');
  assert.equal(text(doc, '#done'), '完成');
  assert.equal(attribute(doc, '#strip', 'aria-label'), '浏览器智能体');
  assert.equal(text(doc, '#tab-name'), '浏览器 1');
  assert.equal(text(doc, '#tab-page'), 'Settings');
  assert.equal(text(doc, '#tab-agent'), 'Idle');
  assert.equal(text(doc, '#tab-page-b'), 'Done');
  assert.equal(attribute(doc, '[data-testid="live-browser-tab"]', 'title'), 'Browser 1 — Settings');
  assert.equal(text(doc, '#banner-running'), '你使用其标签页期间，Researcher 会暂停等待；其他智能体继续工作。选择“完成”即可交还标签页。');
  assert.equal(text(doc, '#banner-stopped'), 'Researcher 已停止；其他智能体继续工作。在你选择“完成”之前，该标签页由你使用。');
  assert.equal(text(doc, '#reset'), '浏览器已重启。此前打开的页面、其中输入的文字以及已有的登录状态均已丢失。');
  assert.equal(text(doc, '#reset-tile'), '浏览器会话已重启；之前的标签页已关闭。');
  assert.equal(text(doc, '#dismiss'), '关闭');
  assert.equal(text(doc, '#held'), '其他人正在控制此标签页。');
  assert.equal(text(doc, '#idle-return'), '控制权已交还智能体：两分钟内没有任何输入。');
  assert.equal(text(doc, '#max-hold'), '控制权已交还智能体：已达到时间上限。');
  assert.equal(text(doc, '#closed'), '该标签页已关闭。');
  assert.equal(text(doc, '#addr-title'), 'Settings');
  assert.equal(text(doc, '#addr-url'), 'https://example.com/');
  assert.equal(text(doc, '#addr-untitled'), '未命名');
  assert.equal(attribute(doc, '#canvas', 'aria-label'), 'Researcher 的实时标签页');
  assert.equal(attribute(doc, '#keys', 'aria-label'), 'Researcher 的键盘输入');
  assert.equal(text(doc, '#waiting'), '智能体打开页面后将显示在此处。');
  assert.equal(text(doc, '#starting'), '正在启动浏览器…');
  assert.equal(text(doc, '#connecting'), '正在连接…');
  assert.equal(text(doc, '#m1'), '此会话暂无浏览器视图');
  assert.equal(text(doc, '#m2'), '环境未在运行');
  assert.equal(text(doc, '#m3'), '浏览器尚未启动');
  dom.window.close();
});

test('2.38 智能体面板的浏览器活动标签、状态标签、接管提示与光标标签保留动态名称', () => {
  const dom = mount(`
    <div data-agy-agents-pane>
      <div data-agy-chips>
        <span data-agy-chip="browser:status:unavailable" id="chip-unavailable"><span class="w-2 h-2"></span><svg></svg></span>
        <span data-agy-chip="browser:abc" id="chip-browser"><span class="w-2 h-2"></span><svg></svg></span>
        <span data-agy-chip="browser:def" id="chip-paused"><span class="w-2 h-2"></span><svg></svg></span>
      </div>
      <div data-agy-note><span class="flex-1" id="note">Agent paused — interact directly with the browser tab, then click Resume when done.</span><button>Dismiss</button></div>
      <div data-agy-tile>
        <button class="truncate shrink-0 font-medium text-left" id="tile-title">Idle</button>
        <span class="agy-tile-activity shrink-0 px-1.5 rounded bg-secondary" id="act-control">You’re in control</span>
        <span class="agy-tile-activity" id="act-elsewhere">Controlled elsewhere</span>
        <span class="agy-tile-activity" id="act-browsing">Browsing…</span>
        <span class="agy-tile-activity" id="act-starting">Starting browser…</span>
        <span class="agy-tile-activity" id="act-typing">typing…</span>
        <span class="agy-tile-activity" id="act-dynamic">Settings</span>
        <div data-agy-pill="right-down" id="pill-plain">Agent 1</div>
        <div data-agy-pill="right-down" id="pill-intent">Agent 1 · typing</div>
        <div data-agy-pill="right-down" id="pill-scroll">Agent 1 · scroll ↕</div>
        <div data-agy-pill="right-down" id="pill-thinking">Agent 1 · thinking</div>
        <div data-agy-pill="right-down" id="pill-both">Browser Use · press · thinking</div>
        <div data-agy-pill="right-down" id="pill-waiting">Agent 2 · waiting for the pointer</div>
      </div>
    </div>
    <div id="outside-pill">Agent 1 · typing</div>
  `);
  const doc = dom.window.document;
  setNodes(doc, '#chip-unavailable', doc.createElement('span'), doc.createElement('svg'), 'Live browser', ' · The environment is not running');
  setNodes(doc, '#chip-browser', doc.createElement('span'), doc.createElement('svg'), 'Browser Use', ' · browser');
  setNodes(doc, '#chip-paused', doc.createElement('span'), doc.createElement('svg'), 'Researcher', ' · browser · paused');
  retranslate(dom);
  assert.equal(text(doc, '#chip-unavailable'), '实时浏览器 · 环境未在运行');
  assert.equal(text(doc, '#chip-browser'), 'Browser Use · 浏览器');
  assert.equal(text(doc, '#chip-paused'), 'Researcher · 浏览器 · 已暂停');
  assert.equal(text(doc, '#note'), '智能体已暂停 — 请直接在浏览器标签页中操作，完成后点击“继续”。');
  assert.equal(text(doc, '#tile-title'), 'Idle');
  assert.equal(text(doc, '#act-control'), '由你控制');
  assert.equal(text(doc, '#act-elsewhere'), '已在别处控制');
  assert.equal(text(doc, '#act-browsing'), '浏览中…');
  assert.equal(text(doc, '#act-starting'), '正在启动浏览器…');
  assert.equal(text(doc, '#act-typing'), '输入中…');
  assert.equal(text(doc, '#act-dynamic'), 'Settings');
  assert.equal(text(doc, '#pill-plain'), 'Agent 1');
  assert.equal(text(doc, '#pill-intent'), 'Agent 1 · 输入');
  assert.equal(text(doc, '#pill-scroll'), 'Agent 1 · 滚动 ↕');
  assert.equal(text(doc, '#pill-thinking'), 'Agent 1 · 思考中');
  assert.equal(text(doc, '#pill-both'), 'Browser Use · 点按 · 思考中');
  assert.equal(text(doc, '#pill-waiting'), 'Agent 2 · 等待指针');
  assert.equal(text(doc, '#outside-pill'), 'Agent 1 · typing');
  dom.window.close();
});
