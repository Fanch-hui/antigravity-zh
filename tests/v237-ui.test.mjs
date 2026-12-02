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
