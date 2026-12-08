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
const split = (...parts) => parts.join('<!---->');
const shimmer = (id, label, extra = '', title = '') =>
  `<span class="${extra}"${title ? ` title="${title}"` : ''}><span class="shimmer-text-mask"><span class="shimmer-text-track"><span class="shimmer-text-content" id="${id}">${label}</span></span></span></span>`;

function appRow239(id, name, bundleId, policy = 'ask') {
  return `<div class="py-2 px-3 w-full bg-transparent flex justify-between gap-4 items-center">
    <div class="min-w-0 flex-1 flex flex-col gap-0.5">
      <div class="flex min-w-0 items-center gap-1.5"><span class="min-w-0"><span class="flex min-w-0 items-center gap-2">
        <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-secondary text-muted-foreground" aria-hidden="true"></span>
        <span class="min-w-0 truncate text-compact font-medium text-foreground" id="${id}-name">${name}</span></span></span></div>
      <span class="text-sm text-muted-foreground whitespace-pre-wrap"><span class="block min-w-0 truncate font-mono text-sm text-muted-foreground" id="${id}-bundle">${bundleId}</span></span>
    </div>
    <div class="shrink-0"><div data-slot="toggle-group" role="group" aria-label="Permission for ${name}" id="${id}-group"
      data-testid="computer-app-policy-select-${bundleId}" data-value="${policy}">
      <button type="button" data-testid="computer-app-policy-ask-${bundleId}" id="${id}-ask">Ask</button>
      <button type="button" data-testid="computer-app-policy-always-${bundleId}" id="${id}-always">Always</button>
      <button type="button" data-testid="computer-app-policy-never-${bundleId}" id="${id}-never">Never</button>
    </div></div></div>`;
}

test('2.39 电脑操控词库包含核心新增词条', () => {
  for (const id of [
    'v239.computer.policies.title', 'v239.computer.card.unverified', 'v239.computer.card.option-always',
    'v239.computer.confirm.badge', 'v239.computer.confirm.enter-myself', 'v239.computer.permissions.title-required',
    'v239.computer.steps.toggle-many', 'v239.computer.step.focus-named', 'v239.computer.live.redacted-title',
  ]) {
    assert.ok(locales.some(record => record.id === id), id);
  }
});

test('2.39 设置页电脑操控权限（computer-app-policies）翻译新标题、副标题与空状态并保护应用名', () => {
  const dom = mount(`<div class="flex flex-col gap-4 w-full max-w-2xl mx-auto">
    <div data-testid="computer-app-policies"><div class="space-y-2"><div class="flex flex-col gap-1">
      <div class="flex items-center justify-between"><div class="flex items-center gap-1.5"><h3 class="m-0 font-medium" id="title">Computer Use</h3></div>
        <button type="button" data-testid="computer-app-policies-revoke-all" id="revoke">Revoke all Always</button></div>
      <div class="text-sm text-muted-foreground leading-relaxed" id="sub">Control which apps the agent can use without asking. Terminals, code editors, password managers, and System Settings are always blocked.</div></div>
      <div id="computer-app-policies"><div class="agy-card bg-transparent rounded-xl border border-border overflow-hidden divide-y divide-border">
        <div data-testid="computer-app-policies-status" data-status="tampered" role="status" class="px-3 py-2.5 text-sm text-muted-foreground" id="tampered">App permissions were reset. Every app asks again.</div>
        <div data-testid="computer-app-policies-status" data-status="unavailable" role="status" class="px-3 py-2.5 text-sm text-muted-foreground" id="unavailable">App permissions are unavailable right now.</div>
        <div class="px-3 py-2.5 text-sm text-muted-foreground" id="empty">No saved app permissions.</div>
        ${appRow239('a1', 'Delete', 'com.example.Delete', 'always')}
        ${appRow239('a2', 'Preview', 'Delete', 'ask')}
      </div></div></div></div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#title'), '电脑操控');
  assert.equal(text(doc, '#sub'), '控制智能体无需询问即可使用的应用。终端、代码编辑器、密码管理器和“系统设置”始终被禁止使用。');
  assert.equal(text(doc, '#revoke'), '撤销全部“始终允许”');
  assert.equal(text(doc, '#tampered'), '应用权限已重置。所有应用都将重新询问。');
  assert.equal(text(doc, '#unavailable'), '应用权限当前不可用。');
  assert.equal(text(doc, '#empty'), '尚无已保存的应用权限。');
  assert.equal(text(doc, '#a1-name'), 'Delete');
  assert.equal(text(doc, '#a1-bundle'), 'com.example.Delete');
  assert.equal(text(doc, '#a2-name'), 'Preview');
  assert.equal(text(doc, '#a2-bundle'), 'Delete');
  assert.equal(text(doc, '#a1-ask'), '询问');
  assert.equal(text(doc, '#a1-always'), '始终允许');
  assert.equal(text(doc, '#a1-never'), '从不允许');
  assert.equal(attr(doc, '#a1-group', 'aria-label'), 'Delete 的权限');
  dom.window.close();
});

const decisionRow = (testId, id, label) => `<button type="button" data-testid="${testId}" data-decision-row="true">
  <span class="flex flex-col min-w-0 flex-1 gap-0.5"><span class="flex flex-wrap items-center gap-1.5 text-compact leading-5">
    <span class="break-words min-w-0" id="${id}">${label}</span></span></span></button>`;

test('2.39 电脑应用访问权限卡片（computer-app-policy）翻译新版徽标、选项与 2.39 样式提示并保护应用标识', () => {
  const dom = mount(`<div data-testid="inline-permission-card">
    <div class="flex flex-col min-w-0 flex-1">
      <span data-testid="computer-app-policy" class="flex min-h-5 min-w-0 items-center gap-1.5">
        <span class="max-w-[45%] truncate text-compact font-medium text-foreground" id="app-name">Delete</span>
        <span class="min-w-0 truncate font-mono text-sm text-muted-foreground" id="app-bundle">com.example.Delete</span>
        <span class="shrink-0 text-sm font-medium text-warning" id="badge-unverified">Unverified</span>
      </span>
      <span class="flex min-h-5 min-w-0 items-center gap-1.5 text-sm text-muted-foreground"><span class="truncate" id="id-check">Checking app identity…</span></span>
      <span class="flex min-h-5 min-w-0 items-center gap-1.5 text-sm font-medium text-warning"><span class="truncate" id="id-slow">App identity check is taking longer than expected</span></span>
      <span class="flex min-h-5 min-w-0 items-center gap-1.5 text-sm font-medium text-warning"><span class="truncate" id="id-fail">Could not verify app identity</span></span>
    </div>
    <div class="flex flex-col gap-2">
      <div class="flex flex-col gap-1 text-sm text-muted-foreground">
        <span id="never-offered">${split("Always isn't offered for ", 'Mail', ': it can reach your messages, files, or the web.')}</span>
        <span class="flex flex-wrap items-center gap-1.5"><span data-testid="computer-app-policy-message" id="wait-named">Allow stays disabled until Antigravity verifies this app. You can wait, retry, or deny.</span></span>
        <span class="flex flex-wrap items-center gap-1.5"><span id="retry-named">Couldn’t verify this app with Antigravity. Allow stays disabled — retry or deny.</span>
          <button type="button" data-testid="computer-app-policy-retry" id="retry-btn">Retry</button></span>
        <span class="flex flex-wrap items-center gap-1.5"><span id="deny-host">Couldn’t verify this app with the host. Allow stays disabled — deny this request.</span></span>
      </div>
      <div role="group" aria-label="Permission decision">
        ${decisionRow('computer-app-policy-always', 'opt-always', 'Always allow Notes')}
        ${decisionRow('computer-app-policy-never', 'opt-never', 'Never allow Delete')}
      </div></div></div>
    <div data-testid="interaction-takeover-card"><div><div class="outline-none flex flex-col gap-2 no-focus-ring no-focus-agent-input">
      <div data-testid="ask-question-header-text"><div class="flex flex-col w-full min-w-0 pb-1">
        <span class="flex min-h-5 min-w-0 items-center gap-1.5 text-sm text-muted-foreground"><span class="truncate" id="tk-check">Checking app identity…</span></span></div></div>
      <div role="radiogroup"><label><div data-testid="ask-question-option-text" id="tk-always">Always allow Safari</div></label></div>
    </div></div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#app-name'), 'Delete');
  assert.equal(text(doc, '#app-bundle'), 'com.example.Delete');
  assert.equal(text(doc, '#badge-unverified'), '未验证');
  assert.equal(text(doc, '#id-check'), '正在检查应用身份…');
  assert.equal(text(doc, '#id-slow'), '应用身份检查耗时超出预期');
  assert.equal(text(doc, '#id-fail'), '无法验证应用身份');
  assert.equal(text(doc, '#tk-check'), '正在检查应用身份…');
  assert.equal(text(doc, '#never-offered'), 'Mail 不提供“始终允许”选项：它可以访问你的消息、文件或网络。');
  assert.equal(text(doc, '#wait-named'), '在 Antigravity 验证此应用之前，“允许”选项保持禁用。你可以等待、重试或拒绝。');
  assert.equal(text(doc, '#retry-named'), '无法通过 Antigravity 验证此应用。“允许”选项保持禁用，请重试或拒绝。');
  assert.equal(text(doc, '#deny-host'), '无法通过宿主应用验证此应用。“允许”选项保持禁用，请拒绝此请求。');
  assert.equal(text(doc, '#retry-btn'), '重试');
  assert.equal(text(doc, '#opt-always'), '始终允许 Notes');
  assert.equal(text(doc, '#opt-never'), '从不允许 Delete');
  assert.equal(text(doc, '#tk-always'), '始终允许 Safari');
  dom.window.close();
});

test('2.39 敏感操作确认卡片（computer-confirmation-card）翻译标签、详情键、状态提示与按钮并保护动态值', () => {
  const dom = mount(`<div data-testid="computer-confirmation-card" data-permission-surface="chat">
    <div class="flex flex-col gap-1 pb-2">
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <span class="inline-flex items-center gap-1 text-xs text-muted-foreground"><svg></svg><span id="badge">Confirmation</span></span>
      </div>
      <div class="flex items-start gap-2 min-w-0"><div class="flex flex-col min-w-0 flex-1">
        <span class="text-compact font-semibold text-foreground leading-snug break-words" id="title-dyn">Checkout in Safari</span>
      </div></div>
    </div>
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2 text-sm text-muted-foreground"><svg></svg><span id="verifying">Verifying action…</span></div>
      <dl class="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
        <dt class="whitespace-nowrap text-muted-foreground" id="dt-to">To</dt><dd class="m-0 min-w-0 text-foreground break-words" id="dd-to">Delete</dd>
        <dt class="whitespace-nowrap text-muted-foreground" id="dt-target">Target</dt><dd class="m-0 min-w-0 text-foreground break-words" id="dd-target">Window</dd>
        <dt class="whitespace-nowrap text-muted-foreground" id="dt-window">Window</dt><dd class="m-0 min-w-0 text-foreground break-words" id="dd-window">Terminal</dd>
        <dt class="whitespace-nowrap text-muted-foreground" id="dt-site">Site</dt><dd class="m-0 min-w-0 text-foreground break-words" id="dd-site">Preview</dd>
        <dt class="whitespace-nowrap text-muted-foreground" id="dt-msg">Message</dt><dd class="m-0 min-w-0 text-foreground break-words whitespace-pre-wrap" id="dd-msg">Close</dd>
        <dt class="whitespace-nowrap text-muted-foreground" id="dt-text">Text</dt><dd class="m-0 min-w-0 text-foreground break-words whitespace-pre-wrap" id="dd-text">Allow</dd>
      </dl>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-allowed">Action allowed.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-denied">Action denied.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-dismissed">Action dismissed.</p>
      <p class="m-0 text-sm text-muted-foreground" id="p-gone">This request is no longer available.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-answered">Already answered — nothing was performed.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-cred-named">Enter credentials directly in Safari, then reply in chat.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-cred-app">Enter credentials directly in the app, then reply in chat.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-no-preview">Target preview unavailable. This action can’t be allowed.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-cannot-curly">This action can’t be allowed.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-open-host">Open Antigravity to review and allow this action.</p>
      <p class="m-0 text-sm text-muted-foreground break-words" id="p-open-app">Open the desktop app to review and allow this action.</p>
      <div data-testid="computer-confirmation-agent" class="rounded-lg bg-foreground/5 px-2.5 py-1.5 text-xs text-muted-foreground break-words" id="agent-note">Delete</div>
      <div data-testid="computer-confirmation-agent" class="rounded-lg bg-foreground/5 px-2.5 py-1.5 text-xs text-muted-foreground break-words" id="agent-note-prefixed">Agent note: Delete the draft</div>
      <p data-testid="computer-confirmation-message" class="m-0 text-sm text-error break-words" id="err-cannot">This action can't be allowed.</p>
      <div>
        <button type="button" data-testid="computer-confirmation-take-over" id="btn-enter">I’ll enter it</button>
        <button type="button" data-testid="computer-confirmation-take-over" id="btn-dismiss">Dismiss</button>
        <button type="button" data-testid="computer-confirmation-deny" id="btn-deny">Deny</button>
        <button type="button" data-testid="computer-confirmation-approve" id="btn-allow">Allow</button>
      </div></div></div>
    <div id="a11y-live-announcer-polite" aria-live="polite">Confirmation required: Delete in Notes</div>
    <div id="a11y-live-announcer-assertive" aria-live="assertive">Confirmation required</div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#badge'), '确认');
  assert.equal(text(doc, '#title-dyn'), 'Checkout in Safari');
  assert.equal(text(doc, '#verifying'), '正在验证操作…');
  assert.deepEqual(['dt-to', 'dt-target', 'dt-window', 'dt-site', 'dt-msg', 'dt-text'].map(id => text(doc, `#${id}`)),
    ['发送至', '目标', '窗口', '网站', '消息', '文本']);
  assert.deepEqual(['dd-to', 'dd-target', 'dd-window', 'dd-site', 'dd-msg', 'dd-text'].map(id => text(doc, `#${id}`)),
    ['Delete', 'Window', 'Terminal', 'Preview', 'Close', 'Allow']);
  assert.equal(text(doc, '#p-allowed'), '已允许此操作。');
  assert.equal(text(doc, '#p-denied'), '已拒绝此操作。');
  assert.equal(text(doc, '#p-dismissed'), '已忽略此操作。');
  assert.equal(text(doc, '#p-gone'), '此请求已不再可用。');
  assert.equal(text(doc, '#p-answered'), '该请求已处理，未执行任何操作。');
  assert.equal(text(doc, '#p-cred-named'), '请直接在 Safari 中输入凭据，然后在聊天中回复。');
  assert.equal(text(doc, '#p-cred-app'), '请直接在应用中输入凭据，然后在聊天中回复。');
  assert.equal(text(doc, '#p-no-preview'), '目标预览不可用。无法允许此操作。');
  assert.equal(text(doc, '#p-cannot-curly'), '无法允许此操作。');
  assert.equal(text(doc, '#p-open-host'), '请打开 Antigravity 查看并允许此操作。');
  assert.equal(text(doc, '#p-open-app'), '请打开桌面应用查看并允许此操作。');
  assert.equal(text(doc, '#agent-note'), 'Delete');
  assert.equal(text(doc, '#agent-note-prefixed'), '智能体说明：Delete the draft');
  assert.equal(text(doc, '#err-cannot'), '无法允许此操作。');
  assert.equal(text(doc, '#btn-enter'), '我来输入');
  assert.equal(text(doc, '#btn-dismiss'), '关闭');
  assert.equal(text(doc, '#btn-deny'), '拒绝');
  assert.equal(text(doc, '#btn-allow'), '允许');
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '需要确认：Delete in Notes');
  assert.equal(text(doc, '#a11y-live-announcer-assertive'), '需要确认');
  dom.window.close();
});

test('2.39 敏感操作确认卡片仅翻译已确认的标题与模板，保留应用名及动态标题', t => {
  const titles = [
    ['Confirm action', '确认操作'], ['Sign in', '登录'], ['Delete', '删除'],
    ['Send', '发送'], ['Purchase', '购买'], ['Share', '共享'],
    ['Sign in to Safari', '登录 Safari'], ['Delete in Notes', '在 Notes 中删除'],
    ['Send in Mail', '在 Mail 中发送'], ['Purchase in App Store', '在 App Store 中购买'],
    ['Share in Finder', '在 Finder 中共享'], ['Confirm action in Notes', '在 Notes 中确认操作'],
    ['Allow send email?', '是否允许 send email？'],
    ['Checkout', 'Checkout'], ['Checkout in Safari', 'Checkout in Safari'],
    ['Submit in Chrome', 'Submit in Chrome'], ['Preview', 'Preview'],
  ];
  const dom = mount(titles.map(([label], index) => `<div data-testid="computer-confirmation-card" data-permission-surface="chat">
    <div class="flex flex-col gap-1 pb-2">
      <div class="flex flex-wrap items-center justify-between gap-1.5"><span class="inline-flex items-center gap-1 text-xs text-muted-foreground"><svg></svg><span>Confirmation</span></span></div>
      <div class="flex items-start gap-2 min-w-0"><div class="flex flex-col min-w-0 flex-1">
        <span class="text-compact font-semibold text-foreground leading-snug break-words" id="heading-${index}">${label}</span>
      </div></div>
    </div></div>`).join(''));
  t.after(() => dom.window.close());
  for (const [index, [label, translated]] of titles.entries()) {
    assert.equal(text(dom.window.document, `#heading-${index}`), translated, label);
  }
});

test('2.39 系统权限引导卡片（computer-permissions-card）翻译标题、权限项、状态句与无障碍标签', () => {
  const dom = mount(`<div data-testid="computer-permissions-card" class="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
    <div class="flex min-w-0 items-center gap-2">
      <span class="min-w-0 truncate text-compact font-medium text-foreground" id="t-req">Computer access required</span>
      <span class="min-w-0 truncate text-compact font-medium text-foreground" id="t-ready">Computer access ready</span></div>
    <div class="flex flex-col divide-y divide-border">
      <div data-testid="computer-permissions-row-accessibility"><span class="min-w-0 truncate text-sm text-foreground" id="pane-ax">Accessibility</span>
        <div><span data-testid="computer-permissions-badge-accessibility" data-state="granted"><span class="sr-only" id="b-granted">Granted</span></span>
          <button data-testid="computer-permissions-open-accessibility" aria-label="Open Settings for Accessibility" id="btn-open-ax">Open Settings</button></div></div>
      <div data-testid="computer-permissions-row-accessibility"><span class="min-w-0 truncate text-sm text-foreground" id="pane-dev">Device Control and Data Access</span>
        <div><span data-testid="computer-permissions-badge-accessibility" data-state="missing" id="b-req">Required</span>
          <button data-testid="computer-permissions-open-accessibility" aria-label="Open Settings again for Device Control and Data Access" id="btn-open-dev">Open Settings</button></div></div>
      <div data-testid="computer-permissions-row-screenRecording"><span class="min-w-0 truncate text-sm text-foreground" id="pane-sr">Screen Recording</span>
        <div><button data-testid="computer-permissions-relaunch-hint" aria-label="Relaunch the app for Screen Recording" id="btn-relaunch-hint">Relaunch</button>
          <button data-testid="computer-permissions-relaunch" id="btn-relaunch">Relaunch</button></div></div>
    </div>
    <p role="status" aria-live="polite" id="s1">The app needs Screen Recording to use your computer.</p>
    <p role="status" aria-live="polite" id="s2">Antigravity needs Accessibility to use your computer.</p>
    <p role="status" aria-live="polite" id="s3">Antigravity needs both permissions to use your computer.</p>
    <p role="status" aria-live="polite" id="s4">The app needs both permissions to use your computer.</p>
    <p role="status" aria-live="polite" id="s5">Enable Antigravity in System Settings, or drag it in. Already enabled? Remove and re-add Antigravity.</p>
    <p role="status" aria-live="polite" id="s6">Enable Antigravity in System Settings, or drag it in.</p>
    <p role="status" aria-live="polite" id="s7">Enable the app in System Settings, or drag it in. Already enabled? Remove and re-add the app.</p>
    <p role="status" aria-live="polite" id="s8">Enable the app in System Settings, or drag it in.</p>
    <p role="status" aria-live="polite" id="s9">Add Antigravity in System Settings and enable it. Already enabled? Remove and re-add Antigravity.</p>
    <p role="status" aria-live="polite" id="s10">Add Antigravity in System Settings and enable it.</p>
    <p role="status" aria-live="polite" id="s11">Add the app in System Settings and enable it. Already enabled? Remove and re-add the app.</p>
    <p role="status" aria-live="polite" id="s12">Add the app in System Settings and enable it.</p>
    <p role="status" aria-live="polite" id="s13">Relaunch Antigravity to apply Screen Recording.</p>
    <p role="status" aria-live="polite" id="s14">Relaunch the app to apply Screen Recording.</p>
    <p role="status" aria-live="polite" id="s15">Computer access granted.</p>
  </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#t-req'), '需要电脑访问权限');
  assert.equal(text(doc, '#t-ready'), '电脑访问已就绪');
  assert.equal(text(doc, '#pane-ax'), '辅助功能');
  assert.equal(text(doc, '#pane-dev'), '设备控制与数据访问');
  assert.equal(text(doc, '#pane-sr'), '屏幕录制');
  assert.equal(text(doc, '#b-granted'), '已授予');
  assert.equal(text(doc, '#b-req'), '必需');
  assert.equal(attr(doc, '#btn-open-ax', 'aria-label'), '打开辅助功能设置');
  assert.equal(attr(doc, '#btn-open-dev', 'aria-label'), '再次打开设备控制与数据访问设置');
  assert.equal(attr(doc, '#btn-relaunch-hint', 'aria-label'), '重新启动 应用 以使 Screen Recording 生效');
  assert.equal(text(doc, '#btn-relaunch-hint'), '重新启动');
  assert.equal(text(doc, '#btn-relaunch'), '重新启动');
  assert.equal(text(doc, '#s1'), '此应用需要屏幕录制权限才能使用你的电脑。');
  assert.equal(text(doc, '#s2'), 'Antigravity 需要辅助功能权限才能使用你的电脑。');
  assert.equal(text(doc, '#s3'), 'Antigravity 需要这两项权限才能使用你的电脑。');
  assert.equal(text(doc, '#s4'), '此应用需要这两项权限才能使用你的电脑。');
  assert.equal(text(doc, '#s5'), '请在“系统设置”中启用 Antigravity，或将其拖入。已启用？请移除后重新添加 Antigravity。');
  assert.equal(text(doc, '#s6'), '请在“系统设置”中启用 Antigravity，或将其拖入。');
  assert.equal(text(doc, '#s7'), '请在“系统设置”中启用此应用，或将其拖入。已启用？请移除后重新添加此应用。');
  assert.equal(text(doc, '#s8'), '请在“系统设置”中启用此应用，或将其拖入。');
  assert.equal(text(doc, '#s9'), '请在“系统设置”中添加 Antigravity 并启用。已启用？请移除后重新添加 Antigravity。');
  assert.equal(text(doc, '#s10'), '请在“系统设置”中添加 Antigravity 并启用。');
  assert.equal(text(doc, '#s11'), '请在“系统设置”中添加此应用并启用。已启用？请移除后重新添加此应用。');
  assert.equal(text(doc, '#s12'), '请在“系统设置”中添加此应用并启用。');
  assert.equal(text(doc, '#s13'), '重新启动 Antigravity 以应用屏幕录制权限。');
  assert.equal(text(doc, '#s14'), '重新启动此应用以应用屏幕录制权限。');
  assert.equal(text(doc, '#s15'), '已授予电脑访问权限。');
  dom.window.close();
});

test('2.39 电脑子智能体行与电脑工具步骤摘要翻译固定动作并保留动态目标名与模型意图', () => {
  const step = (id, label) => `<li data-testid="computer-subagent-step"><div class="flex min-w-0 items-center gap-1.5 text-muted-foreground">${shimmer(id, label, 'min-w-0 truncate tabular-nums', label)}</div></li>`;
  const dom = mount(`<div data-testid="browser-subagent-row"><span class="truncate min-w-0" id="r-b1">Starting Browser Use</span><span class="truncate min-w-0" id="r-b2">Started Checkout Bot</span></div>
    <div data-testid="computer-subagent-row"><span class="min-w-0 truncate" id="r-c1">Starting Computer Use</span><span class="min-w-0 truncate" id="r-c2">Started Notes Assistant</span>
      <div data-testid="computer-subagent-steps">
        <div class="px-2 py-1 text-xs text-muted-foreground tabular-nums" id="st-load">Loading computer steps…</div>
        <div class="px-2 py-1 text-xs text-muted-foreground tabular-nums" id="st-start">Starting computer…</div>
        <div class="px-2 py-1 text-xs text-muted-foreground tabular-nums" id="st-empty">No computer steps recorded</div>
        <div class="px-2 py-1 text-xs text-muted-foreground tabular-nums" id="st-latest">Showing latest 50 computer steps</div>
        <button data-testid="computer-subagent-steps-earlier" id="ea-hide">Hide earlier steps</button>
        <button data-testid="computer-subagent-steps-earlier" id="ea-one">Show 1 earlier step</button>
        <button data-testid="computer-subagent-steps-earlier" id="ea-many">Show 4 earlier steps</button>
        <ol aria-label="Computer steps">
          ${step('sp1', 'Use computer')}${step('sp2', 'Open app')}${step('sp3', 'Focus Notes')}${step('sp4', 'Focus app')}
          ${step('sp5', 'Inspect Safari')}${step('sp6', 'Inspect window')}${step('sp7', 'Capture Mail')}${step('sp8', 'Capture window')}
          ${step('sp9', 'Capture screen')}${step('sp10', 'Move pointer')}${step('sp11', 'Drag')}${step('sp12', 'Type text')}
          ${step('sp13', 'Select option')}${step('sp14', 'Press Cmd+S')}${step('sp15', 'Press key')}${step('sp16', 'Scroll up')}
          ${step('sp17', 'Scroll down')}${step('sp18', 'Scroll left')}${step('sp19', 'Scroll right')}${step('sp20', 'Scroll')}
          ${step('sp21', 'Wait')}${step('sp22', '1 action')}${step('sp23', '5 actions')}${step('sp24', 'Access com.apple.Notes')}
          ${step('sp25', 'Access app')}${step('sp26', 'Rejected Confirm action')}${step('sp27', 'Canceled Open Safari')}
          ${step('sp28', 'Interrupted Focus Mail')}${step('sp-ai', 'Check the quarterly budget spreadsheet')}
          ${step('sp-fold', 'Focus Notes ↔ Capture Notes ×2')}
          ${step('sp-terminal', 'Terminal')}${step('sp-preview', 'Preview')}${step('sp-open-notes', 'Open Notes')}
        </ol>
        <div data-testid="computer-subagent-step-media"><button aria-label="Open computer screenshot" id="shot-btn"></button></div>
      </div></div>
    <button data-testid="subagent-steps-toggle" aria-label="Hide 1 computer step" id="tg1"><span class="tabular-nums" id="tg1-txt">1 computer step</span></button>
    <button data-testid="subagent-steps-toggle" aria-label="Show 3 computer steps" id="tg3"><span class="tabular-nums" id="tg3-txt">3 computer steps</span></button>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#r-b1'), '正在启动浏览器操控');
  assert.equal(text(doc, '#r-b2'), '已启动 Checkout Bot');
  assert.equal(text(doc, '#r-c1'), '正在启动电脑操控');
  assert.equal(text(doc, '#r-c2'), '已启动 Notes Assistant');
  assert.equal(text(doc, '#st-load'), '正在加载电脑操控步骤…');
  assert.equal(text(doc, '#st-start'), '正在启动电脑操控…');
  assert.equal(text(doc, '#st-empty'), '未记录到电脑操控步骤');
  assert.equal(text(doc, '#st-latest'), '仅显示最近 50 个电脑操控步骤');
  assert.equal(text(doc, '#ea-hide'), '隐藏较早的步骤');
  assert.equal(text(doc, '#ea-one'), '显示 1 个较早的步骤');
  assert.equal(text(doc, '#ea-many'), '显示 4 个较早的步骤');
  assert.equal(attr(doc, '#shot-btn', 'aria-label'), '打开电脑截图');
  assert.equal(text(doc, '#tg1-txt'), '1 个电脑步骤');
  assert.equal(attr(doc, '#tg1', 'aria-label'), '隐藏 1 个电脑步骤');
  assert.equal(text(doc, '#tg3-txt'), '3 个电脑步骤');
  assert.equal(attr(doc, '#tg3', 'aria-label'), '显示 3 个电脑步骤');
  assert.deepEqual(
    ['sp1', 'sp2', 'sp3', 'sp4', 'sp5', 'sp6', 'sp7', 'sp8', 'sp9', 'sp10', 'sp11', 'sp12', 'sp13', 'sp14', 'sp15',
      'sp16', 'sp17', 'sp18', 'sp19', 'sp20', 'sp21', 'sp22', 'sp23', 'sp24', 'sp25', 'sp26', 'sp27', 'sp28', 'sp-ai', 'sp-fold']
      .map(id => text(doc, `#${id}`)),
    ['操控电脑', '打开应用', '聚焦 Notes', '聚焦应用', '检查 Safari', '检查窗口', '截取 Mail', '截取窗口', '截取屏幕',
      '移动指针', '拖动', '输入文本', '选择选项', '按下 Cmd+S', '按键', '向上滚动', '向下滚动', '向左滚动', '向右滚动', '滚动',
      '等待', '1 项操作', '5 项操作', '访问 com.apple.Notes', '访问应用', '已拒绝：Confirm action', '已取消：Open Safari',
      '已中断：Focus Mail', 'Check the quarterly budget spreadsheet', 'Focus Notes ↔ Capture Notes ×2'],
  );
  for (const [id, label] of [
    ['sp-terminal', 'Terminal'], ['sp-preview', 'Preview'], ['sp-open-notes', 'Open Notes'], ['sp3', 'Focus Notes'],
  ]) {
    assert.equal(doc.getElementById(id).closest('span[title]').title, label);
  }
  dom.window.close();
});

test('2.39 电脑实时视图（Computer View）翻译状态画面、隐私遮罩、光标标签与窗口条无障碍标签', () => {
  const windowTabs = ['Preview', 'Terminal', 'Files · Window 1', 'Preview 2'];
  const dom = mount(`<div data-testid="computer-live-pane" data-agy-agents-pane="">
    <div role="tablist" aria-label="Computer windows" data-testid="computer-live-window-strip" id="strip">
      ${windowTabs.map(label => `<button type="button" role="tab" data-testid="computer-live-window-tab" title="${label}"><span class="min-w-0 truncate">${label}</span></button>`).join('')}
    </div>
    <div data-testid="computer-live-stage">
      <div data-testid="computer-live-viewport-frame">
        <div data-agy-content-box aria-label="Preview" id="viewport-preview">
          <div class="agc-comp-pill rounded-full whitespace-nowrap" data-agy-pill="right-down">
            ${shimmer('p-think', 'Thinking…', 'agc-comp-pill-text')}
            ${shimmer('p-drag', 'Dragging', 'agc-comp-pill-text')}
            ${shimmer('p-click', 'Clicking', 'agc-comp-pill-text')}
            ${shimmer('p-sel', 'Selecting', 'agc-comp-pill-text')}
            ${shimmer('p-type', 'Typing', 'agc-comp-pill-text')}
            ${shimmer('p-scroll', 'Scrolling', 'agc-comp-pill-text')}
            ${shimmer('p-read', 'Reading', 'agc-comp-pill-text')}
          </div>
          <div role="status" data-agy-reconnecting=""><span id="reconn">Reconnecting…</span></div>
        </div>
      </div>
      <div data-testid="computer-live-viewport-frame">
        <div data-agy-content-box aria-label="Terminal" id="viewport-terminal"></div>
      </div>
      <div role="status" data-testid="computer-live-state-redacted">
        <span class="text-compact text-muted-foreground" id="red-title">Window hidden for privacy</span>
        <span class="text-sm text-muted-foreground" id="red-1">A password or secure field is on screen</span>
        <span class="text-sm text-muted-foreground" id="red-2">This app is excluded from computer view</span>
        <span class="text-sm text-muted-foreground" id="red-3">This page is excluded from computer view</span>
        <span class="text-sm text-muted-foreground" id="red-4">Window title matches a privacy rule</span>
      </div>
      <div role="status" data-testid="computer-live-state-minimized"><span class="text-sm text-muted-foreground" id="min">Safari is minimized</span></div>
      <div data-testid="computer-live-state-idle"><span class="text-sm text-muted-foreground" id="idle">No active computer session</span></div>
      <div role="status" data-testid="computer-live-state-starting"><span class="text-sm text-muted-foreground" id="starting">Starting computer view…</span></div>
      <div role="status" data-testid="computer-live-state-locked"><span class="text-sm text-muted-foreground" id="locked">Screen is locked</span></div>
      <div role="status" data-testid="computer-live-state-no-preview">
        <span class="text-compact text-muted-foreground" id="working">Computer is working</span>
        <span class="text-sm text-muted-foreground" id="noprev">Live preview unavailable</span>
      </div>
      <div role="status" data-testid="computer-live-state-error">
        <span class="text-sm text-muted-foreground" id="err-unavail-prev">Live preview unavailable</span>
        <span class="text-sm text-muted-foreground" id="err-conn">Could not connect to computer view</span>
        <span class="text-sm text-muted-foreground" id="err-unavail">Computer view is unavailable</span>
        <button type="button" data-testid="computer-live-reconnect-button" id="btn-reconn">Reconnect</button>
      </div>
      <button type="button" data-testid="computer-live-stop-button" id="btn-stop">Stop</button>
      <span class="agy-tile-activity" id="tile-typing">Typing</span>
    </div></div>`);
  const doc = dom.window.document;
  assert.equal(attr(doc, '#strip', 'aria-label'), '电脑窗口');
  const tabs = [...doc.querySelectorAll('#strip [role="tab"]')];
  assert.deepEqual(tabs.map(tab => tab.textContent), windowTabs);
  assert.deepEqual(tabs.map(tab => tab.title), windowTabs);
  assert.equal(attr(doc, '#viewport-preview', 'aria-label'), 'Preview');
  assert.equal(attr(doc, '#viewport-terminal', 'aria-label'), 'Terminal');
  assert.deepEqual(['p-think', 'p-drag', 'p-click', 'p-sel', 'p-type', 'p-scroll', 'p-read'].map(id => text(doc, `#${id}`)),
    ['正在思考…', '正在拖动', '正在点击', '正在选择', '正在输入', '正在滚动', '正在查看']);
  assert.equal(text(doc, '#reconn'), '正在重新连接…');
  assert.equal(text(doc, '#red-title'), '窗口已因隐私保护而隐藏');
  assert.equal(text(doc, '#red-1'), '屏幕上包含密码或安全输入字段');
  assert.equal(text(doc, '#red-2'), '此应用已从电脑视图中排除');
  assert.equal(text(doc, '#red-3'), '此页面已从电脑视图中排除');
  assert.equal(text(doc, '#red-4'), '窗口标题匹配隐私保护规则');
  assert.equal(text(doc, '#min'), 'Safari 已最小化');
  assert.equal(text(doc, '#idle'), '当前没有活跃的电脑操控会话');
  assert.equal(text(doc, '#starting'), '正在启动电脑视图…');
  assert.equal(text(doc, '#locked'), '屏幕已锁定');
  assert.equal(text(doc, '#working'), '正在操控电脑');
  assert.equal(text(doc, '#noprev'), '实时预览不可用');
  assert.equal(text(doc, '#err-unavail-prev'), '实时预览不可用');
  assert.equal(text(doc, '#err-conn'), '无法连接到电脑视图');
  assert.equal(text(doc, '#err-unavail'), '电脑视图不可用');
  assert.equal(text(doc, '#btn-reconn'), '重新连接');
  assert.equal(text(doc, '#btn-stop'), '停止');
  assert.equal(text(doc, '#tile-typing'), '正在输入');
  dom.window.close();
});

test('2.39 智能体面板保留动态窗口与智能体名称，翻译筛选和电脑徽标的固定文案', t => {
  const agentLabel = (id, label) =>
    `<span class="truncate shrink min-w-0 text-muted-foreground" id="${id}">${label}</span>`;
  const chip = (id, key, label) =>
    `<span data-agy-chip="${key}" id="${id}"><span class="w-2 h-2"></span><svg></svg>${label}</span>`;
  const dom = mount(`<div data-agy-agents-pane>
    <div data-agy-agent-filter>
      <button type="button" data-agy-filter-item id="filter-all">All agents</button>
      <button type="button" data-agy-filter-item id="filter-preview">Preview</button>
      <button type="button" data-agy-filter-item id="filter-terminal">Terminal</button>
      <button type="button" data-agy-filter-item id="filter-named-all">All agents</button>
    </div>
    <div data-agy-header>${agentLabel('agent-unnamed', 'Agent: unnamed')}</div>
    <div data-agy-header>${agentLabel('agent-dynamic', 'Preview')}</div>
    <div data-agy-strip-row>
      <span class="truncate shrink-0 font-medium" id="strip-preview">Preview</span>
      ${agentLabel('agent-named', 'Agent: Preview')}
    </div>
    <div data-agy-strip-row>
      <span class="truncate shrink-0 font-medium" id="strip-terminal">Terminal</span>
    </div>
    <div data-agy-chips>
      ${chip('chip-preview', 'computer:agent-1', 'Preview')}
      ${chip('chip-terminal', 'computer:agent-2', 'Terminal')}
      ${chip('chip-delete', 'computer:agent-3', 'Delete')}
      ${chip('chip-default', 'computer:agent-4', 'Computer')}
      ${chip('chip-named', 'computer:agent-5', 'Computer · Preview')}
      ${chip('chip-status', 'computer:status', 'Computer · Live preview unavailable')}
      ${chip('chip-browser', 'browser:agent-6', 'Preview · browser')}
    </div>
  </div>`);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  assert.equal(text(doc, '#filter-all'), '全部智能体');
  assert.equal(text(doc, '#filter-preview'), 'Preview');
  assert.equal(text(doc, '#filter-terminal'), 'Terminal');
  assert.equal(text(doc, '#filter-named-all'), 'All agents');
  assert.equal(text(doc, '#agent-unnamed'), '智能体：未命名');
  assert.equal(text(doc, '#agent-dynamic'), 'Preview');
  assert.equal(text(doc, '#agent-named'), '智能体：Preview');
  assert.equal(text(doc, '#strip-preview'), 'Preview');
  assert.equal(text(doc, '#strip-terminal'), 'Terminal');
  assert.equal(text(doc, '#chip-preview'), 'Preview');
  assert.equal(text(doc, '#chip-terminal'), 'Terminal');
  assert.equal(text(doc, '#chip-delete'), 'Delete');
  assert.equal(text(doc, '#chip-default'), '电脑');
  assert.equal(text(doc, '#chip-named'), '电脑 · Preview');
  assert.equal(text(doc, '#chip-status'), '电脑 · 实时预览暂不可用');
  assert.equal(text(doc, '#chip-browser'), 'Preview · 浏览器');
});
