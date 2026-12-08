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
const tooltip = (id, body) => `<div role="tooltip" id="${id}" class="compact-tooltip surface-glass">${body}</div>`;
const shimmer = body => `<span class="animate-shimmer-text truncate"><span class="shimmer-text-mask"><span class="shimmer-text-track"><span class="shimmer-text-content">${body}</span></span></span></span>`;
const toast = (tag, title, message = '') => `<div data-testid="toast-notification" data-notification-tag="${tag}">
  <div class="font-medium leading-normal"><span>${title}</span></div>
  ${message ? `<span class="whitespace-pre-line">${message}</span>` : ''}</div>`;

const b2Row = (id, content, prefix = '') => `<div class="group flex w-full min-w-0 items-center min-h-8 py-1 px-2 select-none">
  <div class="flex min-w-0 items-center gap-x-1">${shimmer(
    `<div class="flex flex-row items-center gap-1 overflow-hidden whitespace-nowrap text-muted-foreground">${
      prefix ? `<span class="text-muted-foreground"><span>${prefix}</span></span>` : ''
    }<span class="truncate text-muted-foreground" title="${content.replaceAll('"', '&quot;')}" id="${id}"><span>${content}</span></span></div>`
  )}</div></div>`;

test('2.39 workspace 词库包含核心分区词条', () => {
  for (const id of [
    'v239.workspace.ssh.hide-host-aria', 'v239.workspace.billing.prepaid-empty-title',
    'v239.workspace.snooze.until-tomorrow', 'v239.workspace.model-retry.in-seconds-attempt',
    'v239.workspace.permission.from-workflow-desc-tool', 'v239.workspace.worktree.auto-create-worktree-reuse',
    'v239.workspace.voice.no-audio-device-sr', 'v239.workspace.user-message.expand-aria',
  ]) {
    assert.ok(locales.some(record => record.id === id), id);
  }
});

test('2.39 SSH 主机隐藏/恢复控制与无障碍播报翻译固定文案并保护主机名', () => {
  const dom = mount(`<div data-testid="ssh-connect-dialog">
    <div class="group relative flex items-center rounded-md">
      <button type="button" data-testid="ssh-connect-host-option" data-ssh-host="Delete">
        <span class="flex flex-col flex-1 min-w-0 text-left"><span class="truncate" id="host-name">Delete</span></span>
      </button>
      <button type="button" data-testid="ssh-connect-host-action" data-ssh-host-action="hide" aria-label="Hide prod-box from this list" id="hide-btn"></button>
      <button type="button" data-testid="ssh-connect-host-action" data-ssh-host-action="unhide" aria-label="Show Delete in the list again" id="show-btn"></button>
    </div></div>
    <div id="a11y-live-announcer-polite" aria-live="polite">SSH config: ~/.ssh/config (default)</div>
    <div id="a11y-live-announcer-assertive" aria-live="assertive">SSH config: work-config</div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#host-name'), 'Delete');
  assert.equal(attr(doc, '#hide-btn', 'aria-label'), '从此列表隐藏 prod-box');
  assert.equal(attr(doc, '#show-btn', 'aria-label'), '重新在列表中显示 Delete');
  assert.equal(text(doc, '#a11y-live-announcer-polite'), 'SSH 配置：~/.ssh/config（默认）');
  assert.equal(text(doc, '#a11y-live-announcer-assertive'), 'SSH 配置：work-config');
  doc.querySelector('#a11y-live-announcer-polite').textContent = 'Hid prod-box';
  dom.window.__AGY_ZH_RUNTIME__.translate(doc.querySelector('#a11y-live-announcer-polite'));
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '已隐藏 prod-box');
  doc.querySelector('#a11y-live-announcer-polite').textContent = 'Showing prod-box again';
  dom.window.__AGY_ZH_RUNTIME__.translate(doc.querySelector('#a11y-live-announcer-polite'));
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '已重新显示 prod-box');
  dom.window.close();
});

test('2.39 组织预付点数、按量付费、验证与 5 小时上限通知卡、AI 点数提示及会话暂缓', () => {
  const noticeCard = (id, title, body, buttonText = '') => `<div data-testid="input-box-notification-card">
    <div class="flex items-center justify-between gap-2"><div class="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
      <div class="flex items-center gap-1.5 min-w-0"><span class="truncate" id="${id}-t">${title}</span></div></div></div>
    <div class="text-foreground"><div class="flex flex-col gap-2 pt-1.5 pb-0.5"><span id="${id}-m">${body}</span></div></div>
    ${buttonText ? `<div class="flex flex-row"><button type="button" id="${id}-b">${buttonText}</button></div>` : ''}</div>`;
  const dom = mount(
    noticeCard('n1', 'Organization prepaid AI credits are empty', `${split('Your organization is out of prepaid credits. Add credits or ask your admin to continue.', ' ')}<a href="#">Learn more</a>`, 'Get more access')
    + noticeCard('n2', 'Pay-as-you-go usage is not enabled', `${split('Pay-as-you-go usage is not enabled for your organization. Turn on pay-as-you-go billing or ask your admin to continue.', ' ')}<a href="#">Learn more</a>`)
    + noticeCard('n3', '5-hour usage limit reached', `${split('Please verify your account to continue using Antigravity.', ' ')}<a href="#">Learn more</a>`)
    + noticeCard('n4', 'Verification required', 'Please verify your account to continue using Jetski.')
    + tooltip('ai-tip', `<div class="max-w-[250px] text-sm" id="ai-body">${split("AI Credits are used when you've exceeded your model quota.", ' Keep track of your current AI Credits in the', ' ')}<button type="button">Models Tab</button>.</div>`)
    + `<div role="menu">
        <div role="menuitem" data-testid="conversation-snooze-preset-one_hour"><span class="truncate" id="s1">In 1 hour</span><span class="ml-auto">3:00 PM</span></div>
        <div role="menuitem" data-testid="conversation-snooze-preset-three_hours"><span class="truncate" id="s3">In 3 hours</span></div>
        <div role="menuitem" data-testid="conversation-snooze-menu-tomorrow"><span class="truncate" id="st">Tomorrow</span></div>
        <div role="menuitem" data-testid="conversation-snooze-menu-next_week"><span class="truncate" id="sn">Next week</span></div></div>
      <span data-testid="conversation-snooze-badge" data-screenshot-volatile="true" id="sbadge"><svg></svg>Tomorrow</span>`
    + toast('snooze-conversation-1', 'Conversation snoozed', 'Waking in 1 hour.')
    + toast('snooze-conversation-2', 'Conversation snoozed', 'Waking in 3 hours.')
    + toast('snooze-conversation-3', 'Conversation snoozed', 'Until Tomorrow, 9:00 AM.')
    + toast('snooze-conversation-4', 'Conversation snoozed', 'Until Mon 9:00 AM.')
    + toast('snooze-conversation-5', 'Conversation snoozed', 'Until Tue 10:00 AM.')
  );
  const doc = dom.window.document;
  assert.equal(text(doc, '#n1-t'), '组织预付 AI 点数已用完');
  assert.equal(doc.querySelector('#n1-m').firstChild.nodeValue.trim(), '你所在组织的预付点数已用完。请充值点数或联系管理员以继续使用。');
  assert.equal(text(doc, '#n1-b'), '获取更多额度');
  assert.equal(text(doc, '#n2-t'), '未启用按量付费');
  assert.equal(doc.querySelector('#n2-m').firstChild.nodeValue.trim(), '你所在的组织未启用按量付费。请开启按量计费或联系管理员以继续使用。');
  assert.equal(text(doc, '#n3-t'), '已达 5 小时用量上限');
  assert.equal(doc.querySelector('#n3-m').firstChild.nodeValue.trim(), '请验证你的账号以继续使用 Antigravity。');
  assert.equal(text(doc, '#n4-m'), '请验证你的账号以继续使用 Jetski。');
  assert.equal(text(doc, '#ai-body'), '超过模型配额后会使用 AI 点数。 你可以在以下位置查看当前 AI 点数： 模型标签页.');
  // 同时验证 React 客户端连续 TextNode（无注释节点隔开）由 translateTextRun 整段翻译。
  const runBox = doc.createElement('div');
  runBox.className = 'max-w-[250px] text-sm';
  runBox.append(
    doc.createTextNode("AI Credits are used when you've exceeded your model quota."),
    doc.createTextNode(' Keep track of your current AI Credits in the'),
    doc.createTextNode(' '),
    Object.assign(doc.createElement('button'), { textContent: 'Models Tab' }),
    doc.createTextNode('.'),
  );
  doc.querySelector('#ai-tip').append(runBox);
  dom.window.__AGY_ZH_RUNTIME__.translate(runBox);
  assert.equal(runBox.firstChild.nodeValue.trim(), '超过模型配额后会使用 AI 点数。你可以在以下位置查看当前 AI 点数：');
  assert.deepEqual(['#s1', '#s3', '#st', '#sn', '#sbadge'].map(s => text(doc, s)), ['1 小时后', '3 小时后', '明天', '下周', '明天']);
  assert.deepEqual([...doc.querySelectorAll('[data-notification-tag^="snooze-conversation-"] span.whitespace-pre-line')].map(el => el.textContent),
    ['1 小时后唤醒。', '3 小时后唤醒。', '延后至明天 9:00 AM。', '延后至周一 9:00 AM。', '延后至 Tue 10:00 AM。']);
  dom.window.close();
});

test('2.39 Diff、PDF、MCP App、下载、Best of N、引导、设置搜索、撤回与分支通知', () => {
  const dom = mount(`<div data-testid="mcp-app-pane-error" id="mcp-err">Could not load weather_tool: timeout 5s</div>
    <div class="flex h-full w-full flex-col items-center justify-center gap-2 opacity-80">
      <a class="underline" id="dl-a">Download report.csv</a><button type="button" class="underline" id="dl-b">Download archive.zip</button></div>
    <div class="p-4 text-error" id="pdf-err">Unable to load PDF: Invalid PDF structure</div>
    <button type="button" aria-label="View Stacked Diff" id="b-stack"></button>
    <button type="button" aria-label="View Split Diff" id="b-split"></button>
    <button type="button" aria-label="View File" id="b-file"></button>
    ${tooltip('t-stack', 'View Stacked Diff')}${tooltip('t-split', 'View Split Diff')}${tooltip('t-rev', 'Cannot revert a message that is still being sent')}
    <div data-testid="battle-auto-trigger-banner"><button type="button" id="bon-btn">Start Best-of-3</button></div>
    ${toast('battle-mode-error', 'Best of N is not supported on Remote Control conversations.')}
    ${toast('conversation-fork-ready:abc', 'Forked conversation ready')}
    ${toast('conversation-fork-error:abc', 'Failed to fork conversation', 'The server returned no conversation to fork into.')}
    <div data-testid="user-input-step"><button type="button" data-testid="revert-button" aria-label="Cannot revert a message that is still being sent" id="rev-btn"></button></div>
    <div data-testid="onboarding-brand-shell"><p class="text-secondary-foreground mt-1" id="onb">A few things to know.</p></div>
    <input placeholder="Search settings..." id="search-in">
    <ol aria-label="Computer steps" class="flex flex-col gap-0.5" id="comp-ol"></ol>
    <div class="flex items-center justify-center gap-2 text-muted-foreground py-12" id="load-app"><svg></svg>Loading app...</div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#mcp-err'), '无法加载 weather_tool: timeout 5s');
  assert.equal(text(doc, '#dl-a'), '下载 report.csv');
  assert.equal(text(doc, '#dl-b'), '下载 archive.zip');
  assert.equal(text(doc, '#pdf-err'), '无法加载 PDF：Invalid PDF structure');
  assert.equal(attr(doc, '#b-stack', 'aria-label'), '查看上下差异');
  assert.equal(attr(doc, '#b-split', 'aria-label'), '查看分栏差异');
  assert.equal(attr(doc, '#b-file', 'aria-label'), '查看文件');
  assert.equal(text(doc, '#t-stack'), '查看上下差异');
  assert.equal(text(doc, '#t-split'), '查看分栏差异');
  assert.equal(text(doc, '#t-rev'), '无法撤销仍在发送中的消息');
  assert.equal(text(doc, '#bon-btn'), '启动 Best-of-3');
  assert.equal(text(doc, '[data-notification-tag="battle-mode-error"] .font-medium span'), '远程控制会话不支持 Best of N。');
  assert.equal(text(doc, '[data-notification-tag="conversation-fork-ready:abc"] .font-medium span'), '分支对话已就绪');
  assert.equal(text(doc, '[data-notification-tag="conversation-fork-error:abc"] span.whitespace-pre-line'), '服务器未返回可用于创建分支的会话。');
  assert.equal(attr(doc, '#rev-btn', 'aria-label'), '无法撤销仍在发送中的消息');
  assert.equal(text(doc, '#onb'), '有几项说明需要了解。');
  assert.equal(attr(doc, '#search-in', 'placeholder'), '搜索设置...');
  assert.equal(attr(doc, '#comp-ol', 'aria-label'), '电脑操控步骤');
  assert.equal(text(doc, '#load-app'), '正在加载应用...');
  dom.window.close();
});

test('2.39 模型重试状态、权限工作流来源、无障碍权限播报与插件声明权限弹窗', () => {
  const dom = mount(`<div data-testid="agent-loading" id="al1">${shimmer('Model unavailable, retrying in 12s (attempt 2/5)')}</div>
    <div data-testid="agent-loading" id="al2">${shimmer('Model unavailable, retrying in 8s')}</div>
    <div data-testid="agent-loading" id="al3">${shimmer('Model unavailable, retrying (attempt 3/5)')}</div>
    <div data-testid="agent-loading" id="al4">${shimmer('Model unavailable, retrying')}</div>
    <div data-testid="ephemeral-tool-status"><span class="animate-shimmer-text" title="Model unavailable, retrying in 5s" id="eph-span"><span class="shimmer-text-mask"><span class="shimmer-text-track"><span class="shimmer-text-content"><span id="eph-txt">Model unavailable, retrying in 5s</span></span></span></span></span></div>
    <span data-testid="permission-workflow-header" id="wf1">From workflow: Deploy release (run_command)</span>
    <span data-testid="permission-workflow-header" id="wf2">From workflow: Nightly sync</span>
    <span data-testid="permission-workflow-header" id="wf3">From workflow (fetch_url)</span>
    <span data-testid="permission-workflow-header" id="wf4">From workflow</span>
    <div id="a11y-live-announcer-polite" aria-live="polite">Requesting permission to run (unsandboxed) rm -rf dist</div>
    <div role="dialog"><div data-testid="declared-permissions-modal">
      <div class="text-secondary-foreground text-sm select-none" id="dp1">Agents created by AcmePlugin run in a dedicated workspace with its own permissions, which you can change anytime in the workspace settings page. On top of those defaults, AcmePlugin requests the access below.</div>
      <div class="text-secondary-foreground text-sm select-none" id="dp2">Agents created by AcmePlugin run in a dedicated workspace with its own permissions, which you can change anytime in the workspace settings page.</div>
      <div class="text-secondary-foreground text-sm select-none" id="dp3">Agents created by AcmePlugin run in a dedicated project with its own permissions, which you can change anytime in the project settings page. On top of those defaults, AcmePlugin requests the access below.</div>
      <div class="text-secondary-foreground text-sm select-none" id="dp4">Agents created by AcmePlugin run in a dedicated project with its own permissions, which you can change anytime in the project settings page.</div>
      <div class="text-secondary-foreground text-sm select-none" id="dp5">AcmePlugin needs a few details from you before it can run.</div>
    </div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#al1'), '模型不可用，12 秒后重试（第 2/5 次尝试）');
  assert.equal(text(doc, '#al2'), '模型不可用，8 秒后重试');
  assert.equal(text(doc, '#al3'), '模型不可用，正在重试（第 3/5 次尝试）');
  assert.equal(text(doc, '#al4'), '模型不可用，正在重试');
  assert.equal(attr(doc, '#eph-span', 'title'), '模型不可用，5 秒后重试');
  assert.equal(text(doc, '#eph-txt'), '模型不可用，5 秒后重试');
  assert.equal(text(doc, '#wf1'), '来自工作流：Deploy release（run_command）');
  assert.equal(text(doc, '#wf2'), '来自工作流：Nightly sync');
  assert.equal(text(doc, '#wf3'), '来自工作流（fetch_url）');
  assert.equal(text(doc, '#wf4'), '来自工作流');
  const polite = doc.querySelector('#a11y-live-announcer-polite');
  assert.equal(polite.textContent, '正在请求在沙盒外运行 rm -rf dist 的权限');
  for (const [src, expected] of [
    ['Requesting permission to read /etc/hosts', '正在请求读取 /etc/hosts 的权限'],
    ['Requesting permission to write README.md', '正在请求写入 README.md 的权限'],
    ['Requesting permission to run npm test', '正在请求运行 npm test 的权限'],
    ['Requesting permission to use github.list_prs', '正在请求使用 github.list_prs 的权限'],
    ['Requesting permission to download from https://example.com/a.zip', '正在请求从 https://example.com/a.zip 下载的权限'],
    ['Requesting permission to grant administrator access for installer', '正在请求为 installer 授予管理员权限'],
    ['Requesting permission to access keychain', '正在请求访问 keychain 的权限'],
  ]) {
    polite.textContent = src;
    dom.window.__AGY_ZH_RUNTIME__.translate(polite);
    assert.equal(polite.textContent, expected);
  }
  assert.equal(text(doc, '#dp1'), '由 AcmePlugin 创建的智能体会在独立工作区中运行并拥有专属权限，你可随时在工作区设置页修改。在这些默认权限之外，AcmePlugin 请求以下访问权限。');
  assert.equal(text(doc, '#dp2'), '由 AcmePlugin 创建的智能体会在独立工作区中运行并拥有专属权限，你可随时在工作区设置页修改。');
  assert.equal(text(doc, '#dp3'), '由 AcmePlugin 创建的智能体会在独立项目中运行并拥有专属权限，你可随时在项目设置页修改。在这些默认权限之外，AcmePlugin 请求以下访问权限。');
  assert.equal(text(doc, '#dp4'), '由 AcmePlugin 创建的智能体会在独立项目中运行并拥有专属权限，你可随时在项目设置页修改。');
  assert.equal(text(doc, '#dp5'), 'AcmePlugin 需要你提供一些信息才能运行。');
  dom.window.close();
});

test('2.39 OAuth、MCP、账号、Sidecar、工作目录、市场加载错误与自定义项类型标签', () => {
  const dom = mount(`<div role="dialog"><div data-testid="mcp-config-modal">
      <div class="text-secondary-foreground text-sm select-none" id="oa-h">Enter your server hostname to continue to OAuth sign-in.</div>
      <div class="text-secondary-foreground text-sm select-none" id="oa-u">Enter your server URL to continue to OAuth sign-in.</div></div></div>
    <div data-testid="mcp-server-row">
      <button type="button" data-testid="mcp-server-configure" aria-label="Configure Linear, values missing" id="mcp-cfg">Configure</button>
      <div data-testid="mcp-server-browser-sign-in"><span role="status" id="mcp-sign">Finish signing in to Linear in your browser.</span></div></div>
    <span class="block text-error" role="alert" id="acc-sw">Couldn't switch accounts: session expired</span>
    <button type="button" aria-label="Make default: alice@example.com" id="mk-a">Make default</button>
    <button type="button" aria-label="Make default: this account" id="mk-t">Make default</button>
    <div role="dialog"><div data-testid="plugin-sidecar-modal"><div data-testid="sidecar-side-panel-callout">
      <div class="text-[11px] text-muted-foreground truncate" id="sc-desc">Stream and control Device Hub directly in the side pane.</div></div></div></div>
    <div class="border border-border rounded p-4"><div class="flex items-start"><div class="flex flex-col gap-1">
      <span class="font-medium text-red-500" id="dv-title">Account Error:</span>
      <span class="opacity-80" id="dv-msg">Error restarting github-mcp: ECONNREFUSED</span></div></div></div>
    ${tooltip('wd-tip', 'Working Directory: /Users/dev/app')}
    <div role="alert"><div class="flex items-center gap-2"><span id="mp-err">Failed to load more plugins. Please try again.</span></div></div>
    <div class="flex flex-col gap-2">
      <div><div class="flex items-center gap-1.5 min-w-0" title="/tmp/Rule.md"><span class="shrink-0 text-muted-foreground" id="ct-r">Rule</span><span class="font-mono truncate" id="ct-rf">Rule</span></div>
        <div class="text-sm text-muted-foreground break-words" id="ct-re">Rule</div></div>
      <div><div class="flex items-center gap-1.5 min-w-0"><span class="shrink-0 text-muted-foreground" id="ct-w">Workflow</span><span class="font-mono truncate">ci.md</span></div></div>
      <div><div class="flex items-center gap-1.5 min-w-0"><span class="shrink-0 text-muted-foreground" id="ct-p">Plugin</span><span class="font-mono truncate">p1</span></div></div>
      <div><div class="flex items-center gap-1.5 min-w-0"><span class="shrink-0 text-muted-foreground" id="ct-h">Hook</span><span class="font-mono truncate">h1</span></div></div>
      <div><div class="flex items-center gap-1.5 min-w-0"><span class="shrink-0 text-muted-foreground" id="ct-m">MCP server</span><span class="font-mono truncate">m1</span></div></div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#oa-h'), '要继续 OAuth 登录，请输入你的服务器主机名。');
  assert.equal(text(doc, '#oa-u'), '要继续 OAuth 登录，请输入你的服务器 URL。');
  assert.equal(attr(doc, '#mcp-cfg', 'aria-label'), '配置 Linear，缺少配置值');
  assert.equal(text(doc, '#mcp-sign'), '请在浏览器中完成 Linear 的登录。');
  assert.equal(text(doc, '#acc-sw'), '无法切换账号：session expired');
  assert.equal(attr(doc, '#mk-a', 'aria-label'), '设为默认：alice@example.com');
  assert.equal(attr(doc, '#mk-t', 'aria-label'), '设为默认：此账号');
  assert.equal(text(doc, '#sc-desc'), '直接在侧面板中流式查看并控制 Device Hub。');
  assert.equal(text(doc, '#dv-title'), '账号错误：');
  assert.equal(text(doc, '#dv-msg'), '重启 github-mcp 时出错：ECONNREFUSED');
  assert.equal(text(doc, '#wd-tip'), '工作目录：/Users/dev/app');
  assert.equal(text(doc, '#mp-err'), '加载更多插件失败，请重试。');
  assert.deepEqual(['#ct-r', '#ct-w', '#ct-p', '#ct-h', '#ct-m'].map(s => text(doc, s)), ['规则', '工作流', '插件', '钩子', 'MCP 服务器']);
  assert.equal(text(doc, '#ct-rf'), 'Rule');
  assert.equal(text(doc, '#ct-re'), 'Rule');
  dom.window.close();
});

test('2.39 工具与工作反馈翻译固定状态并保护动态查询词、终端名与角色名', () => {
  const dom = mount(`<button type="button" data-testid="idle-status-text" id="ib1">${shimmer('Using browser · Clicking login')}</button>
    <div data-testid="idle-status-text" id="ib2">${shimmer('Using browser')}</div>
    <div data-testid="browser-subagent-outgoing-message-row"><span class="truncate min-w-0" title="Messaged Browser" id="msg1">Messaged Browser</span></div>
    <div data-testid="computer-subagent-outgoing-message-row"><span class="min-w-0 truncate" title="Messaging Finder Agent" id="msg2">Messaging Finder Agent</span></div>
    ${b2Row('s-img1', 'Searching images for "red panda"')}
    ${b2Row('s-img2', 'Searched images for "red panda"')}
    ${b2Row('s-web1', 'Searching web for "node 22"')}
    ${b2Row('s-web2', 'Searched web for "node 22"')}
    ${b2Row('cmd1', 'Rejected sending termination request to command')}
    ${b2Row('cmd2', 'Rejected sending input to command')}
    ${b2Row('cmd3', 'Sent termination request to command')}
    ${b2Row('cmd4', 'Sent input to command')}
    ${b2Row('cmd5', 'Suggested sending termination request to command')}
    ${b2Row('cmd6', 'Suggested sending input to command')}
    ${b2Row('cmd7', 'Error sending termination request to command')}
    ${b2Row('cmd8', 'Error sending input to command')}
    ${b2Row('cmd9', 'Sending termination request to command')}
    ${b2Row('cmd10', 'Sending input to command')}
    ${b2Row('typ1', "Typing 'hello' in Browser")}
    ${b2Row('typ2', "Typed 'hello' in Browser")}
    <div class="flex items-center gap-1 overflow-hidden group">
      <span class="text-muted-foreground shrink-0"><span>Semantic searching</span></span>
      <span class="overflow-hidden text-ellipsis whitespace-nowrap text-muted-foreground">
        <div class="flex items-center gap-1 overflow-hidden"><span class="truncate text-muted-foreground" id="sem-dir">src/</span><span class="text-muted-foreground" id="sem-goal">for "auth token"</span></div></span></div>
    <div class="group flex w-full min-w-0 items-center min-h-8 py-1 px-2 select-none"><div class="flex min-w-0 items-center gap-x-1">${shimmer(
      '<div><span class="text-secondary-foreground" id="rt1">Reading terminal:</span><span id="rt1-name"> Read terminal:</span></div>'
    )}</div></div>
    <div class="group flex w-full min-w-0 items-center min-h-8 py-1 px-2 select-none"><div class="flex min-w-0 items-center gap-x-1">${shimmer(
      '<div><span class="text-secondary-foreground" id="rt2">Read terminal:</span><span id="rt2-name"> bash-1</span></div>'
    )}</div></div>
    <div class="group flex w-full min-w-0 items-center min-h-8 py-1 px-2 select-none"><div class="flex min-w-0 items-center gap-x-1">${shimmer(
      '<div class="flex flex-row items-center gap-1 overflow-hidden whitespace-nowrap text-muted-foreground"><span class="text-muted-foreground"><span>Scrolled</span></span><span class="inline-flex text-muted-foreground"><span class="font-medium" id="sc1">120px horizontally,-40px vertically</span></span></div>'
    )}</div></div>
    <div class="group flex w-full min-w-0 items-center min-h-8 py-1 px-2 select-none"><div class="flex min-w-0 items-center gap-x-1">${shimmer(
      '<div class="flex flex-row items-center gap-1 overflow-hidden whitespace-nowrap text-muted-foreground"><span class="inline-flex text-muted-foreground"><span class="font-medium" id="sc2">80px horizontally</span></span></div>'
    )}</div></div>
    <div class="group flex w-full min-w-0 items-center min-h-8 py-1 px-2 select-none"><div class="flex min-w-0 items-center gap-x-1">${shimmer(
      '<div class="flex flex-row items-center gap-1 overflow-hidden whitespace-nowrap text-muted-foreground"><span class="inline-flex text-muted-foreground"><span class="font-medium" id="sc3">-200px vertically</span></span></div>'
    )}</div></div>
    ${tooltip('chunk-tip', '<p id="ck-p">Page title: Docs Home</p><p id="ck-s">Section header: Install</p>')}
    <div class="p-3"><div class="flex items-center justify-between mb-2"><div class="font-medium text-foreground" id="gen-steps">Generation Steps (7)</div></div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#ib1'), '正在使用浏览器 · Clicking login');
  assert.equal(text(doc, '#ib2'), '正在使用浏览器');
  assert.equal(text(doc, '#msg1'), '已向 Browser 发送消息');
  assert.equal(attr(doc, '#msg1', 'title'), '已向 Browser 发送消息');
  assert.equal(text(doc, '#msg2'), '正在向 Finder Agent 发送消息');
  assert.equal(attr(doc, '#msg2', 'title'), '正在向 Finder Agent 发送消息');
  assert.equal(text(doc, '#s-img1'), '正在搜索图片“red panda”');
  assert.equal(attr(doc, '#s-img1', 'title'), '正在搜索图片“red panda”');
  assert.equal(text(doc, '#s-img2'), '已搜索图片“red panda”');
  assert.equal(text(doc, '#s-web1'), '正在搜索网页“node 22”');
  assert.equal(text(doc, '#s-web2'), '已搜索网页“node 22”');
  assert.deepEqual(['#cmd1', '#cmd2', '#cmd3', '#cmd4', '#cmd5', '#cmd6', '#cmd7', '#cmd8', '#cmd9', '#cmd10'].map(s => text(doc, s)), [
    '已拒绝向命令发送终止请求', '已拒绝向命令发送输入', '已向命令发送终止请求', '已向命令发送输入',
    '建议向命令发送终止请求', '建议向命令发送输入', '向命令发送终止请求时出错', '向命令发送输入时出错',
    '正在向命令发送终止请求', '正在向命令发送输入',
  ]);
  assert.equal(text(doc, '#typ1'), '正在浏览器中输入“hello”');
  assert.equal(text(doc, '#typ2'), '已在浏览器中输入“hello”');
  assert.equal(text(doc, '#sem-dir'), 'src/');
  assert.equal(text(doc, '#sem-goal'), '查找“auth token”');
  assert.equal(text(doc, '#rt1'), '正在读取终端：');
  assert.equal(text(doc, '#rt1-name'), ' Read terminal:');
  assert.equal(text(doc, '#rt2'), '已读取终端：');
  assert.equal(text(doc, '#rt2-name'), ' bash-1');
  assert.equal(text(doc, '#sc1'), '水平 120px，垂直 -40px');
  assert.equal(text(doc, '#sc2'), '水平 80px');
  assert.equal(text(doc, '#sc3'), '垂直 -200px');
  assert.equal(text(doc, '#ck-p'), '页面标题：Docs Home');
  assert.equal(text(doc, '#ck-s'), '章节标题：Install');
  assert.equal(text(doc, '#gen-steps'), '生成步骤（7）');
  dom.window.close();
});

test('2.39 工作区、Worktree、项目与环境选择器、提及菜单、附件、语音与发送受阻提示', () => {
  const worktreeBtn = (id, subtitle) => `<button type="button" class="main-row-trigger">
    <div class="flex items-center justify-start w-full gap-1.5 min-w-0"><span class="truncate flex-grow min-w-0">New Worktree</span></div>
    <span class="text-sm text-muted-foreground whitespace-normal break-words leading-tight py-0.5 w-full" id="${id}">${subtitle}</span></button>`;
  const dom = mount(`<div data-testid="agent-loading" id="cw1">${shimmer('Creating workspace')}</div>
    <div data-testid="agent-loading" id="cw2">${shimmer('Creating worktree')}</div>
    <button type="button" data-testid="project-selector-trigger" aria-label="Select project, current: demo-app (Offline)" id="proj-trig"></button>
    <div data-testid="project-selector-list">
      <div class="text-sm px-2 py-2 text-muted-foreground" id="p-cloud">No cloud projects</div>
      <div class="text-sm px-2 py-2 text-muted-foreground" id="p-sw-w">No workspaces found. Switch locations to continue.</div>
      <div class="text-sm px-2 py-2 text-muted-foreground" id="p-sw-p">No projects found. Switch locations to continue.</div>
      <div role="menuitem" data-testid="project-selector-new-remote-project"><span class="truncate flex-1 min-w-0" id="p-new-r">New Remote Project</span></div>
      <div role="menuitem" data-testid="project-selector-new-remote-project"><span class="truncate flex-1 min-w-0" id="p-new-c">New Cloud Project</span></div></div>
    <div role="listbox" data-mention-menu="">
      <div role="option"><span data-testid="menu-option-label">Files</span><span data-testid="menu-option-description" id="m-files">Search workspace files</span></div>
      <div role="option"><span data-testid="menu-option-label">Directories</span><span data-testid="menu-option-description" id="m-dirs">Search workspace folders</span></div>
      <div role="option"><span data-testid="menu-option-label">CustomPlugin</span><span data-testid="menu-option-description" id="m-custom">Search workspace files</span></div></div>
    ${toast('new-environment-error', 'Failed to create workspace', 'Generating workspace name took > 7 seconds')}
    ${toast('new-environment-error', 'Failed to create worktree', 'Generating worktree name took > 7 seconds')}
    ${toast('send-intent-validation-error', 'Failed to create worktree: git locked')}
    ${worktreeBtn('wt1', 'Automatically create a new Piper workspace when the conversation starts, Worktree from app-repo, and reuse shared-lib')}
    ${worktreeBtn('wt2', 'Automatically create a new JJ workspace when the conversation starts, Worktree from app-repo')}
    ${worktreeBtn('wt3', 'Automatically create a new Fig workspace when the conversation starts, and reuse shared-lib')}
    ${worktreeBtn('wt4', 'Automatically create a new Piper workspace when the conversation starts')}
    ${worktreeBtn('wt5', 'Worktree from core-repo, and reuse docs')}
    ${worktreeBtn('wt6', 'Worktree from core-repo')}
    ${tooltip('env-tip', '<div><span class="font-semibold">Local</span><span class="opacity-70" id="env-sc">Select Environment (⌘E)</span></div>')}
    <button type="button" data-testid="model-selector-trigger" aria-label="Model: Gemini 2.5 Pro" id="mod-trig"></button>
    <button type="button" data-testid="holiday-frost-dismiss-button"><span id="snow">hide snow</span></button>
    ${tooltip('at1', 'PDF attachment')}${tooltip('at2', 'CSV spreadsheet attachment')}${tooltip('at3', 'JSON attachment')}
    ${tooltip('at4', 'Markdown attachment')}${tooltip('at5', 'Document attachment')}${tooltip('at6', 'Zip attachment')}${tooltip('at7', 'File attachment')}
    <span role="status" class="sr-only" id="mic1">No audio from MacBook Pro Mic. Switch microphone.</span>
    <span role="status" class="sr-only" id="mic2">No mic audio detected. Switch microphone.</span>
    ${tooltip('mut1', 'Unmute Antigravity (⌘M)')}${tooltip('mut2', 'Mute Antigravity (⌘M)')}
    <button type="button" data-testid="voice-call-speed" aria-label="Voice speed, 1.25x" id="vspeed"></button>
    <div data-testid="queued-decorators"><button type="button" data-queued-action="send-now" aria-label="Send now: fix login bug" id="q-send"></button></div>
    ${toast('send-disabled-reason', "The selected workspace can't be found. Switch locations to send.")}
    ${toast('send-disabled-reason', "The selected project can't be found. Switch locations to send.")}
    ${toast('send-disabled-reason', "The selected workspace can't be found. Pick another workspace from the workspace selector to send.")}
    ${toast('send-disabled-reason', "The selected project can't be found. Pick another project from the project selector to send.")}
    ${tooltip('sd-tip', "The selected workspace can't be found. Switch locations to send.")}`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#cw1'), '正在创建工作区');
  assert.equal(text(doc, '#cw2'), '正在创建工作树');
  assert.equal(attr(doc, '#proj-trig', 'aria-label'), '选择项目，当前：demo-app（Offline）');
  assert.equal(text(doc, '#p-cloud'), '暂无云端项目');
  assert.equal(text(doc, '#p-sw-w'), '未找到工作区。请切换位置以继续。');
  assert.equal(text(doc, '#p-sw-p'), '未找到项目。请切换位置以继续。');
  assert.equal(text(doc, '#p-new-r'), '新建远程项目');
  assert.equal(text(doc, '#p-new-c'), '新建云端项目');
  assert.equal(text(doc, '#m-files'), '搜索工作区文件');
  assert.equal(text(doc, '#m-dirs'), '搜索工作区文件夹');
  assert.equal(text(doc, '#m-custom'), 'Search workspace files');
  assert.equal(text(doc, '[data-notification-tag="new-environment-error"] .font-medium span'), '创建工作区失败');
  assert.deepEqual([...doc.querySelectorAll('[data-notification-tag="new-environment-error"] span.whitespace-pre-line')].map(el => el.textContent),
    ['生成工作区名称耗时超过 7 秒', '生成工作树名称耗时超过 7 秒']);
  assert.equal(text(doc, '[data-notification-tag="send-intent-validation-error"] .font-medium span'), '创建工作树失败：git locked');
  assert.equal(text(doc, '#wt1'), '会话开始时自动创建新的 Piper 工作区，从 app-repo 创建工作树，并复用 shared-lib');
  assert.equal(text(doc, '#wt2'), '会话开始时自动创建新的 JJ 工作区，并从 app-repo 创建工作树');
  assert.equal(text(doc, '#wt3'), '会话开始时自动创建新的 Fig 工作区，并复用 shared-lib');
  assert.equal(text(doc, '#wt4'), '会话开始时自动创建新的 Piper 工作区');
  assert.equal(text(doc, '#wt5'), '从 core-repo 创建工作树，并复用 docs');
  assert.equal(text(doc, '#wt6'), '从 core-repo 创建工作树');
  assert.equal(text(doc, '#env-sc'), '选择环境（⌘E）');
  assert.equal(attr(doc, '#mod-trig', 'aria-label'), '模型：Gemini 2.5 Pro');
  assert.equal(text(doc, '#snow'), '隐藏飘雪');
  assert.deepEqual(['#at1', '#at2', '#at3', '#at4', '#at5', '#at6', '#at7'].map(s => text(doc, s)),
    ['PDF 附件', 'CSV 表格附件', 'JSON 附件', 'Markdown 附件', '文档附件', 'Zip 附件', '文件附件']);
  assert.equal(text(doc, '#mic1'), '未检测到来自 MacBook Pro Mic 的音频。切换麦克风。');
  assert.equal(text(doc, '#mic2'), '未检测到麦克风音频。切换麦克风。');
  assert.equal(text(doc, '#mut1'), '取消静音 Antigravity（⌘M）');
  assert.equal(text(doc, '#mut2'), '静音 Antigravity（⌘M）');
  assert.equal(attr(doc, '#vspeed', 'aria-label'), '语音速度，1.25x');
  assert.equal(attr(doc, '#q-send', 'aria-label'), '立即发送：fix login bug');
  assert.deepEqual([...doc.querySelectorAll('[data-notification-tag="send-disabled-reason"] .font-medium span')].map(el => el.textContent), [
    '找不到所选工作区。请切换位置后再发送。',
    '找不到所选项目。请切换位置后再发送。',
    '找不到所选工作区。请从工作区选择器中另选一个工作区后再发送。',
    '找不到所选项目。请从项目选择器中另选一个项目后再发送。',
  ]);
  assert.equal(text(doc, '#sd-tip'), '找不到所选工作区。请切换位置后再发送。');
  dom.window.close();
});

test('2.39 折叠消息与附件只翻译默认无障碍标签，保留正文和自定义描述', t => {
  const dom = mount(`<div data-testid="user-input-step">
    <div data-testid="user-message-content" aria-label="Expand message" id="collapsed-body">Expand message</div>
    <div data-testid="user-message-content" id="message-body">Delete</div>
    <div data-testid="user-message-media-scroll">
      <button type="button" aria-label="View video attachment 1"></button>
      <button type="button" aria-label="View image attachment 2"></button>
      <button type="button" aria-label="Architecture diagram"></button>
      <button type="button" aria-label="View image attachment draft"></button>
      <button type="button" aria-label="View video attachment 0"></button>
      <button type="button" aria-label="View image attachment 02"></button>
    </div>
    <button type="button" aria-label="View video attachment 1" id="other-button"></button>
  </div>`);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  assert.equal(attr(doc, '#collapsed-body', 'aria-label'), '展开消息');
  assert.equal(text(doc, '#collapsed-body'), 'Expand message');
  assert.equal(text(doc, '#message-body'), 'Delete');
  assert.deepEqual([...doc.querySelectorAll('[data-testid="user-message-media-scroll"] button')].map(el => el.getAttribute('aria-label')),
    ['查看视频附件 1', '查看图片附件 2', 'Architecture diagram', 'View image attachment draft', 'View video attachment 0', 'View image attachment 02']);
  assert.equal(attr(doc, '#other-button', 'aria-label'), 'View video attachment 1');
});

test('2.39 规则标题翻译数字编号的兜底文案，保留动态名称', t => {
  const dom = mount(`<div>
    <span data-testid="doc-row-title">Rule 1</span>
    <span data-testid="doc-row-title">Rule 12</span>
    <span data-testid="doc-row-title">Rule alpha</span>
    <span data-testid="doc-row-title">Settings</span>
    <span data-testid="doc-row-title">Rule 0</span>
    <span id="other-title">Rule 1</span>
  </div>`);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  assert.deepEqual([...doc.querySelectorAll('[data-testid="doc-row-title"]')].map(el => el.textContent),
    ['规则 1', '规则 12', 'Rule alpha', 'Settings', 'Rule 0']);
  assert.equal(text(doc, '#other-title'), 'Rule 1');
});

test('2.39 声明权限参数只翻译空目录占位，保留参数与选中路径', t => {
  const dom = mount(`<div role="dialog" data-testid="declared-permissions-modal">
    <div data-testid="declared-permissions-arg">
      <label for="declared-input" id="declared-label">Save</label>
      <span class="text-muted-foreground" id="declared-description">Delete</span>
      <input data-testid="declared-permissions-arg-input" id="declared-input" placeholder="Search">
    </div>
    <div data-testid="declared-permissions-arg">
      <button type="button"><span class="truncate" id="empty-folder">No folder selected</span></button>
    </div>
    <div data-testid="declared-permissions-arg">
      <button type="button"><span class="truncate" id="selected-folder" title="/work/Settings">/work/Settings</span></button>
      <span class="text-muted-foreground" id="other-description">No folder selected</span>
    </div>
  </div>`);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  assert.equal(text(doc, '#declared-label'), 'Save');
  assert.equal(text(doc, '#declared-description'), 'Delete');
  assert.equal(attr(doc, '#declared-input', 'placeholder'), 'Search');
  assert.equal(text(doc, '#empty-folder'), '未选择文件夹');
  assert.equal(text(doc, '#selected-folder'), '/work/Settings');
  assert.equal(attr(doc, '#selected-folder', 'title'), '/work/Settings');
  assert.equal(text(doc, '#other-description'), 'No folder selected');
});
