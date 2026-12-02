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
const tooltip = (id, body) => `<div role="tooltip" id="${id}" class="compact-tooltip surface-glass max-w-[320px] break-words">${body}</div>`;

test('2.37 聊天提及分组、回应提示与详情浮层翻译固定文案并保护成员名称', () => {
  const dom = mount(`
    <div data-testid="chat-mention-menu" role="listbox" aria-label="Mention suggestions">
      <div role="presentation" data-testid="chat-mention-section-header" id="m-agents">Agents</div>
      <div role="option" data-testid="chat-mention-option-build">
        <span class="font-medium text-foreground truncate" id="m-handle-a">@build</span>
        <span class="min-w-0 truncate text-sm text-muted-foreground" id="m-label-a">Build</span>
        <span class="ml-auto shrink-0 rounded-full" id="m-badge">Agent</span>
      </div>
      <div role="presentation" data-testid="chat-mention-section-header" id="m-people">People</div>
      <div role="option" data-testid="chat-mention-option-settings">
        <span class="font-medium text-foreground truncate" id="m-handle-p">@settings</span>
        <span class="min-w-0 truncate text-sm text-muted-foreground" id="m-label-p">Settings</span>
      </div>
    </div>
    ${tooltip('rt-you', '<span data-testid="session-reaction-tooltip"><span aria-hidden="true">👍</span><span id="tip-you">You</span></span>')}
    ${tooltip('rt-one', '<span data-testid="session-reaction-tooltip"><span aria-hidden="true">👍</span><span id="tip-one">1 person</span></span>')}
    ${tooltip('rt-many', '<span data-testid="session-reaction-tooltip"><span aria-hidden="true">👍</span><span id="tip-many">3 people</span></span>')}
    ${tooltip('rt-user', '<span data-testid="session-reaction-tooltip"><span aria-hidden="true">👍</span><span id="tip-user">Build</span></span>')}
    ${tooltip('rt-mixed', '<span data-testid="session-reaction-tooltip"><span aria-hidden="true">👍</span><span id="tip-mixed">Alice, Bob, and 2 others</span></span>')}
    <div data-testid="session-reaction-details">
      <div><div><span aria-hidden="true">👍</span><span class="truncate font-medium text-foreground" id="rd-head">Thumbs up</span></div></div>
      <ul data-testid="session-reaction-details-list">
        <li data-testid="session-reaction-reactor-row" data-reactor-kind="self">
          <div class="flex min-w-0 flex-1">
            <span class="truncate" id="rr-self-label">You</span>
            <span class="truncate" id="rr-self-sec">Settings</span>
          </div>
        </li>
        <li data-testid="session-reaction-reactor-row" data-reactor-kind="agent">
          <div class="flex min-w-0 flex-1">
            <span class="truncate" id="rr-agent-label">Build</span>
            <span class="truncate" id="rr-agent-sec">Agent</span>
          </div>
        </li>
        <li data-testid="session-reaction-reactor-row" data-reactor-kind="user">
          <div class="flex min-w-0 flex-1">
            <span class="truncate" id="rr-user-label">You</span>
            <span class="truncate" id="rr-user-sec">Agent</span>
          </div>
        </li>
        <li data-testid="session-reaction-overflow" id="ro-and-one">and 1 other</li>
        <li data-testid="session-reaction-overflow" id="ro-and-many">and 4 others</li>
        <li data-testid="session-reaction-overflow" id="ro-one">1 person</li>
        <li data-testid="session-reaction-overflow" id="ro-many">5 people</li>
      </ul>
      <div><button data-testid="session-reaction-details-toggle" id="rd-remove">Remove your reaction</button></div>
      <div><button data-testid="session-reaction-details-toggle" id="rd-add">React with 👍</button></div>
    </div>
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#m-agents'), '智能体');
  assert.equal(text(doc, '#m-people'), '成员');
  assert.equal(text(doc, '#m-handle-a'), '@build');
  assert.equal(text(doc, '#m-label-a'), 'Build');
  assert.equal(text(doc, '#m-badge'), '智能体');
  assert.equal(text(doc, '#m-handle-p'), '@settings');
  assert.equal(text(doc, '#m-label-p'), 'Settings');
  assert.equal(text(doc, '#tip-you'), '你');
  assert.equal(text(doc, '#tip-one'), '1 人');
  assert.equal(text(doc, '#tip-many'), '3 人');
  assert.equal(text(doc, '#tip-user'), 'Build');
  assert.equal(text(doc, '#tip-mixed'), 'Alice, Bob, and 2 others');
  assert.equal(text(doc, '#rd-head'), '点赞');
  assert.equal(text(doc, '#rr-self-label'), '你');
  assert.equal(text(doc, '#rr-self-sec'), 'Settings');
  assert.equal(text(doc, '#rr-agent-label'), 'Build');
  assert.equal(text(doc, '#rr-agent-sec'), '智能体');
  assert.equal(text(doc, '#rr-user-label'), 'You');
  assert.equal(text(doc, '#rr-user-sec'), 'Agent');
  assert.equal(text(doc, '#ro-and-one'), '以及其他 1 人');
  assert.equal(text(doc, '#ro-and-many'), '以及其他 4 人');
  assert.equal(text(doc, '#ro-one'), '1 人');
  assert.equal(text(doc, '#ro-many'), '5 人');
  assert.equal(text(doc, '#rd-remove'), '撤销你的回应');
  assert.equal(text(doc, '#rd-add'), '用 👍 回应');
  dom.window.close();
});

test('2.37 复制话题链接、引用块与实时思考及步骤保护动态内容', () => {
  const dom = mount(`
    <button data-testid="session-copy-thread-link" aria-label="Copy thread link" id="ctl-1"></button>
    <button data-testid="session-copy-thread-link" aria-label="Thread link copied" id="ctl-2"></button>
    ${tooltip('ctl-tip-1', 'Copy thread link')}
    ${tooltip('ctl-tip-2', 'Copied thread link')}
    <button type="button" data-testid="session-message-quote-block" id="qb-loaded">
      <span class="truncate font-medium" id="qb-sender">Save</span>
      <span class="truncate text-muted-foreground" id="qb-snippet">Continue</span>
    </button>
    <div data-testid="session-message-quote-block" data-quote-unloaded="true" id="qb-unloaded">
      <span class="italic" id="qb-unloaded-text">Quoted message</span>
    </div>
    <div data-testid="session-live-thinking" data-status="running" id="lt-run">
      <button type="button"><span class="min-w-0 flex-1 truncate font-medium" id="lt-run-title">Thinking…</span></button>
      <div data-testid="session-live-thinking-body" id="lt-body">Continue analyzing Save</div>
    </div>
    <div data-testid="session-live-thinking" data-status="running" id="lt-sec">
      <button type="button"><span class="min-w-0 flex-1 truncate font-medium" id="lt-sec-title">Thinking for 5s…</span></button>
    </div>
    <div data-testid="session-live-thinking" data-status="done" id="lt-done">
      <button type="button"><span class="min-w-0 flex-1 truncate font-medium" id="lt-done-title">Thinking…</span></button>
    </div>
    <div data-testid="session-live-step" data-status="running" id="ls-1">
      <span class="shrink-0 font-medium" id="ls-title">Build</span>
      <span class="min-w-0 flex-1 truncate font-mono" id="ls-detail">npm test</span>
    </div>
  `);
  const doc = dom.window.document;
  assert.equal(attr(doc, '#ctl-1', 'aria-label'), '复制话题链接');
  assert.equal(attr(doc, '#ctl-2', 'aria-label'), '已复制话题链接');
  assert.equal(text(doc, '#ctl-tip-1'), '复制话题链接');
  assert.equal(text(doc, '#ctl-tip-2'), '已复制话题链接');
  assert.equal(text(doc, '#qb-sender'), 'Save');
  assert.equal(text(doc, '#qb-snippet'), 'Continue');
  assert.equal(text(doc, '#qb-unloaded-text'), '引用的消息');
  assert.equal(text(doc, '#lt-run-title'), '正在思考…');
  assert.equal(text(doc, '#lt-sec-title'), '已思考 5 秒…');
  assert.equal(text(doc, '#lt-body'), 'Continue analyzing Save');
  assert.equal(text(doc, '#lt-done-title'), 'Thinking…');
  assert.equal(text(doc, '#ls-title'), 'Build');
  assert.equal(text(doc, '#ls-detail'), 'npm test');
  dom.window.close();
});

test('2.37 插件登录不可用、主题操作、连接器、权限默认来源与链接标题通知按语境翻译', () => {
  const dom = mount(`
    <div data-testid="plugin-detail">
      <div class="p-3 rounded-md border text-foreground flex items-center justify-between gap-3">
        <div class="flex items-center gap-2"><span id="si-msg">Sign-in is currently unavailable.</span></div>
        <button aria-label="Retry loading sign-in for Linear" id="si-retry">Try again</button>
      </div>
      <button data-testid="plugin-theme-apply" aria-label="Apply Solarized" id="th-apply">Apply</button>
      <button data-testid="plugin-theme-apply" aria-label="Adding Nord" id="th-adding">Adding...</button>
      <button data-testid="plugin-theme-apply" aria-label="Add & apply Nord" id="th-add-apply">Add & apply</button>
      <button data-testid="plugin-theme-apply" aria-label="Enabling Dracula" id="th-enabling">Enabling...</button>
      <button data-testid="plugin-theme-apply" aria-label="Enable & apply Dracula" id="th-enable-apply">Enable & apply</button>
    </div>
    <div role="menu">
      <button data-testid="composer-connectors-browse" id="cc-browse">Browse Connectors</button>
      <button data-testid="composer-connectors-manage" id="cc-manage">Manage</button>
    </div>
    <span data-testid="permissions-default-tag"><span id="p-from">From settings</span></span>
    <div role="alert" data-testid="toast-notification">
      <span id="ln-1">Couldn't load link title</span>
      <span id="ln-2">Couldn't load Google Docs link title</span>
      <span id="ln-3">You don't have access to this link, so its title couldn't be added.</span>
      <span id="ln-4">You don't have access to this Google Docs link, so its title couldn't be added.</span>
      <span id="ln-5">Timed out fetching the link's title.</span>
      <span id="ln-6">Timed out fetching the Linear link's title.</span>
      <span id="ln-7">Couldn't fetch the link's title.</span>
      <span id="ln-8">Couldn't fetch the Jira link's title.</span>
    </div>
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#si-msg'), '当前无法登录。');
  assert.equal(attr(doc, '#si-retry', 'aria-label'), '重新加载 Linear 的登录信息');
  assert.equal(text(doc, '#si-retry'), '重试');
  assert.equal(text(doc, '#th-apply'), '应用');
  assert.equal(attr(doc, '#th-apply', 'aria-label'), '应用 Solarized');
  assert.equal(text(doc, '#th-adding'), '正在添加…');
  assert.equal(attr(doc, '#th-adding', 'aria-label'), '正在添加 Nord');
  assert.equal(text(doc, '#th-add-apply'), '添加并应用');
  assert.equal(attr(doc, '#th-add-apply', 'aria-label'), '添加并应用 Nord');
  assert.equal(text(doc, '#th-enabling'), '正在启用…');
  assert.equal(attr(doc, '#th-enabling', 'aria-label'), '正在启用 Dracula');
  assert.equal(text(doc, '#th-enable-apply'), '启用并应用');
  assert.equal(attr(doc, '#th-enable-apply', 'aria-label'), '启用并应用 Dracula');
  assert.equal(text(doc, '#cc-browse'), '浏览连接器');
  assert.equal(text(doc, '#cc-manage'), '管理');
  assert.equal(text(doc, '#p-from'), '来自设置');
  assert.equal(text(doc, '#ln-1'), '无法加载链接标题');
  assert.equal(text(doc, '#ln-2'), '无法加载 Google Docs 链接标题');
  assert.equal(text(doc, '#ln-3'), '你没有访问此链接的权限，因此无法添加其标题。');
  assert.equal(text(doc, '#ln-4'), '你没有访问此 Google Docs 链接的权限，因此无法添加其标题。');
  assert.equal(text(doc, '#ln-5'), '获取链接标题超时。');
  assert.equal(text(doc, '#ln-6'), '获取 Linear 链接标题超时。');
  assert.equal(text(doc, '#ln-7'), '无法获取链接标题。');
  assert.equal(text(doc, '#ln-8'), '无法获取 Jira 链接标题。');
  dom.window.close();
});

test('2.37 模型与用量套餐底栏、升级入口及远程自动化聊天设置卡片正确翻译并保护动态名称', () => {
  const dom = mount(`
    <div data-testid="model-selector-panel">
      <div role="menuitem"><span class="truncate text-left" id="ms-model">Upgrade for access</span></div>
      <div role="menuitem" data-testid="model-selector-upgrade-for-access">
        <span class="truncate text-sm font-medium text-left text-foreground" id="ms-up">Upgrade for access</span>
        <span class="sr-only" id="ms-up-sr"> (opens in your browser)</span>
      </div>
      <div role="menuitem" data-testid="model-selector-plan-footer">
        <span class="flex flex-1 min-w-0 flex-col gap-0.5 text-left">
          <span data-testid="model-selector-plan-name" id="ms-pn-starter">Starter Quota</span>
          <span data-testid="model-selector-plan-subtitle" id="ms-ps-pro">Higher limits on AI Pro</span>
        </span>
        <span class="shrink-0 rounded-full" id="ms-btn-up">Upgrade</span>
        <span class="sr-only" id="ms-sr"> (opens in your browser)</span>
      </div>
      <div role="menuitem" data-testid="model-selector-plan-footer">
        <span class="flex flex-1 min-w-0 flex-col gap-0.5 text-left">
          <span data-testid="model-selector-plan-name" id="ms-pn-dyn">Google AI Pro</span>
          <span data-testid="model-selector-plan-subtitle" id="ms-ps-trial">Start paid Pro for Argon & Neon</span>
        </span>
        <span class="shrink-0 rounded-full" id="ms-btn-ultra">Upgrade to AI Ultra</span>
      </div>
    </div>
    <div data-testid="model-quota-panel">
      <div role="menuitem" data-testid="model-quota-plan-footer">
        <span class="flex flex-1 min-w-0 flex-col gap-0.5 text-left">
          <span class="truncate text-sm font-medium leading-tight text-foreground" id="mq-pn-starter">Starter Quota</span>
          <span class="truncate text-xs leading-tight text-muted-foreground" id="mq-ps-ultra">Higher limits on AI Ultra</span>
        </span>
        <span class="shrink-0 rounded-full" id="mq-btn">Upgrade</span>
        <span class="sr-only" id="mq-sr"> (opens in your browser)</span>
      </div>
      <div role="menuitem" data-testid="model-quota-plan-footer">
        <span class="flex flex-1 min-w-0 flex-col gap-0.5 text-left">
          <span class="truncate text-sm font-medium leading-tight text-foreground" id="mq-pn-dyn">Google AI Ultra</span>
          <span class="truncate text-xs leading-tight text-muted-foreground" id="mq-ps-highest">Upgrade for highest rate limits</span>
        </span>
      </div>
    </div>
    <section data-testid="remote-automation-chat-card" aria-label="Set up remote automation in chat" id="ra-card">
      <div>
        <p class="m-0 text-compact font-medium text-foreground" id="ra-title">Set up or change a remote automation in chat</p>
        <p class="m-0 mt-0.5 text-sm leading-relaxed text-muted-foreground" id="ra-desc">Describe what should run and when — the agent will ask any follow-up questions and configure the schedule for you.</p>
      </div>
      <button data-testid="remote-automation-chat-setup" id="ra-setup">Set up in chat</button>
    </section>
    <input type="checkbox" role="switch" data-testid="cloud-trigger-detail-enable-toggle" aria-label="Pause Daily Sync" id="ct-pause" />
    <input type="checkbox" role="switch" data-testid="sidecar-detail-enable-toggle" aria-label="Resume Nightly Build" id="sc-resume" />
    <button data-testid="cloud-trigger-detail-edit-in-chat" id="ct-edit">Edit in chat</button>
    <button data-testid="cloud-trigger-detail-edit-in-chat" aria-label="Edit Daily Sync in chat" id="ct-edit-icon"></button>
    ${tooltip('ct-edit-tip', 'Edit in chat')}
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#ms-model'), 'Upgrade for access');
  assert.equal(text(doc, '#ms-up'), '升级以获取访问权限');
  assert.equal(text(doc, '#ms-up-sr'), ' （将在浏览器中打开）');
  assert.equal(text(doc, '#ms-pn-starter'), '入门配额');
  assert.equal(text(doc, '#ms-ps-pro'), 'AI Pro 提供更高额度');
  assert.equal(text(doc, '#ms-btn-up'), '升级');
  assert.equal(text(doc, '#ms-sr'), ' （将在浏览器中打开）');
  assert.equal(text(doc, '#ms-pn-dyn'), 'Google AI Pro');
  assert.equal(text(doc, '#ms-ps-trial'), '开启付费 Pro 方案以使用 Argon 与 Neon');
  assert.equal(text(doc, '#ms-btn-ultra'), '升级到 AI Ultra');
  assert.equal(text(doc, '#mq-pn-starter'), '入门配额');
  assert.equal(text(doc, '#mq-ps-ultra'), 'AI Ultra 提供更高额度');
  assert.equal(text(doc, '#mq-btn'), '升级');
  assert.equal(text(doc, '#mq-sr'), ' （将在浏览器中打开）');
  assert.equal(text(doc, '#mq-pn-dyn'), 'Google AI Ultra');
  assert.equal(text(doc, '#mq-ps-highest'), '升级以获得最高使用限额');
  assert.equal(attr(doc, '#ra-card', 'aria-label'), '在聊天中设置远程自动化');
  assert.equal(text(doc, '#ra-title'), '在聊天中设置或修改远程自动化');
  assert.equal(text(doc, '#ra-desc'), '描述需要执行的内容与时间，智能体会补充询问细节并为你配置计划任务。');
  assert.equal(text(doc, '#ra-setup'), '在聊天中设置');
  assert.equal(attr(doc, '#ct-pause', 'aria-label'), '暂停 Daily Sync');
  assert.equal(attr(doc, '#sc-resume', 'aria-label'), '恢复 Nightly Build');
  assert.equal(text(doc, '#ct-edit'), '在聊天中编辑');
  assert.equal(attr(doc, '#ct-edit-icon', 'aria-label'), '在聊天中编辑 Daily Sync');
  assert.equal(text(doc, '#ct-edit-tip'), '在聊天中编辑');
  dom.window.close();
});

test('2.37 设置侧栏 pb-3 分区标题与展开按钮正常翻译且不误译动态项目名', () => {
  const dom = mount(`
    <div class="h-full w-full flex flex-col bg-sidebar" data-testid="settings-sidebar">
      <div class="flex-1 flex flex-col gap-1 pb-3 overflow-y-auto pt-3">
        <div class="px-4"><h1 class="m-0 text-sm font-medium text-muted-foreground select-none" id="ss-settings">Settings</h1></div>
        <div class="px-4 mt-2"><h2 class="m-0 text-sm font-medium text-muted-foreground select-none" id="ss-ws">Workspaces</h2></div>
        <div class="px-4 mt-2"><h2 class="m-0 text-sm font-medium text-muted-foreground select-none" id="ss-proj">Projects</h2></div>
        <div class="flex flex-col gap-0.5">
          <button id="ss-dyn-proj"><span id="ss-dyn-proj-name">Settings</span></button>
          <button class="text-sm text-muted-foreground hover:text-foreground mx-4 py-1 cursor-pointer border-none bg-transparent text-left transition-colors select-none hover:underline font-medium outline-none" id="ss-show-all">Show All</button>
          <button class="text-sm text-muted-foreground hover:text-foreground mx-4 py-1 cursor-pointer border-none bg-transparent text-left transition-colors select-none hover:underline font-medium outline-none" id="ss-show-less">Show Less</button>
        </div>
        <div class="px-4 mt-2"><h2 class="m-0 text-sm font-medium text-muted-foreground select-none" id="ss-outside">Not in Project</h2></div>
      </div>
    </div>
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#ss-settings'), '设置');
  assert.equal(text(doc, '#ss-ws'), '工作区');
  assert.equal(text(doc, '#ss-proj'), '项目');
  assert.equal(text(doc, '#ss-dyn-proj-name'), 'Settings');
  assert.equal(text(doc, '#ss-show-all'), '显示全部');
  assert.equal(text(doc, '#ss-show-less'), '收起');
  assert.equal(text(doc, '#ss-outside'), '未归入项目');
  dom.window.close();
});

test('2.37 位置选择器、模型提示与用量百分比保留动态主机名并翻译固定说明', () => {
  const dom = mount(`
    <button data-testid="location-selector-trigger" aria-label="Where the agent runs, current: This Computer" id="loc-trig-local">
      <span class="truncate flex-1 min-w-0" id="loc-trig-local-text">This Computer</span>
    </button>
    <button data-testid="location-selector-trigger" aria-label="Where the agent runs, current: Remote" id="loc-trig-remote">
      <span class="truncate flex-1 min-w-0" id="loc-trig-remote-text">Remote</span>
    </button>
    <button data-testid="location-selector-trigger" aria-label="Where the agent runs, current: Build" id="loc-trig-ssh">
      <span class="truncate flex-1 min-w-0" id="loc-trig-ssh-text">Build</span>
    </button>
    <button data-testid="location-selector-trigger" aria-label="Where the agent runs, current: This Computer (Cloning locally…)" id="loc-trig-busy"></button>
    <div role="menu">
      <div role="menuitem" data-testid="location-local">
        <span class="flex min-w-0 flex-col">
          <span class="truncate"><span class="flex items-baseline gap-1.5 min-w-0"><span class="truncate" id="loc-menu-local">This Computer</span></span></span>
          <span class="truncate text-sm text-muted-foreground"><span class="block whitespace-normal break-words" id="loc-menu-local-desc">Runs on this machine</span></span>
        </span>
      </div>
      <div role="menuitem" data-testid="location-cloud">
        <span class="flex min-w-0 flex-col">
          <span class="truncate" id="loc-menu-cloud">Remote</span>
          <span class="truncate text-sm text-muted-foreground" id="loc-menu-cloud-desc">Runs in a cloud environment</span>
        </span>
      </div>
      <div role="menuitem" data-testid="location-cloud" data-env-id="env-1">
        <span class="flex min-w-0 flex-col">
          <span class="truncate" id="loc-menu-dyn">Settings</span>
          <span class="truncate text-sm text-muted-foreground" id="loc-menu-dyn-desc">Settings</span>
        </span>
      </div>
      <div role="menuitem" data-project-name="my-repo">
        <span class="flex min-w-0 flex-col">
          <span class="truncate">my-repo</span>
          <span class="truncate text-sm text-muted-foreground" id="proj-clone-desc">Cloning locally…</span>
        </span>
      </div>
    </div>
    ${tooltip('mt-btw', '<div><div>Select Model</div><div class="opacity-70" id="tip-btw">Applies to /btw and messages sent after this turn</div></div>')}
    ${tooltip('mt-after', '<div><div>Select Model</div><div class="opacity-70" id="tip-after">Applies to messages sent after this turn</div></div>')}
    ${tooltip('mt-clone', '<span id="tip-clone">Cloning locally…</span>')}
    <div data-testid="model-quota-panel" class="flex flex-col min-h-0 select-none">
      <div class="flex flex-col gap-1 min-h-0 overflow-y-auto custom-scrollbar">
        <div class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-2 py-1 rounded-md text-sm">
          <span class="truncate text-foreground">Gemini</span>
          <span class="flex items-center justify-end gap-1.5"><span class="text-muted-foreground" id="mq-pct">80% left</span></span>
        </div>
      </div>
    </div>
  `);
  const doc = dom.window.document;
  assert.equal(attr(doc, '#loc-trig-local', 'aria-label'), '智能体运行位置，当前：此电脑');
  assert.equal(text(doc, '#loc-trig-local-text'), '此电脑');
  assert.equal(attr(doc, '#loc-trig-remote', 'aria-label'), '智能体运行位置，当前：远程');
  assert.equal(text(doc, '#loc-trig-remote-text'), '远程');
  assert.equal(attr(doc, '#loc-trig-ssh', 'aria-label'), '智能体运行位置，当前：Build');
  assert.equal(text(doc, '#loc-trig-ssh-text'), 'Build');
  assert.equal(attr(doc, '#loc-trig-busy', 'aria-label'), '智能体运行位置，当前：此电脑（正在本地克隆…）');
  assert.equal(text(doc, '#loc-menu-local'), '此电脑');
  assert.equal(text(doc, '#loc-menu-local-desc'), '在本机运行');
  assert.equal(text(doc, '#loc-menu-cloud'), '远程');
  assert.equal(text(doc, '#loc-menu-cloud-desc'), '在云端环境中运行');
  assert.equal(text(doc, '#loc-menu-dyn'), 'Settings');
  assert.equal(text(doc, '#loc-menu-dyn-desc'), 'Settings');
  assert.equal(text(doc, '#proj-clone-desc'), '正在本地克隆…');
  assert.equal(text(doc, '#tip-btw'), '适用于 /btw 及本轮之后发送的消息');
  assert.equal(text(doc, '#tip-after'), '适用于本轮之后发送的消息');
  assert.equal(text(doc, '#tip-clone'), '正在本地克隆…');
  assert.equal(text(doc, '#mq-pct'), '剩余 80%');
  dom.window.close();
});

test('2.37 侧栏筛选周期、标题栏提示、@安装提示与设置页补充词条按语境生效', () => {
  const dom = mount(`
    <div role="menu">
      <div role="menuitem" data-testid="customize-advanced-filters"><span id="sb-filters">Filters</span></div>
      <div role="menuitem" data-testid="customize-auto-resolve-3" id="sb-3d">3 days</div>
      <div role="menuitem" data-testid="customize-auto-resolve-7" id="sb-7d">7 days</div>
      <div role="menuitem" data-testid="customize-auto-resolve-14" id="sb-14d">14 days</div>
      <div role="menuitem" data-testid="filter-last-activity-21" id="sb-21d">21 days</div>
      <div role="menuitem" id="tb-max">Maximize Width</div>
      <div role="menuitem" id="tb-min">Minimize Width</div>
      <div role="menuitem" id="at-hint">Install or enable the Google Drive plugin in Customizations to search files with @drive: or paste Drive links</div>
    </div>
    ${tooltip('t-phone', 'Open on phone')}
    ${tooltip('t-rc', 'Remote Control')}
    ${tooltip('t-proj1', 'Create a project on this computer or remotely.')}
    ${tooltip('t-proj2', "Create a project on a machine you reach over SSH. It opens in that host's own window.")}
    <button data-testid="plugin-themes-open-appearance" id="th-open">Open Appearance</button>
    <div role="dialog">
      <span id="sc-prev">Jump to Previous Prompt</span>
      <span id="sc-next">Jump to Next Prompt</span>
      <span id="sc-sub">Submit Prompt (Alternate to Enter)</span>
    </div>
    <button data-testid="lsp-peek-references-close" aria-label="Close references" id="lsp-close"></button>
    <div data-testid="terminal-group-standalone"><span class="truncate" id="term-st">Standalone terminals</span></div>
    <div class="max-w-2xl mx-auto flex-col gap-4">
      <p id="st-out-p1">Agent settings and permissions for conversations outside of projects.</p>
      <p id="st-out-p2">Settings for conversations outside of projects.</p>
      <p id="st-out-w1">Agent settings and permissions for conversations outside of workspaces.</p>
      <p id="st-out-w2">Settings for conversations outside of workspaces.</p>
    </div>
    <button id="cm-1">1 Comment</button>
    <button id="cm-3">3 Comments</button>
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#sb-filters'), '筛选');
  assert.equal(text(doc, '#sb-3d'), '3 天');
  assert.equal(text(doc, '#sb-7d'), '7 天');
  assert.equal(text(doc, '#sb-14d'), '14 天');
  assert.equal(text(doc, '#sb-21d'), '21 天内');
  assert.equal(text(doc, '#tb-max'), '展开宽度');
  assert.equal(text(doc, '#tb-min'), '收起宽度');
  assert.equal(text(doc, '#at-hint'), '在“自定义配置”中安装或启用 Google Drive 插件，即可通过 @drive: 搜索文件或粘贴 Drive 链接');
  assert.equal(text(doc, '#t-phone'), '在手机上打开');
  assert.equal(text(doc, '#t-rc'), '远程控制');
  assert.equal(text(doc, '#t-proj1'), '在此电脑或远程环境中创建项目。');
  assert.equal(text(doc, '#t-proj2'), '在通过 SSH 连接的主机上创建项目，并将在该主机的窗口中打开。');
  assert.equal(text(doc, '#th-open'), '打开外观设置');
  assert.equal(text(doc, '#sc-prev'), '跳转到上一条提示');
  assert.equal(text(doc, '#sc-next'), '跳转到下一条提示');
  assert.equal(text(doc, '#sc-sub'), '提交提示（Enter 的替代快捷键）');
  assert.equal(attr(doc, '#lsp-close', 'aria-label'), '关闭引用');
  assert.equal(text(doc, '#term-st'), '独立终端');
  assert.equal(text(doc, '#st-out-p1'), '未归入项目的会话的智能体设置与权限。');
  assert.equal(text(doc, '#st-out-p2'), '未归入项目的会话设置。');
  assert.equal(text(doc, '#st-out-w1'), '未归入工作区的会话的智能体设置与权限。');
  assert.equal(text(doc, '#st-out-w2'), '未归入工作区的会话设置。');
  assert.equal(text(doc, '#cm-1'), '1 条批注');
  assert.equal(text(doc, '#cm-3'), '3 条批注');
  dom.window.close();
});
