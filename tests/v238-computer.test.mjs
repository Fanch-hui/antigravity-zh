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
const attr = (doc, selector, name) => doc.querySelector(selector).getAttribute(name);
// React 把模板字符串里的相邻文本拆成多个文本节点；注释节点在 jsdom 中还原这种拆分。
const split = (...parts) => parts.join('<!---->');
const tooltip = (id, body) => `<div role="tooltip" id="${id}" class="compact-tooltip surface-glass max-w-[320px] break-words">${body}</div>`;

function appRow(id, name, bundleId, usedParts, policy = 'ask') {
  return `<div class="py-2 px-3 w-full bg-transparent flex justify-between gap-4 items-center">
    <div class="min-w-0 flex-1 flex flex-col gap-0.5">
      <div class="flex min-w-0 items-center gap-1.5"><span class="min-w-0"><span class="flex min-w-0 items-center gap-2 font-medium">
        <span class="h-5 w-5 shrink-0 rounded bg-secondary" aria-hidden="true"></span><span class="truncate" id="${id}-name">${name}</span></span></span></div>
      <span class="text-sm text-muted-foreground whitespace-pre-wrap"><span class="block truncate" id="${id}-desc">${split(bundleId, ' · ', usedParts)}</span></span>
    </div>
    <div class="shrink-0"><div data-slot="toggle-group" role="group" aria-label="Permission for ${name}" id="${id}-group"
      data-testid="computer-app-policy-select-${bundleId}" data-value="${policy}">
      <button type="button" aria-pressed="${policy === 'ask'}" data-testid="computer-app-policy-ask-${bundleId}" id="${id}-ask">Ask</button>
      <button type="button" aria-pressed="${policy === 'always'}" data-testid="computer-app-policy-always-${bundleId}" id="${id}-always">Always</button>
      <button type="button" aria-pressed="${policy === 'never'}" data-testid="computer-app-policy-never-${bundleId}" id="${id}-never">Never</button>
    </div></div></div>`;
}

test('2.38 词库覆盖电脑操控设置、授权卡片与确认卡片的关键词条', () => {
  for (const id of ['v238.computer.policies.title', 'v238.computer.card.option-always', 'v238.computer.confirm.deny',
    'v238.computer.card.verified-by', 'v238.computer.stop-all.notice']) {
    assert.ok(locales.some(record => record.id === id), id);
  }
});

test('2.38 应用设置页电脑操控权限分组翻译固定文案并保护应用名称、标识符与日期', () => {
  const dom = mount(`<div class="flex flex-col gap-4 w-full max-w-2xl mx-auto">
    <div data-testid="computer-app-policies"><div class="space-y-2"><div class="flex flex-col gap-1">
      <div class="flex items-center justify-between"><div class="flex items-center gap-1.5"><h3 class="m-0 font-medium" id="t">Computer use: app permissions</h3></div>
        <button type="button" data-testid="computer-app-policies-revoke-all" id="revoke">Revoke all Always</button></div>
      <div class="text-sm text-muted-foreground leading-relaxed" id="sub">Apps set to Always can be used in the background without asking; the agent still asks before deleting or sending. Terminals, code editors, password managers and system settings are always blocked.</div></div>
      <div><div class="agy-card bg-transparent rounded-xl border border-border overflow-hidden divide-y divide-border">
        <div data-testid="computer-app-policies-status" data-status="tampered" role="status" class="px-3 py-2 text-sm text-foreground" id="tampered">App permissions were reset: every app asks again.</div>
        <div data-testid="computer-app-policies-status" data-status="unavailable" role="status" class="px-3 py-2 text-sm text-foreground" id="unavailable">App permissions are unavailable right now.</div>
        <div data-testid="computer-app-policies-message" class="px-3 py-2 text-sm text-error" id="msg">Antigravity couldn't save this change. Try again.</div>
        <div data-testid="computer-app-policies-message" class="px-3 py-2 text-sm text-error" id="msg-unknown">Failed to reach the permission store.</div>
        <div class="px-3 py-3 text-sm text-muted-foreground" id="empty">No apps are set to Always or Never. Choose one when the agent asks to control an app.</div>
        ${appRow('a1', 'Settings', 'com.example.Settings', 'Never used')}
        ${appRow('a2', 'Delete', 'com.example.Delete', 'Last used 12/4/2026, 3:45:12 PM', 'always')}
        ${appRow('a3', 'Ask', 'com.example.Ask', 'Never used', 'never')}
      </div></div></div></div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#t'), '电脑操控：应用权限');
  assert.match(text(doc, '#sub'), /^设为“始终允许”的应用可在后台直接使用/);
  assert.equal(text(doc, '#revoke'), '撤销全部“始终允许”');
  assert.equal(text(doc, '#tampered'), '应用权限已重置：所有应用都将重新询问。');
  assert.equal(text(doc, '#unavailable'), '应用权限当前不可用。');
  assert.equal(text(doc, '#msg'), 'Antigravity 无法保存此更改，请重试。');
  assert.equal(text(doc, '#msg-unknown'), 'Failed to reach the permission store.');
  assert.match(text(doc, '#empty'), /^尚未将任何应用设为“始终允许”或“从不允许”/);
  assert.equal(text(doc, '#a1-name'), 'Settings');
  assert.equal(text(doc, '#a1-desc'), 'com.example.Settings · 从未使用');
  assert.equal(text(doc, '#a2-name'), 'Delete');
  assert.equal(text(doc, '#a2-desc'), 'com.example.Delete · 上次使用：12/4/2026, 3:45:12 PM');
  assert.equal(text(doc, '#a1-ask'), '询问');
  assert.equal(text(doc, '#a1-always'), '始终允许');
  assert.equal(text(doc, '#a1-never'), '从不允许');
  assert.equal(attr(doc, '#a1-group', 'aria-label'), 'Settings 的权限');
  // 应用名称恰好等于固定词时仍保持原文，标识符保持原文。
  assert.equal(text(doc, '#a3-name'), 'Ask');
  assert.equal(text(doc, '#a3-desc'), 'com.example.Ask · 从未使用');
  dom.window.close();
});

const policyHeader = (name, bundleId, suffix) => `<span data-testid="computer-app-policy" class="flex min-w-0 items-center gap-1.5 text-sm">
  <span class="max-w-[45%] truncate font-medium text-foreground" id="hn">${name}</span>
  <span class="min-w-0 truncate text-secondary-foreground" id="hb">${bundleId}</span>${suffix}</span>`;
const identitySpan = (id, body, warn = false) => `<span class="flex min-w-0 items-center gap-1.5 text-sm ${warn ? 'font-medium text-warning' : 'text-secondary-foreground'} min-h-5" id="${id}">${body}</span>`;
const decisionRow = (testId, id, label) => `<button type="button" data-testid="${testId}" data-decision-row="true"><span class="flex flex-col min-w-0 flex-1 gap-0.5">
  <span class="flex flex-wrap items-center gap-1.5 text-compact leading-5"><span class="break-words min-w-0" id="${id}">${label}</span></span></span></button>`;

test('2.38 内联电脑应用访问卡片翻译身份核验、选项与提示并保护应用名称', () => {
  const dom = mount(`<div data-testid="inline-permission-card">
    <div class="flex flex-col min-w-0 flex-1">
      ${policyHeader('Delete', 'com.example.Delete', '<span class="shrink-0 text-secondary-foreground" id="verified">· verified by Antigravity</span>')}
      <span class="text-compact font-semibold text-foreground leading-snug break-words" id="title">Allow Delete to control your computer?</span></div>
    <div class="flex flex-col gap-2">
      <div class="flex flex-col gap-1 text-sm text-secondary-foreground">
        <span id="offered">${split("Always isn't offered for ", 'Delete', ': it can reach your messages, files or the web.')}</span>
        <span data-testid="computer-app-policy-message" id="denied">This app is blocked for computer use.</span>
        <span data-testid="computer-app-policy-message" id="err">Failed to send interaction: boom</span></div>
      <div class="flex flex-col gap-1 text-sm text-secondary-foreground" id="retry-notes">
        <span class="flex flex-wrap items-center gap-2"><span id="retry-text">Couldn’t verify this app with Antigravity. Allow stays disabled — retry or deny.</span>
          <button type="button" data-testid="computer-app-policy-retry" id="retry">Retry</button></span></div>
      <div class="flex flex-col gap-1 text-sm text-secondary-foreground"><span class="flex flex-wrap items-center gap-2"><span id="wait-text">Allow stays disabled until Antigravity verifies this app. You can wait, retry, or deny.</span></span></div>
      <div role="group" aria-label="Permission decision">
        ${decisionRow('computer-app-policy-always', 'opt-always', 'Always allow Notes (still asks before deleting or sending)')}
        ${decisionRow('computer-app-policy-never', 'opt-never', 'Never allow Delete')}
        ${decisionRow('computer-app-policy-always', 'opt-always-odd', 'Always allow Delete (still asks before deleting or sending) now')}
      </div></div></div>
    <div data-testid="inline-permission-card">
      ${identitySpan('checking', 'Checking app identity…')}${identitySpan('slow', 'App identity check is taking longer than expected', true)}
      ${identitySpan('failed', 'Could not verify app identity', true)}
      ${policyHeader('Notes', 'com.apple.Notes', '<span class="shrink-0 font-medium text-warning" id="unverified">· identity not verified</span>')}</div>
    ${tooltip('tip1', 'Saving your choice')}${tooltip('tip2', 'Already saved in Antigravity')}${tooltip('tip3', 'Choice already saved')}
    ${tooltip('tip4', 'Available in a moment')}${tooltip('tip5', 'Waiting for app identity verification')}`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#verified'), '· 已通过 Antigravity 验证');
  assert.equal(text(doc, '#hn'), 'Delete');
  assert.equal(text(doc, '#hb'), 'com.example.Delete');
  assert.equal(text(doc, '#title'), 'Allow Delete to control your computer?');
  assert.equal(text(doc, '#offered'), 'Delete 不提供“始终允许”选项：它可以访问你的消息、文件或网络。');
  assert.equal(text(doc, '#denied'), '此应用已被禁止用于电脑操控。');
  assert.equal(text(doc, '#err'), 'Failed to send interaction: boom');
  assert.equal(text(doc, '#retry-text'), '无法通过 Antigravity 验证此应用。“允许”选项保持禁用，请重试或拒绝。');
  assert.equal(text(doc, '#wait-text'), '在 Antigravity 验证此应用之前，“允许”选项保持禁用。你可以等待、重试或拒绝。');
  assert.equal(text(doc, '#retry'), '重试');
  assert.equal(text(doc, '#opt-always'), '始终允许 Notes（删除或发送前仍会询问）');
  assert.equal(text(doc, '#opt-never'), '从不允许 Delete');
  assert.equal(text(doc, '#opt-always-odd'), 'Always allow Delete (still asks before deleting or sending) now');
  assert.equal(text(doc, '#checking'), '正在检查应用身份…');
  assert.equal(text(doc, '#slow'), '应用身份检查耗时超出预期');
  assert.equal(text(doc, '#failed'), '无法验证应用身份');
  assert.equal(text(doc, '#unverified'), '· 身份未验证');
  assert.deepEqual(['tip1', 'tip2', 'tip3', 'tip4', 'tip5'].map(id => text(doc, `#${id}`)),
    ['正在保存你的选择', '已在 Antigravity 中保存', '已保存该选择', '稍后可用', '正在等待应用身份验证']);
  dom.window.close();
});

test('2.38 电脑应用访问卡片的保存失败提示与选项在接管式卡片中同样翻译', () => {
  const dom = mount(`<div data-testid="interaction-takeover-card"><div class="relative flex flex-col gap-0 p-1.5">
    <div class="outline-none flex flex-col gap-2 no-focus-ring no-focus-agent-input">
      <div data-testid="ask-question-header-text"><div class="flex flex-col gap-0.5 w-full min-w-0 pb-1" data-command-plugin-state="pending">
        ${policyHeader('Notes', 'com.apple.Notes', '<span class="shrink-0 text-secondary-foreground" id="verified">· verified</span>')}
        <span class="font-medium text-foreground min-w-0 break-words" data-testid="permission-title">Allow Notes?</span></div></div>
      <div class="px-1"><div class="flex flex-col gap-1 text-sm text-secondary-foreground">
        <span data-testid="computer-app-policy-message" id="m1">Take a moment to read the request, then choose again.</span>
        <span data-testid="computer-app-policy-message" id="m2">Click the button in this window to choose.</span>
        <span data-testid="computer-app-policy-message" id="m3">Always isn't available for this app. Allow it for this task or conversation instead.</span>
        <span data-testid="computer-app-policy-message" id="m4">Antigravity couldn't save this choice. Choose an option below instead.</span>
        <span data-testid="computer-app-policy-message" id="m5">Couldn't save this choice. Choose an option below instead.</span></div></div>
      <div role="radiogroup">
        <label data-testid="ask-question-option"><input type="radio" value="1"><div data-testid="ask-question-option-text" id="o1">Always allow Notes (still asks before deleting or sending)</div></label>
        <label data-testid="ask-question-option"><input type="radio" value="2"><div data-testid="ask-question-option-text" id="o2">Never allow Notes</div></label></div>
    </div></div></div>
    <div data-testid="ask-question-option-text" id="plain">Never allow Notes</div>
    <div id="announce-wrap"><div id="a11y-live-announcer-polite" aria-live="polite">Could not verify app identity</div>
      <div id="a11y-live-announcer-assertive" aria-live="assertive">Antigravity couldn't save this choice. Choose an option below instead.</div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#verified'), '· 已验证');
  assert.equal(text(doc, '#m1'), '请先仔细阅读此请求，然后重新选择。');
  assert.equal(text(doc, '#m2'), '请在此窗口中点击按钮进行选择。');
  assert.equal(text(doc, '#m3'), '此应用无法设为“始终允许”。请改为仅对本次任务或会话允许。');
  assert.equal(text(doc, '#m4'), 'Antigravity 无法保存此选择，请改选下方的选项。');
  assert.equal(text(doc, '#m5'), '无法保存此选择，请改选下方的选项。');
  assert.equal(text(doc, '#o1'), '始终允许 Notes（删除或发送前仍会询问）');
  assert.equal(text(doc, '#o2'), '从不允许 Notes');
  assert.equal(text(doc, '#plain'), 'Never allow Notes');
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '无法验证应用身份');
  assert.equal(text(doc, '#a11y-live-announcer-assertive'), 'Antigravity 无法保存此选择，请改选下方的选项。');
  dom.window.close();
});

const detailRow = (label, parts, id) => `<div class="flex gap-1.5"><span class="shrink-0 text-secondary-foreground">${split(label, ':')}</span><span class="break-words" id="${id}">${parts}</span></div>`;

test('2.38 敏感操作确认卡片翻译固定文案并保护智能体自述、回执字段值与来源标签', () => {
  const dom = mount(`<div data-testid="computer-confirmation-card" class="flex flex-col gap-2 rounded-xl border !border-warning/60 bg-card p-2.5 text-sm shadow-sm">
    <div class="font-medium" id="title">Confirm before the agent continues<span class="text-secondary-foreground" id="source">${split(' · ', 'Delete')}</span></div>
    <div class="flex flex-col gap-1 rounded-lg border p-2">
      <div class="font-medium" id="verified">Verified by Antigravity</div>
      <img data-testid="computer-confirmation-crop" src="data:," alt="Screenshot of the target in the app">
      ${detailRow('Action', 'Delete · Click', 'v-action')}${detailRow('App', 'Delete', 'v-app')}${detailRow('Window', 'Sign in', 'v-window')}
      ${detailRow('Element', 'button “Send”', 'v-element')}${detailRow('Text to send', 'Delete', 'v-text')}
      ${detailRow('To', 'Send · Alice', 'v-to')}${detailRow('Site', 'example.com', 'v-site')}
      </div>
    <div data-testid="computer-confirmation-agent" class="rounded-lg border border-dashed p-2 text-secondary-foreground">
      <div class="font-medium" id="agent-title">Agent's description (not verified)</div>
      <div class="whitespace-pre-wrap break-words" id="agent-text">Delete</div></div>
    <div id="approve-secure">Approve isn’t available: type this yourself.</div>
    <div id="approve-none">Approve isn’t available: there is no screenshot of the target.</div>
    <div data-testid="computer-confirmation-message" id="message">Click again in Antigravity.</div>
    <div data-testid="computer-confirmation-message" id="message-unknown">Delete</div>
    <div class="flex flex-wrap gap-1.5">
      <button type="button" data-testid="computer-confirmation-approve" id="approve">Approve</button>
      <button type="button" data-testid="computer-confirmation-take-over" id="take-over">Take over myself</button>
      <button type="button" data-testid="computer-confirmation-deny" id="deny">Deny & Stop</button></div></div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('#title').firstChild.nodeValue, '智能体继续前请先确认');
  assert.equal(text(doc, '#source'), ' · Delete');
  assert.equal(text(doc, '#verified'), '已通过 Antigravity 验证');
  assert.equal(text(doc, '#v-action'), '删除 · Click');
  assert.deepEqual(['v-app', 'v-window', 'v-element', 'v-text', 'v-to', 'v-site'].map(id => text(doc, `#${id}`)),
    ['Delete', 'Sign in', 'button “Send”', 'Delete', 'Send · Alice', 'example.com']);
  assert.deepEqual([...doc.querySelectorAll('.shrink-0.text-secondary-foreground')].map(label => label.textContent),
    ['操作：', '应用：', '窗口：', '元素：', '发送的文本：', '发送至：', '网站：']);
  assert.equal(text(doc, '#agent-title'), '智能体的描述（未经验证）');
  assert.equal(text(doc, '#agent-text'), 'Delete');
  assert.equal(text(doc, '#approve-secure'), '无法批准：请自行输入。');
  assert.equal(text(doc, '#approve-none'), '无法批准：没有目标的截图。');
  assert.equal(text(doc, '#message'), '请在 Antigravity 中再次点击。');
  assert.equal(text(doc, '#message-unknown'), 'Delete');
  assert.equal(text(doc, '#approve'), '批准');
  assert.equal(text(doc, '#take-over'), '我来接管');
  assert.equal(text(doc, '#deny'), '拒绝并停止');
  dom.window.close();
});

test('2.38 敏感操作确认卡片的接管提示与旧宿主等待提示按拆分文本节点整句翻译', () => {
  const card = body => `<div data-testid="computer-confirmation-card"><div class="font-medium">Confirm before the agent continues</div>${body}</div>`;
  const dom = mount(card(`<div id="take">${split("You're in control — the agent has stopped. Finish in", ' ', 'Notes', ', then message the agent if you want it to continue.')}</div>`)
    + card(`<div id="take-app">${split("You're in control — the agent has stopped. Finish in", ' ', 'the app', ', then message the agent if you want it to continue.')}</div>`)
    + card(`<div id="wait-a">${split('A sensitive action is waiting.', ' ', 'Open ', 'Antigravity', ' to approve or take over.')}</div>`)
    + card(`<div id="wait-a-app">${split('A sensitive action is waiting.', ' ', 'Open ', 'the app', ' to approve or take over.')}</div>`)
    + card(`<div id="wait-b">${split('Allow delete the draft?', ' ', 'Open ', 'Antigravity', ' to approve or take over.')}</div>`)
    + card(`<div id="wait-b-app">${split('Allow delete the draft?', ' ', 'Open ', 'the app', ' to approve or take over.')}</div>`)
    + card('<div id="loading">Loading what the agent wants to do…</div><div id="gone">This request is no longer available.</div>')
    + '<div id="outside">This request is no longer available.</div>');
  const doc = dom.window.document;
  assert.equal(text(doc, '#take'), '你已接管，智能体已停止。请在 Notes 中完成操作；如需让智能体继续，请给它发消息。');
  assert.equal(text(doc, '#take-app'), '你已接管，智能体已停止。请在应用中完成操作；如需让智能体继续，请给它发消息。');
  assert.equal(text(doc, '#wait-a'), '有敏感操作正在等待处理。请打开 Antigravity 进行批准或接管。');
  assert.equal(text(doc, '#wait-a-app'), '有敏感操作正在等待处理。请打开应用进行批准或接管。');
  assert.equal(text(doc, '#wait-b'), '是否允许 delete the draft？请打开 Antigravity 进行批准或接管。');
  assert.equal(text(doc, '#wait-b-app'), '是否允许 delete the draft？请打开应用进行批准或接管。');
  assert.equal(text(doc, '#loading'), '正在加载智能体想要执行的操作…');
  assert.equal(text(doc, '#gone'), '此请求已不再可用。');
  assert.equal(text(doc, '#outside'), 'This request is no longer available.');
  dom.window.close();
});

test('2.38 停止全部提示、协调者等待行、已连接应用说明与相邻设置文案翻译', () => {
  const dom = mount(`<div data-testid="computer-stop-all-notice" class="flex items-center gap-2 px-2 py-1 rounded bg-secondary text-xs">
      <span class="flex-1" id="stop-many">Stopped 3 agents · Always-allowed apps unchanged</span>
      <button type="button" data-testid="computer-stop-all-notice-manage" class="underline" id="stop-manage">Manage</button></div>
    <div data-testid="computer-stop-all-notice"><span class="flex-1" id="stop-one">Stopped 1 agent · Always-allowed apps unchanged</span></div>
    <div data-testid="coordinator-card-latest-line" class="pl-[22px] text-sm truncate text-warning" id="line-confirm">Waiting to confirm a sensitive action</div>
    <div data-testid="coordinator-card-latest-line" class="pl-[22px] text-sm truncate text-warning" id="line-app">Waiting for computer app access approval</div>
    <div data-testid="coordinator-card-latest-line" class="pl-[22px] text-sm truncate text-warning" id="line-run">Wants to run: git status</div>
    <div data-testid="coordinator-card-latest-line" class="pl-[22px] text-sm truncate text-muted-foreground" id="line-ai">Needs your approval</div>
    <div class="max-w-4xl w-full mx-auto px-8 py-6"><div class="flex flex-col gap-6"><div class="flex gap-3 items-start px-4 py-3 rounded-xl border border-border"><div class="flex flex-col gap-1">
      <p class="font-medium text-foreground m-0" id="apps-title">Apps connected to your account</p>
      <p class="text-sm text-muted-foreground m-0" id="apps-hint">Sign in to an app once and your agent can use it on any device. Newly connected apps are available in new conversations. Open an app to see the account it uses or to disconnect it.</p></div></div></div></div>
    <div class="flex flex-col gap-4 w-full max-w-2xl mx-auto"><div data-testid="api-keys-section"><div class="space-y-2"><div class="flex flex-col gap-1">
      <div class="text-sm text-muted-foreground leading-relaxed" id="gemini-sub">Add <a href="#" id="gemini-link">your Google AI Studio key</a> to use Gemini models at API pricing for chats on this computer.</div></div></div></div>
      <span class="text-sm text-muted-foreground whitespace-pre-wrap" id="sites">Websites allowed, asked, or blocked for the agent. Clicking "Always allow" on a prompt adds the site here.</span>
      <span class="text-sm text-muted-foreground whitespace-pre-wrap" id="downloads">Allow or block sites from saving files to your computer through the built-in browser.</span></div>
    <div role="dialog"><p data-testid="network-secret-description" id="secret">Never exposed inside your environment. The proxy injects this secret only on requests to allowed hosts.</p></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#stop-many'), '已停止 3 个智能体 · “始终允许”的应用保持不变');
  assert.equal(text(doc, '#stop-one'), '已停止 1 个智能体 · “始终允许”的应用保持不变');
  assert.equal(text(doc, '#stop-manage'), '管理');
  assert.equal(text(doc, '#line-confirm'), '正在等待确认敏感操作');
  assert.equal(text(doc, '#line-app'), '正在等待批准电脑应用访问');
  assert.equal(text(doc, '#line-run'), '想要运行：git status');
  assert.equal(text(doc, '#line-ai'), 'Needs your approval');
  assert.equal(text(doc, '#apps-hint'), '登录应用一次，智能体即可在任何设备上使用。新连接的应用将在新会话中可用。打开应用可查看其使用的账户或断开连接。');
  assert.equal(doc.querySelector('#gemini-sub').lastChild.nodeValue, ' 以便在此电脑的聊天中按 API 价格使用 Gemini 模型。');
  assert.match(text(doc, '#sites'), /^智能体可访问、需先询问或被禁止访问的网站/);
  assert.equal(text(doc, '#downloads'), '允许或禁止网站通过内置浏览器将文件保存到你的电脑。');
  assert.equal(text(doc, '#secret'), '不会暴露在你的环境内部。代理仅在向允许的主机发出的请求中注入此密钥。');
  dom.window.close();
});
