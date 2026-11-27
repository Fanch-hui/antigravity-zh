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

test('2.36 chat composer tooltips, alerts and attachment labels translate while file names stay original', () => {
  const dom = mount(`<div data-testid="chat-composer">
      <div role="alert" data-testid="chat-composer-media-error"><span class="min-w-0 break-words" id="c-max">Maximum 4 attachments reached</span></div>
      <div role="alert" data-testid="chat-composer-media-error"><span class="min-w-0 break-words" id="c-custom">Attachments disabled by your admin</span></div>
      <div data-testid="chat-composer-attachments">
        <div data-testid="chat-composer-attachment">
          <button data-testid="chat-composer-attachment-preview" aria-label="Preview report.png" id="a-prev"></button>
          <button data-testid="chat-composer-attachment-retry" aria-label="Retry uploading big.png" id="a-retry"></button>
          <span role="img" aria-label="Upload failed for big.png" id="a-fail"></span>
          <span role="status"><span class="sr-only" id="a-status">Uploading big.png</span></span>
          <button data-testid="chat-composer-attachment-remove" aria-label="Remove big.png" id="a-remove"></button>
        </div>
      </div>
      <div data-testid="chat-mention-menu" role="listbox" aria-label="Mention suggestions" id="c-mention"></div>
      <button data-testid="chat-composer-attach" aria-label="Attach image" id="c-attach"></button>
    </div>
    ${tooltip('t-attach', 'Attach image')}
    ${tooltip('t-sending', 'Sending…')}
    ${tooltip('t-type', 'Type a message or attach an image to send')}
    ${tooltip('t-wait', 'Waiting for attachments to finish uploading…')}
    ${tooltip('t-up', 'Uploading big.png…')}
    ${tooltip('t-fail', 'Upload failed. Click to retry.')}
    ${tooltip('t-name', 'Quarterly Upload failed notes.png')}
    ${tooltip('t-custom', 'Remove attachments before sending')}`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#c-max'), '已达到 4 个附件的上限');
  assert.equal(text(doc, '#c-custom'), 'Attachments disabled by your admin');
  assert.equal(attr(doc, '#a-prev', 'aria-label'), '预览 report.png');
  assert.equal(attr(doc, '#a-retry', 'aria-label'), '重新上传 big.png');
  assert.equal(attr(doc, '#a-fail', 'aria-label'), 'big.png 上传失败');
  assert.equal(text(doc, '#a-status'), '正在上传 big.png');
  assert.equal(attr(doc, '#c-mention', 'aria-label'), '提及建议');
  assert.equal(attr(doc, '#c-attach', 'aria-label'), '添加图片');
  assert.equal(text(doc, '#t-attach'), '添加图片');
  assert.equal(text(doc, '#t-sending'), '正在发送…');
  assert.equal(text(doc, '#t-type'), '输入消息或添加图片后即可发送');
  assert.equal(text(doc, '#t-wait'), '正在等待附件上传完成…');
  assert.equal(text(doc, '#t-up'), '正在上传 big.png…');
  assert.equal(text(doc, '#t-fail'), '上传失败。点击重试。');
  assert.equal(text(doc, '#t-name'), 'Quarterly Upload failed notes.png');
  assert.equal(text(doc, '#t-custom'), '发送前请移除附件');
  dom.window.close();
});

test('2.36 queued status templates translate counts and keep task titles; floating composer badges split numbers', () => {
  const dom = mount(`<div role="region" aria-label="Queued messages">
      <span data-testid="queued-messages-status" title="Waiting on 2 subagents and 1 background task: Build docs, Run tests" id="q-combo">Waiting on 2 subagents and 1 background task: Build docs, Run tests</span>
      <span data-testid="queued-messages-status" id="q-bg">Waiting on background work</span>
      <span data-testid="queued-messages-status" id="q-sub">Waiting on 3 subagents</span>
      <span data-testid="queued-messages-status" id="q-tasks">Waiting on 3 background tasks: a, b, +1 more</span>
      <span id="q-outside">Waiting on background work</span>
    </div>
    <button data-testid="aux-pane-floating-composer-status" aria-label="Question waiting — restore split view" title="Question waiting" id="f-status"><span id="f-label">Question waiting</span></button>
    <button data-testid="aux-pane-floating-composer-status" aria-label="Compacting — restore split view" id="f-dyn"><span id="f-dyn-label">Searching the web</span></button>
    <button data-testid="aux-pane-floating-composer-trigger"><span id="f-ask">Ask anything</span>
      <span data-testid="aux-pane-floating-composer-attachment-badge"><span class="icon"></span><span id="f-att"></span></span>
      <span data-testid="aux-pane-floating-composer-attachment-badge"><span class="icon"></span><span id="f-att-sr"><span class="sr-only" id="f-sr"> Attached</span></span></span>
    </button>
    <div role="region" aria-label="Conversation input" data-testid="aux-pane-floating-composer" id="f-region"></div>
    <button aria-label="Scroll to Bottom (3 unread)" id="s-btn"></button>`);
  const doc = dom.window.document;
  doc.querySelector('#f-att').append(doc.createTextNode('2'), doc.createTextNode(' Attached'));
  dom.window.__AGY_ZH_RUNTIME__.translate(doc.body);
  assert.equal(text(doc, '#q-combo'), '正在等待 2 个子智能体和 1 个后台任务：Build docs, Run tests');
  assert.equal(attr(doc, '#q-combo', 'title'), '正在等待 2 个子智能体和 1 个后台任务：Build docs, Run tests');
  assert.equal(text(doc, '#q-bg'), '正在等待后台工作');
  assert.equal(text(doc, '#q-sub'), '正在等待 3 个子智能体');
  assert.equal(text(doc, '#q-tasks'), '正在等待 3 个后台任务：a, b, +1 more');
  assert.equal(text(doc, '#q-outside'), 'Waiting on background work');
  assert.equal(text(doc, '#f-label'), '有待回答的问题');
  assert.equal(attr(doc, '#f-status', 'title'), '有待回答的问题');
  assert.equal(attr(doc, '#f-status', 'aria-label'), '有待回答的问题 — 恢复分屏视图');
  assert.equal(attr(doc, '#f-dyn', 'aria-label'), '正在压缩 — 恢复分屏视图');
  assert.equal(text(doc, '#f-dyn-label'), 'Searching the web');
  assert.equal(text(doc, '#f-ask'), '随时提问');
  assert.equal(text(doc, '#f-att'), '已附加 2 项');
  assert.equal(text(doc, '#f-sr'), ' 已附加');
  assert.equal(attr(doc, '#f-region', 'aria-label'), '会话输入');
  assert.equal(attr(doc, '#s-btn', 'aria-label'), '滚动到底部（3 条未读）');
  dom.window.close();
});

test('2.36 plugin authorization titles, approval status and notices keep dynamic names and actions', () => {
  const title = (id, body) => `<div data-testid="inline-permission-card"><div class="flex flex-col min-w-0 flex-1"><span class="text-compact font-semibold text-foreground leading-snug break-words" id="${id}">${body}</span></div></div>`;
  const dom = mount(`${title('p-this', 'Allow this plugin to read your calendar events?')}
    ${title('p-named', 'Allow the Linear plugin to create issues in your workspace?')}
    ${title('p-suffix', 'Allow the GitHub Plugin to open pull requests?')}
    ${title('p-unknown', 'Allow everything to happen?')}
    <button><span id="w-read">Waiting for approval to read</span></button>
    <button><span id="w-target">Waiting for approval to run (unsandboxed): rm -rf build</span></button>
    <button><span id="w-access">Waiting for approval to access: https://example.com/a</span></button>
    <button><span id="w-bad">Waiting for approval to teleport</span></button>
    <div role="dialog"><h2 id="r-all">Revoke all: Linear</h2></div>
    <div data-testid="toast-notification"><div id="n-title">Organization prepaid wallet is empty</div><div id="n-msg">Your organization has run out of Antigravity funds. Prompt generation is paused until your administrator adds funds.</div></div>
    <div data-testid="toast-notification"><div id="n-res">Resolved "Fix login bug"</div><div id="n-res2">Conversation resolved</div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#p-this'), '是否允许此插件 read your calendar events？');
  assert.equal(text(doc, '#p-named'), '是否允许 Linear 插件 create issues in your workspace？');
  assert.equal(text(doc, '#p-suffix'), '是否允许 GitHub Plugin open pull requests？');
  assert.equal(text(doc, '#p-unknown'), 'Allow everything to happen?');
  assert.equal(text(doc, '#w-read'), '正在等待批准读取');
  assert.equal(text(doc, '#w-target'), '正在等待批准在沙盒外运行：rm -rf build');
  assert.equal(text(doc, '#w-access'), '正在等待批准访问：https://example.com/a');
  assert.equal(text(doc, '#w-bad'), 'Waiting for approval to teleport');
  assert.equal(text(doc, '#r-all'), '全部撤销：Linear');
  assert.equal(text(doc, '#n-title'), '组织预付钱包余额为空');
  assert.match(text(doc, '#n-msg'), /^您所在组织的 Antigravity 资金已用完/);
  assert.equal(text(doc, '#n-res'), '已解决“Fix login bug”');
  assert.equal(text(doc, '#n-res2'), '会话已解决');
  dom.window.close();
});

test('2.36 quota messages translate in the error card and title row while server messages stay original', () => {
  const card = (id, body) => `<div class="flex flex-col gap-y-1"><div class="flex flex-col gap-1"><div class="flex items-center justify-between"><span class="shrink overflow-hidden flex flex-col gap-1 text-muted-foreground" id="${id}">${body}</span></div></div></div>`;
  const dom = mount(`${card('q-this', 'Your quota for this model has been reached.')}
    ${card('q-named', 'Your quota for Gemini 3 Pro has been reached.')}
    ${card('q-at', 'Your quota for Gemini 3 Pro resets at 3:45 PM.')}
    ${card('q-on', 'Your quota for Claude Sonnet resets on Dec 3, 4:00 PM.')}
    ${card('q-server', 'Quota exhausted. Contact your administrator.')}
    <div class="flex flex-row items-center gap-1 overflow-hidden whitespace-nowrap text-muted-foreground"><span class="truncate text-muted-foreground" title="Your quota for this model has been reached." id="q-title">Your quota for this model has been reached.</span></div>
    <p id="q-outside">Your quota for this model has been reached.</p>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#q-this'), '此模型的配额已用尽。');
  assert.equal(text(doc, '#q-named'), 'Gemini 3 Pro 的配额已用尽。');
  assert.equal(text(doc, '#q-at'), 'Gemini 3 Pro 的配额将于今天 3:45 PM 重置。');
  assert.equal(text(doc, '#q-on'), 'Claude Sonnet 的配额将于 Dec 3, 4:00 PM 重置。');
  assert.equal(text(doc, '#q-server'), 'Quota exhausted. Contact your administrator.');
  assert.equal(text(doc, '#q-title'), '此模型的配额已用尽。');
  assert.equal(attr(doc, '#q-title', 'title'), '此模型的配额已用尽。');
  assert.equal(text(doc, '#q-outside'), 'Your quota for this model has been reached.');
  dom.window.close();
});

test('2.36 continue-as-new tooltips, fork menu and sidebar items translate fixed labels only', () => {
  const dom = mount(`${tooltip('c-ok', 'Continue as a New Conversation')}
    ${tooltip('c-battle', 'Cannot continue as a new conversation during Battle Mode — end the battle first')}
    ${tooltip('c-sub', "Cannot continue a subagent's side question as a new conversation")}
    ${tooltip('c-run', 'Cannot continue as a new conversation while side question is running')}
    <div role="menu">
      <div role="menuitem"><span data-testid="fork-target-option" id="f-folder">Fork in Current Folder</span></div>
      <div role="menuitem"><span data-testid="fork-target-option" id="f-tree">Fork in New Git Worktree</span></div>
      <div role="menuitem"><span data-testid="fork-target-option" id="f-custom">Fork my own way</span></div>
      <div role="menuitem" data-testid="sidebar-agent-context-hide-a1" id="s-hide">Hide from Sidebar</div>
    </div>
    ${tooltip('f-tip', 'Creates a git worktree of this repository, with a working copy of its own.')}
    <div data-testid="toast-notification"><div id="f-prog">Creating git worktree for the forked conversation...</div></div>
    <button data-testid="sidebar-agent-more-a1" aria-label="More options for Research Bot" id="s-more"></button>
    <span class="ml-auto shrink-0" title="3 needing your input" id="s-title"><span data-testid="attention-count" aria-label="3 needing your input" id="s-count">3</span></span>
    <div data-step-index="2"><button data-testid="subagent-group-collapsible" aria-label="Started 3 subagents" id="g-btn"><span title="Started 3 subagents" id="g-label">Started 3 subagents</span></button></div>
    <div data-step-index="3"><button data-testid="subagent-group-collapsible" id="g-btn2"><span id="g-label2">Starting 2 subagents</span></button></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#c-ok'), '作为新会话继续');
  assert.equal(text(doc, '#c-battle'), 'Battle Mode 期间无法作为新会话继续，请先结束 Battle Mode。');
  assert.equal(text(doc, '#c-sub'), '无法将子智能体的附加问题作为新会话继续。');
  assert.equal(text(doc, '#c-run'), '附加问题运行期间无法将其作为新会话继续。');
  assert.equal(text(doc, '#f-folder'), '在当前文件夹中分叉');
  assert.equal(text(doc, '#f-tree'), '在新的 Git worktree 中分叉');
  assert.equal(text(doc, '#f-custom'), 'Fork my own way');
  assert.equal(text(doc, '#s-hide'), '从侧边栏隐藏');
  assert.equal(text(doc, '#f-tip'), '为此仓库创建 Git worktree，并带有独立的工作副本。');
  assert.equal(text(doc, '#f-prog'), '正在为派生对话创建 Git worktree...');
  assert.equal(attr(doc, '#s-more', 'aria-label'), 'Research Bot 的更多选项');
  assert.equal(attr(doc, '#s-title', 'title'), '3 项需要您处理');
  assert.equal(attr(doc, '#s-count', 'aria-label'), '3 项需要您处理');
  assert.equal(attr(doc, '#g-btn', 'aria-label'), '已启动 3 个子智能体');
  assert.equal(text(doc, '#g-label'), '已启动 3 个子智能体');
  assert.equal(attr(doc, '#g-label', 'title'), '已启动 3 个子智能体');
  assert.equal(text(doc, '#g-label2'), '正在启动 2 个子智能体');
  dom.window.close();
});

test('2.36 environment pause, viewer toolbar, feed preview, open-with menu and model selector lock labels', () => {
  const dom = mount(`<div data-testid="vm-paused-notice"><h3 id="v-head">Environment paused</h3><p id="v-desc">Resume it to see its git changes.</p><button id="v-btn">Resume environment</button></div>
    <button data-testid="toggle-file-rtl" aria-label="Switch to RTL text direction" id="r-btn"></button>
    ${tooltip('r-tip', 'Switch to default text direction')}
    <button data-testid="feed-image-preview-trigger" aria-label="View Weekly report full screen" id="i-btn"><img alt="Weekly report"></button>
    <div role="menu"><div role="menuitem" id="o-text">Text viewer</div><div role="menuitem" id="o-pdf">PDF viewer</div><div role="menuitem" id="o-app">Cursor</div></div>
    <p class="pl-3 text-sm text-muted-foreground" id="m-none">No MCP servers available.</p>
    <p class="text-sm" id="m-other">No MCP servers available.</p>
    <div data-testid="model-selector-panel" role="menu">
      <div data-testid="model-selector-plan-locked-group"><div data-testid="model-selector-plan-locked-header" id="l-head">Not available on your plan</div>
        <div role="menuitem" data-testid="model-selector-plan-locked-item"><span class="truncate text-sm text-left" id="l-name">Gemini Ultra</span><span class="sr-only" id="l-sr">, not available, opens in your browser</span></div>
        <div role="menuitem" data-testid="model-selector-upgrade-for-access"><span class="truncate text-sm text-left" id="l-up">Upgrade</span><span class="sr-only" id="l-up-sr"> (opens in your browser)</span></div></div>
    </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#v-head'), '环境已暂停');
  assert.equal(text(doc, '#v-desc'), '恢复环境以查看其 git 更改。');
  assert.equal(text(doc, '#v-btn'), '恢复环境');
  assert.equal(attr(doc, '#r-btn', 'aria-label'), '切换为从右到左文字方向');
  assert.equal(text(doc, '#r-tip'), '切换为默认文字方向');
  assert.equal(attr(doc, '#i-btn', 'aria-label'), '全屏查看 Weekly report');
  assert.equal(doc.querySelector('#i-btn img').getAttribute('alt'), 'Weekly report');
  assert.equal(text(doc, '#o-text'), '文本查看器');
  assert.equal(text(doc, '#o-pdf'), 'PDF 查看器');
  assert.equal(text(doc, '#o-app'), 'Cursor');
  assert.equal(text(doc, '#m-none'), '没有可用的 MCP 服务器。');
  assert.equal(text(doc, '#m-other'), 'No MCP servers available.');
  assert.equal(text(doc, '#l-head'), '您的套餐不可用');
  assert.equal(text(doc, '#l-name'), 'Gemini Ultra');
  assert.equal(text(doc, '#l-sr'), '，不可用，将在浏览器中打开');
  assert.equal(text(doc, '#l-up-sr'), ' （将在浏览器中打开）');
  dom.window.close();
});

test('2.36 org badges, theme apply, credential card, remote config retry and required tooltip stay scoped', () => {
  const dom = mount(`<div data-testid="customizations-marketplace"><button class="card">
      <span class="inline-flex items-center text-[11px] leading-4 px-2 py-0.5 rounded-full shrink-0 font-normal" id="b-req">Org required</span>
      <span class="inline-flex items-center text-[11px] leading-4 px-2 py-0.5 rounded-full shrink-0 font-normal" id="b-rec">Org recommended</span>
    </button></div>
    <button data-testid="plugin-theme-apply" aria-label="Applied Solarized" id="t-apply">Applied</button>
    <button data-testid="plugin-theme-apply" aria-label="Apply Nord" id="t-apply2">Apply</button>
    <div data-testid="chat-credential-card"><button data-testid="chat-credential-card-action" id="cc-env">Add env secret</button><button data-testid="chat-credential-card-action" id="cc-sec">Add secret</button></div>
    <div data-testid="remote-plugin-configure"><button aria-label="Retry loading Linear configuration" id="rc-btn">Try again</button></div>
    <p role="status" id="rq-load">Loading Remote Control QR code…</p>
    ${tooltip('rq-save', 'Required to save: Prompt, Schedule')}
    ${tooltip('rq-create', 'Required to create: Prompt')}
    ${tooltip('rq-odd', 'Required to explode: Prompt')}`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#b-req'), '组织必需');
  assert.equal(text(doc, '#b-rec'), '组织推荐');
  assert.equal(attr(doc, '#t-apply', 'aria-label'), '已应用 Solarized');
  assert.equal(text(doc, '#t-apply'), '已应用');
  assert.equal(attr(doc, '#t-apply2', 'aria-label'), '应用 Nord');
  assert.equal(text(doc, '#cc-env'), '添加环境变量');
  assert.equal(text(doc, '#cc-sec'), '添加密钥');
  assert.equal(attr(doc, '#rc-btn', 'aria-label'), '重新加载 Linear 配置');
  assert.equal(text(doc, '#rq-load'), '正在加载远程控制二维码…');
  assert.equal(text(doc, '#rq-save'), '保存所需：Prompt, Schedule');
  assert.equal(text(doc, '#rq-create'), '创建所需：Prompt');
  assert.equal(text(doc, '#rq-odd'), 'Required to explode: Prompt');
  dom.window.close();
});
