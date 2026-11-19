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
const flat = element => element.textContent.replace(/\s+/g, ' ').trim();
const tick = dom => new Promise(resolve => dom.window.setTimeout(resolve, 0));

// React 把相邻字符串子节点渲染为独立文本节点，这里按同样方式拆开。
function splitText(element, ...parts) {
  element.textContent = '';
  for (const part of parts) {
    if (typeof part === 'string') element.append(element.ownerDocument.createTextNode(part));
    else element.append(part);
  }
}

test('2.33 settings records load and browser rows, host options translate', () => {
  for (const id of ['v233.settings.browser-agent', 'v233.browser-data.cookies-title', 'v233.shortcuts.scheme-title']) {
    assert.ok(locales.some(record => record.id === id), id);
  }
  const dom = mount(`
    <div class="max-w-2xl mx-auto flex-col gap-4">
      <div data-testid="browsing-data-row">
        <span>Enable Browser Agent</span>
        <span class="text-sm">Let the agent open URLs, read web pages, and interact with browser content. This gives the agent access to important (and often critical) knowledge and methods of validation, but any browser integration does increase exposure to external malicious parties for security exploits.</span>
        <span>Browsing Data</span>
        <span class="text-sm">Clear history, cookies and site data from the built-in browser, or manage cookies for each site.</span>
        <button>Manage</button><button>Clear</button>
      </div>
      <div role="listbox">
        <div role="option">Web (desktop, remote agents)</div>
        <div role="option">Web (desktop, remote agents, PWA)</div>
        <div role="option">Web (mobile, remote agents)</div>
        <div role="option">Web (mobile, remote agents, PWA)</div>
      </div>
    </div>
    <p data-testid="user-message-content">Browsing Data</p>
    <div>Enable Browser Agent</div>`);
  const doc = dom.window.document;
  const spans = [...doc.querySelectorAll('[data-testid="browsing-data-row"] > span')].map(node => node.textContent);
  assert.equal(spans[0], '启用浏览器智能体');
  assert.match(spans[1], /^允许智能体打开 URL、读取网页并与浏览器内容交互。/);
  assert.equal(spans[2], '浏览数据');
  assert.equal(spans[3], '清除内置浏览器的历史记录、Cookie 和网站数据，或按网站管理 Cookie。');
  assert.deepEqual([...doc.querySelectorAll('button')].map(node => node.textContent), ['管理', '清除']);
  assert.deepEqual([...doc.querySelectorAll('[role="option"]')].map(node => node.textContent), [
    '网页（桌面端，远程智能体）', '网页（桌面端，远程智能体，PWA）',
    '网页（移动端，远程智能体）', '网页（移动端，远程智能体，PWA）',
  ]);
  assert.equal(text(doc, '[data-testid="user-message-content"]'), 'Browsing Data');
  assert.equal(text(doc, 'body > div:last-child'), 'Enable Browser Agent');
  dom.window.close();
});

test('cookies by site dialog translates fixed copy and keeps site names and queries verbatim', async () => {
  const dom = mount(`<div role="dialog"><div class="agy-dialog">
    <div class="flex items-center mb-4"><h2 class="text-lg font-medium text-foreground">Cookies by Site</h2></div>
    <div data-testid="browser-site-data-dialog" class="flex flex-col gap-3">
      <p>Cookies the built-in browser stores for each site. Deleting a site's cookies usually signs you out of it. Other site data (local storage, IndexedDB, cache) is cleared only by Browsing Data → Clear.</p>
      <div class="flex"><div class="relative"><input type="text" placeholder="Search sites..." aria-label="Search sites"><button aria-label="Clear search"></button></div></div>
      <div class="max-h-72 overflow-y-auto">
        <p data-testid="browser-site-data-delete-error" role="alert" class="px-3 pt-3 text-error"></p>
        <ul data-testid="browser-site-data-list" aria-label="Sites with cookies">
          <li data-testid="browser-site-data-site" data-site="Settings"><div class="flex flex-col gap-0.5 min-w-0"><span class="truncate">Settings</span><span class="text-sm text-muted-foreground">1 cookie</span></div>
            <button data-testid="browser-site-data-delete" aria-label="Delete cookies for Settings"></button></li>
          <li data-testid="browser-site-data-site" data-site="example.com"><div class="flex flex-col gap-0.5 min-w-0"><span class="truncate">example.com</span><span class="text-sm text-muted-foreground">12 cookies</span></div>
            <button data-testid="browser-site-data-delete" aria-label="Delete cookies for example.com"></button></li>
        </ul>
        <p data-testid="browser-site-data-no-match" class="p-3 text-muted-foreground"></p>
        <div data-testid="browser-site-data-loading" class="flex items-center gap-2 p-3 text-muted-foreground"></div>
        <p data-testid="browser-site-data-error" role="alert" class="text-error"></p>
        <p data-testid="browser-site-data-empty" class="p-3 text-muted-foreground"></p>
      </div></div></div></div>`);
  const doc = dom.window.document;
  const error = doc.querySelector('[data-testid="browser-site-data-delete-error"]');
  const noMatch = doc.querySelector('[data-testid="browser-site-data-no-match"]');
  splitText(error, "Couldn't delete cookies for ", 'Cancel.example.com', '. Try again.');
  splitText(noMatch, 'No sites match “', 'Settings', '”.');
  doc.querySelector('[data-testid="browser-site-data-loading"]').append('Loading cookies…');
  doc.querySelector('[data-testid="browser-site-data-error"]').append("Couldn't load cookies.");
  doc.querySelector('[data-testid="browser-site-data-empty"]').append('No sites have cookies in the built-in browser.');
  await tick(dom);

  assert.equal(text(doc, 'h2'), '按网站管理 Cookie');
  assert.match(text(doc, '[data-testid="browser-site-data-dialog"] > p'), /^内置浏览器为各网站保存的 Cookie。.*“浏览数据 → 清除”来清除。$/);
  const input = doc.querySelector('input');
  assert.equal(input.placeholder, '搜索网站...');
  assert.equal(input.getAttribute('aria-label'), '搜索网站');
  assert.equal(doc.querySelector('[aria-label="清除搜索"]') !== null, true);
  assert.equal(doc.querySelector('ul').getAttribute('aria-label'), '含 Cookie 的网站');
  assert.deepEqual([...doc.querySelectorAll('li .truncate')].map(node => node.textContent), ['Settings', 'example.com']);
  assert.deepEqual([...doc.querySelectorAll('li .text-sm')].map(node => node.textContent), ['1 个 Cookie', '12 个 Cookie']);
  assert.deepEqual([...doc.querySelectorAll('[data-testid="browser-site-data-delete"]')].map(node => node.getAttribute('aria-label')),
    ['删除 Settings 的 Cookie', '删除 example.com 的 Cookie']);
  assert.equal(flat(error), '无法删除 Cancel.example.com 的 Cookie，请重试。');
  assert.equal(flat(noMatch), '没有与“Settings”匹配的网站。');
  assert.equal(text(doc, '[data-testid="browser-site-data-loading"]'), '正在加载 Cookie…');
  assert.equal(text(doc, '[data-testid="browser-site-data-error"]'), '无法加载 Cookie。');
  assert.equal(text(doc, '[data-testid="browser-site-data-empty"]'), '内置浏览器中没有任何网站存有 Cookie。');

  // 搜索词随输入变化时，中间的动态文本节点应重新按新值渲染。
  noMatch.childNodes[1].nodeValue = 'Cancel';
  await tick(dom);
  assert.equal(flat(noMatch), '没有与“Cancel”匹配的网站。');
  dom.window.close();
});

test('clear browsing data dialog localizes fixed copy only inside its own options and alerts', () => {
  const dom = mount(`<div role="dialog"><div class="agy-dialog">
    <div class="flex items-center mb-4"><h2 class="text-lg font-medium text-foreground">Clear Browsing Data?</h2></div>
    <div><p>Choose what to clear from the built-in browser. It can't be undone.</p>
      <div data-testid="browser-clear-data-history-option"><label><span class="flex flex-col gap-0.5"><span>Browsing history</span><span class="text-sm">Visited URLs and autocomplete suggestions.</span></span></label></div>
      <div data-testid="browser-clear-data-site-data-option"><label><span class="flex flex-col gap-0.5"><span>Cookies and other site data</span><span class="text-sm">Cookies, site storage and cache. Signs you out of all sites in the built-in browser and reloads its open tabs.</span></span></label></div>
      <p data-testid="browser-clear-data-agent-warning" class="text-warning">An agent is using the built-in browser. Clearing its data signs the agent out of sites and may interrupt its task.</p>
      <p role="alert" data-testid="browser-clear-data-error" class="text-error">Couldn't clear browsing data. Try again.</p>
      <div class="flex justify-end gap-3"><button>Cancel</button><button>Clear</button></div></div></div></div>
    <p data-testid="user-message-content">Browsing history</p>`);
  const doc = dom.window.document;
  assert.equal(text(doc, 'h2'), '清除浏览数据？');
  assert.equal(text(doc, 'div > p'), '选择要从内置浏览器中清除的内容。此操作无法撤销。');
  const options = selector => [...doc.querySelectorAll(`${selector} span.flex > span`)].map(node => node.textContent);
  assert.deepEqual(options('[data-testid="browser-clear-data-history-option"]'), ['浏览历史记录', '访问过的网址和自动补全建议。']);
  assert.deepEqual(options('[data-testid="browser-clear-data-site-data-option"]'), [
    'Cookie 和其他网站数据', 'Cookie、网站存储和缓存。这会使您在内置浏览器中退出所有网站，并重新加载其已打开的标签页。']);
  assert.equal(text(doc, '[data-testid="browser-clear-data-agent-warning"]'), '有智能体正在使用内置浏览器。清除其数据会使智能体退出各网站，并可能中断其任务。');
  assert.equal(text(doc, '[data-testid="browser-clear-data-error"]'), '无法清除浏览数据，请重试。');
  assert.deepEqual([...doc.querySelectorAll('button')].map(node => node.textContent), ['取消', '清除']);
  assert.equal(text(doc, '[data-testid="user-message-content"]'), 'Browsing history');
  dom.window.close();
});

test('shortcuts settings page keeps key chords and inline code while translating action names', async () => {
  const keys = {
    mac: 'Honors standard VS Code shortcuts without collisions (e.g. ⌘L Focus Input, ⌘⇧L New Conversation, ⌘⇧A Picker, ⌘⇧, Settings).',
    win: 'Uses standalone Antigravity chords (e.g. Ctrl+I Focus Input, Ctrl+Shift+O New Conversation, Ctrl+K Picker in chat, Ctrl+, Settings, Ctrl+[/] History). Replaces Go to Symbol (Ctrl+Shift+O) and Trigger Suggest (Ctrl+I), and rebinds VS Code Settings to Ctrl+Alt+,.',
  };
  const dom = mount(`<div class="flex flex-col gap-4 w-full max-w-2xl mx-auto">
    <div class="flex flex-col gap-2 w-full mb-2"><div><h1>Shortcuts</h1><p class="description">Manage your keybinding scheme and customize shortcuts in VS Code.</p></div></div>
    <div class="space-y-2"><div class="flex flex-col gap-1"><div class="flex items-center justify-between"><div class="flex items-center gap-1.5"><h3 class="m-0 font-medium">Keybinding Scheme</h3></div></div>
      <div class="text-sm text-muted-foreground leading-relaxed">Choose between non-colliding VS Code defaults or standalone Antigravity chords.</div></div>
      <div role="radiogroup" aria-label="Keybinding Scheme">
        <span role="radio" data-testid="scheme-option-vscode" aria-label="VS Code Default"><div><span class="text-sm font-medium">VS Code Default</span><span class="badge">Recommended</span></div><span id="a" class="text-xs">${keys.mac}</span></span>
        <span role="radio" data-testid="scheme-option-agy" aria-label="Antigravity (AGY) Style"><div><span class="text-sm font-medium">Antigravity (AGY) Style</span></div><span id="b" class="text-xs">${keys.win}</span></span>
      </div></div>
    <div class="space-y-2"><div class="flex flex-col gap-1"><h3 class="m-0 font-medium">Customize Shortcuts</h3>
      <div class="text-sm text-muted-foreground leading-relaxed">All active Antigravity shortcuts and user keybinding overrides are managed directly by VS Code.</div></div>
      <div class="p-4 flex items-center justify-between gap-4"><div class="flex flex-col gap-1 min-w-0">
        <span class="text-sm font-medium text-foreground">VS Code Keyboard Shortcuts</span>
        <span id="inspect" class="text-xs text-muted-foreground leading-relaxed"></span></div>
        <button data-testid="open-vscode-keybindings-btn"><span><span>Open Keyboard Shortcuts</span></span></button></div></div>
    <div data-testid="shortcut-row-terminalSelectAll"><div class="inline-flex"><span>Terminal: Select All</span></div></div>
    </div>
    <div data-testid="user-message-content"><span>Terminal: Select All</span></div>`);
  const doc = dom.window.document;
  const code = doc.createElement('code');
  code.textContent = 'antigravity.';
  splitText(doc.querySelector('#inspect'), 'Inspect live bindings or record custom key chords filtered to', ' ', code, ' ', 'commands.');
  await tick(dom);

  assert.equal(text(doc, 'h1'), '快捷键');
  assert.equal(text(doc, '.description'), '管理快捷键方案，并在 VS Code 中自定义快捷键。');
  assert.equal(text(doc, 'h3'), '快捷键方案');
  assert.equal(doc.querySelector('[role="radiogroup"]').getAttribute('aria-label'), '快捷键方案');
  assert.equal(text(doc, '.text-sm.text-muted-foreground'), '在不冲突的 VS Code 默认快捷键与独立的 Antigravity 组合键之间选择。');
  const vscode = doc.querySelector('[data-testid="scheme-option-vscode"]');
  const agy = doc.querySelector('[data-testid="scheme-option-agy"]');
  assert.equal(vscode.getAttribute('aria-label'), 'VS Code 默认');
  assert.equal(agy.getAttribute('aria-label'), 'Antigravity（AGY）风格');
  assert.equal(vscode.querySelector('.text-sm').textContent, 'VS Code 默认');
  assert.equal(vscode.querySelector('.badge').textContent, '推荐');
  assert.equal(text(doc, '#a'), '遵循标准 VS Code 快捷键，不产生冲突（例如 ⌘L 聚焦输入框、⌘⇧L 新建会话、⌘⇧A 选择器、⌘⇧, 设置）。');
  assert.equal(text(doc, '#b'), '使用独立的 Antigravity 组合键（例如 Ctrl+I 聚焦输入框、Ctrl+Shift+O 新建会话、Ctrl+K 在会话中打开选择器、Ctrl+, 设置、Ctrl+[/] 历史记录）。会取代“转到符号”（Ctrl+Shift+O）和“触发建议”（Ctrl+I）的原有快捷键，并将 VS Code 设置重新绑定到 Ctrl+Alt+,。');
  assert.equal(text(doc, 'h3:nth-of-type(1)'), '快捷键方案');
  assert.equal(doc.querySelectorAll('h3')[1].textContent, '自定义快捷键');
  assert.equal(doc.querySelectorAll('.text-sm.text-muted-foreground')[1].textContent, '所有生效的 Antigravity 快捷键和用户自定义的快捷键覆盖项均由 VS Code 直接管理。');
  assert.equal(text(doc, '.text-sm.font-medium.text-foreground'), 'VS Code 键盘快捷键');
  assert.equal(doc.querySelector('#inspect').textContent, '查看实时绑定或录制自定义组合键，仅显示 antigravity. 命令。');
  assert.equal(doc.querySelector('#inspect code').textContent, 'antigravity.');
  assert.equal(text(doc, '[data-testid="open-vscode-keybindings-btn"]'), '打开键盘快捷键');
  assert.equal(text(doc, '[data-testid="shortcut-row-terminalSelectAll"]'), '终端：全选');
  assert.equal(text(doc, '[data-testid="user-message-content"]'), 'Terminal: Select All');
  dom.window.close();
});

test('ssh sign-in subtitle and external link confirmation keep host and scheme names untouched', async () => {
  const dom = mount(`
    <div data-testid="onboarding-brand-shell"><span data-testid="ssh-sign-in-subtitle"></span></div>
    <div role="dialog"><div class="agy-dialog">
      <div class="flex items-center mb-4"><h2 class="text-lg font-medium">Open mailto link?</h2></div>
      <div data-testid="external-link-confirm-modal" class="min-w-0">
        <p>This link wants to open an app on your device.</p>
        <div data-testid="external-link-confirm-always" class="mt-3"><label><div><input type="checkbox"></div><span id="always"></span></label></div>
        <button data-testid="external-link-confirm-open">Open link</button>
      </div></div></div>
    <p data-testid="user-message-content">Open mailto link?</p>`);
  const doc = dom.window.document;
  doc.querySelector('[data-testid="ssh-sign-in-subtitle"]').append("You're signing in on Settings. Your sign-in stays on that machine.");
  const code = doc.createElement('code');
  splitText(code, 'mailto', ':');
  splitText(doc.querySelector('#always'), 'Always open', ' ', code, ' links without asking');
  await tick(dom);

  assert.equal(text(doc, '[data-testid="ssh-sign-in-subtitle"]'), '您正在 Settings 上登录，登录信息仅保存在该机器上。');
  assert.equal(text(doc, 'h2'), '打开 mailto 链接？');
  assert.equal(text(doc, '[data-testid="external-link-confirm-modal"] > p'), '此链接将打开你设备上的应用。');
  assert.equal(doc.querySelector('#always').textContent, '始终打开 mailto: 链接，无需询问');
  assert.equal(doc.querySelector('#always code').textContent, 'mailto:');
  assert.equal(text(doc, '[data-testid="external-link-confirm-open"]'), '打开链接');
  assert.equal(text(doc, '[data-testid="user-message-content"]'), 'Open mailto link?');
  dom.window.close();
});

test('browser preview states, access restriction screen and titlebar toggle translate fixed text only', () => {
  const dom = mount(`
    <div data-testid="browser-loopback-loading-state" role="status"><div class="text-sm text-muted-foreground">Loading preview…</div></div>
    <div data-testid="browser-loopback-unavailable-state"><div class="font-medium">The preview did not respond on port 5173.</div>
      <div class="text-[11px] truncate">http://localhost:5173/</div><button>Retry</button></div>
    <div role="alert" data-testid="jetbox-access-blocked-screen">
      <div class="bg-warning/10"></div><div class="text-xl font-medium mb-2">Access restricted</div>
      <p class="mb-6">Access restricted</p><button>Checking access...</button></div>
    <div><div class="text-xl font-medium">Access restricted</div><button>Checking access...</button></div>
    <button data-testid="toggle-vm-panel" aria-label="Toggle Virtual Machine" aria-pressed="false"></button>
    <div role="tooltip">Toggle Virtual Machine</div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '[data-testid="browser-loopback-loading-state"]'), '正在加载预览…');
  assert.equal(text(doc, '[data-testid="browser-loopback-unavailable-state"] .font-medium'), '预览在端口 5173 上没有响应。');
  assert.equal(text(doc, '[data-testid="browser-loopback-unavailable-state"] .truncate'), 'http://localhost:5173/');
  const blocked = doc.querySelector('[data-testid="jetbox-access-blocked-screen"]');
  assert.equal(blocked.querySelector('.text-xl').textContent, '访问受限');
  assert.equal(blocked.querySelector('p').textContent, 'Access restricted');
  assert.equal(blocked.querySelector('button').textContent, '正在检查访问权限...');
  assert.equal(doc.querySelector('body > div:nth-of-type(4) .text-xl').textContent, 'Access restricted');
  assert.equal(doc.querySelector('body > div:nth-of-type(4) button').textContent, 'Checking access...');
  assert.equal(doc.querySelector('[data-testid="toggle-vm-panel"]').getAttribute('aria-label'), '切换虚拟机');
  assert.equal(text(doc, '[role="tooltip"]'), '切换虚拟机');
  dom.window.close();
});

test('PDF toolbar text selection button follows its enabled state across attributes', async () => {
  const dom = mount(`<div role="dialog"><div class="pdf-sdk-root jetski-pdf-viewer-host">
    <div class="pdf-toolbar pdf-toolbar--nowrap" data-testid="pdf-floating-toolbar" data-jetski-pdf-toolbar="true">
      <button class="action-button" data-testid="toolbar-text-selection-button" aria-label="Enable Text Selection" title="Enable Text Selection" data-tooltip="Enable Text Selection"></button>
      <div class="toolbar-overflow-menu"><div role="menu"><div role="menuitem" class="toolbar-overflow-dropdown-item" aria-label="Text Selection"></div></div></div></div>
    <div class="pdf-viewport" data-testid="pdf-viewport"><div class="textLayer" data-testid="pdf-text-layer"><span>Enable Text Selection</span></div></div></div></div>
    <button data-tooltip="Enable Text Selection" title="Enable Text Selection">outside</button>`);
  const doc = dom.window.document;
  const button = doc.querySelector('[data-testid="toolbar-text-selection-button"]');
  assert.equal(button.getAttribute('aria-label'), '启用文本选择');
  assert.equal(button.title, '启用文本选择');
  assert.equal(button.getAttribute('data-tooltip'), '启用文本选择');
  assert.equal(doc.querySelector('.toolbar-overflow-dropdown-item').getAttribute('aria-label'), '文本选择');
  for (const name of ['aria-label', 'title', 'data-tooltip']) button.setAttribute(name, 'Disable Text Selection');
  await tick(dom);
  assert.equal(button.getAttribute('aria-label'), '停用文本选择');
  assert.equal(button.title, '停用文本选择');
  assert.equal(button.getAttribute('data-tooltip'), '停用文本选择');
  assert.equal(text(doc, '[data-testid="pdf-text-layer"]'), 'Enable Text Selection');
  assert.equal(doc.querySelector('body > button').getAttribute('data-tooltip'), 'Enable Text Selection');
  dom.window.close();
});
