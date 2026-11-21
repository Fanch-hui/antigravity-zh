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

test('2.34 customize sidebar, filter/sort, sidebar status groups and archive toast translate cleanly', () => {
  const dom = mount(`<button data-testid="customize-sidebar-button" aria-label="Customize Sidebar"></button>
  <button data-testid="filter-sort-button" aria-label="Filter and Sort"></button>
  <div role="dialog">
    <h2 id="cust-title">Customize Sidebar</h2>
    <div data-testid="customize-sidebar-modal">
      <span id="c-gb">Group By</span>
      <button data-testid="customize-group-by" aria-label="Group By: Repo">Repo</button>
      <button data-testid="customize-group-by" id="gb-none" aria-label="Group By: None">None</button>
      <span id="c-ap">Auto Pin</span><button data-testid="customize-auto-pin" aria-label="Auto Pin"></button>
      <span id="c-ao">Archived Only</span><button data-testid="customize-archived-only" aria-label="Archived Only"></button>
      <span id="c-ic">Idle Conversations</span>
      <button data-testid="customize-idle-limit" aria-label="Idle Conversations: Show 5">Show 5</button>
      <button data-testid="customize-idle-limit" id="il-all" aria-label="Idle Conversations: Show All">Show All</button>
      <h3 id="c-sub">Subtitles</h3><button data-testid="customize-subtitles" aria-label="Show Workspace + Worktree"></button>
      <h3 id="c-dec">Decorations</h3>
      <h3 id="c-flt">Filters</h3>
      <span id="c-auto">Show Automation Conversations</span><button data-testid="customize-filter-scheduled" aria-label="Show Automation Conversations"></button>
      <span id="c-plug">Show Plugin Conversations</span><button data-testid="customize-filter-plugins" aria-label="Show Plugin Conversations"></button>
    </div>
  </div>
  <div role="menu">
    <div role="menuitem" data-testid="filter-last-activity">Last Activity<span id="fa-any">Any time</span></div>
    <div role="menuitemradio" data-testid="filter-last-activity-7" id="fa-7">7 days</div>
    <div role="menuitemradio" data-testid="filter-sort-by-custom" id="fs-man">Manual Order</div>
    <div role="menuitem" data-testid="conversation-pin-workspace-menu-item" id="pin-ws">Pin Entire Workspace</div>
    <div role="menuitem" data-testid="group-header-pin-item" id="unpin-p">Unpin Project</div>
  </div>
  <button data-testid="pinned-section-header" id="sec-pin">Pinned</button>
  <button id="sec-ni">Needs Input</button>
  <button id="sec-un">Unread</button>
  <button id="btn-more">Show 8 More</button>
  <button id="btn-less">Show Less</button>
  <span data-testid="conversation-row-draft" aria-label="Unsent draft" title="Unsent draft"></span>
  <span data-testid="conversation-hover-card-kind" id="hk-both">Scheduled · Remote</span>
  <div role="status" id="toast-arch">View archived in the sidebar (![tune](icon://tune) Customize Sidebar).</div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('[data-testid="customize-sidebar-button"]').getAttribute('aria-label'), '自定义侧栏');
  assert.equal(doc.querySelector('[data-testid="filter-sort-button"]').getAttribute('aria-label'), '筛选与排序');
  assert.equal(text(doc, '#cust-title'), '自定义侧栏');
  assert.equal(text(doc, '#c-gb'), '分组依据');
  assert.equal(doc.querySelector('[data-testid="customize-group-by"]').getAttribute('aria-label'), '分组依据：仓库');
  assert.equal(doc.querySelector('[data-testid="customize-group-by"]').textContent, '仓库');
  assert.equal(doc.querySelector('#gb-none').getAttribute('aria-label'), '分组依据：不分组');
  assert.equal(text(doc, '#gb-none'), '不分组');
  assert.equal(text(doc, '#c-ap'), '自动置顶');
  assert.equal(text(doc, '#c-ao'), '仅已归档');
  assert.equal(text(doc, '#c-ic'), '空闲对话');
  assert.equal(doc.querySelector('[data-testid="customize-idle-limit"]').getAttribute('aria-label'), '空闲对话：显示 5 条');
  assert.equal(doc.querySelector('[data-testid="customize-idle-limit"]').textContent, '显示 5 条');
  assert.equal(text(doc, '#il-all'), '显示全部');
  assert.equal(doc.querySelector('[data-testid="customize-subtitles"]').getAttribute('aria-label'), '显示工作区 + 工作树');
  assert.equal(text(doc, '#c-sub'), '副标题');
  assert.equal(text(doc, '#c-dec'), '附加标记');
  assert.equal(text(doc, '#c-flt'), '筛选');
  assert.equal(text(doc, '#c-auto'), '显示自动化任务对话');
  assert.equal(text(doc, '#c-plug'), '显示插件对话');
  assert.equal(text(doc, '#fa-any'), '任意时间');
  assert.equal(text(doc, '#fa-7'), '7 天内');
  assert.equal(text(doc, '#fs-man'), '手动排序');
  assert.equal(text(doc, '#pin-ws'), '置顶整个工作区');
  assert.equal(text(doc, '#unpin-p'), '取消置顶项目');
  assert.equal(text(doc, '#sec-pin'), '已置顶');
  assert.equal(text(doc, '#sec-ni'), '等待输入');
  assert.equal(text(doc, '#sec-un'), '未读');
  assert.equal(text(doc, '#btn-more'), '再显示 8 条');
  assert.equal(text(doc, '#btn-less'), '收起');
  assert.equal(doc.querySelector('[data-testid="conversation-row-draft"]').getAttribute('aria-label'), '未发送草稿');
  assert.equal(doc.querySelector('[data-testid="conversation-row-draft"]').getAttribute('title'), '未发送草稿');
  assert.equal(text(doc, '#hk-both'), '定时任务 · 远程');
  assert.equal(text(doc, '#toast-arch'), '在侧栏的 ![自定义侧栏](icon://tune) 自定义侧栏中查看已归档会话。');
  dom.window.close();
});

test('2.34 inline interactive cards translate fixed chrome while protecting AI details, risks, options and answers', () => {
  const dom = mount(`<div data-testid="inline-card" data-inline-card-state="pending">
    <div class="text-compact font-semibold text-foreground leading-snug break-words" id="ic-title">Settings</div>
    <dl data-testid="inline-card-details"><dt id="ic-dt">Settings</dt><dd class="font-mono" id="ic-dd">Delete</dd></dl>
    <div data-testid="inline-card-risk"><span id="ic-risk">Delete</span></div>
    <div class="text-xs text-muted-foreground px-0.5" id="ic-multi">Select one or more options</div>
    <div role="radiogroup" aria-label="Settings" id="ic-rg">
      <button data-testid="inline-card-option-1">
        <span id="ic-opt-lbl">Settings</span>
        <span class="rounded-full bg-primary/10 text-primary shrink-0" id="ic-rec">Recommended</span>
        <span id="ic-opt-desc">Delete</span>
      </button>
    </div>
    <input data-testid="inline-card-approval-note" placeholder="Add a note or condition..." />
    <textarea data-testid="inline-card-write-in" aria-label="Other answer" placeholder="Other (write your answer)"></textarea>
    <button data-testid="inline-card-add-note"><span>Add note</span></button>
    <button data-testid="inline-card-in-chat">In chat</button>
    <span data-testid="inline-card-expiry"><span id="ic-exp">5m left</span></span>
    <div role="alert" data-testid="inline-card-error" id="ic-err">Failed to send response: Settings timeout</div>
  </div>
  <div data-testid="inline-card" data-inline-card-state="answered" id="ic-ans-user">
    <span class="text-muted-foreground" id="ic-ans-pre">Answered: </span>
    <span class="font-medium break-words" id="ic-ans-val">Settings</span>
  </div>
  <div data-testid="inline-card" data-inline-card-state="answered" id="ic-ans-fixed">
    <span class="font-medium break-words" id="ic-ans-res">Resolved in chat</span>
  </div>
  <div data-testid="inline-card" data-inline-card-state="pending" id="ic-ro-pend">
    <span class="break-words" id="ic-ro-title">Settings</span>
  </div>
  <div data-testid="inline-card" data-inline-card-state="superseded">
    <span id="ic-sup">Replaced by newer request</span>
  </div>
  <div data-testid="inline-card" data-inline-card-state="expired">
    <div><span id="ic-exp-msg">Expired · Action not taken</span></div>
    <button data-testid="inline-card-retry"><span>Ask to retry</span></button>
  </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#ic-title'), 'Settings');
  assert.equal(text(doc, '#ic-dt'), 'Settings');
  assert.equal(text(doc, '#ic-dd'), 'Delete');
  assert.equal(text(doc, '#ic-risk'), 'Delete');
  assert.equal(text(doc, '#ic-multi'), '可选择一个或多个选项');
  assert.equal(doc.querySelector('#ic-rg').getAttribute('aria-label'), 'Settings');
  assert.equal(text(doc, '#ic-opt-lbl'), 'Settings');
  assert.equal(text(doc, '#ic-rec'), '推荐');
  assert.equal(text(doc, '#ic-opt-desc'), 'Delete');
  assert.equal(doc.querySelector('[data-testid="inline-card-approval-note"]').getAttribute('placeholder'), '添加备注或条件...');
  assert.equal(doc.querySelector('[data-testid="inline-card-write-in"]').getAttribute('aria-label'), '其他回答');
  assert.equal(doc.querySelector('[data-testid="inline-card-write-in"]').getAttribute('placeholder'), '其他（请输入您的回答）');
  assert.equal(text(doc, '[data-testid="inline-card-add-note"]'), '添加备注');
  assert.equal(text(doc, '[data-testid="inline-card-in-chat"]'), '在对话中回复');
  assert.equal(text(doc, '#ic-exp'), '剩余 5 分钟');
  assert.equal(text(doc, '#ic-err'), '发送回复失败：Settings timeout');
  assert.equal(text(doc, '#ic-ans-pre'), '已回答： ');
  assert.equal(text(doc, '#ic-ans-val'), 'Settings');
  assert.equal(text(doc, '#ic-ans-res'), '已在对话中处理');
  assert.equal(text(doc, '#ic-ro-title'), 'Settings');
  assert.equal(text(doc, '#ic-sup'), '已被更新的请求替代');
  assert.equal(text(doc, '#ic-exp-msg'), '已过期 · 未执行操作');
  assert.equal(text(doc, '[data-testid="inline-card-retry"]'), '请求重试');
  dom.window.close();
});

test('2.34 inline runtime permission cards reuse permission-request translations and protect dynamic targets', () => {
  const dom = mount(`<div data-testid="inline-permission-card" id="p1">
    <span data-testid="inline-permission-badge"><span>Runtime permission</span></span>
    <button data-testid="subagent-permission-source" aria-label="Open Subagent: Settings"><span>Settings</span></button>
    <div class="flex flex-col min-w-0 flex-1">
      <span class="text-compact font-semibold text-foreground leading-snug break-words" id="p1-title">Allow running this command?</span>
    </div>
    <p class="m-0 text-sm text-muted-foreground leading-relaxed break-words" id="p1-reason">Settings</p>
    <div data-testid="inline-permission-unsandboxed-warning"><span id="p1-warn">Confirm the command is safe to run outside of the sandbox with full network and disk access.</span></div>
    <div role="radiogroup" aria-label="Permission approval scope" id="p1-rg">
      <button role="radio" data-testid="inline-permission-scope-1"><span class="text-compact leading-5 break-words flex-1 min-w-0" id="p1-opt-once">Yes, allow this time</span></button>
      <button role="radio" data-testid="inline-permission-scope-2"><span class="text-compact leading-5 break-words flex-1 min-w-0" id="p1-opt-conv">Yes, allow for this conversation</span></button>
      <button role="radio" data-testid="inline-permission-scope-3"><span class="text-compact leading-5 break-words flex-1 min-w-0" id="p1-opt-rule">Yes, and always allow 'git status' in this conversation</span></button>
      <button role="radio" data-testid="inline-permission-scope-4"><span class="text-compact leading-5 break-words flex-1 min-w-0" id="p1-opt-dyn">Settings</span></button>
    </div>
    <input data-testid="inline-permission-deny-note" placeholder="Tell the agent what to do instead..." />
    <button data-testid="inline-permission-add-note"><span>Deny with note</span></button>
    <button data-testid="inline-permission-allow" id="p1-allow-conv">Allow for conversation</button>
    <button data-testid="inline-permission-allow" id="p1-allow-all">Always allow</button>
    <div role="alert" data-testid="inline-permission-error" id="p1-err">Delete</div>
  </div>
  <div data-testid="inline-permission-card" id="p2">
    <div class="flex flex-col min-w-0 flex-1">
      <span data-testid="permission-app-header" id="p2-app">Settings</span>
      <span class="text-compact font-semibold text-foreground leading-snug break-words" id="p2-verbatim">Allow running this command?</span>
    </div>
  </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '[data-testid="inline-permission-badge"]'), '运行时权限');
  assert.equal(text(doc, '[data-testid="subagent-permission-source"]'), 'Settings');
  assert.equal(doc.querySelector('[data-testid="subagent-permission-source"]').getAttribute('aria-label'), 'Open Subagent: Settings');
  assert.equal(text(doc, '#p1-title'), '是否允许运行此命令？');
  assert.equal(text(doc, '#p1-reason'), 'Settings');
  assert.equal(text(doc, '#p1-warn'), '请确认：在拥有完整网络和磁盘访问权限的情况下，此命令可以安全地在沙盒外运行。');
  assert.equal(doc.querySelector('#p1-rg').getAttribute('aria-label'), '权限批准范围');
  assert.equal(text(doc, '#p1-opt-once'), '是，仅允许本次');
  assert.equal(text(doc, '#p1-opt-conv'), '是，在本次对话中允许');
  assert.equal(text(doc, '#p1-opt-rule'), '是，在此对话中始终允许‘git status’');
  assert.equal(text(doc, '#p1-opt-dyn'), 'Settings');
  assert.equal(doc.querySelector('[data-testid="inline-permission-deny-note"]').getAttribute('placeholder'), '告诉智能体接下来该怎么做...');
  assert.equal(text(doc, '[data-testid="inline-permission-add-note"]'), '附备注拒绝');
  assert.equal(text(doc, '#p1-allow-conv'), '本对话内允许');
  assert.equal(text(doc, '#p1-allow-all'), '始终允许');
  assert.equal(text(doc, '#p1-err'), 'Delete');
  assert.equal(text(doc, '#p2-app'), 'Settings');
  assert.equal(text(doc, '#p2-verbatim'), 'Allow running this command?');
  dom.window.close();
});

test('2.34 composer banner, older messages, computer permissions, agents pane, deadlines and image strip protections work', () => {
  const dom = mount(`<div data-testid="input-box-notification-card">
    <span class="whitespace-normal" id="send-imm-title"></span>
    <div class="flex flex-col gap-2" id="send-imm-body">Instead of queueing, try asking the agent to do something after the current task.</div>
  </div>
  <div data-testid="load-more-status-pill">
    <button id="lm-1"><span>Loading older messages…</span></button>
    <button id="lm-2"><span>No messages in last 20 steps · Load more</span></button>
    <button id="lm-aria" aria-label="Load older messages, showing 10 of 50">Load older messages</button>
  </div>
  <div data-testid="computer-permissions-card">
    <span data-testid="computer-permissions-badge-a" data-state="granted" id="cp-ok">Allowed ✓</span>
    <span data-testid="computer-permissions-badge-b" data-state="missing" id="cp-miss">Missing</span>
    <span data-testid="computer-permissions-badge-c" data-state="waiting" id="cp-wait">Waiting…</span>
    <span data-testid="computer-permissions-badge-d" data-state="relaunch" id="cp-rel">Needs relaunch</span>
    <button data-testid="computer-permissions-open-accessibility" aria-label="Open Accessibility settings" id="cp-btn">Open System Settings ↗</button>
    <span role="status" id="cp-relaunch">Relaunch Antigravity to finish Screen Recording.</span>
    <span role="status" id="cp-needs">Antigravity needs both to use your computer.</span>
    <span role="status" id="cp-guide"></span>
  </div>
  <div data-agy-agents-pane="">
    <div data-agy-screen-locked="" id="ag-lock">Screen locked: agents can't use this Mac until you unlock it</div>
    <div data-agy-empty-working="" id="ag-work">2 agents working, live preview unavailable</div>
    <span data-agy-chip="computer:status" id="ag-chip"><span class="dot"></span><svg></svg></span>
    <span data-agy-chip="computer:agent-1" id="ag-other"><span class="dot"></span>Settings</span>
  </div>
  <span data-testid="task-deadline-remaining" id="dl-1">2h 15m left</span>
  <div data-testid="idle-status-text" id="dl-2"><span>Waiting for timer · 5m left</span></div>
  <div data-testid="automation-schedule-value"><span class="font-semibold" id="auto-wk">Weekdays</span></div>
  <a class="text-link"><span class="sr-only select-none" data-find-ignore="true" id="ext-sr"> (opens in external browser)</span></a>
  <div class="pdf-sdk-root jetski-pdf-viewer-host"><div id="pdf-err">Failed to load page 3: Unknown error</div></div>
  <span data-testid="code-gutter-diff" title="Line 12 → 15" id="diff-g"></span>
  <button data-testid="terminal-selection-popup-side-question-button" id="term-sq"><span>Side Question</span></button>
  <div role="dialog">
    <div data-testid="image-strip-viewer-caption" id="img-cap">1 / 3 · Settings</div>
    <button data-testid="image-strip-viewer-thumbnail" aria-label="Settings" id="img-thumb"></button>
  </div>
  <button data-testid="coordinator-worker-stop" aria-label="Stop Settings" id="cw-stop"></button>
  <div data-testid="planner-response-debug-error" id="dbg-err">Settings</div>`);
  const doc = dom.window.document;
  const titleSpan = doc.querySelector('#send-imm-title');
  const linkWrap = doc.createElement('span');
  linkWrap.className = 'whitespace-nowrap';
  const linkBtn = doc.createElement('button');
  linkBtn.textContent = 'settings';
  linkWrap.append(linkBtn, doc.createTextNode('.'));
  titleSpan.append(doc.createTextNode('Messages now send immediately. Configure in'), doc.createTextNode(' '), linkWrap);

  const guide = doc.querySelector('#cp-guide');
  const s1 = doc.createElement('strong'); s1.textContent = 'Antigravity';
  const s2 = doc.createElement('strong'); s2.textContent = 'Antigravity';
  const s3 = doc.createElement('strong'); s3.textContent = '–';
  guide.append(
    doc.createTextNode('In System Settings, turn on '),
    s1,
    doc.createTextNode(". If it isn't in the list, drag it in from the small window next to System Settings."),
    doc.createTextNode(' '),
    doc.createTextNode('Already on? Select '),
    s2,
    doc.createTextNode(', click '),
    s3,
    doc.createTextNode(', then'),
    doc.createTextNode(' '),
    doc.createTextNode('drag it back in from the small window.'),
  );

  const chip = doc.querySelector('#ag-chip');
  chip.append(doc.createTextNode('Computer'), doc.createTextNode(' · Live preview unavailable · not installed'));

  dom.window.__AGY_ZH_RUNTIME__.translate(doc.body);

  assert.equal(titleSpan.textContent, '消息现在会立即发送。前往 设置.');
  assert.equal(text(doc, '#send-imm-body'), '除了排队外，您也可以直接让智能体在当前任务完成后再执行某项操作。');
  assert.equal(text(doc, '#lm-1'), '正在加载更早的消息…');
  assert.equal(text(doc, '#lm-2'), '最近 20 步中没有消息 · 加载更多');
  assert.equal(doc.querySelector('#lm-aria').getAttribute('aria-label'), '加载更早的消息，当前显示 10/50');
  assert.equal(text(doc, '#cp-ok'), '已允许 ✓');
  assert.equal(text(doc, '#cp-miss'), '未授予');
  assert.equal(text(doc, '#cp-wait'), '等待中…');
  assert.equal(text(doc, '#cp-rel'), '需要重启');
  assert.equal(text(doc, '#cp-btn'), '打开系统设置 ↗');
  assert.equal(doc.querySelector('#cp-btn').getAttribute('aria-label'), '打开辅助功能设置');
  assert.equal(text(doc, '#cp-relaunch'), '重新启动 Antigravity 以完成录屏权限生效。');
  assert.equal(text(doc, '#cp-needs'), 'Antigravity需要辅助功能与录屏权限才能使用您的电脑。');
  assert.equal(guide.textContent, '在“系统设置”中开启 Antigravity。如果它不在列表中，请将其从系统设置旁的小窗口拖入。已经开启？请选中 Antigravity，点击 –，然后再从旁边的小窗口重新拖入。');
  assert.equal(text(doc, '#ag-lock'), '屏幕已锁定：在您解锁之前，智能体无法使用此 Mac');
  assert.equal(text(doc, '#ag-work'), '2 个智能体正在工作，实时预览暂不可用');
  assert.equal(chip.textContent, '电脑 · 实时预览暂不可用 · 未安装');
  assert.equal(text(doc, '#ag-other'), 'Settings');
  assert.equal(text(doc, '#dl-1'), '剩余 2 小时 15 分钟');
  assert.equal(text(doc, '#dl-2'), '等待计时器 · 剩余 5m');
  assert.equal(text(doc, '#auto-wk'), '工作日');
  assert.equal(text(doc, '#ext-sr'), ' （在外部浏览器中打开）');
  assert.equal(text(doc, '#pdf-err'), '第 3 页加载失败：未知错误');
  assert.equal(doc.querySelector('#diff-g').getAttribute('title'), '第 12 行 → 第 15 行');
  assert.equal(text(doc, '#term-sq'), '附加问题');
  assert.equal(text(doc, '#img-cap'), '1 / 3 · Settings');
  assert.equal(doc.querySelector('#img-thumb').getAttribute('aria-label'), 'Settings');
  assert.equal(doc.querySelector('#cw-stop').getAttribute('aria-label'), 'Stop Settings');
  assert.equal(text(doc, '#dbg-err'), 'Settings');
  dom.window.close();
});
