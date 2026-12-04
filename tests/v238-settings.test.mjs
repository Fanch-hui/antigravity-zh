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
const attr = (doc, selector, name) => doc.querySelector(selector).getAttribute(name);
const settings = body => `<div class="max-w-2xl mx-auto flex-col gap-4">${body}</div>`;
const tooltip = (id, body) => `<div role="tooltip" id="${id}" class="compact-tooltip surface-glass max-w-[320px] break-words">${body}</div>`;

// React 的相邻字符串子节点各自成为独立文本节点；这里按真实形态逐个追加。
function parts(element, pieces) {
  const doc = element.ownerDocument;
  for (const piece of pieces) {
    if (typeof piece === 'string') element.appendChild(doc.createTextNode(piece));
    else element.appendChild(piece);
  }
}

function strong(doc, value) {
  const node = doc.createElement('span');
  node.className = 'text-foreground font-medium';
  node.textContent = value;
  return node;
}

test('2.38 Gemini API 密钥设置分组翻译固定文案并保护服务端提示', () => {
  const dom = mount(settings(`
    <div data-testid="api-keys-section"><div class="space-y-2">
      <div class="flex flex-col gap-1">
        <div class="flex items-center justify-between"><div class="flex items-center gap-1.5"><h3 class="m-0 font-medium" id="k-title">API Keys</h3></div></div>
        <div class="text-sm text-muted-foreground leading-relaxed" id="k-sub"></div>
      </div>
      <div id="api-keys"><div class="agy-card rounded-xl border">
        <div data-testid="gemini-api-key-row" class="py-2 px-3 w-full flex justify-between gap-4 items-start">
          <div class="min-w-0 flex-1 flex flex-col gap-0.5">
            <div class="flex min-w-0 items-center gap-1.5"><span class="min-w-0"><span class="inline-flex min-h-7 items-center" id="k-label">Gemini API Key</span></span></div>
            <span class="text-sm text-muted-foreground whitespace-pre-wrap"><span id="k-restart" data-testid="api-keys-status-badge">Changes take effect after restarting Antigravity.</span></span>
          </div>
          <div class="shrink-0"><form data-testid="api-keys-form">
            <span class="sr-only" id="k-saved">Saved Gemini API key ending in ab12</span>
            <input data-testid="gemini-api-key-input" aria-label="Gemini API key" placeholder="Enter API key" id="k-input">
            <button type="button" data-testid="gemini-api-key-visibility-toggle" aria-label="Show API key" id="k-show"></button>
            <button type="button" data-testid="gemini-api-key-clear-button" aria-label="Delete key" title="Delete key" id="k-delete"></button>
          </form></div>
        </div>
        <div data-testid="gemini-api-key-row">
          <span data-testid="api-keys-status-badge" id="k-active-badge"><span aria-hidden="true" class="dot"></span><span id="k-active">Active</span></span>
          <span data-testid="api-keys-status-badge" role="status" id="k-server-badge"><span aria-hidden="true" class="dot"></span><span id="k-server">Restart required to apply</span></span>
          <span role="alert" data-testid="gemini-api-key-error" id="k-err-save">Failed to save API key. Please try again.</span>
          <span role="alert" data-testid="gemini-api-key-error" id="k-err-reset">Failed to reset API key. Please try again.</span>
          <span role="alert" data-testid="gemini-api-key-error" id="k-err-delete">Failed to delete API key. Please try again.</span>
          <span role="alert" data-testid="gemini-api-key-error" id="k-err-status">Gemini API key status is unavailable.</span>
          <span role="alert" data-testid="gemini-api-key-error" id="k-err-server">API key is invalid.</span>
          <button type="button" data-testid="gemini-api-key-clear-button" id="k-reset">Reset</button>
          <button type="button" data-testid="gemini-api-key-clear-button" id="k-resetting" disabled>Resetting...</button>
        </div>
      </div></div>
    </div></div>`) + `
    <div id="a11y-live-announcer"><div id="a11y-live-announcer-polite" aria-live="polite">API key saved.</div><div id="a11y-live-announcer-assertive" aria-live="assertive">API key deleted.</div></div>
    <div data-testid="model-selector-panel"><div data-testid="model-selector-api-key-note" id="k-note">Using your Gemini API key</div>
      <div role="menuitem" data-testid="model-selector-manage-api-key"><span class="text-sm flex-1" id="k-manage">Manage API Key</span></div></div>
    <ul role="listbox" aria-label="Settings search results" data-testid="settings-search-results">
      <li role="option"><span class="text-sm text-foreground truncate" title="Gemini API Key" id="s-label">Gemini API Key</span><span class="text-xs text-muted-foreground truncate" title="Models › API Keys" id="s-sub">Models › API Keys</span></li>
    </ul>`);
  const doc = dom.window.document;
  const sub = doc.querySelector('#k-sub');
  const link = doc.createElement('a');
  link.className = 'text-link hover:underline';
  link.textContent = 'your Google AI Studio key';
  const wrapper = doc.createElement('span');
  wrapper.appendChild(link);
  parts(sub, ['Add ', wrapper, ' to use Gemini models at API pricing for chats on this computer.']);
  dom.window.eval('void 0');
  // 追加节点后触发观察器重新翻译。
  return new Promise(resolve => dom.window.setTimeout(resolve, 20)).then(() => {
    assert.equal(sub.textContent, '添加 你的 Google AI Studio 密钥 以便在此电脑的聊天中按 API 价格使用 Gemini 模型。');
    assert.equal(text(doc, '#k-title'), 'API 密钥');
    assert.equal(text(doc, '#k-label'), 'Gemini API 密钥');
    assert.equal(attr(doc, '#k-input', 'aria-label'), 'Gemini API 密钥');
    assert.equal(attr(doc, '#k-input', 'placeholder'), '输入 API 密钥');
    assert.equal(attr(doc, '#k-show', 'aria-label'), '显示 API 密钥');
    assert.equal(attr(doc, '#k-delete', 'aria-label'), '删除密钥');
    assert.equal(attr(doc, '#k-delete', 'title'), '删除密钥');
    assert.equal(text(doc, '#k-saved'), '已保存 Gemini API 密钥，末尾为 ab12');
    assert.equal(text(doc, '#k-restart'), '更改将在重启 Antigravity 后生效。');
    assert.equal(text(doc, '#k-active'), '已启用');
    assert.equal(text(doc, '#k-server'), 'Restart required to apply');
    assert.equal(text(doc, '#k-err-save'), '保存 API 密钥失败，请重试。');
    assert.equal(text(doc, '#k-err-reset'), '重置 API 密钥失败，请重试。');
    assert.equal(text(doc, '#k-err-delete'), '删除 API 密钥失败，请重试。');
    assert.equal(text(doc, '#k-err-status'), 'Gemini API 密钥状态不可用。');
    assert.equal(text(doc, '#k-err-server'), 'API key is invalid.');
    assert.equal(text(doc, '#k-reset'), '重置');
    assert.equal(text(doc, '#k-resetting'), '正在重置...');
    assert.equal(text(doc, '#a11y-live-announcer-polite'), 'API 密钥已保存。');
    assert.equal(text(doc, '#a11y-live-announcer-assertive'), 'API 密钥已删除。');
    assert.equal(text(doc, '#k-note'), '正在使用你的 Gemini API 密钥');
    assert.equal(text(doc, '#k-manage'), '管理 API 密钥');
    assert.equal(text(doc, '#s-label'), 'Gemini API 密钥');
    assert.equal(attr(doc, '#s-label', 'title'), 'Gemini API 密钥');
    assert.equal(text(doc, '#s-sub'), '模型 › API 密钥');
    assert.equal(attr(doc, '#s-sub', 'title'), '模型 › API 密钥');
    dom.window.close();
  });
});

test('2.38 数据删除设置在默认品牌下沿用既有译文，多文本节点说明正常合并', () => {
  const dom = mount(settings(`
    <h3 id="d-title">Remote Agents Data</h3>
    <span id="d-label">Delete all Remote Agents data</span>
    <span id="d-desc">Permanently delete your remote conversations, projects, scheduled tasks, connected plugins and settings. Data in the desktop app and your Google account are not affected.</span>
    <button data-testid="delete-all-user-data-button" id="d-btn">Delete All Data</button>`) + `
    <div role="dialog"><h2 id="d-dialog-title">Delete All Remote Agents Data?</h2>
      <p id="d-body"></p><p role="alert" id="d-err">Couldn't delete your data. Try again.</p>
      <button data-testid="confirm-delete-all-user-data" id="d-confirm">Delete All Data</button></div>`);
  const doc = dom.window.document;
  parts(doc.querySelector('#d-body'), ['This permanently deletes all of your ', 'Remote Agents',
    ' conversations, projects, scheduled tasks, connected plugins and settings, and stops any running ', 'remote agents',
    ". It can't be undone. Data in the desktop app and your Google account are not affected, and you can keep using ", 'Remote Agents', ' afterwards.']);
  return new Promise(resolve => dom.window.setTimeout(resolve, 20)).then(() => {
    assert.equal(text(doc, '#d-title'), '远程智能体数据');
    assert.equal(text(doc, '#d-label'), '删除所有远程智能体数据');
    assert.equal(text(doc, '#d-btn'), '删除所有数据');
    assert.equal(text(doc, '#d-dialog-title'), '删除所有远程智能体数据？');
    assert.equal(text(doc, '#d-body'), '这会永久删除所有远程智能体会话、项目、定时任务、已连接的插件和设置，并停止正在运行的远程智能体。此操作无法撤销。桌面应用及 Google 账号中的数据不受影响，之后仍可使用远程智能体。');
    assert.equal(text(doc, '#d-err'), '无法删除数据，请重试。');
    assert.equal(text(doc, '#d-confirm'), '删除所有数据');
    dom.window.close();
  });
});

test('2.38 账号隐藏、季节装饰与品牌变量说明只翻译固定文案', () => {
  const dom = mount(settings(`
    <span id="h-label">Hide name and email</span>
    <span id="h-desc">Hide your name, email, and profile photo from the greeting, settings, and feedback screens.</span>
    <span class="text-sm text-muted-foreground whitespace-pre-wrap" id="h-hidden">Hidden</span>
    <span class="text-sm text-muted-foreground whitespace-pre-wrap" id="h-email">hidden@example.com</span>
    <div data-testid="seasonal-touches-setting-row"><span id="s-label">Seasonal touches</span><span id="s-desc">Small holiday details through Jan 1</span></div>
    <span id="m-desc">Configure what the agent can do in local and remote conversations.</span>
    <span id="m-remote">Controls permissions for remote conversations.</span>
    <span id="m-manage">Manage project folders.</span><span id="m-manage2">Manage workspace resources.</span><span id="m-manage3">Manage Acme folders.</span>`) + `
    <div data-testid="holiday-snow-overlay"><button type="button" data-testid="holiday-frost-dismiss-button" aria-label="Hide Seasonal Touches"><span id="s-snow">Hide snow</span></button></div>
    ${tooltip('s-tip', 'Hide Seasonal Touches')}
    <div data-testid="plugin-connection-cloud"><button type="button" aria-label="Sign in to Slack (Remote)" id="c-sign">Sign in</button></div>
    ${tooltip('ai-tip', `<div class="max-w-[250px] text-sm">AI Credits are used when you've exceeded your model quota.</div>`)}`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#h-label'), '隐藏姓名和邮箱');
  assert.equal(text(doc, '#h-desc'), '在问候语、设置和反馈页面中隐藏你的姓名、邮箱和头像。');
  assert.equal(text(doc, '#h-hidden'), '已隐藏');
  assert.equal(text(doc, '#h-email'), 'hidden@example.com');
  assert.equal(text(doc, '#s-label'), '季节装饰');
  assert.equal(text(doc, '#s-desc'), '节日小装饰，持续到 1 月 1 日');
  assert.equal(text(doc, '#m-desc'), '配置智能体在本地和远程会话中可以执行的操作。');
  assert.equal(text(doc, '#m-remote'), '控制远程会话的权限。');
  assert.equal(text(doc, '#m-manage'), '管理项目文件夹。');
  assert.equal(text(doc, '#m-manage2'), '管理工作区资源。');
  assert.equal(text(doc, '#m-manage3'), 'Manage Acme folders.');
  assert.equal(text(doc, '#s-snow'), '隐藏雪花');
  assert.equal(attr(doc, '[data-testid="holiday-frost-dismiss-button"]', 'aria-label'), '隐藏季节装饰');
  assert.equal(text(doc, '#s-tip'), '隐藏季节装饰');
  assert.equal(attr(doc, '#c-sign', 'aria-label'), '在远程登录 Slack');
  assert.equal(text(doc, '#ai-tip .max-w-\\[250px\\]'), '超过模型配额后会使用 AI 点数。');
  dom.window.close();
});

test('2.38 添加网络密钥弹窗说明与上下文用量弹层翻译固定文案', () => {
  const dom = mount(`
    <div role="dialog"><label for="cred-hosts">Allowed hosts</label>
      <input id="cred-hosts" aria-describedby="cred-hosts-hint">
      <p id="cred-hosts-hint" data-testid="credential-hosts-hint" class="m-0 text-xs text-muted-foreground">At least one host is required (comma-separated). Leaving this empty does not allow all hosts.</p>
      <p id="cred-env-hint" data-testid="credential-env-hint" class="m-0 text-xs text-muted-foreground">Your environment gets a fake placeholder value under this name. The proxy swaps in the real secret only on requests to allowed hosts.</p></div>
    <button type="button" data-testid="context-usage-indicator" id="c-a1" aria-label="Context window 62% full"></button>
    <button type="button" data-testid="context-usage-indicator" id="c-a2" aria-label="Context window about 83% full, compacted since the last response"></button>
    <div data-testid="context-usage-panel" class="flex flex-col gap-2 p-3 text-sm">
      <div class="font-medium text-muted-foreground" id="c-title">Context Window</div>
      <div class="flex items-center justify-between text-foreground tabular-nums"><span id="c-used"></span> <span class="text-muted-foreground" id="c-tokens"></span></div>
      <div role="img" aria-label="62% of the context window used"></div>
      <dl><span aria-hidden="true"></span><dt id="c-dt">Instructions and tools</dt><dd>12K</dd></dl>
    </div>`);
  const doc = dom.window.document;
  parts(doc.querySelector('#c-used'), ['62', '% used']);
  parts(doc.querySelector('#c-tokens'), ['124.3K', ' of', ' ', '200K', ' tokens']);
  return new Promise(resolve => dom.window.setTimeout(resolve, 20)).then(() => {
    assert.equal(text(doc, '#cred-hosts-hint'), '至少需要填写一个主机（以逗号分隔）。留空不代表允许所有主机。');
    assert.equal(text(doc, '#cred-env-hint'), '你的环境中，此名称下只会得到一个虚构的占位值。代理仅在向允许的主机发起请求时，才会替换为真实密钥。');
    assert.equal(attr(doc, '#c-a1', 'aria-label'), '上下文窗口已满 62%');
    assert.equal(attr(doc, '#c-a2', 'aria-label'), '上下文窗口约已满 83%，自上次回复后已压缩');
    assert.equal(text(doc, '#c-title'), '上下文窗口');
    assert.equal(text(doc, '#c-used'), '已使用 62%');
    assert.equal(text(doc, '#c-tokens'), '124.3K / 200K tokens');
    assert.equal(attr(doc, '[role="img"]', 'aria-label'), '已使用 62% 的上下文窗口');
    assert.equal(text(doc, '#c-dt'), '指令和工具');
    dom.window.close();
  });
});

test('2.38 团队会话投递状态保留服务端错误原因', () => {
  const dom = mount(`
    <div data-testid="session-delivery-chip" data-delivery-state="pending" role="status" title="Queued for delivery to the agent" id="q-chip"><span class="material">schedule</span><span id="q-text">Queued</span></div>
    <span data-testid="session-delivery-chip" data-delivery-state="delivered" role="img" aria-label="Delivered to agent" title="Delivered to agent" id="q-done">👀</span>
    <div data-testid="session-delivery-chip" data-delivery-state="failed" role="alert">
      <div class="flex flex-wrap items-center gap-1.5"><span class="inline-flex items-center gap-1" title="Message delivery failed" id="q-fail-wrap"><span>error</span><span id="q-fail">Failed</span></span>
        <button type="button" data-testid="session-message-retry" id="q-retry" disabled>Retrying…</button></div></div>
    <div data-testid="session-delivery-chip" data-delivery-state="failed" role="alert">
      <div class="flex flex-wrap items-center gap-1.5"><span class="inline-flex items-center gap-1" title="Agent is offline" id="q-reason-wrap"><span>error</span><span id="q-reason">Failed: Agent is offline</span></span></div></div>
    <div data-testid="session-delivery-chip" data-delivery-state="pending"><span id="q-user">Queued</span></div>`);
  const doc = dom.window.document;
  assert.equal(attr(doc, '#q-chip', 'title'), '已排队，等待发送给智能体');
  assert.equal(text(doc, '#q-text'), '已排队');
  assert.equal(attr(doc, '#q-done', 'aria-label'), '已送达智能体');
  assert.equal(attr(doc, '#q-done', 'title'), '已送达智能体');
  assert.equal(attr(doc, '#q-fail-wrap', 'title'), '消息发送失败');
  assert.equal(text(doc, '#q-fail'), '失败');
  assert.equal(text(doc, '#q-retry'), '正在重试…');
  assert.equal(text(doc, '#q-reason'), '失败：Agent is offline');
  assert.equal(attr(doc, '#q-reason-wrap', 'title'), 'Agent is offline');
  assert.equal(text(doc, '#q-user'), '已排队');
  dom.window.close();
});

test('2.38 项目文件夹信任与受限模式弹窗、横幅翻译固定文案并保留路径', () => {
  const dom = mount(`
    <div data-testid="folder-trust-control" class="flex items-center gap-1.5">
      <span data-testid="folder-trust-badge" id="t-badge-a"><span class="icon">verified</span>Trusted (inherited)</span>
      <span data-testid="folder-trust-badge" id="t-badge-b"><span class="icon">verified</span>Trusted</span>
      <span data-testid="folder-trust-badge" id="t-badge-c"><span class="icon">shield</span>Not trusted</span>
      <span role="alert" id="t-err-a">Couldn't trust this folder.</span><span role="alert" id="t-err-b">Couldn't untrust this folder.</span>
      <button type="button" data-testid="folder-untrust-btn" aria-label="Untrust /Users/me/app" id="t-untrust">Untrust</button>
      <button type="button" data-testid="folder-trust-btn" aria-label="Trust /Users/me/lib" id="t-trust">Trust</button></div>
    ${tooltip('t-tip', '<div class="whitespace-pre-line" id="t-through">Trusted through /Users/me, /Users/me/work</div>')}
    <div role="dialog"><h2 id="t-title-a">Trust folders in Acme Web?</h2><h2 id="t-title-b">Trust folders in this project?</h2>
      <div data-testid="workspace-trust-modal" class="flex flex-col gap-3 pb-2"><p id="t-body" class="text-base text-foreground"></p>
        <ul data-testid="workspace-trust-folder-list" aria-label="Untrusted folders" id="t-list"><li data-testid="workspace-trust-folder" class="font-mono" id="t-path" title="/Users/me/app">/Users/me/app</li></ul>
        <p role="alert" data-testid="workspace-trust-error" id="t-modal-err">Couldn't trust these folders. Try again.</p>
        <button data-testid="workspace-trust-stay-restricted-btn" id="t-stay">Stay restricted</button>
        <button data-testid="workspace-trust-confirm-btn" id="t-confirm">Trust</button></div></div>
    <div role="status" data-testid="workspace-trust-restricted-banner">
      <span data-testid="workspace-trust-banner-text" id="t-banner">This project is in Restricted Mode</span>
      <button data-testid="workspace-trust-banner-trust-btn" id="t-banner-btn">Trust</button>
      <span role="alert" data-testid="workspace-trust-banner-error" id="t-banner-err">Couldn't trust this project. Try again.</span></div>
    ${tooltip('t-tip2', '<div class="max-w-xs" id="t-restricted">This project is in Restricted Mode because it contains an untrusted folder. Customizations from this project (MCP servers, hooks, agents, plugins, environment variables) are blocked until all of its folders are trusted.</div>')}`);
  const doc = dom.window.document;
  parts(doc.querySelector('#t-body'), [
    'This project is in Restricted Mode because it contains an untrusted folder. Customizations from this project (MCP servers, hooks, agents, plugins, environment variables) are blocked until all of its folders are trusted.', ' ',
    'Trusting a folder also allows customizations in its parent folders, up to the root of its repository.', ' Trusting applies from your next message.']);
  return new Promise(resolve => dom.window.setTimeout(resolve, 20)).then(() => {
    assert.equal(text(doc, '#t-badge-a').replace('verified', ''), '已信任（继承）');
    assert.equal(text(doc, '#t-badge-b').replace('verified', ''), '已信任');
    assert.equal(text(doc, '#t-badge-c').replace('shield', ''), '未信任');
    assert.equal(text(doc, '#t-err-a'), '无法信任此文件夹。');
    assert.equal(text(doc, '#t-err-b'), '无法取消信任此文件夹。');
    assert.equal(text(doc, '#t-untrust'), '取消信任');
    assert.equal(attr(doc, '#t-untrust', 'aria-label'), '取消信任 /Users/me/app');
    assert.equal(text(doc, '#t-trust'), '信任');
    assert.equal(attr(doc, '#t-trust', 'aria-label'), '信任 /Users/me/lib');
    assert.equal(text(doc, '#t-through'), '已通过 /Users/me, /Users/me/work 信任');
    assert.equal(text(doc, '#t-title-a'), '信任 Acme Web 中的文件夹？');
    assert.equal(text(doc, '#t-title-b'), '信任此项目中的文件夹？');
    assert.equal(text(doc, '#t-body'), '此项目处于受限模式，因为其中包含未受信任的文件夹。在其所有文件夹都获得信任之前，此项目的自定义配置（MCP 服务器、钩子、智能体、插件、环境变量）都会被阻止。 信任某个文件夹时，也会允许其上级文件夹（直至所在仓库根目录）中的自定义配置。 信任将从你的下一条消息开始生效。');
    assert.equal(attr(doc, '#t-list', 'aria-label'), '未受信任的文件夹');
    assert.equal(text(doc, '#t-path'), '/Users/me/app');
    assert.equal(text(doc, '#t-modal-err'), '无法信任这些文件夹，请重试。');
    assert.equal(text(doc, '#t-stay'), '保持受限');
    assert.equal(text(doc, '#t-confirm'), '信任');
    assert.equal(text(doc, '#t-banner'), '此项目处于受限模式');
    assert.equal(text(doc, '#t-banner-btn'), '信任');
    assert.equal(text(doc, '#t-banner-err'), '无法信任此项目，请重试。');
    assert.equal(text(doc, '#t-restricted'), '此项目处于受限模式，因为其中包含未受信任的文件夹。在其所有文件夹都获得信任之前，此项目的自定义配置（MCP 服务器、钩子、智能体、插件、环境变量）都会被阻止。');
    dom.window.close();
  });
});

test('2.38 储备重置设置分组翻译固定文案并保留名称与日期', () => {
  const dom = mount(settings(`
    <div data-testid="models-quota-section">
      <div data-testid="banked-reset-success-banner"><span id="b-redeemed">Redeemed Gemini quota reset! Gemini daily and weekly limits are back to 100%.</span><button aria-label="Dismiss">x</button></div>
      <div class="space-y-2"><div class="flex flex-col gap-1"><div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5"><h3 class="m-0 font-medium" id="b-title">Banked Resets</h3></div>
        <span data-testid="banked-resets-count" class="text-sm text-muted-foreground" id="b-count"></span></div>
        <div class="text-sm text-muted-foreground leading-relaxed" id="b-sub">Refill your Gemini limits to 100%. The soonest-expiring reset is used first.</div></div>
      <div data-testid="banked-resets-section"><div class="agy-card rounded-xl border">
        <div id="b-note-wrap" role="note" data-testid="banked-resets-ineligible-note"><span id="b-note">Only your Google One family plan manager can redeem banked resets.</span></div>
        <div data-testid="banked-reset-row-r1" class="py-2 px-3 w-full flex justify-between gap-4 items-center">
          <div class="min-w-0 flex-1 flex flex-col gap-0.5"><div class="flex min-w-0 items-center gap-1.5"><span class="min-w-0" id="b-label">Gemini quota reset</span>
            <span data-testid="settings-row-badge" id="b-left">2 left</span></div>
            <span class="text-sm text-muted-foreground whitespace-pre-wrap"><span class="text-warning" id="b-desc"></span></span></div>
          <div class="shrink-0"><button data-testid="banked-reset-claim-button-r1" id="b-use">Use reset</button></div></div>
        <div data-testid="banked-reset-row-r2" class="py-2 px-3 w-full flex">
          <div class="min-w-0 flex-1 flex flex-col gap-0.5"><div class="flex min-w-0 items-center gap-1.5"><span class="min-w-0" id="b-label-server">Google AI Pro monthly reset</span></div>
            <span class="text-sm text-muted-foreground whitespace-pre-wrap"><span id="b-desc-server"></span></span></div></div>
      </div></div></div>
      <div><span data-testid="banked-resets-covered-badge" id="b-covered">Covered by Banked Resets</span></div>
    </div>`) + `
    <div id="a11y-live-announcer"><div id="a11y-live-announcer-polite" aria-live="polite">Redeemed Google AI Pro monthly reset! Gemini 5-hour limit is back to 100%.</div><div id="a11y-live-announcer-assertive" aria-live="assertive">Resetting Gemini usage</div></div>
    <div role="dialog"><h2 id="b-modal-title">Use 1 banked reset?</h2>
      <div data-testid="banked-reset-confirm-modal"><div data-testid="banked-reset-confirm-description" class="space-y-3 text-foreground leading-relaxed">
        <p class="text-muted-foreground" id="b-confirm"></p><p class="text-muted-foreground" id="b-confirm-one"></p>
        <p role="note" data-testid="banked-reset-quota-to-spare-warning" id="b-warning">You still have at least 20% quota remaining. Unused quota won't carry over.</p>
        <p role="alert" data-testid="banked-reset-error" id="b-error">Could not reset quota right now. Please try again in a moment.</p></div>
        <button data-testid="banked-reset-cancel-button">Cancel</button>
        <button data-testid="banked-reset-confirm-button" id="b-confirm-btn">Reset Gemini usage</button>
        <button data-testid="banked-reset-confirm-button" id="b-confirm-busy" disabled>Resetting...</button></div></div>`);
  const doc = dom.window.document;
  parts(doc.querySelector('#b-count'), ['3', ' available']);
  parts(doc.querySelector('#b-desc'), ['Gemini 5h + Weekly', ' · Expires Dec 5 (3d left)']);
  parts(doc.querySelector('#b-desc-server'), ['Gemini 12h', ' · Expires Dec 9 (7d left)']);
  const confirm = doc.querySelector('#b-confirm');
  parts(confirm, ['This will restore your', ' ', strong(doc, 'Gemini daily and weekly limits'), ' ', 'back to 100% using your', ' ',
    'soonest-expiring banked reset', ' ', '(', strong(doc, 'Gemini quota reset'), ', expires Dec 5', '). You will have', ' ', strong(doc, '2 banked resets'), ' ', 'remaining afterwards.']);
  const one = doc.querySelector('#b-confirm-one');
  parts(one, ['This will restore your', ' ', strong(doc, 'Gemini limits'), ' ', 'back to 100% using your', ' ', 'banked reset', ' ', '(',
    strong(doc, 'Google AI Pro monthly reset'), '', '). You will have', ' ', strong(doc, 'no banked resets'), ' ', 'remaining afterwards.']);
  return new Promise(resolve => dom.window.setTimeout(resolve, 20)).then(() => {
    assert.equal(text(doc, '#b-title'), '储备重置');
    assert.equal(text(doc, '#b-count'), '3 次可用');
    assert.equal(text(doc, '#b-sub'), '将你的 Gemini 额度补满至 100%。会优先使用最先到期的重置。');
    assert.equal(text(doc, '#b-note'), '只有 Google One 家庭套餐的管理员才能兑换储备重置。');
    assert.equal(text(doc, '#b-label'), 'Gemini 额度重置');
    assert.equal(text(doc, '#b-label-server'), 'Google AI Pro monthly reset');
    assert.equal(text(doc, '#b-left'), '剩余 2 次');
    assert.equal(text(doc, '#b-desc'), 'Gemini 5 小时 + 每周 · Dec 5 到期（剩余 3 天）');
    assert.equal(text(doc, '#b-desc-server'), 'Gemini 12h · Dec 9 到期（剩余 7 天）');
    assert.equal(text(doc, '#b-use'), '使用重置');
    assert.equal(text(doc, '#b-covered'), '受储备重置覆盖');
    assert.equal(text(doc, '#b-redeemed'), '已兑换 Gemini 额度重置！Gemini 每日和每周额度均已恢复到 100%。');
    assert.equal(text(doc, '#a11y-live-announcer-polite'), '已兑换 Google AI Pro monthly reset！Gemini 5 小时额度已恢复到 100%。');
    assert.equal(text(doc, '#a11y-live-announcer-assertive'), '正在重置 Gemini 用量');
    assert.equal(text(doc, '#b-modal-title'), '使用 1 次储备重置？');
    assert.equal(text(doc, '#b-confirm'), '这将把你的 Gemini 每日和每周额度 恢复到 100%，所用的是你最先到期的储备重置（Gemini 额度重置，到期日 Dec 5）。使用后你将剩余 2 次储备重置 可用。');
    assert.equal(text(doc, '#b-confirm-one'), '这将把你的 Gemini 额度 恢复到 100%，所用的是你的储备重置（Google AI Pro monthly reset）。使用后你将剩余 0 次储备重置 可用。');
    assert.equal(text(doc, '#b-warning'), '你仍有至少 20% 的额度。未使用的额度不会结转。');
    assert.equal(text(doc, '#b-error'), '暂时无法重置额度，请稍后再试。');
    assert.equal(text(doc, '#b-confirm-btn'), '重置 Gemini 用量');
    assert.equal(text(doc, '#b-confirm-busy'), '正在重置...');
    dom.window.close();
  });
});

test('2.38 输入框上方储备重置提示卡翻译固定文案并保留重置名称', () => {
  const card = body => `<div data-testid="input-box-notification-card" class="flex flex-col p-2.5 pl-3 rounded-2xl border bg-card max-h-[300px] overflow-y-auto shadow-md">${body}</div>`;
  const dom = mount(card(`
    <div class="flex items-center justify-between gap-2"><div class="flex items-center gap-1.5 select-none"><div class="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
      <div class="flex items-center gap-1.5 min-w-0"><span class="truncate" id="o-title">Model quota reached</span></div>
      <span data-testid="input-box-notification-card-badge" id="o-badge-many">3 banked resets available</span></div></div></div>
    <div class="text-foreground"><div class="flex flex-col gap-2 pt-1.5 pb-0.5">
      <span data-testid="banked-reset-offer-hint" id="o-hint-plain"></span><span data-testid="banked-reset-offer-hint" id="o-hint-named"></span></div></div>
    <div class="flex flex-row items-center justify-end gap-2 w-full pt-1"><button id="o-action">Use banked reset (3 left)</button></div>`) + card(`
    <div class="flex items-center justify-between gap-2"><div class="flex items-center gap-1.5 select-none"><div class="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
      <div class="flex items-center gap-1.5 min-w-0"><span class="truncate" id="o-done-title">Gemini quota restored to 100%!</span></div>
      <span data-testid="input-box-notification-card-badge" id="o-badge-one">1 banked reset available</span></div></div></div>
    <div class="text-foreground"><div class="flex flex-col gap-2 pt-1.5 pb-0.5"><span id="o-done-msg">Your banked reset was applied. You can continue your conversation immediately.</span></div></div>`) + `
    <div id="a11y-live-announcer"><div id="a11y-live-announcer-polite" aria-live="polite">Gemini quota restored to 100%! Your banked reset was applied.</div></div>`);
  const doc = dom.window.document;
  parts(doc.querySelector('#o-hint-plain'), ['You have a banked reset', ' ', '— use it now to restore 100%.']);
  const named = doc.querySelector('#o-hint-named');
  const bold = doc.createElement('strong');
  bold.className = 'font-medium';
  bold.textContent = 'Google AI Pro monthly reset';
  parts(named, ['You have', ' ', bold, ' ', '— use it now to restore 100%.']);
  return new Promise(resolve => dom.window.setTimeout(resolve, 20)).then(() => {
    assert.equal(text(doc, '#o-title'), 'Model quota reached');
    assert.equal(text(doc, '#o-badge-many'), '3 次储备重置可用');
    assert.equal(text(doc, '#o-hint-plain'), '你有一次储备重置 — 现在使用即可恢复到 100%。');
    assert.equal(text(doc, '#o-hint-named'), '你有 Google AI Pro monthly reset — 现在使用即可恢复到 100%。');
    assert.equal(text(doc, '#o-action'), '使用储备重置（剩余 3 次）');
    assert.equal(text(doc, '#o-done-title'), 'Gemini 额度已恢复到 100%！');
    assert.equal(text(doc, '#o-badge-one'), '1 次储备重置可用');
    assert.equal(text(doc, '#o-done-msg'), '已使用你的储备重置。你可以立即继续会话。');
    assert.equal(text(doc, '#a11y-live-announcer-polite'), 'Gemini 额度已恢复到 100%！已使用你的储备重置。');
    dom.window.close();
  });
});

test('2.38 远程控制实例状态只翻译固定状态标签并保护实例名称', () => {
  const item = (id, name, status) => `<div role="option" data-testid="instance-selector-item-${id}" class="agy-overlay-item w-full">
    <span class="shrink-0"><span class="dot"></span></span><div class="flex-grow flex flex-col min-w-0 text-left"><span class="truncate" id="n-${id}">${name}</span></div>
    <div class="shrink-0 text-sm text-muted-foreground pl-4 select-none"><span class="flex items-center gap-1" id="s-${id}">${status}</span></div></div>`;
  const dom = mount([
    item('a', 'Update required', 'Update required'), item('b', 'Idle', 'Not responding'), item('c', 'Build box', 'Online'),
    item('d', 'Online', 'Idle'), item('e', 'Offline', 'Offline'), item('f', 'Unknown', 'Unknown'), item('g', 'Connecting…', 'Connecting…'),
  ].join(''));
  const doc = dom.window.document;
  return new Promise(resolve => dom.window.setTimeout(resolve, 20)).then(() => {
    assert.equal(text(doc, '#s-a'), '需要更新');
    assert.equal(text(doc, '#s-b'), '无响应');
    assert.equal(text(doc, '#s-c'), '在线');
    assert.equal(text(doc, '#s-d'), '空闲');
    assert.equal(text(doc, '#s-e'), '离线');
    assert.equal(text(doc, '#s-f'), '未知');
    assert.equal(text(doc, '#s-g'), '正在连接…');
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
      assert.equal(doc.querySelector(`#n-${id}`).textContent, { a: 'Update required', b: 'Idle', c: 'Build box', d: 'Online', e: 'Offline', f: 'Unknown', g: 'Connecting…' }[id]);
    }
    dom.window.close();
  });
});

test('2.38 技能文件夹校验提示只在自定义配置错误条内翻译', () => {
  const dom = mount(`
    <div role="alert" data-testid="customizations-action-error"><div class="flex items-center gap-2 min-w-0"><span class="min-w-0 break-words" id="e-empty">Skill folder name cannot be empty.</span></div></div>
    <div role="alert" data-testid="customizations-action-error"><div class="flex items-center gap-2 min-w-0"><span class="min-w-0 break-words" id="e-invalid">Invalid skill folder name ".git".</span></div></div>
    <div role="alert" data-testid="customizations-action-error"><div class="flex items-center gap-2 min-w-0"><span class="min-w-0 break-words" id="e-other">Selected folder is empty.</span></div></div>
    <span id="e-outside" class="min-w-0 break-words">Skill folder name cannot be empty.</span>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#e-empty'), '技能文件夹名称不能为空。');
  assert.equal(text(doc, '#e-invalid'), '技能文件夹名称“.git”无效。');
  assert.equal(text(doc, '#e-other'), 'Selected folder is empty.');
  assert.equal(text(doc, '#e-outside'), 'Skill folder name cannot be empty.');
  dom.window.close();
});
