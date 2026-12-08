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
const tip = (id, body) => `<div role="tooltip" id="${id}">${body}</div>`;

function assertTexts(doc, expected) {
  for (const [id, value] of Object.entries(expected)) {
    assert.equal(text(doc, `#${id}`), value, id);
  }
}

test('2.39 聊天与侧栏词库覆盖核心分区词条', () => {
  for (const id of [
    'v239.chat.reaction-name-party-popper', 'v239.chat.menu-copy-message-link',
    'v239.chat.status-latest', 'v239.chat.route-confirm-route',
    'v239.chat.snooze-section-header', 'v239.chat.new-agents-member-badge',
    'v239.chat.side-origin-during-quoted-main-aria', 'v239.chat.automation-id-exists',
  ]) {
    assert.ok(locales.some(record => record.id === id), id);
  }
});

test('2.39 团队聊天表情回应、附件占位、消息操作菜单与发送送达状态', () => {
  const dom = mount(`
    <button type="button" data-reaction="tada" aria-label="party popper" id="r1">🎉</button>
    <button type="button" data-reaction="rocket" aria-label="rocket" id="r2">🚀</button>
    <button type="button" data-reaction="thinking" aria-label="thinking face" id="r3">🤔</button>
    <button type="button" data-reaction="white_check_mark" aria-label="check mark" id="r4">✅</button>
    <button type="button" data-reaction="pray" aria-label="folded hands" id="r5">🙏</button>
    <button type="button" data-testid="session-quick-reaction" data-reaction="thumbs_up" aria-label="thumbs up" title="thumbs up" id="qr1">👍</button>
    <button type="button" data-testid="session-quick-reaction" data-reaction="eyes" aria-label="eyes" title="eyes" id="qr2">👀</button>
    <button type="button" data-testid="session-quick-reaction" data-reaction="heart" aria-label="heart" title="heart" id="qr3">❤️</button>
    <button type="button" data-testid="user-reaction" aria-label="You reacted with party popper" id="ur1">🎉 1</button>
    <button type="button" data-testid="user-reaction" aria-label="You reacted with folded hands" id="ur2">🙏 1</button>
    <div data-testid="session-reaction-details"><div><div><span aria-hidden="true">🎉</span><span class="truncate font-medium" id="rh1">Party popper</span></div></div></div>
    <div data-testid="session-reaction-details"><div><div><span aria-hidden="true">🚀</span><span class="truncate font-medium" id="rh2">Rocket</span></div></div></div>
    <div data-testid="session-reaction-details"><div><div><span aria-hidden="true">🤔</span><span class="truncate font-medium" id="rh3">Thinking face</span></div></div></div>
    <div data-testid="session-reaction-details"><div><div><span aria-hidden="true">✅</span><span class="truncate font-medium" id="rh4">Check mark</span></div></div></div>
    <div data-testid="session-reaction-details"><div><div><span aria-hidden="true">🙏</span><span class="truncate font-medium" id="rh5">Folded hands</span></div></div></div>
    <div data-testid="agent-remote-session-attachment-tombstone"><span id="tomb">Attachment removed</span></div>
    <div data-testid="agent-remote-session-attachment-loading" role="status" aria-label="Loading Image attachment" id="load1"></div>
    <div data-testid="agent-remote-session-attachment-loading" role="status" aria-label="Loading design.png" id="load2"></div>
    <div role="menu" data-testid="session-message-more-actions-menu">
      <div role="menuitem" data-testid="session-message-copy-text" id="m1">Copy text</div>
      <div role="menuitem" data-testid="session-message-copy-link" id="m2">Copy message link</div>
      <div role="menuitem" data-testid="session-copy-thread-link" id="m3">Copy thread link</div>
      <div role="menuitem" data-testid="session-message-quote-reply" id="m4">Quote in reply</div>
      <div role="menuitem" data-testid="session-reply-in-thread" id="m5">Reply in thread</div>
      <div role="menuitem" data-testid="session-open-trajectory" id="m6">Open conversation</div>
    </div>
    <div id="a11y-live-announcer-polite">Message link copied</div>
    <div id="a11y-live-announcer-assertive">Thread link copied</div>
    <span data-testid="session-optimistic-status" data-status="sending" role="img" aria-label="Sending message" title="Sending…" id="opt-send"></span>
    <div data-testid="session-optimistic-status" data-status="failed" role="alert"><span class="inline-flex items-center gap-1"><i aria-hidden="true"></i><span id="opt-fail1">Failed</span></span></div>
    <div data-testid="custom-failed" data-status="failed" role="alert"><span class="inline-flex items-center gap-1"><i aria-hidden="true"></i><span id="opt-fail2">Failed · 503 Unavailable</span></span></div>
    <span data-testid="session-delivery-chip" data-delivery-state="pending" role="img" aria-label="Waiting for agent" title="Waiting for agent" id="del-pend"></span>
    <div data-testid="session-delivery-chip" data-delivery-state="failed" role="alert"><div><span class="inline-flex items-center gap-1"><i></i><span id="del-fail">Not delivered</span></span></div></div>
  `);
  const doc = dom.window.document;
  assert.deepEqual(['#r1', '#r2', '#r3', '#r4', '#r5'].map(s => attr(doc, s, 'aria-label')), ['庆祝', '火箭', '思考', '对勾', '双手合十']);
  assert.deepEqual(['#qr1', '#qr2', '#qr3'].map(s => attr(doc, s, 'title')), ['点赞', '眼睛', '爱心']);
  assert.equal(attr(doc, '#ur1', 'aria-label'), '你回应了庆祝');
  assert.equal(attr(doc, '#ur2', 'aria-label'), '你回应了双手合十');
  assert.deepEqual(['#rh1', '#rh2', '#rh3', '#rh4', '#rh5'].map(s => text(doc, s)), ['庆祝', '火箭', '思考', '对勾', '双手合十']);
  assert.equal(text(doc, '#tomb'), '附件已移除');
  assert.equal(attr(doc, '#load1', 'aria-label'), '正在加载图片附件');
  assert.equal(attr(doc, '#load2', 'aria-label'), '正在加载 design.png');
  assert.deepEqual(['#m1', '#m2', '#m3', '#m4', '#m5', '#m6'].map(s => text(doc, s)),
    ['复制文本', '复制消息链接', '复制话题链接', '引用回复', '在话题中回复', '打开会话']);
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '已复制消息链接');
  assert.equal(text(doc, '#a11y-live-announcer-assertive'), '已复制话题链接');
  assert.equal(attr(doc, '#opt-send', 'aria-label'), '正在发送消息');
  assert.equal(attr(doc, '#opt-send', 'title'), '正在发送…');
  assert.equal(text(doc, '#opt-fail1'), '失败');
  assert.equal(text(doc, '#opt-fail2'), '失败 · 503 Unavailable');
  assert.equal(attr(doc, '#del-pend', 'aria-label'), '正在等待智能体');
  assert.equal(attr(doc, '#del-pend', 'title'), '正在等待智能体');
  assert.equal(text(doc, '#del-fail'), '未送达');
  dom.window.close();
});

test('2.39 会话模型选择器、状态更新折叠栏、关联产物与参与者头像组', () => {
  const dom = mount(`
    <button type="button" data-testid="agent-topics-composer-model-picker" aria-label="Session model: Agent default" id="mp1"></button>
    <button type="button" data-testid="topic-feed-composer-model-picker" aria-label="Session model: Agent default (Gemini 2.5 Pro)" id="mp2"></button>
    <button type="button" data-testid="session-model-picker" aria-label="Session model: Claude Sonnet 4 High" id="mp3"></button>
    ${tip('mpt1', '<div class="text-sm"><span id="mpts1">Session model: Agent default</span></div>')}
    ${tip('mpt2', '<div class="text-sm"><span id="mpts2">Session model: Agent default (Gemini 2.5 Pro)</span></div>')}
    ${tip('mpt3', '<div class="text-sm"><span id="mpts3">Session model: Gemini 2.5 Pro</span></div>')}
    <div role="menu">
      <div role="menuitem" data-testid="agent-topics-composer-model-picker-option-__session_default__"><span class="truncate" id="md1">Agent default</span></div>
      <div role="menuitem" data-testid="topic-feed-composer-model-picker-option-__session_default__"><span class="truncate" id="md2">Agent default (Gemini 2.5 Pro)</span></div>
      <div role="presentation" data-testid="agent-topics-composer-model-picker-loading"><span id="ml">Loading models…</span></div>
      <div role="presentation" data-testid="agent-topics-composer-model-picker-error" id="me">Could not load models: deadline exceeded</div>
    </div>
    <div data-testid="session-status-group">
      <button type="button" data-testid="session-status-group-toggle" aria-label="Expand 1 earlier update" id="sg1">
        <span><span>Status</span><span class="truncate" id="sgt1">1 earlier update</span></span><span id="sga1">Expand</span>
      </button>
      <button type="button" data-testid="session-status-group-toggle" aria-label="Expand 4 earlier updates" id="sg2">
        <span><span>Status</span><span class="truncate" id="sgt2">4 earlier updates</span></span><span id="sga2">Expand</span>
      </button>
      <button type="button" data-testid="session-status-group-toggle" aria-label="Collapse 5 status updates" id="sg3">
        <span><span>Status</span><span class="truncate" id="sgt3">5 status updates</span></span><span id="sga3">Collapse</span>
      </button>
      <button type="button" data-testid="session-status-group-toggle" aria-label="Expand 3 status updates" id="sg4">
        <span><span>Status</span><span class="truncate" id="sgt4">3 status updates</span></span><span>Expand</span>
      </button>
      <div data-testid="session-status-latest"><div><span><span aria-hidden="true"></span><span id="sl">Latest status</span></span></div></div>
    </div>
    <button type="button" data-testid="topic-route-ref-overflow" aria-label="Show 1 more linked artifact" id="la1">+1</button>
    <button type="button" data-testid="agent-topic-ref-overflow" aria-label="Show 3 more linked artifacts" id="la2">+3</button>
    <button type="button" data-testid="topic-route-ref-collapse" aria-label="Show fewer linked artifacts" id="la3">Show less</button>
    <button type="button" data-testid="agent-topic-ref-fold-toggle" aria-label="Fold linked items" title="Fold linked items" id="la4"></button>
    <div data-testid="agent-topic-ref-overflow-popover"><div><span id="lap1">1 more linked artifact</span><button type="button" data-testid="agent-topic-ref-overflow-expand" id="lae1">Show all</button></div></div>
    <div data-testid="agent-topic-ref-overflow-popover"><div><span id="lap2">4 more linked artifacts</span></div></div>
    <span role="group" data-testid="topic-participant-avatars" aria-label="Participants: Alice (you)" id="pg1">
      <span data-testid="topic-participant-avatars-avatar" title="Alice (you)" id="pa1"></span>
    </span>
    <span role="group" data-testid="topic-route-details-1-avatars" aria-label="Participants: Bob, Carol" id="pg2"></span>
  `);
  const doc = dom.window.document;
  assert.equal(attr(doc, '#mp1', 'aria-label'), '会话模型：智能体默认');
  assert.equal(attr(doc, '#mp2', 'aria-label'), '会话模型：智能体默认（Gemini 2.5 Pro）');
  assert.equal(attr(doc, '#mp3', 'aria-label'), '会话模型：Claude Sonnet 4 High');
  assert.equal(text(doc, '#mpts1'), '会话模型：智能体默认');
  assert.equal(text(doc, '#mpts2'), '会话模型：智能体默认（Gemini 2.5 Pro）');
  assert.equal(text(doc, '#mpts3'), '会话模型：Gemini 2.5 Pro');
  assert.equal(text(doc, '#md1'), '智能体默认');
  assert.equal(text(doc, '#md2'), '智能体默认（Gemini 2.5 Pro）');
  assert.equal(text(doc, '#ml'), '正在加载模型…');
  assert.equal(text(doc, '#me'), '无法加载模型：deadline exceeded');
  assert.equal(attr(doc, '#sg1', 'aria-label'), '展开 1 条更早更新');
  assert.equal(text(doc, '#sgt1'), '1 条更早更新');
  assert.equal(text(doc, '#sga1'), '展开');
  assert.equal(attr(doc, '#sg2', 'aria-label'), '展开 4 条更早更新');
  assert.equal(text(doc, '#sgt2'), '4 条更早更新');
  assert.equal(attr(doc, '#sg3', 'aria-label'), '收起 5 条状态更新');
  assert.equal(text(doc, '#sgt3'), '5 条状态更新');
  assert.equal(text(doc, '#sga3'), '收起');
  assert.equal(attr(doc, '#sg4', 'aria-label'), '展开 3 条状态更新');
  assert.equal(text(doc, '#sl'), '最新状态');
  assert.equal(attr(doc, '#la1', 'aria-label'), '再显示 1 个关联产物');
  assert.equal(attr(doc, '#la2', 'aria-label'), '再显示 3 个关联产物');
  assert.equal(attr(doc, '#la3', 'aria-label'), '收起部分关联产物');
  assert.equal(attr(doc, '#la4', 'aria-label'), '折叠关联项');
  assert.equal(attr(doc, '#la4', 'title'), '折叠关联项');
  assert.equal(text(doc, '#lap1'), '还有 1 个关联产物');
  assert.equal(text(doc, '#lap2'), '还有 4 个关联产物');
  assert.equal(text(doc, '#lae1'), '显示全部');
  assert.equal(attr(doc, '#pg1', 'aria-label'), '参与者：Alice（你）');
  assert.equal(attr(doc, '#pa1', 'title'), 'Alice（你）');
  assert.equal(attr(doc, '#pg2', 'aria-label'), '参与者：Bob, Carol');
  dom.window.close();
});

test('2.39 智能话题路由进度、匹配卡片、错误按钮与话题输入框可见性', () => {
  const checkingStates = [
    ['Loading 1 open thread and recent activity...', '正在加载 1 个进行中话题和近期动态…'],
    ['Loading 5 open threads and recent activity...', '正在加载 5 个进行中话题和近期动态…'],
    ['Loading open threads and recent activity...', '正在加载进行中话题和近期动态…'],
    ['Analyzing 2 open threads · 1 workstream...', '正在分析 2 个进行中话题 · 1 条工作流…'],
    ['Analyzing 1 open thread...', '正在分析 1 个进行中话题…'],
    ['Analyzing 3 workstreams...', '正在分析 3 条工作流…'],
    ['Analyzing open threads...', '正在分析进行中话题…'],
    ['Reading recent messages in 2 candidate threads...', '正在读取 2 个候选话题中的近期消息…'],
    ['Reading candidate thread messages...', '正在读取候选话题消息…'],
    ['Ranking 1 candidate thread...', '正在为 1 个候选话题排序…'],
    ['Ranking candidate threads...', '正在为候选话题排序…'],
    ['Checking active workstreams and references...', '正在检查活跃的工作流和关联引用…'],
    ['Checking 4 open threads...', '正在检查 4 个进行中话题…'],
    ['Checking open threads...', '正在检查进行中话题…'],
  ];
  const dom = mount(`
    <div data-testid="topic-live-match-hints">
      <div><span id="lmh">Possible matches in open threads · click to jump directly</span>
        <button type="button" data-testid="topic-live-match-hints-dismiss" aria-label="Dismiss matching open threads" id="lmd"></button></div>
    </div>
    ${tip('lmdt', 'Dismiss matching open threads')}
    ${tip('errdt', 'Dismiss routing error')}
    <div data-testid="topic-route-strip-checking">
      ${checkingStates.map(([src], i) => `<span role="status" data-testid="topic-route-checking-label" id="ck${i}">${src}</span>`).join('')}
      <button type="button" data-testid="topic-route-create-now" id="rcn">Create new now</button>
      <button type="button" data-testid="topic-route-cancel" aria-label="Cancel routing check" id="rcc">Cancel</button>
      <div data-testid="topic-route-shortlist"><span id="rsl">Send to:</span></div>
    </div>
    <div role="alert" data-testid="topic-route-strip-error">
      <button type="button" data-testid="topic-route-retry" id="rr1">Retry send</button>
      <button type="button" data-testid="topic-route-retry" id="rr2">Retry create</button>
      <button type="button" data-testid="topic-route-retry" id="rr3">Retry check</button>
      <button type="button" data-testid="topic-route-create-fallback" id="rcf">Create & open thread</button>
      <button type="button" data-testid="topic-route-strip-error-details-toggle" id="red1">Details</button>
      <button type="button" data-testid="topic-route-strip-error-details-toggle" id="red2">Hide details</button>
      <button type="button" data-testid="topic-route-strip-error-dismiss" aria-label="Dismiss routing error" id="redd"></button>
    </div>
    <div role="region" aria-label="Existing thread match" data-testid="topic-route-strip-match" id="rm">
      <div><div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="inline-flex items-center gap-1 rounded-full" id="rmb"><i></i>Existing thread found</span>
          <span class="text-xs text-muted-foreground" id="rmm1">1 message · just now</span>
          <span class="text-xs text-muted-foreground" id="rmm2">3 messages · 5m ago</span>
          <span class="text-xs text-muted-foreground" id="rmm3">1 message · Dec 8</span>
          <span class="text-xs text-muted-foreground" id="rmm4">2h ago</span>
        </div>
      </div><button type="button" data-testid="topic-route-cancel" aria-label="Cancel routing" id="rmc">×</button></div>
      <button type="button" data-testid="topic-route-confirm-route" id="rmgo">Route to this thread</button>
      <button type="button" data-testid="topic-route-create-instead" id="rmnew">Create new instead</button>
      <button type="button" data-testid="topic-route-details-toggle"><span id="rmdt">Hide details</span></button>
      <dl data-testid="topic-route-details"><dt id="dt1">About</dt><dt id="dt2">People</dt><dt id="dt3">Started</dt></dl>
    </div>
    <div role="region" aria-label="Choose matching thread" data-testid="topic-route-strip-ambiguous" id="ra">
      <span class="inline-flex items-center gap-1 rounded-full" id="rab"><i></i>Multiple matching threads</span>
      <div data-testid="topic-route-row-1">
        <div class="flex flex-wrap items-center gap-2"><span class="text-xs text-muted-foreground" id="ram">4 messages · 2d ago</span></div>
        <button type="button" data-testid="topic-route-details-toggle-1" aria-label="Hide details for Build fix" id="rad1"><span id="radt1">Details</span></button>
        <button type="button" data-testid="topic-route-details-toggle-2" aria-label="Details for Build fix" id="rad2"></button>
        <button type="button" data-testid="topic-route-candidate-1" aria-label="Route here: Build fix" id="rah">Route here</button>
      </div>
      <button type="button" data-testid="topic-route-create-instead" id="ranew">Create new thread instead</button>
    </div>
    <span data-testid="topic-feed-thread-reply-count" title="1 message" id="rc1"><span class="sr-only" id="rcs1">1 message</span></span>
    <span data-testid="topic-feed-thread-reply-count" title="7 messages" id="rc2"><span class="sr-only" id="rcs2">7 messages</span></span>
    <div data-testid="agent-topics-composer"><p data-lexical-placeholder="true" id="atp1">Message Release Bot to start a new thread…</p><p data-lexical-placeholder="true" id="atp2">Thread creation is currently unavailable.</p></div>
    <div data-testid="topic-feed-composer">
      <p data-lexical-placeholder="true" id="tfp1">Start a thread, or ask @Core Team…</p>
      <p data-lexical-placeholder="true" id="tfp2">Start a new thread…</p>
      <span data-testid="topic-feed-composer-audience" title="Everyone in Core Team sees this" id="tfa1"><span class="truncate" id="tfs1">Shared</span></span>
      <span data-testid="topic-feed-composer-audience" title="Everyone in this project sees this" id="tfa2"><span class="truncate" id="tfs2">Private</span></span>
      <span data-testid="topic-feed-composer-audience" title="Only you see this" id="tfa3"></span>
    </div>
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#lmh'), '进行中话题中可能有匹配项 · 点击直接跳转');
  assert.equal(attr(doc, '#lmd', 'aria-label'), '关闭匹配的进行中话题');
  assert.equal(text(doc, '#lmdt'), '关闭匹配的进行中话题');
  assert.equal(text(doc, '#errdt'), '关闭路由错误提示');
  checkingStates.forEach(([, expected], i) => assert.equal(text(doc, `#ck${i}`), expected));
  assert.equal(text(doc, '#rcn'), '立即新建');
  assert.equal(attr(doc, '#rcc', 'aria-label'), '取消路由检查');
  assert.equal(text(doc, '#rsl'), '发送至：');
  assert.deepEqual(['#rr1', '#rr2', '#rr3', '#rcf', '#red1', '#red2'].map(s => text(doc, s)),
    ['重试发送', '重试创建', '重试检查', '创建并打开话题', '详情', '隐藏详情']);
  assert.equal(attr(doc, '#redd', 'aria-label'), '关闭路由错误提示');
  assert.equal(attr(doc, '#rm', 'aria-label'), '匹配到已有话题');
  assert.equal(text(doc, '#rmb'), '找到已有话题');
  assert.deepEqual(['#rmm1', '#rmm2', '#rmm3', '#rmm4'].map(s => text(doc, s)),
    ['1 条消息 · 刚刚', '3 条消息 · 5 分钟前', '1 条消息 · Dec 8', '2 小时前']);
  assert.equal(attr(doc, '#rmc', 'aria-label'), '取消路由');
  assert.equal(text(doc, '#rmgo'), '路由到此话题');
  assert.equal(text(doc, '#rmnew'), '改为新建');
  assert.equal(text(doc, '#rmdt'), '隐藏详情');
  assert.deepEqual(['#dt1', '#dt2', '#dt3'].map(s => text(doc, s)), ['简介', '成员', '发起于']);
  assert.equal(attr(doc, '#ra', 'aria-label'), '选择匹配的话题');
  assert.equal(text(doc, '#rab'), '找到多个匹配话题');
  assert.equal(text(doc, '#ram'), '4 条消息 · 2 天前');
  assert.equal(attr(doc, '#rad1', 'aria-label'), '隐藏 Build fix 的详情');
  assert.equal(text(doc, '#radt1'), '详情');
  assert.equal(attr(doc, '#rad2', 'aria-label'), 'Build fix 的详情');
  assert.equal(attr(doc, '#rah', 'aria-label'), '路由到这里：Build fix');
  assert.equal(text(doc, '#rah'), '路由到这里');
  assert.equal(text(doc, '#ranew'), '改为新建话题');
  assert.equal(attr(doc, '#rc1', 'title'), '1 条消息');
  assert.equal(text(doc, '#rcs1'), '1 条消息');
  assert.equal(attr(doc, '#rc2', 'title'), '7 条消息');
  assert.equal(text(doc, '#rcs2'), '7 条消息');
  assert.equal(text(doc, '#atp1'), '给 Release Bot 发消息以开启新话题…');
  assert.equal(text(doc, '#atp2'), '当前无法创建话题。');
  assert.equal(text(doc, '#tfp1'), '开启新话题，或向 @Core Team 提问…');
  assert.equal(text(doc, '#tfp2'), '开启新话题…');
  assert.equal(text(doc, '#tfs1'), '共享');
  assert.equal(text(doc, '#tfs2'), '私密');
  assert.equal(attr(doc, '#tfa1', 'title'), 'Core Team 中的所有人均可见');
  assert.equal(attr(doc, '#tfa2', 'title'), '此项目中的所有人均可见');
  assert.equal(attr(doc, '#tfa3', 'title'), '仅你可见');
  dom.window.close();
});

test('2.39 侧栏延后 Snooze、智能体积压与提及、新智能体弹层、离线与打开方式', () => {
  const dom = mount(`
    <div role="menu">
      <div role="menuitem" data-testid="conversation-unsnooze-menu-item"><span class="truncate" id="sm1">Wake now</span></div>
      <div role="menuitem" data-testid="conversation-snooze-submenu"><span id="sm2">Snooze</span></div>
      <div role="menuitem" data-testid="open-with-item-vscode"><span class="truncate" id="ow1">VS Code (Not running)</span></div>
    </div>
    <button type="button" data-testid="conversation-snooze-button" aria-label="Snooze conversation" id="sb1"></button>
    <button type="button" data-testid="conversation-unsnooze-button" aria-label="Wake now" id="sb2"></button>
    ${tip('st1', 'Snooze')}${tip('st2', 'Wake now')}
    ${tip('mt1', 'Managed by an automation')}${tip('mt2', 'Managed by a plugin')}
    <div data-testid="section-header" data-section-id="inbox-snoozed" data-title="Snoozed">
      <button type="button"><span class="truncate"><span class="inline-flex items-baseline gap-1.5"><span id="sh1">Snoozed</span> <span class="tabular-nums">2</span></span></span></button>
    </div>
    <div data-testid="section-header" data-section-id="inbox-snoozed" data-title="Snoozed">
      <button type="button"><span class="truncate" id="sh2">Snoozed</span></button>
    </div>
    <div data-testid="sidebar-agent-hover-card-status">
      <span data-testid="sidebar-agent-hover-card-backlog"><i></i><span id="ab1">Automation backlog</span></span>
      <span data-testid="sidebar-agent-hover-card-backlog"><i></i><span id="ab2">Automation backlog (3 queued)</span></span>
      <span class="inline-flex items-center gap-1 text-primary font-medium"><span aria-hidden="true">@</span><span id="am1">Mentioned</span></span>
    </div>
    <div data-testid="sidebar-agent-row-a1">
      <span class="truncate" id="aname">Settings</span>
      <span role="img" aria-label="Automation backlog" data-testid="sidebar-agent-backlog-badge" id="abb"></span>
      <span role="img" aria-label="Unread mention" data-testid="sidebar-agent-mention-badge" id="amb"></span>
    </div>
    <button type="button" data-testid="project-header" aria-label="Repo, Mac Studio, Offline" id="ph">
      <span data-testid="project-header-label"><span data-testid="project-header-name">Repo</span><span data-testid="project-header-offline" id="pho"> · Offline</span></span>
    </button>
    <span data-testid="sidebar-wsl-label" id="wsl">WSL: Ubuntu</span>
    <button type="button" data-testid="new-team-agents-pill" title="1 new agent available" aria-label="1 new agent available" id="np1"><span aria-hidden="true"></span><span id="npc1">${split('1', ' new')}</span></button>
    <button type="button" data-testid="new-team-agents-pill" title="3 new agents available" aria-label="3 new agents available" id="np2"><span aria-hidden="true"></span><span id="npc2">${split('3', ' new')}</span></button>
    <div role="dialog" data-testid="new-team-agents-popover" aria-label="1 new team agent available" id="npop1">
      <span class="text-compact font-medium text-foreground" id="npt1">1 new team agent available</span>
      <span class="text-sm text-muted-foreground" id="npsub">Choose which agents to show in your sidebar.</span>
      <button type="button" data-testid="new-team-agents-close" aria-label="Close new agents popover" id="npclose"></button>
      <div data-testid="new-team-agents-list">
        <div data-testid="new-team-agent-row-bot1">
          <div class="flex min-w-0 flex-1 items-center gap-2"><div class="flex min-w-0 flex-1 flex-col gap-0.5"><div>
            <span class="truncate text-compact font-medium text-foreground" id="agent-settings">Settings</span>
            <span class="shrink-0 rounded-full" id="npmem">Member</span>
          </div></div></div>
          <button type="button" data-testid="new-team-agent-show-bot1" aria-label="Show Ops Bot in sidebar" id="npshow">Show</button>
          <button type="button" data-testid="new-team-agent-hide-bot1" aria-label="Hide Ops Bot from sidebar" id="nphide">Hide</button>
        </div>
        <div data-testid="new-team-agent-row-bot2">
          <div class="flex min-w-0 flex-1 items-center gap-2"><div class="flex min-w-0 flex-1 flex-col gap-0.5"><div>
            <span class="truncate text-compact font-medium text-foreground" id="agent-delete">Delete</span>
            <span class="shrink-0 rounded-full" id="agent-member">Member</span>
          </div></div></div>
        </div>
      </div>
      <button type="button" data-testid="new-team-agents-show-all" id="npsall">${split('Show all (', '2', ')')}</button>
      <button type="button" data-testid="new-team-agents-hide-all" id="nphall">Hide all</button>
    </div>
    <div role="dialog" data-testid="new-team-agents-popover" aria-label="2 new team agents available" id="npop2">
      <span class="text-compact font-medium text-foreground" id="npt2">2 new team agents available</span>
    </div>
    <div id="a11y-live-announcer-polite">Returned conversation to Inbox</div>
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#sm1'), '立即唤醒');
  assert.equal(text(doc, '#sm2'), '延后');
  assert.equal(text(doc, '#ow1'), 'VS Code（未运行）');
  assert.equal(attr(doc, '#sb1', 'aria-label'), '延后会话');
  assert.equal(attr(doc, '#sb2', 'aria-label'), '立即唤醒');
  assert.equal(text(doc, '#st1'), '延后');
  assert.equal(text(doc, '#st2'), '立即唤醒');
  assert.equal(text(doc, '#mt1'), '由自动化任务管理');
  assert.equal(text(doc, '#mt2'), '由插件管理');
  assert.equal(text(doc, '#sh1'), '已延后');
  assert.equal(text(doc, '#sh2'), '已延后');
  assert.equal(text(doc, '#ab1'), '自动化积压');
  assert.equal(text(doc, '#ab2'), '自动化积压（3 queued）');
  assert.equal(text(doc, '#am1'), '被提及');
  assert.equal(text(doc, '#aname'), 'Settings');
  assert.equal(attr(doc, '#abb', 'aria-label'), '自动化积压');
  assert.equal(attr(doc, '#amb', 'aria-label'), '未读提及');
  assert.equal(attr(doc, '#ph', 'aria-label'), 'Repo, Mac Studio, 离线');
  assert.equal(text(doc, '#pho'), ' · 离线');
  assert.equal(text(doc, '#wsl'), 'WSL: Ubuntu');
  assert.equal(attr(doc, '#np1', 'title'), '有 1 个新智能体可用');
  assert.equal(text(doc, '#npc1'), '1 新增');
  assert.equal(attr(doc, '#np2', 'aria-label'), '有 3 个新智能体可用');
  assert.equal(text(doc, '#npc2'), '3 新增');
  assert.equal(attr(doc, '#npop1', 'aria-label'), '有 1 个新团队智能体可用');
  assert.equal(text(doc, '#npt1'), '有 1 个新团队智能体可用');
  assert.equal(attr(doc, '#npop2', 'aria-label'), '有 2 个新团队智能体可用');
  assert.equal(text(doc, '#npt2'), '有 2 个新团队智能体可用');
  assert.equal(text(doc, '#npsub'), '选择要在侧栏中显示的智能体。');
  assert.equal(attr(doc, '#npclose', 'aria-label'), '关闭新智能体弹层');
  assertTexts(doc, { npmem: '成员', 'agent-settings': 'Settings', 'agent-delete': 'Delete', 'agent-member': '成员' });
  assert.equal(attr(doc, '#npshow', 'aria-label'), '在侧栏中显示 Ops Bot');
  assert.equal(attr(doc, '#nphide', 'aria-label'), '从侧栏中隐藏 Ops Bot');
  assert.equal(text(doc, '#npsall'), '全部显示（2）');
  assert.equal(text(doc, '#nphall'), '全部隐藏');
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '已将会话移回收件箱');
  dom.window.close();
});

test('2.39 侧边问题来源、分屏删除原会话、加载更早消息、查找栏、辅助标签页与自动化提示', () => {
  const originCases = [
    ['Started during “Fix tests”', 'Started during “Fix tests”. Show in subagent conversation', '在“Fix tests”期间发起', '在“Fix tests”期间发起。在子智能体会话中查看'],
    ['Started during “Fix tests”', 'Started during “Fix tests”. Show in main conversation', '在“Fix tests”期间发起', '在“Fix tests”期间发起。在主会话中查看'],
    ['Started from “Fix tests”', 'Started from “Fix tests”. Show in subagent conversation', '源自“Fix tests”', '源自“Fix tests”。在子智能体会话中查看'],
    ['Started from “Fix tests”', 'Started from “Fix tests”. Show in main conversation', '源自“Fix tests”', '源自“Fix tests”。在主会话中查看'],
    ['Started during the subagent conversation', 'Started during the subagent conversation. Show in subagent conversation', '在子智能体会话期间发起', '在子智能体会话期间发起。在子智能体会话中查看'],
    ['Started during the main conversation', 'Started during the main conversation. Show in main conversation', '在主会话期间发起', '在主会话期间发起。在主会话中查看'],
    ['Started from the subagent conversation', 'Started from the subagent conversation. Show in subagent conversation', '源自子智能体会话', '源自子智能体会话。在子智能体会话中查看'],
    ['Started from the main conversation', 'Started from the main conversation. Show in main conversation', '源自主会话', '源自主会话。在主会话中查看'],
  ];
  const dom = mount(`
    <div class="p-4 text-error" id="ra1">Error: Artifacts from remote conversations are not available here.</div>
    <div class="p-4 text-error" id="ra2">Error: Artifacts from cloud conversations are not available here.</div>
    <button type="button" data-testid="load-older-messages-button" aria-label="Searching older messages…, showing 10 of 50" id="lo1"></button>
    <button type="button" data-testid="load-older-messages-button" aria-label="Loading older messages…, showing 10 of 50" id="lo2"></button>
    <button type="button" data-testid="load-older-messages-button" aria-label="Couldn't load older messages, retry, showing 10 of 50" id="lo3"></button>
    <button type="button" data-testid="load-older-messages-button" aria-label="No messages in last 20 steps, load older, showing 10 of 50" id="lo4"></button>
    <button type="button" data-testid="load-older-messages-button" aria-label="Load older messages, showing 10 of 50" id="lo5"></button>
    <button type="button" data-testid="load-older-messages-button" aria-label="No more older messages, showing 50 of 50" id="lo6"></button>
    <div data-testid="fork-banner-deleted-parent"><div><span class="shrink-0 select-none" id="fbp">Forked from</span><span class="truncate italic" id="fbd">Deleted conversation</span></div></div>
    <div class="w-full bg-background border-b border-border cursor-pointer">
      <button type="button" title="Open Original conversation" id="fbo"><span class="truncate" id="fbot">Original conversation</span></button>
      <button type="button" title="Open Release plan" id="fbk"><span class="truncate" id="fbkt">Release plan</span></button>
    </div>
    <div data-testid="forked-parent-deleted">
      <p class="text-base font-medium text-foreground" id="sp1">Original conversation was deleted</p>
      <p class="max-w-xs text-compact text-muted-foreground" id="sp2">The conversation this was forked from is no longer available.</p>
      <button type="button" id="sp3">Close split view</button>
    </div>
    <span data-testid="find-bar-match-count" id="fc1">No Results</span>
    <span data-testid="find-bar-match-count" id="fc2">2 of 15</span>
    <span data-testid="find-bar-match-count" id="fc3">1 of 100+</span>
    ${originCases.map(([title, aria], i) => `<button type="button" data-testid="side-question-origin" title="${title}" aria-label="${aria}" id="sq${i}"><span class="shrink-0" id="sqp${i}">${i < 2 || i === 4 || i === 5 ? 'Started during' : 'Started from'}</span><span class="shrink-0 font-medium" id="sqs${i}">Show</span></button>`).join('')}
    <div class="agy-aux-tab">
      <button type="button" data-tab-id="t1" aria-label="Files tab" id="at1"><span aria-label="1 item" id="ati1">1</span></button>
      <button type="button" data-tab-id="t2" aria-label="Changes tab, 1 item" id="at2"><span aria-label="4 items" id="ati2">4</span></button>
      <button type="button" data-tab-id="t3" aria-label="Changes tab, 4 items" id="at3"></button>
      <button type="button" data-tab-id="t4" aria-label="Terminal tab, Active" id="at4"></button>
      <button type="button" data-testid="unpin-side-panel-tab-button" aria-label="Unpin Files" id="atu"></button>
    </div>
    <div role="menu"><div role="menuitem" id="pm1">Pin Tab</div><div role="menuitem" id="pm2">Unpin Tab</div></div>
    <button type="button" aria-label="Remove file" id="rf1"></button>
    <div data-testid="sidecar-model-select"><span class="truncate" id="am_l">Flash (latest)</span></div>
    <div data-testid="new-sidecar-model"><span class="truncate" id="am_u">Gemini 2.0 (unavailable)</span></div>
    <div data-testid="sidecar-model-option" id="am_o">Pro (latest)</div>
    <button type="button" data-testid="trigger-field-channel" aria-label="Channel (required)" id="tfr"></button>
    <span class="text-sm text-muted-foreground select-text truncate" id="trig">Triggered 12/8/2026, 9:00:00 AM</span>
    <div class="w-full h-full flex flex-col items-center justify-center gap-4"><p class="opacity-70 px-2 text-center" id="tnf">Task "daily-digest" not found.</p></div>
    <div><input data-testid="new-sidecar-name" /><span class="text-sm text-error" id="aid1">An automation with ID daily-digest already exists.</span></div>
    <div><input data-testid="new-sidecar-name" /><span class="text-sm text-muted-foreground" id="aid2">ID: daily-digest</span></div>
    <div data-testid="new-sidecar-modal">
      <span class="text-sm text-error" id="aid3">An automation with the ID “daily-digest” already exists.</span>
      <span class="text-sm text-error" data-testid="new-sidecar-name-exists" id="aid4">An automation with this name already exists on this computer. Run it remotely, or go back and rename it.</span>
    </div>
    <div data-testid="trigger-cel-optional-section"><span class="text-sm text-muted-foreground" id="cel">${split('— ', 'narrow matched events by status, priority, or event details')}</span></div>
    <p data-testid="sidecar-list-empty" id="emp1">No automations match “daily”.</p>
    <div data-testid="sidecar-list-empty"><p class="m-0 text-lg text-foreground" id="emp2">No automations yet</p></div>
    ${tip('req1', 'Required to create: name')}${tip('req2', 'Required to continue: instructions')}${tip('req3', 'Required to save: trigger')}
    <div id="a11y-live-announcer-polite">Moved Project A up</div>
  `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#ra1'), '错误：此处无法访问远程对话的产物。');
  assert.equal(text(doc, '#ra2'), '错误：此处无法访问云端对话的产物。');
  assert.deepEqual(['#lo1', '#lo2', '#lo3', '#lo4', '#lo5', '#lo6'].map(s => attr(doc, s, 'aria-label')), [
    '正在搜索更早的消息…，当前显示 10 / 50',
    '正在加载更早的消息…，当前显示 10 / 50',
    '无法加载更早的消息，点击重试，当前显示 10 / 50',
    '最近 20 步中没有消息，加载更早消息，当前显示 10 / 50',
    '加载更早的消息，当前显示 10 / 50',
    '没有更多更早的消息了，当前显示 50 / 50',
  ]);
  assert.equal(text(doc, '#fbp'), '分支源自');
  assert.equal(text(doc, '#fbd'), '已删除的会话');
  assert.equal(text(doc, '#fbot'), '原会话');
  assert.equal(attr(doc, '#fbo', 'title'), '打开原会话');
  assert.equal(text(doc, '#fbkt'), 'Release plan');
  assert.equal(text(doc, '#sp1'), '原会话已删除');
  assert.equal(text(doc, '#sp2'), '此分支来源的原会话已不可用。');
  assert.equal(text(doc, '#sp3'), '关闭分屏视图');
  assert.deepEqual(['#fc1', '#fc2', '#fc3'].map(s => text(doc, s)), ['无结果', '2 / 15', '1 / 100+']);
  originCases.forEach(([, , expTitle, expAria], i) => {
    assert.equal(attr(doc, `#sq${i}`, 'title'), expTitle);
    assert.equal(attr(doc, `#sq${i}`, 'aria-label'), expAria);
    assert.equal(text(doc, `#sqs${i}`), '查看');
  });
  assert.equal(text(doc, '#sqp0'), '发起于');
  assert.equal(text(doc, '#sqp2'), '源自');
  assert.equal(attr(doc, '#ati1', 'aria-label'), '1 项');
  assert.equal(attr(doc, '#ati2', 'aria-label'), '4 项');
  assert.equal(attr(doc, '#at1', 'aria-label'), 'Files 标签页');
  assert.equal(attr(doc, '#at2', 'aria-label'), 'Changes 标签页，1 项');
  assert.equal(attr(doc, '#at3', 'aria-label'), 'Changes 标签页，4 项');
  assert.equal(attr(doc, '#at4', 'aria-label'), 'Terminal 标签页，Active');
  assert.equal(attr(doc, '#atu', 'aria-label'), '取消置顶 Files');
  assert.equal(text(doc, '#pm1'), '置顶标签页');
  assert.equal(text(doc, '#pm2'), '取消置顶标签页');
  assert.equal(attr(doc, '#rf1', 'aria-label'), '移除文件');
  assert.equal(text(doc, '#am_l'), 'Flash（最新）');
  assert.equal(text(doc, '#am_u'), 'Gemini 2.0（不可用）');
  assert.equal(text(doc, '#am_o'), 'Pro（最新）');
  assert.equal(attr(doc, '#tfr', 'aria-label'), 'Channel（必填）');
  assert.equal(text(doc, '#trig'), '触发于 12/8/2026, 9:00:00 AM');
  assert.equal(text(doc, '#tnf'), '未找到任务“daily-digest”。');
  assert.equal(text(doc, '#aid1'), '已存在 ID 为 daily-digest 的自动化。');
  assert.equal(text(doc, '#aid2'), 'ID：daily-digest');
  assert.equal(text(doc, '#aid3'), '已存在 ID 为“daily-digest”的自动化。');
  assert.equal(text(doc, '#aid4'), '本机已存在同名自动化。请改为远程运行，或返回修改名称。');
  assert.equal(text(doc, '#cel'), '— 按状态、优先级或事件详情进一步过滤');
  assert.equal(text(doc, '#emp1'), '没有与“daily”匹配的自动化。');
  assert.equal(text(doc, '#emp2'), '暂无自动化');
  assert.equal(text(doc, '#req1'), '创建所需：name');
  assert.equal(text(doc, '#req2'), '继续所需：instructions');
  assert.equal(text(doc, '#req3'), '保存所需：trigger');
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '已将 Project A 上移');
  dom.window.close();
  for (const [src, exp] of [
    ['Moved Project A down', '已将 Project A 下移'],
    ['Added 1 team agent to sidebar', '已将 1 个团队智能体添加到侧栏'],
    ['Added 2 team agents to sidebar', '已将 2 个团队智能体添加到侧栏'],
    ['Added Ops Bot to sidebar', '已将 Ops Bot 添加到侧栏'],
    ['Hidden 1 team agent from sidebar', '已从侧栏隐藏 1 个团队智能体'],
    ['Hidden 3 team agents from sidebar', '已从侧栏隐藏 3 个团队智能体'],
    ['Hidden Ops Bot from sidebar', '已从侧栏隐藏 Ops Bot'],
    ['Hid Ops Bot from sidebar', '已从侧栏隐藏 Ops Bot'],
  ]) {
    const ann = mount(`<div id="a11y-live-announcer-polite">${src}</div>`);
    assert.equal(text(ann.window.document, '#a11y-live-announcer-polite'), exp);
    ann.window.close();
  }
});

test('2.39 话题路由只翻译标题兜底与参与者溢出提示，保留动态标题和正文', t => {
  const dom = mount(`
    <div data-testid="topic-live-match-hints">
      <button data-testid="topic-live-match-hint-1"><span class="min-w-0 max-w-64 truncate" id="live-title">Settings</span></button>
      <button data-testid="topic-live-match-hint-2"><span class="min-w-0 max-w-64 truncate" id="live-untitled">Untitled thread</span></button>
    </div>
    <div role="region" data-testid="topic-route-strip-checking">
      <p data-testid="topic-route-thought-summary" id="thought">Delete</p>
      <div data-testid="topic-route-shortlist">
        <button data-testid="topic-route-shortlist-item-1" title="Delete" id="shortlist"><span class="truncate" id="shortlist-title">Settings</span></button>
        <button data-testid="topic-route-shortlist-item-2" title="Settings"><span class="truncate" id="shortlist-untitled">Untitled thread</span></button>
      </div>
    </div>
    <div role="region" data-testid="topic-route-strip-match">
      <div data-testid="topic-route-match-title" id="match-title">Delete</div>
      <p data-testid="topic-route-match-reason" id="match-reason">Settings</p>
      <dl data-testid="topic-route-details">
        <dt id="about-label">About</dt><dd data-testid="topic-route-details-about" id="about-value">Delete</dd>
        <dt id="people-label">People</dt><dd data-testid="topic-route-details-people">
          <span class="min-w-0 break-words" id="people-names">Settings</span><span title="Delete" aria-hidden="true" id="people-title">+1</span>
          <span class="sr-only select-none" data-find-ignore="true" id="people-more">and 1 more: Delete</span>
        </dd>
        <dt id="started-label">Started</dt><dd data-testid="topic-route-details-started" id="started-value">Dec 8 · Delete · 5m ago</dd>
      </dl>
    </div>
    <div role="region" data-testid="topic-route-strip-match"><div data-testid="topic-route-match-title" id="match-untitled">Untitled thread</div></div>
    <div role="region" data-testid="topic-route-strip-ambiguous">
      <div><div><p class="m-0 mt-1 break-words text-xs text-muted-foreground" id="ambiguous-reason">Delete</p></div></div>
      <div data-testid="topic-route-row-1"><div><div>
        <span class="truncate font-medium text-foreground" id="row-title">Settings</span>
        <div class="mt-0.5 break-words text-xs text-muted-foreground" id="row-reason">Delete</div>
      </div></div></div>
      <div data-testid="topic-route-row-2"><span class="truncate font-medium text-foreground" id="row-untitled">Untitled thread</span></div>
    </div>
  `);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  assertTexts(doc, {
    'live-title': 'Settings', 'live-untitled': '未命名话题', thought: 'Delete',
    'shortlist-title': 'Settings', 'shortlist-untitled': '未命名话题',
    'match-title': 'Delete', 'match-untitled': '未命名话题', 'match-reason': 'Settings',
    'about-label': '简介', 'about-value': 'Delete', 'people-label': '成员',
    'people-names': 'Settings', 'people-more': '以及其他 1 人：Delete',
    'started-label': '发起于', 'started-value': 'Dec 8 · Delete · 5m ago',
    'ambiguous-reason': 'Delete', 'row-title': 'Settings', 'row-reason': 'Delete', 'row-untitled': '未命名话题',
  });
  assert.equal(attr(doc, '#shortlist', 'title'), 'Delete');
  assert.equal(attr(doc, '#people-title', 'title'), 'Delete');
});

test('2.39 路由错误只翻译八种已知格式，保留服务端原文与捕获字段', t => {
  const cases = [
    ['Could not send to selected thread', '无法发送至所选话题'],
    ['Could not send to selected thread: Delete', '无法发送至所选话题：Delete'],
    ['Could not send to Settings: Failed', '无法发送至 Settings：Failed'],
    ['Could not send to Delete', '无法发送至 Delete'],
    ['Could not create thread', '无法创建话题'],
    ['Could not create thread: Failed', '无法创建话题：Failed'],
    ['Could not check open threads', '无法检查进行中话题'],
    ['Could not check open threads: Delete', '无法检查进行中话题：Delete'],
    ['Delete', 'Delete'],
    ['Failed', 'Failed'],
  ];
  const dom = mount(cases.map(([source], i) => `<div role="alert" data-testid="topic-route-strip-error"><div>
    <span data-testid="topic-route-error-message" id="routing-error-${i}">${source}</span>
  </div></div>`).join(''));
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  cases.forEach(([, expected], i) => assert.equal(text(doc, `#routing-error-${i}`), expected));
});

test('2.39 话题动态列表和输入框错误保留内容，只翻译固定兜底', t => {
  const dom = mount(`
    <div data-testid="topic-feed-thread-row"><button data-testid="topic-feed-thread-open">
      <div data-testid="topic-feed-thread-title" id="feed-title">Settings</div>
      <div data-testid="topic-feed-thread-summary" id="feed-summary">Delete</div>
      <div><span data-testid="topic-feed-thread-last-reply" id="feed-reply"><strong id="reply-author">Settings:</strong>Delete</span></div>
      <span data-testid="topic-feed-thread-live"><span class="truncate" id="feed-live">Delete</span></span>
    </button></div>
    <div data-testid="topic-feed-thread-row"><button data-testid="topic-feed-thread-open"><div data-testid="topic-feed-thread-title" id="feed-untitled">Untitled thread</div></button></div>
    <div role="alert" data-testid="topic-feed-composer-error" id="feed-error">Failed to start thread.</div>
    <div role="alert" data-testid="topic-feed-composer-error" id="feed-unknown">Failed</div>
  `);
  t.after(() => dom.window.close());
  assertTexts(dom.window.document, {
    'feed-title': 'Settings', 'feed-summary': 'Delete', 'reply-author': 'Settings:', 'feed-reply': 'Settings:Delete',
    'feed-live': 'Delete', 'feed-untitled': '未命名话题', 'feed-error': '无法开启话题。', 'feed-unknown': 'Failed',
  });
});

test('2.39 聊天附件只翻译操作提示和匿名兜底，保留文件名与错误详情', t => {
  const downloads = [
    ['Download Settings', '下载 Settings', 'Settings', 'idle'],
    ['Downloading Settings', '正在下载 Settings', 'Settings', 'downloading'],
    ['Retry downloading Settings', '重新下载 Settings', 'Settings — Delete (click to retry)', 'error'],
  ];
  const dom = mount(`
    <button data-testid="agent-remote-session-attachment-error" aria-label="Retry loading Settings" title="Delete" id="image-error">
      <span class="truncate" id="image-name">Settings</span><span class="text-muted-foreground" id="image-retry">· Retry</span>
    </button>
    <button data-testid="agent-remote-session-attachment-error" aria-label="Retry loading Image attachment" title="Failed" id="image-fallback">
      <span class="truncate" id="image-fallback-name">Image attachment</span><span class="text-muted-foreground">· Retry</span>
    </button>
    ${downloads.map(([aria, , title, state], i) => `<button data-testid="agent-remote-session-attachment-file" data-download-state="${state}" aria-label="${aria}" title="${title}" id="file-${i}">
      <span class="flex min-w-0 flex-1 flex-col"><span class="truncate" id="file-name-${i}">Settings</span>${state === 'error' ? '<span class="text-error" id="download-retry">Download failed · Retry</span>' : ''}</span>
    </button>`).join('')}
    <button data-testid="agent-remote-session-attachment-tile" aria-label="Preview Delete" title="Delete" id="image-tile"></button>
    <button data-testid="agent-remote-session-attachment-tile" aria-label="Preview Image attachment" id="image-tile-fallback"></button>
    <div role="alert"><span data-testid="session-message-retry-error" class="text-xs text-error" id="retry-error">Delete</span></div>
  `);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  assertTexts(doc, {
    'image-name': 'Settings', 'image-retry': '· 重试', 'image-fallback-name': '图片附件',
    'download-retry': '下载失败 · 重试', 'retry-error': 'Delete',
  });
  for (const [id, label] of Object.entries({
    'image-error': '重试加载 Settings', 'image-fallback': '重试加载图片附件',
    'image-tile': '预览 Delete', 'image-tile-fallback': '预览图片附件',
  })) assert.equal(attr(doc, `#${id}`, 'aria-label'), label, id);
  assert.equal(attr(doc, '#image-error', 'title'), 'Delete');
  assert.equal(attr(doc, '#image-fallback', 'title'), 'Failed');
  assert.equal(attr(doc, '#image-tile', 'title'), 'Delete');
  downloads.forEach(([, label, title], i) => {
    assert.equal(attr(doc, `#file-${i}`, 'aria-label'), label);
    assert.equal(attr(doc, `#file-${i}`, 'title'), title);
    assert.equal(text(doc, `#file-name-${i}`), 'Settings');
  });
});

test('2.39 模型选择器仅翻译默认值，保留模型名、描述及思考强度', t => {
  const dom = mount(`
    <button data-testid="session-model-picker"><span data-testid="session-model-picker-value" id="model-default">Default</span></button>
    <button data-testid="topic-feed-composer-model-picker"><span data-testid="topic-feed-composer-model-picker-value" id="model-selected">Settings</span></button>
    <button data-testid="agent-topics-composer-model-picker"><span data-testid="agent-topics-composer-model-picker-value" id="model-pro">Pro</span></button>
    <div role="menu">
      <div role="menuitem" data-testid="session-model-picker-option-1-group" data-model-base="Settings">
        <span class="truncate text-left text-sm" id="model-group">Settings</span><span class="shrink-0 text-sm opacity-70" id="model-group-effort">High</span>
      </div>
      <div role="menuitem" data-testid="session-model-picker-option-2" data-model-label="Delete">
        <span class="flex min-w-0 flex-col"><span class="truncate text-left text-sm" id="model-leaf">Delete</span><span class="truncate text-xs text-muted-foreground" id="model-description">Settings</span></span>
      </div>
      <div role="menuitem" data-testid="session-model-picker-option-3" data-effort="HIGH"><span id="model-effort">High</span></div>
    </div>
  `);
  t.after(() => dom.window.close());
  assertTexts(dom.window.document, {
    'model-default': '默认', 'model-selected': 'Settings', 'model-pro': 'Pro', 'model-group': 'Settings',
    'model-group-effort': 'High', 'model-leaf': 'Delete', 'model-description': 'Settings', 'model-effort': 'High',
  });
});

test('2.39 侧边问题保留用户摘录，翻译来源兜底与查看操作', t => {
  const cases = [['“Settings”', '“Settings”'], ['the subagent conversation', '子智能体会话'], ['the main conversation', '主会话']];
  const dom = mount(cases.map(([source], i) => `<button type="button" data-testid="side-question-origin">
    <span class="shrink-0">Started from</span><span class="min-w-0 flex-1 truncate text-secondary-foreground" id="side-origin-${i}">${source}</span>
    <span class="shrink-0 font-medium text-secondary-foreground" id="side-show-${i}">Show</span>
  </button>`).join(''));
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  cases.forEach(([, expected], i) => {
    assert.equal(text(doc, `#side-origin-${i}`), expected);
    assert.equal(text(doc, `#side-show-${i}`), '查看');
  });
});

test('2.39 自动化按运行结果翻译状态，保留摘要、错误详情与模型名称', t => {
  const cases = [
    ['needsInput', 'Waiting for your input', '等待你的输入'],
    ['needsInput', 'Waiting for your input: Delete', '等待你的输入：Delete'],
    ['running', 'Running', '运行中'],
    ['running', 'Running: Settings', '运行中：Settings'],
    ['running', 'Starting…', '正在启动…'],
    ['failed', 'Failed: Delete', '失败：Delete'],
    ['ok', 'Running: Settings', 'Running: Settings'],
    ['ok', 'Delete', 'Delete'],
  ];
  const dom = mount(`
    ${cases.map(([outcome, source], i) => `<button data-testid="automation-run" data-outcome="${outcome}"><span class="grid">
      <span>Dec 8</span><span class="truncate" id="run-${i}">${source}</span>
    </span></button>`).join('')}
    <p data-testid="automation-model-unavailable"><span id="unavailable-model">Settings is no longer available. Runs use Pro instead. Pick a model to change it.</span></p>
  `);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  cases.forEach(([, , expected], i) => assert.equal(text(doc, `#run-${i}`), expected));
  assert.equal(text(doc, '#unavailable-model'), 'Settings 已不再可用，后续运行将改用 Pro。请选择其他模型进行更改。');
});

test('2.39 新表情名称覆盖既有计数、撤销及回应提示模板', t => {
  const emojis = [
    ['party popper', '庆祝'], ['rocket', '火箭'], ['thinking face', '思考'], ['check mark', '对勾'], ['folded hands', '双手合十'],
  ];
  const cases = emojis.flatMap(([emoji, label]) => [
    ['session-reaction', `${emoji} (3), click to remove your reaction`, `${label}（3），点击撤销你的回应`],
    ['user-reaction', `Remove ${emoji} reaction`, `撤销${label}回应`],
    ['user-reaction', `You reacted with ${emoji}`, `你回应了${label}`],
    ['agent-reaction', `Settings reacted with ${emoji}`, `Settings 回应了${label}`],
    ['session-reaction', `${emoji} (3)`, `${label}（3）`],
  ]);
  const dom = mount(cases.map(([testId, source], i) => `<button data-testid="${testId}" aria-label="${source}" id="emoji-${i}"></button>`).join(''));
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  cases.forEach(([, source, expected], i) => assert.equal(attr(doc, `#emoji-${i}`, 'aria-label'), expected, source));
});
