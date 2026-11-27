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
function setNodes(element, ...parts) {
  element.textContent = '';
  for (const part of parts) {
    element.append(typeof part === 'string' ? element.ownerDocument.createTextNode(part) : part);
  }
}
const retranslate = dom => dom.window.__AGY_ZH_RUNTIME__.translate(dom.window.document.body);

test('2.36 团队聊天表情回应、回复数与话题按钮翻译固定文案并保留动态内容', () => {
  const dom = mount(`<div data-session-message-id="m1">
      <span data-testid="session-speaker-label" id="sp-you">You</span>
      <span data-testid="session-speaker-label" id="sp-self">Alice (You)</span>
      <span data-testid="session-speaker-label" id="sp-former">Former user</span>
      <span data-testid="session-speaker-label" id="sp-agent">Researcher</span>
      <div data-testid="teammate-message-bubble">
        <div data-testid="teammate-message-content" id="body-a">Reply in thread</div>
        <div data-testid="teammate-message-content" id="body-b">1 reply</div>
        <div data-testid="session-message-fyi-badge" id="fyi" title="Sent as a quiet FYI (delivered on next turn without waking agent)"><span id="fyi-text">FYI</span></div>
        <div class="flex items-center gap-1">
          <button data-testid="user-reaction" id="r-remove-count" aria-label="thumbs up (3), click to remove your reaction"><span id="r-emoji">👍</span><span>3</span></button>
          <button data-testid="user-reaction" id="r-remove" aria-label="Remove heart reaction"></button>
          <span role="img" data-testid="user-reaction" id="r-you" aria-label="You reacted with eyes"></span>
          <span role="img" data-testid="agent-reaction" id="r-agent" aria-label="Researcher reacted with thumbs down"></span>
          <span role="img" data-testid="session-reaction" id="r-plain" aria-label="eyes"></span>
          <span role="img" data-testid="session-reaction" id="r-count" aria-label="heart (4)"></span>
          <span role="img" data-testid="session-reaction" id="r-emoji-count" aria-label="🚀 (2)"></span>
        </div>
        <button data-testid="session-reply-count" data-message-id="m1"><svg></svg><span id="rc-one">1 reply</span></button>
        <button data-testid="session-reply-count" data-message-id="m2"><svg></svg><span id="rc-many">12 replies</span></button>
        <span id="rc-outside">12 replies</span>
      </div>
      <div data-testid="session-message-hover-actions">
        <button data-testid="reaction-picker-trigger" id="pick" aria-label="Add Reaction"></button>
        <button data-testid="session-reply-in-thread" id="reply-btn" aria-label="Reply in thread to Alice"></button>
        <button data-testid="session-open-trajectory" id="open-btn" aria-label="Open conversation"></button>
      </div>
    </div>
    <div aria-label="Add reaction" id="picker-popup">
      <button data-reaction="thumbs_up" id="pick-up" aria-label="thumbs up">👍</button>
      <button data-reaction="heart" id="pick-heart" aria-label="heart">❤️</button>
    </div>
    <div role="tooltip" id="tip-reply">Reply in thread</div>
    <div role="tooltip" id="tip-open">Open conversation</div>
    <div data-testid="context-menu-popup"><div role="menuitem" id="cm-reply">Reply in Thread</div><div role="menuitem" id="cm-copy">Copy</div></div>
    <span id="unrelated">Reply in thread</span>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#sp-you'), '你');
  assert.equal(text(doc, '#sp-self'), 'Alice（你）');
  assert.equal(text(doc, '#sp-former'), '已离开的用户');
  assert.equal(text(doc, '#sp-agent'), 'Researcher');
  assert.equal(text(doc, '#body-a'), 'Reply in thread');
  assert.equal(text(doc, '#body-b'), '1 reply');
  assert.equal(text(doc, '#fyi-text'), '供参考');
  assert.equal(attribute(doc, '#fyi', 'title'), '以静默知会方式发送（在下一轮对话时送达，不会唤醒智能体）');
  assert.equal(attribute(doc, '#r-remove-count', 'aria-label'), '点赞（3），点击撤销你的回应');
  assert.equal(attribute(doc, '#r-remove', 'aria-label'), '撤销爱心回应');
  assert.equal(attribute(doc, '#r-you', 'aria-label'), '你回应了眼睛');
  assert.equal(attribute(doc, '#r-agent', 'aria-label'), 'Researcher 回应了点踩');
  assert.equal(attribute(doc, '#r-plain', 'aria-label'), '眼睛');
  assert.equal(attribute(doc, '#r-count', 'aria-label'), '爱心（4）');
  assert.equal(attribute(doc, '#r-emoji-count', 'aria-label'), '🚀（2）');
  assert.equal(text(doc, '#r-emoji'), '👍');
  assert.equal(text(doc, '#rc-one'), '1 条回复');
  assert.equal(text(doc, '#rc-many'), '12 条回复');
  assert.equal(text(doc, '#rc-outside'), '12 replies');
  assert.equal(attribute(doc, '#pick', 'aria-label'), '添加回应');
  assert.equal(attribute(doc, '#picker-popup', 'aria-label'), '添加回应');
  assert.equal(attribute(doc, '#pick-up', 'aria-label'), '点赞');
  assert.equal(attribute(doc, '#pick-heart', 'aria-label'), '爱心');
  assert.equal(attribute(doc, '#reply-btn', 'aria-label'), '在话题中回复 Alice');
  assert.equal(attribute(doc, '#open-btn', 'aria-label'), '打开会话');
  assert.equal(text(doc, '#tip-reply'), '在话题中回复');
  assert.equal(text(doc, '#tip-open'), '打开会话');
  assert.equal(text(doc, '#cm-reply'), '在话题中回复');
  assert.equal(text(doc, '#cm-copy'), '复制');
  assert.equal(text(doc, '#unrelated'), 'Reply in thread');
  dom.window.close();
});

test('2.36 团队聊天链接预览卡片、胶囊与悬浮预览保留标题并翻译固定标签', () => {
  const dom = mount(`<div data-testid="session-reference-strip">
      <div data-testid="session-ref-card" data-ref-kind="thread">
        <button data-testid="session-ref-card-trigger" id="card-trigger" aria-label="Open thread: Plan review"><span>
          <span data-testid="session-ref-badge" id="badge-thread">THREAD</span>
          <span data-testid="session-ref-title" id="title-fallback">Thread 7f3a9c1e2b</span>
        </span></button>
        <button data-testid="session-ref-copy-link" id="copy-link" aria-label="Copy link to Plan review">Copy link</button>
        <button data-testid="session-ref-open" id="open-thread" aria-label="Open thread Plan review"><span id="open-label">Open thread</span></button>
      </div>
      <div data-testid="session-ref-card" data-ref-kind="session">
        <span data-testid="session-ref-badge" id="badge-topic">TOPIC</span>
        <span data-testid="session-ref-badge" id="badge-task">TASK</span>
        <span data-testid="session-ref-title" id="title-topic">Topic 8c2d41a7e9</span>
        <span data-testid="session-ref-title" id="title-real-thread">Thread migration notes</span>
        <span data-testid="session-ref-title" id="title-real-topic">Topic planning</span>
        <button data-testid="session-ref-copy-link" id="copied-link" aria-label="Copied link to Plan review">Copied</button>
        <button data-testid="session-ref-open" id="open-topic"><span id="open-topic-label">Open</span></button>
      </div>
      <button data-testid="session-ref-pill" id="pill" aria-label="Open: Planning"><span class="inline-flex items-baseline gap-1">
        <span class="text-sm font-medium uppercase tracking-wide text-muted-foreground" id="pill-badge">THREAD</span>
        <span class="max-w-52 truncate font-medium text-foreground" id="pill-title">Thread 9d41b7c2e0</span>
        <span class="text-sm text-muted-foreground" id="pill-meta-one"></span>
        <span class="text-sm text-muted-foreground" id="pill-meta-many"></span>
      </span></button>
      <button data-testid="session-ref-toggle-previews" id="toggle-show"><span></span>Show link previews</button>
      <button data-testid="session-ref-toggle-previews" id="toggle-hide"><span></span>Hide link previews</button>
    </div>
    <div data-testid="session-ref-hover-popover">
      <div class="flex items-center justify-between gap-2 border-b border-border pb-1.5"><span class="truncate font-medium text-foreground" id="hover-context">Group chat · Thread</span></div>
      <div data-testid="session-ref-hover-loading"><svg></svg><span id="hover-loading">Loading preview…</span></div>
      <div class="flex items-center justify-between gap-2 border-t border-border pt-1.5">
        <span class="truncate text-sm text-muted-foreground" id="hover-meta-reply">3 replies</span>
        <span class="truncate text-sm text-muted-foreground" id="hover-meta-agent">agent-7</span>
        <button data-testid="session-ref-hover-copy" id="hover-copy" aria-label="Copy link to Plan review">Copy link</button>
        <button data-testid="session-ref-hover-open" id="hover-open" aria-label="Open thread Plan review"><span id="hover-open-label">Open thread</span></button>
      </div>
    </div>
    <div data-testid="session-ref-hover-popover"><div><span class="truncate font-medium text-foreground" id="hover-dm">DM · Thread</span></div></div>`);
  const doc = dom.window.document;
  setNodes(doc.querySelector('#pill-meta-one'), '· ', '1 reply');
  setNodes(doc.querySelector('#pill-meta-many'), '· ', '5 replies');
  retranslate(dom);
  assert.equal(text(doc, '#badge-thread'), '话题');
  assert.equal(text(doc, '#badge-topic'), '主题');
  assert.equal(text(doc, '#badge-task'), 'TASK');
  assert.equal(text(doc, '#title-fallback'), '话题 7f3a9c1e2b');
  assert.equal(text(doc, '#title-topic'), '主题 8c2d41a7e9');
  assert.equal(text(doc, '#title-real-thread'), 'Thread migration notes');
  assert.equal(text(doc, '#title-real-topic'), 'Topic planning');
  assert.equal(attribute(doc, '#card-trigger', 'aria-label'), '打开话题：Plan review');
  assert.equal(attribute(doc, '#copy-link', 'aria-label'), '复制 Plan review 的链接');
  assert.equal(attribute(doc, '#copied-link', 'aria-label'), '已复制 Plan review 的链接');
  assert.equal(text(doc, '#copy-link'), '复制链接');
  assert.equal(text(doc, '#copied-link'), '已复制');
  assert.equal(text(doc, '#open-label'), '打开话题');
  assert.equal(attribute(doc, '#open-thread', 'aria-label'), '打开话题 Plan review');
  assert.equal(text(doc, '#open-topic-label'), '打开');
  assert.equal(attribute(doc, '#pill', 'aria-label'), '打开：Planning');
  assert.equal(text(doc, '#pill-badge'), '话题');
  assert.equal(text(doc, '#pill-title'), '话题 9d41b7c2e0');
  assert.equal(text(doc, '#pill-meta-one'), '· 1 条回复');
  assert.equal(text(doc, '#pill-meta-many'), '· 5 条回复');
  assert.equal(doc.querySelector('#toggle-show').textContent, '显示链接预览');
  assert.equal(doc.querySelector('#toggle-hide').textContent, '隐藏链接预览');
  assert.equal(text(doc, '#hover-context'), '群聊 · 话题');
  assert.equal(text(doc, '#hover-dm'), '私信 · 话题');
  assert.equal(text(doc, '#hover-loading'), '正在加载预览…');
  assert.equal(text(doc, '#hover-meta-reply'), '3 条回复');
  assert.equal(text(doc, '#hover-meta-agent'), 'agent-7');
  assert.equal(attribute(doc, '#hover-copy', 'aria-label'), '复制 Plan review 的链接');
  assert.equal(text(doc, '#hover-open-label'), '打开话题');
  dom.window.close();
});

test('2.36 团队聊天消息内搜索拼接文案、状态与话题徽标保留搜索词和消息摘要', () => {
  const dom = mount(`<div data-testid="agent-remote-session-search">
      <input data-testid="agent-remote-session-search-input" id="s-input" role="searchbox" aria-label="Search messages in this chat" placeholder="Search messages…" value="Search messages…" />
      <button data-testid="agent-remote-session-search-clear" id="s-clear" aria-label="Clear search"></button>
      <button data-testid="agent-remote-session-search-count" id="c-none" title="Hide matching messages list">No matches</button>
      <button data-testid="agent-remote-session-search-count" id="c-failed">Search failed</button>
      <button data-testid="agent-remote-session-search-count" id="c-one" title="Show matching messages list">1 match</button>
      <button data-testid="agent-remote-session-search-count" id="c-many">20+ matches</button>
      <button data-testid="agent-remote-session-search-count" id="c-zero">0+ matches</button>
      <button data-testid="agent-remote-session-search-count" id="c-index">3 / 20+</button>
      <button id="s-prev" aria-label="Previous match"></button>
      <button id="s-close" aria-label="Close search"></button>
      <div data-testid="agent-remote-session-search-older-banner">
        <div class="flex items-center justify-between gap-2"><span id="older-many"></span><span id="older-one"></span>
          <button data-testid="agent-remote-session-search-load-older" id="load-older">Load older</button>
          <button data-testid="agent-remote-session-search-load-older" id="load-older-busy">Loading…</button></div>
        <span role="alert" id="older-error">Network error</span>
      </div>
      <div data-testid="agent-remote-session-search-results">
        <div data-testid="agent-remote-session-search-loading"><svg></svg><span id="r-loading">Searching messages…</span></div>
        <div data-testid="agent-remote-session-search-page-filtered" id="r-filtered">No matches on this page.</div>
        <ul aria-label="Search results" id="r-list">
          <li><button data-testid="agent-remote-session-search-result">
            <span class="truncate font-medium text-foreground" id="r-sender">You</span>
            <span data-testid="agent-remote-session-search-thread-badge" id="badge-reply" title="Thread reply"><span class="truncate" id="badge-reply-text">In thread</span></span>
            <span data-testid="agent-remote-session-search-thread-badge" id="badge-root" title="Thread: Weekly sync"><span class="truncate" id="badge-root-text">In thread</span></span>
            <p id="r-snippet">Load more results</p>
          </button></li>
        </ul>
        <button data-testid="agent-remote-session-search-load-more" id="more">Load more results</button>
        <button data-testid="agent-remote-session-search-load-more" id="more-busy">Loading more results…</button>
        <div data-testid="agent-remote-session-search-empty" id="empty-plain"></div>
        <div data-testid="agent-remote-session-search-empty" id="empty-loaded"></div>
      </div>
    </div>
    <div role="tooltip" id="tip-prev">Previous (older) match (Shift+Enter)</div>
    <div role="tooltip" id="tip-next">Next (newer) match (Enter)</div>
    <div role="tooltip" id="tip-close">Close search (Esc)</div>`);
  const doc = dom.window.document;
  setNodes(doc.querySelector('#older-many'), 'Searching ', '48', ' loaded', ' ', 'messages', ' — older history available');
  setNodes(doc.querySelector('#older-one'), 'Searching ', '1', ' loaded', ' ', 'message', ' — older history available');
  setNodes(doc.querySelector('#empty-plain'), 'No messages matching “', 'Open parent', '”', '.');
  setNodes(doc.querySelector('#empty-loaded'), 'No messages matching “', 'a “b” c', '”', ' in loaded messages.');
  retranslate(dom);
  assert.equal(attribute(doc, '#s-input', 'aria-label'), '在此聊天中搜索消息');
  assert.equal(attribute(doc, '#s-input', 'placeholder'), '搜索消息…');
  assert.equal(doc.querySelector('#s-input').value, 'Search messages…');
  assert.equal(attribute(doc, '#s-clear', 'aria-label'), '清除搜索');
  assert.equal(text(doc, '#c-none'), '无匹配项');
  assert.equal(attribute(doc, '#c-none', 'title'), '隐藏匹配的消息列表');
  assert.equal(text(doc, '#c-failed'), '搜索失败');
  assert.equal(text(doc, '#c-one'), '1 个匹配项');
  assert.equal(attribute(doc, '#c-one', 'title'), '显示匹配的消息列表');
  assert.equal(text(doc, '#c-many'), '20+ 个匹配项');
  assert.equal(text(doc, '#c-zero'), '0+ 个匹配项');
  assert.equal(text(doc, '#c-index'), '3 / 20+');
  assert.equal(attribute(doc, '#s-prev', 'aria-label'), '上一个匹配项');
  assert.equal(attribute(doc, '#s-close', 'aria-label'), '关闭搜索');
  assert.equal(text(doc, '#tip-prev'), '上一个匹配项（较早） (Shift+Enter)');
  assert.equal(text(doc, '#tip-next'), '下一个匹配项（较新） (Enter)');
  assert.equal(text(doc, '#tip-close'), '关闭搜索 (Esc)');
  assert.equal(text(doc, '#older-many'), '正在搜索已加载的 48 条消息，还有更早的历史记录');
  assert.equal(text(doc, '#older-one'), '正在搜索已加载的 1 条消息，还有更早的历史记录');
  assert.equal(text(doc, '#older-error'), 'Network error');
  assert.equal(text(doc, '#load-older'), '加载更早的消息');
  assert.equal(text(doc, '#load-older-busy'), '正在加载…');
  assert.equal(text(doc, '#r-loading'), '正在搜索消息…');
  assert.equal(text(doc, '#r-filtered'), '此页没有匹配项。');
  assert.equal(attribute(doc, '#r-list', 'aria-label'), '搜索结果');
  assert.equal(text(doc, '#r-sender'), 'You');
  assert.equal(attribute(doc, '#badge-reply', 'title'), '话题回复');
  assert.equal(text(doc, '#badge-reply-text'), '话题中');
  assert.equal(attribute(doc, '#badge-root', 'title'), '话题：Weekly sync');
  assert.equal(text(doc, '#badge-root-text'), 'In thread');
  assert.equal(text(doc, '#r-snippet'), 'Load more results');
  assert.equal(text(doc, '#more'), '加载更多结果');
  assert.equal(text(doc, '#more-busy'), '正在加载更多结果…');
  assert.equal(text(doc, '#empty-plain'), '没有匹配“Open parent”的消息。');
  assert.equal(text(doc, '#empty-loaded'), '已加载的消息中没有匹配“a “b” c”的内容。');
  dom.window.close();
});

test('2.36 协调者新增图标、播报区与 Agents 侧栏管理菜单翻译固定标签并保留智能体名称', () => {
  const dom = mount(`<div role="radiogroup" aria-label="Icon">
      <button data-testid="coordinator-icon-option-notifications" id="icon-alert" role="radio" aria-label="Alert"></button>
      <button data-testid="coordinator-icon-option-description" id="icon-doc" role="radio" aria-label="Document"></button>
      <button data-testid="coordinator-icon-option-deployed_code" id="icon-pkg" role="radio" aria-label="Package"></button>
    </div>
    <div id="a11y-live-announcer"><div id="a11y-live-announcer-polite" aria-live="polite">Searching older messages</div><div id="a11y-live-announcer-assertive" aria-live="assertive">Link copied to clipboard</div></div>
    <div id="other-live">Loading messages</div>
    <div data-testid="new-agent-menu" role="menu">
      <div role="menuitem" data-testid="new-agent-personal-option"><span data-icon=""></span>New Personal Agent</div>
      <div role="menuitem" data-testid="new-agent-team-option"><span data-icon=""></span>New Team Agent</div>
    </div>
    <div role="menu" id="agents-menu">
      <div data-testid="agents-visibility-search"><input id="ag-search" placeholder="Filter agents…" aria-label="Filter agents…" /></div>
      <div data-testid="agents-visibility-search"><input id="ag-search-id" placeholder="Search by name or identity…" aria-label="Filter agents" /></div>
      <div id="ag-group">Show in Sidebar (3/5)</div>
      <div id="ag-group-plain">Show in Sidebar</div>
      <div role="menuitemcheckbox" data-testid="sidebar-agents-show-item"><span title="Non-admin (a@b.c)" class="flex min-w-0 flex-col">
        <span class="flex min-w-0 items-center gap-1.5"><span class="truncate" id="ag-name">Non-admin</span><span class="shrink-0 text-sm text-muted-foreground" id="ag-tag">Non-admin</span></span></span></div>
      <div role="menuitem" data-testid="agents-hide-non-admin-btn" id="ag-hide"><span data-icon=""></span></div>
      <div role="menuitem" data-testid="agents-show-all-btn" id="ag-show"><span data-icon=""></span></div>
    </div>
    <button data-testid="coordinators-more-button" id="ag-more" aria-label="Agents Options"></button>
    <div data-testid="subagent-group-title"><span class="agy-hover-label text-sm opacity-50 font-medium select-none" id="sg-cancel">Cancelled</span></div>
    <div data-testid="subagent-group-title"><span class="agy-hover-label text-sm opacity-50 font-medium select-none" id="sg-done">Completed</span></div>
    <span id="sg-outside">Cancelled</span>`);
  const doc = dom.window.document;
  setNodes(doc.querySelector('#ag-hide'), doc.querySelector('#ag-hide > span'), 'Hide non-admin (', '2', ')');
  setNodes(doc.querySelector('#ag-show'), doc.querySelector('#ag-show > span'), 'Show all (', '4', ' hidden)');
  retranslate(dom);
  doc.querySelector('#a11y-live-announcer-polite').textContent = 'No visible messages in last 20 steps. Activate Load older messages to continue.\u00a0';
  doc.querySelector('#a11y-live-announcer-assertive').textContent = "Couldn't load older messages. Try again.";
  retranslate(dom);
  assert.equal(attribute(doc, '#icon-alert', 'aria-label'), '提醒');
  assert.equal(attribute(doc, '#icon-doc', 'aria-label'), '文档');
  assert.equal(attribute(doc, '#icon-pkg', 'aria-label'), '软件包');
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '最近 20 步中没有可见消息。请触发“加载更早的消息”以继续。\u00a0');
  assert.equal(text(doc, '#a11y-live-announcer-assertive'), '无法加载更早的消息，请重试。');
  assert.equal(text(doc, '#other-live'), 'Loading messages');
  doc.querySelector('#a11y-live-announcer-polite').textContent = 'Skipped npm test';
  doc.querySelector('#a11y-live-announcer-assertive').textContent = 'Sent response: Use Postgres';
  retranslate(dom);
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '已跳过 npm test');
  assert.equal(text(doc, '#a11y-live-announcer-assertive'), '已发送回复：Use Postgres');
  assert.equal(text(doc, '[data-testid="new-agent-personal-option"]'), '新建个人智能体');
  assert.equal(text(doc, '[data-testid="new-agent-team-option"]'), '新建团队智能体');
  assert.equal(attribute(doc, '#ag-search', 'placeholder'), '筛选智能体…');
  assert.equal(attribute(doc, '#ag-search', 'aria-label'), '筛选智能体…');
  assert.equal(attribute(doc, '#ag-search-id', 'placeholder'), '按名称或身份搜索…');
  assert.equal(attribute(doc, '#ag-search-id', 'aria-label'), '筛选智能体');
  assert.equal(text(doc, '#ag-group'), '在侧边栏显示（3/5）');
  assert.equal(text(doc, '#ag-group-plain'), '在侧边栏显示');
  assert.equal(text(doc, '#ag-name'), 'Non-admin');
  assert.equal(text(doc, '#ag-tag'), '非管理员');
  assert.equal(attribute(doc, '[data-testid="sidebar-agents-show-item"] > span', 'title'), 'Non-admin (a@b.c)');
  assert.equal(text(doc, '#ag-hide'), '隐藏非管理员（2）');
  assert.equal(text(doc, '#ag-show'), '全部显示（4 个已隐藏）');
  assert.equal(attribute(doc, '#ag-more', 'aria-label'), '智能体选项');
  assert.equal(text(doc, '#sg-cancel'), '已取消');
  assert.equal(text(doc, '#sg-done'), '已完成');
  assert.equal(text(doc, '#sg-outside'), 'Cancelled');
  dom.window.close();
});

test('2.36 Feeds 入口、筛选、空状态与动态卡片翻译固定文案并保留标题与摘要', () => {
  const dom = mount(`<button data-testid="feeds-button" id="nav" aria-label="Feeds"><span class="flex shrink-0"></span><span class="truncate" id="nav-text">Feeds</span>
      <span class="ml-auto shrink-0" id="nav-badge" title="3 needing your input"><span id="nav-badge-inner" aria-label="3 needing your input">3</span></span></button>
    <div role="tooltip" id="nav-tip">Feeds</div>
    <div data-testid="feeds-view">
      <header><h1 id="feeds-title">Feeds</h1><button id="reset"></button></header>
      <div data-testid="feed">
        <div role="group" aria-label="Filter feed" id="filter">
          <button id="f-all"><span>All</span><span class="text-muted-foreground tabular-nums">4</span></button>
          <button id="f-needs"><span aria-hidden="true"></span><span id="f-needs-label">Needs you</span><span class="text-muted-foreground tabular-nums">1</span></button>
          <button id="f-unread"><span aria-hidden="true"></span><span id="f-unread-label">Unread</span><span class="text-muted-foreground tabular-nums">1</span></button>
          <button id="f-working"><span aria-hidden="true"></span><span id="f-working-label">Working</span><span class="text-muted-foreground tabular-nums">1</span></button>
          <button id="f-earlier"><span aria-hidden="true"></span><span id="f-earlier-label">Earlier</span><span class="text-muted-foreground tabular-nums">1</span></button>
        </div>
        <div data-testid="feed-caught-up">
          <p id="e-title">You're all caught up</p>
          <p id="e-body-one"></p><p id="e-body-many"></p>
          <p id="e-body-nothing">Nothing needs your attention right now. New deliverables, docs, and agent updates will appear here.</p>
          <p id="e-body-handled">Everything here is handled. Switch back to All to see the rest of your stream.</p>
          <button id="e-show-all"></button><button id="e-restore"></button><button id="e-new">New conversation</button>
        </div>
      </div>
    </div>
    <article data-testid="feed-card" data-kind="conversation" data-status="needsYou" aria-label="Show all">
      <div data-testid="feed-card-body">
        <div class="flex items-start gap-3 min-w-0">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 min-w-0"><h3 id="card-title">Untitled conversation</h3></div>
            <div class="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span class="truncate" id="meta-stf"></span><span class="truncate" id="meta-tf"></span><span class="truncate" id="meta-f"></span>
              <span class="truncate" id="meta-s"></span><span class="truncate" id="meta-ws">Scheduled run</span><span class="truncate" id="meta-dyn">Mark done · 2 files</span>
            </div>
          </div>
          <span class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium" id="pill"><span aria-hidden="true" class="h-1.5 w-1.5 rounded-full"></span>Needs you</span>
        </div>
        <p data-testid="feed-card-latest-reply" id="latest-fixed">Needs permission to continue.</p>
        <p data-testid="feed-card-latest-reply" id="latest-error">Run failed: connection refused</p>
        <p data-testid="feed-card-latest-reply" id="latest-ai">Mark done</p>
        <div data-testid="feed-card-working-block"><div data-testid="feed-card-step-progress" id="steps" aria-label="2 of 5 steps done"></div><span data-testid="feed-card-now-doing" id="now-doing"><span class="animate-shimmer-text"><span class="shimmer-text-mask"><span class="shimmer-text-content" id="now-doing-text">Working…</span></span></span></span></div>
        <div data-testid="feed-card-plan" class="pl-11 pt-1"><span class="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-primary"><span id="view-plan">View plan</span></span></div>
        <div class="pl-11 pt-1"><div class="flex items-center gap-3"><div class="min-w-0 flex-1"><div class="truncate text-compact font-medium text-foreground" id="artifact-name">Link</div>
          <div class="truncate text-sm text-muted-foreground" id="artifact-sub-link"></div><div class="truncate text-sm text-muted-foreground" id="artifact-sub-more"></div><div class="truncate text-sm text-muted-foreground" id="artifact-sub-dyn">Artifact notes</div></div></div></div>
        <div data-testid="feed-card-blocker"><button id="opt"><span class="min-w-0 flex-1" id="opt-text">Mark done</span><span aria-hidden="true" id="opt-pick">Pick →</span></button></div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 pl-15 pr-3 pb-3 pt-0.5">
        <button id="b-approve">Approve & proceed</button><button id="b-comment">Comment on plan</button><button id="b-inspect">Inspect</button>
        <button id="b-done">Mark done</button><button id="b-run">Approve & run</button><button id="b-deny">Deny</button><button id="b-review">Review details</button>
        <button id="b-now">Run now</button><button id="b-parent">Parent thread</button><button id="b-respond">Respond</button>
        <button id="b-good">Looks good</button><button id="b-pause">Pause</button><button id="b-opendoc">Open doc</button><button id="b-openlink">Open link</button>
        <span class="ml-auto flex items-center"><button id="b-icon" aria-label="Open linked conversation"></button></span>
      </div>
      <div class="pl-15"><button data-testid="feed-reply-placeholder" id="reply-ph"><span id="reply-ph-text">Reply, or approve with changes…</span><span>↑</span></button>
        <div data-testid="feed-reply"><textarea id="reply-input" placeholder="Steer while it works…" aria-label="Steer while it works…"></textarea></div></div>
      <div data-testid="feed-card-completing-bar"><span class="min-w-0 flex-1 truncate" id="done-label">Marked done</span><span class="min-w-0 flex-1 truncate" id="done-answer"></span><span id="done-running" class="min-w-0 flex-1 truncate"></span></div>
    </article>
    <div role="tooltip" id="tip-linked">Open linked conversation</div>`);
  const doc = dom.window.document;
  setNodes(doc.querySelector('#reset'), 'Reset (', '3', ' cleared)');
  doc.querySelector('#e-body-one').textContent = '1 agent is working quietly in the background. Anything that needs your input will show up here.';
  doc.querySelector('#e-body-many').textContent = '3 agents are working quietly in the background. Anything that needs your input will show up here.';
  setNodes(doc.querySelector('#e-show-all'), 'Show all (', '4', ')');
  setNodes(doc.querySelector('#e-restore'), 'Restore ', '2', ' cleared');
  doc.querySelector('#meta-stf').textContent = 'agy-zh · 1 subagent · 3 tasks · 12 files';
  doc.querySelector('#meta-tf').textContent = '2 tasks · 1 file';
  doc.querySelector('#meta-f').textContent = 'Docs · Plans · 5 files';
  doc.querySelector('#meta-s').textContent = '2 subagents';
  setNodes(doc.querySelector('#artifact-sub-link'), 'Link');
  setNodes(doc.querySelector('#artifact-sub-more'), 'Artifact', ' · +2 more');
  doc.querySelector('#done-answer').textContent = 'Answered: “Use Postgres”';
  doc.querySelector('#done-running').textContent = 'Running “Nightly build” now';
  retranslate(dom);
  assert.equal(text(doc, '#nav-text'), '动态');
  assert.equal(attribute(doc, '#nav', 'aria-label'), '动态');
  assert.equal(attribute(doc, '#nav-badge', 'title'), '3 项需要你的输入');
  assert.equal(attribute(doc, '#nav-badge-inner', 'aria-label'), '3 项需要你的输入');
  assert.equal(text(doc, '#nav-tip'), '动态');
  assert.equal(text(doc, '#feeds-title'), '动态');
  assert.equal(text(doc, '#reset'), '重置（已清除 3 项）');
  assert.equal(attribute(doc, '#filter', 'aria-label'), '筛选动态');
  assert.equal(text(doc, '#f-all'), '全部4');
  assert.equal(text(doc, '#f-needs-label'), '待你处理');
  assert.equal(text(doc, '#f-unread-label'), '未读');
  assert.equal(text(doc, '#f-working-label'), '进行中');
  assert.equal(text(doc, '#f-earlier-label'), '更早');
  assert.equal(text(doc, '#e-title'), '你已全部处理完毕');
  assert.equal(text(doc, '#e-body-one'), '1 个智能体正在后台安静地工作。需要你处理的事项会显示在这里。');
  assert.equal(text(doc, '#e-body-many'), '3 个智能体正在后台安静地工作。需要你处理的事项会显示在这里。');
  assert.equal(text(doc, '#e-body-nothing'), '目前没有需要你关注的事项。新的交付物、文档和智能体更新会显示在这里。');
  assert.equal(text(doc, '#e-body-handled'), '此处的内容都已处理。切换回“全部”可查看其余动态。');
  assert.equal(text(doc, '#e-show-all'), '显示全部（4）');
  assert.equal(text(doc, '#e-restore'), '恢复 2 项已清除内容');
  assert.equal(text(doc, '#e-new'), '新建对话');
  assert.equal(attribute(doc, '[data-testid="feed-card"]', 'aria-label'), 'Show all');
  assert.equal(text(doc, '#card-title'), '未命名会话');
  assert.equal(text(doc, '#meta-stf'), 'agy-zh · 1 个子智能体 · 3 个任务 · 12 个文件');
  assert.equal(text(doc, '#meta-tf'), '2 个任务 · 1 个文件');
  assert.equal(text(doc, '#meta-f'), 'Docs · Plans · 5 个文件');
  assert.equal(text(doc, '#meta-s'), '2 个子智能体');
  assert.equal(text(doc, '#meta-ws'), '定时运行');
  assert.equal(text(doc, '#meta-dyn'), 'Mark done · 2 个文件');
  assert.equal(doc.querySelector('#pill').lastChild.nodeValue, '待你处理');
  assert.equal(text(doc, '#latest-fixed'), '需要权限才能继续。');
  assert.equal(text(doc, '#latest-error'), '运行失败：connection refused');
  assert.equal(text(doc, '#latest-ai'), 'Mark done');
  assert.equal(attribute(doc, '#steps', 'aria-label'), '已完成 2/5 步');
  assert.equal(text(doc, '#now-doing-text'), '正在处理…');
  assert.equal(text(doc, '#view-plan'), '查看计划');
  assert.equal(text(doc, '#artifact-name'), 'Link');
  assert.equal(text(doc, '#artifact-sub-link'), '链接');
  assert.equal(text(doc, '#artifact-sub-more'), '产物 · 另有 2 项');
  assert.equal(text(doc, '#artifact-sub-dyn'), 'Artifact notes');
  assert.equal(text(doc, '#opt-text'), 'Mark done');
  assert.equal(text(doc, '#opt-pick'), '选择 →');
  const buttons = Object.fromEntries([...doc.querySelectorAll('[class~="flex-wrap"] button')].map(button => [button.id, button.textContent]));
  assert.deepEqual(buttons, {
    'b-approve': '批准并继续', 'b-comment': '评论计划', 'b-inspect': '查看', 'b-done': '标记为完成', 'b-run': '批准并运行',
    'b-deny': '拒绝', 'b-review': '查看详情', 'b-now': '立即运行', 'b-parent': '父会话', 'b-respond': '回复',
    'b-good': '没问题', 'b-pause': '暂停', 'b-opendoc': '打开文档', 'b-openlink': '打开链接', 'b-icon': '',
  });
  assert.equal(attribute(doc, '#b-icon', 'aria-label'), '打开关联会话');
  assert.equal(text(doc, '#tip-linked'), '打开关联会话');
  assert.equal(text(doc, '#reply-ph-text'), '回复，或附带修改意见后批准…');
  assert.equal(attribute(doc, '#reply-input', 'placeholder'), '在处理过程中引导…');
  assert.equal(attribute(doc, '#reply-input', 'aria-label'), '在处理过程中引导…');
  assert.equal(text(doc, '#done-label'), '已标记为完成');
  assert.equal(text(doc, '#done-answer'), '已回答：“Use Postgres”');
  assert.equal(text(doc, '#done-running'), '正在运行“Nightly build”');
  dom.window.close();
});

test('2.36 Feeds 详情面板翻译状态、分区标题与来源说明并保留标题和错误内容', () => {
  const dom = mount(`<aside data-testid="feed-details" id="details" aria-label="Details for Release plan">
      <header>
        <div class="flex items-center gap-2"><span class="truncate text-sm text-muted-foreground" id="d-workspace">Cloud trigger</span>
          <span class="ml-auto flex items-center gap-1"><button id="d-open">Open conversation</button><button id="d-parent">Open parent</button>
            <button data-testid="feed-details-expand" id="d-expand" aria-label="Expand panel"></button><button data-testid="feed-details-expand" id="d-collapse" aria-label="Collapse panel"></button>
            <button id="d-close" aria-label="Close details"></button></span></div>
        <h2 id="d-title">Cloud automation</h2>
        <div class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium" id="d-pill">Working</span></div>
      </header>
      <section><h3 id="h-deliverable">Deliverable</h3><button id="d-open-doc">Open doc</button><button id="d-open-plain">Open</button></section>
      <section><h3 id="h-shot">Screenshot</h3>
        <button data-testid="feed-image-preview-trigger" id="shot-btn" aria-label="View Latest screenshot full screen"><div class="overflow-hidden"><div class="border-t bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground" id="shot-caption">Latest screenshot</div></div>
          <span aria-hidden="true"><svg></svg><span id="shot-full">Full screen</span></span></button>
        <button data-testid="feed-image-preview-trigger" id="shot-title-btn" aria-label="View Screenshot for Release plan full screen"></button></section>
      <section><h3 id="h-error">Run error</h3><p class="font-mono" id="d-error-text">Run error</p></section>
      <section><h3 id="h-worker">Subagent worker</h3>
        <p class="text-compact text-secondary-foreground" id="spawn-default"><span class="font-medium text-foreground" id="spawn-default-parent">parent conversation</span></p>
        <p class="text-compact text-secondary-foreground" id="spawn-role"><span class="font-medium text-foreground" id="spawn-role-parent">Release plan</span></p>
        <button id="d-open-parent-conv">Open parent conversation</button></section>
      <section><div class="flex flex-col gap-1.5 rounded-xl border p-3"><div class="flex items-center gap-1.5 text-sm font-medium text-foreground"><span id="callout-wait">Waiting on you</span></div>
        <p class="text-compact text-foreground" id="callout-text">Subagent is blocked and needs your decision.</p>
        <p class="text-compact text-foreground" id="callout-ai">Waiting on you</p></div>
        <div class="flex flex-col gap-1.5 rounded-xl border p-3"><div class="flex items-center gap-1.5 text-sm font-medium text-foreground"><span id="callout-ready">Ready to review</span></div></div></section>
      <section data-testid="feed-details-step-plan"><h3 id="h-steps">Steps</h3></section>
      <footer><button data-testid="feed-details-comment-on-plan" id="d-comment">Comment on plan</button><button id="d-approve">Approve & proceed</button></footer>
    </aside>
    <div data-testid="feed-details-resize-handle" id="resize" role="separator" aria-label="Resize details panel"></div>
    <div role="tooltip" id="tip-split">Back to split view</div><div role="tooltip" id="tip-full">Expand full view</div>`);
  const doc = dom.window.document;
  const spawnDefault = doc.querySelector('#spawn-default');
  const spawnRole = doc.querySelector('#spawn-role');
  const spawnDefaultParent = doc.querySelector('#spawn-default-parent');
  const spawnRoleParent = doc.querySelector('#spawn-role-parent');
  setNodes(spawnDefault, 'Worker', ' spawned from', ' ', spawnDefaultParent, '.');
  setNodes(spawnRole, 'Researcher', ' spawned from', ' ', spawnRoleParent, '.');
  retranslate(dom);
  assert.equal(attribute(doc, '#details', 'aria-label'), 'Release plan 的详情');
  assert.equal(text(doc, '#d-workspace'), '云端触发器');
  assert.equal(text(doc, '#d-open'), '打开会话');
  assert.equal(text(doc, '#d-parent'), '打开父级');
  assert.equal(attribute(doc, '#d-expand', 'aria-label'), '展开面板');
  assert.equal(attribute(doc, '#d-collapse', 'aria-label'), '收起面板');
  assert.equal(attribute(doc, '#d-close', 'aria-label'), '关闭详情');
  assert.equal(text(doc, '#d-title'), '云端自动化任务');
  assert.equal(text(doc, '#d-pill'), '进行中');
  assert.equal(text(doc, '#h-deliverable'), '交付物');
  assert.equal(text(doc, '#d-open-doc'), '打开文档');
  assert.equal(text(doc, '#d-open-plain'), '打开');
  assert.equal(text(doc, '#h-shot'), '屏幕截图');
  assert.equal(text(doc, '#shot-caption'), '最新截图');
  assert.equal(text(doc, '#shot-full'), '全屏');
  assert.equal(attribute(doc, '#shot-btn', 'aria-label'), '全屏查看最新截图');
  assert.equal(attribute(doc, '#shot-title-btn', 'aria-label'), '全屏查看 Release plan 的截图');
  assert.equal(text(doc, '#h-error'), '运行错误');
  assert.equal(text(doc, '#d-error-text'), 'Run error');
  assert.equal(text(doc, '#h-worker'), '子智能体工作者');
  assert.equal(spawnDefault.textContent, '工作者 由以下会话派生：父会话');
  assert.equal(spawnRole.textContent, 'Researcher 由以下会话派生：Release plan');
  assert.equal(text(doc, '#spawn-role-parent'), 'Release plan');
  assert.equal(text(doc, '#d-open-parent-conv'), '打开父会话');
  assert.equal(text(doc, '#callout-wait'), '等待你处理');
  assert.equal(text(doc, '#callout-ready'), '可供审阅');
  assert.equal(text(doc, '#callout-text'), '子智能体已被阻塞，需要你作出决定。');
  assert.equal(text(doc, '#callout-ai'), 'Waiting on you');
  assert.equal(text(doc, '#h-steps'), '步骤');
  assert.equal(text(doc, '#d-comment'), '评论计划');
  assert.equal(text(doc, '#d-approve'), '批准并继续');
  assert.equal(attribute(doc, '#resize', 'aria-label'), '调整详情面板大小');
  assert.equal(text(doc, '#tip-split'), '返回分栏视图');
  assert.equal(text(doc, '#tip-full'), '展开为完整视图');
  dom.window.close();
});

test('2.36 动态流卡片中与固定文案同名的标题、摘要、元信息和产物名保持原文，固定兜底与控件仍翻译', () => {
  const dom = mount(`<button id="control-done">Done</button>
    <article data-testid="feed-card" data-kind="conversation">
      <div data-testid="feed-card-body" role="button">
        <div class="flex items-start gap-3 min-w-0"><div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 min-w-0"><h3 id="title-done">Done</h3><h3 id="title-fallback">Untitled conversation</h3></div>
          <div class="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span class="truncate" id="meta-retry">Retry</span><span class="truncate" id="meta-count">Open · 2 files</span><span class="truncate" id="meta-fallback">Cloud trigger</span>
          </div></div></div>
        <p data-testid="feed-card-latest-reply" id="latest-open">Open</p>
        <p data-testid="feed-card-latest-reply" id="latest-fixed">Document created and ready to review.</p>
        <span data-testid="feed-card-now-doing" id="now-retry"><span class="animate-shimmer-text"><span class="shimmer-text-mask"><span class="shimmer-text-content" id="now-retry-text">Retry</span></span></span></span>
        <div class="pl-11 pt-1"><div class="flex items-center gap-3"><div class="min-w-0 flex-1">
          <div class="truncate text-compact font-medium text-foreground" id="art-name">Done</div>
          <div class="truncate text-sm text-muted-foreground" id="art-detail">Open</div>
          <div class="truncate text-sm text-muted-foreground" id="art-link">Link</div></div></div></div>
      </div>
      <div data-testid="feed-card-blocker"><button id="opt-retry"><span class="min-w-0 flex-1" id="opt-retry-text">Retry</span><span aria-hidden="true" id="opt-pick">Pick →</span></button></div>
    </article>`);
  const doc = dom.window.document;
  retranslate(dom);
  assert.equal(text(doc, '#control-done'), '完成');
  for (const [id, original] of [['title-done', 'Done'], ['meta-retry', 'Retry'], ['latest-open', 'Open'], ['now-retry-text', 'Retry'],
    ['art-name', 'Done'], ['art-detail', 'Open'], ['opt-retry-text', 'Retry']]) {
    assert.equal(text(doc, `#${id}`), original, id);
  }
  assert.equal(text(doc, '#meta-count'), 'Open · 2 个文件');
  assert.equal(text(doc, '#title-fallback'), '未命名会话');
  assert.equal(text(doc, '#meta-fallback'), '云端触发器');
  assert.equal(text(doc, '#latest-fixed'), '文档已创建，可供审阅。');
  assert.equal(text(doc, '#art-link'), '链接');
  assert.equal(text(doc, '#opt-pick'), '选择 →');
  doc.querySelector('#title-done').textContent = 'Cloud automation';
  doc.querySelector('#now-retry-text').textContent = 'Working…';
  retranslate(dom);
  assert.equal(text(doc, '#title-done'), '云端自动化任务');
  assert.equal(text(doc, '#now-retry-text'), '正在处理…');
  dom.window.close();
});

test('2.36 动态详情面板中与固定文案同名的标题、来源、摘要、产物名和步骤保持原文，固定兜底仍翻译', () => {
  const dom = mount(`<div role="dialog"><aside data-testid="feed-details">
      <header><div class="flex items-center gap-2"><span class="flex items-center gap-1 min-w-0 text-sm text-muted-foreground"><span class="truncate" id="d-ws-retry">Retry</span></span>
        <span class="ml-auto"><button id="d-open">Open conversation</button></span></div>
        <h2 id="d-title-done">Done</h2><h2 id="d-title-fallback">Scheduled run</h2></header>
      <section><div class="flex items-center gap-2.5 rounded-xl border bg-muted/30 px-3 py-2.5"><div class="min-w-0 flex-1">
        <div class="truncate text-compact font-medium text-foreground" id="d-art-name">Open</div>
        <div class="truncate text-sm text-muted-foreground" id="d-art-detail">Done</div></div></div></section>
      <section><p class="text-compact text-secondary-foreground" id="d-spawn"><span class="font-medium text-foreground" id="d-spawn-parent">Retry</span></p></section>
      <section><p class="text-compact text-secondary-foreground"><span class="font-medium text-foreground" id="d-spawn-fallback">parent conversation</span></p></section>
      <div class="p-4"><div class="flex flex-col gap-1.5 rounded-xl border p-3"><p class="text-compact text-foreground" id="d-callout-open">Open</p>
        <p class="text-compact text-foreground" id="d-callout-fixed">Published site ready to view.</p>
        <p class="text-compact text-foreground" id="d-callout-error">Run failed: Retry</p></div></div>
      <section data-testid="feed-details-step-plan"><h3 id="d-steps">Steps</h3><ul><li id="d-step-done">Done</li></ul></section>
      <section data-testid="feed-details-plan-content"><button id="d-plan-retry">Retry</button></section>
      <footer><span class="truncate text-sm text-muted-foreground" id="d-footer-name">Open</span><button id="d-comment">Comment on plan</button></footer>
    </aside></div>`);
  const doc = dom.window.document;
  setNodes(doc.querySelector('#d-spawn'), 'Researcher', ' spawned from', ' ', doc.querySelector('#d-spawn-parent'), '.');
  retranslate(dom);
  for (const [id, original] of [['d-ws-retry', 'Retry'], ['d-title-done', 'Done'], ['d-art-name', 'Open'], ['d-art-detail', 'Done'],
    ['d-spawn-parent', 'Retry'], ['d-callout-open', 'Open'], ['d-step-done', 'Done'], ['d-plan-retry', 'Retry'], ['d-footer-name', 'Open']]) {
    assert.equal(text(doc, `#${id}`), original, id);
  }
  assert.equal(text(doc, '#d-open'), '打开会话');
  assert.equal(text(doc, '#d-title-fallback'), '定时运行');
  assert.equal(text(doc, '#d-spawn-fallback'), '父会话');
  assert.equal(text(doc, '#d-callout-fixed'), '站点已发布，可供查看。');
  assert.equal(text(doc, '#d-callout-error'), '运行失败：Retry');
  assert.equal(text(doc, '#d-steps'), '步骤');
  assert.equal(text(doc, '#d-comment'), '评论计划');
  dom.window.close();
});

test('2.36 聊天搜索结果、消息正文、Agents 显示菜单与链接预览中的同名动态文本保持原文', () => {
  const dom = mount(`<button id="control-retry">Retry</button>
    <div data-testid="agent-remote-session-search-results"><ul aria-label="Search results"><li><button data-testid="agent-remote-session-search-result">
      <span class="truncate font-medium text-foreground" id="s-sender">Done</span>
      <span data-testid="agent-remote-session-search-thread-badge" title="Thread: Retry"><span class="truncate" id="s-root">Retry</span></span>
      <p id="s-snippet">Open</p></button></li></ul>
      <div role="alert" data-testid="agent-remote-session-search-error"><span class="min-w-0 truncate" id="s-error">Retry</span><button id="s-retry">Retry</button></div></div>
    <div role="button"><div data-testid="teammate-message-content" id="t-body">Retry</div></div>
    <div role="menu"><div role="menuitemcheckbox" data-testid="sidebar-agents-show-item"><span class="flex min-w-0 flex-col">
      <span class="flex min-w-0 items-center gap-1.5"><span class="truncate" id="a-name">Done</span></span>
      <span class="truncate font-mono text-sm text-muted-foreground" id="a-identity">Open</span></span></div></div>
    <div data-testid="session-ref-card"><button data-testid="session-ref-card-trigger"><span>
      <span data-testid="session-ref-title" id="r-title">Open</span><span class="truncate text-sm text-muted-foreground" id="r-meta">Retry</span></span>
      <span data-testid="session-ref-snippet" id="r-snippet">Done</span></button></div>
    <button data-testid="session-ref-pill"><span class="inline-flex items-baseline gap-1"><span class="max-w-52 truncate font-medium text-foreground" id="p-title">Retry</span></span></button>
    <div role="dialog" data-testid="session-ref-hover-popover"><div class="flex items-center"><span class="truncate font-medium text-foreground" id="h-title">Done</span></div>
      <div data-testid="session-ref-hover-messages"><span class="truncate text-sm font-medium text-foreground" id="h-author">Open</span><p id="h-body">Retry</p></div>
      <p id="h-snippet">Done</p>
      <div class="flex items-center justify-between"><span class="truncate text-sm text-muted-foreground" id="h-meta">Open</span></div></div>`);
  const doc = dom.window.document;
  retranslate(dom);
  assert.equal(text(doc, '#control-retry'), '重试');
  assert.equal(text(doc, '#s-retry'), '重试');
  for (const [id, original] of [['s-sender', 'Done'], ['s-root', 'Retry'], ['s-snippet', 'Open'], ['s-error', 'Retry'], ['t-body', 'Retry'],
    ['a-name', 'Done'], ['a-identity', 'Open'], ['r-title', 'Open'], ['r-meta', 'Retry'], ['r-snippet', 'Done'], ['p-title', 'Retry'],
    ['h-title', 'Done'], ['h-author', 'Open'], ['h-body', 'Retry'], ['h-snippet', 'Done'], ['h-meta', 'Open']]) {
    assert.equal(text(doc, `#${id}`), original, id);
  }
  dom.window.close();
});
