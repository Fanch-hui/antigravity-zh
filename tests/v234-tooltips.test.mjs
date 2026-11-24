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

test('2.34 a3 max-w-[200px] tooltips and model badges translate while protecting unknown tag descriptions', () => {
  const dom = mount(`<div data-testid="model-selector-panel" role="menu">
    <div role="menuitem" data-testid="model-selector-orchestrator">
      <span class="shrink-0 text-sm text-left">Orchestrator</span>
      <span data-testid="model-selector-orchestrator-model" class="min-w-0 truncate opacity-70 text-sm">Neon Extra High</span>
      <div class="bg-secondary opacity-70 flex items-center gap-1 rounded-full px-1.5 text-sm"><span id="orch-new">New</span></div>
    </div>
    <div role="menuitem">
      <span data-testid="model-selector-effort-group" class="truncate text-sm text-left">Gemini 4</span>
      <span class="shrink-0 opacity-70 text-sm">Medium</span>
      <div class="bg-secondary opacity-70 flex items-center gap-1 rounded-full px-1.5 text-sm"><span id="effort-new">New</span></div>
    </div>
    <div role="menuitem">
      <span data-testid="model-selector-effort-group" class="truncate text-sm text-left">Gemini 4 Argon</span>
      <span class="shrink-0 opacity-70 text-sm">Medium</span>
      <div class="bg-secondary opacity-70 flex items-center gap-1 rounded-full px-1.5 text-sm"><span id="effort-leaving">Leaving Soon</span></div>
    </div>
  </div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-orch">Offloads routine steps to a faster executor. Same quality, fewer tokens used.</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-argon">The original Gemini 4 model for advanced workflows. Leaving on Nov 30.</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-remote">Your Remote setting</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-local">Your This Computer setting</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-ws">Workspace setting</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-proj">Project setting</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-pii">Do not use for PII/NTK data.</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-dyn">MyApp setting</div></div>
  <div role="tooltip"><div class="max-w-[200px]" id="t-generic">Settings</div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#orch-new'), '新增');
  assert.equal(text(doc, '#effort-new'), '新增');
  assert.equal(text(doc, '#effort-leaving'), '即将下线');
  assert.equal(text(doc, '#t-orch'), '将常规步骤交给更快的执行模型。同等质量，消耗更少 token。');
  assert.equal(text(doc, '#t-argon'), '适用于高级工作流的初代 Gemini 4 模型。将于 11 月 30 日下线。');
  assert.equal(text(doc, '#t-remote'), '你的远程设置');
  assert.equal(text(doc, '#t-local'), '你的本机设置');
  assert.equal(text(doc, '#t-ws'), '工作区设置');
  assert.equal(text(doc, '#t-proj'), '项目设置');
  assert.equal(text(doc, '#t-pii'), '请勿用于 PII/NTK 数据。');
  assert.equal(text(doc, '#t-dyn'), 'MyApp setting');
  assert.equal(text(doc, '#t-generic'), 'Settings');
  dom.window.close();
});

test('2.34 send shortcut tooltips, sandbox hover card, conversation hover card and automation-next-run title work safely', () => {
  const dom = mount(`
    <div role="tooltip" id="send-cmd">Send Message ⌘⏎</div>
    <div role="tooltip" id="send-ctrl">Send Message Ctrl+Enter</div>
    <div role="tooltip"><div class="flex flex-col gap-0.5 text-sm text-left max-w-[320px]">
      <div id="queue-cmd">Queue Message ⌘⏎</div>
      <div id="imm-ctrl">Send Immediately Ctrl+Enter</div>
    </div></div>
    <span class="flex items-center" aria-label="This command ran in the sandbox." id="sb-trigger"></span>
    <div data-hover-card-popup="" class="text-secondary-foreground w-auto max-w-xs text-sm"><div id="sb-body"></div></div>
    <div data-hover-card-popup="" class="w-72"><div id="other-hc">This command ran in the sandbox.</div></div>
    <div data-hover-card-popup="" class="!p-0 !gap-0 overflow-hidden">
      <div class="flex flex-col gap-1.5 p-3">
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center gap-1 text-sm text-muted-foreground">
            <span class="shrink-0 flex items-center"><span data-testid="attention-dot"></span></span>
            <span class="truncate" id="hc-action">Action required</span>
          </div>
          <div class="flex items-center gap-1 text-sm text-muted-foreground">
            <span class="shrink-0 flex items-center"><span data-testid="status-loading-spinner"></span></span>
            <span class="truncate" id="hc-working">Working</span>
          </div>
          <div class="flex items-center gap-1 text-sm text-muted-foreground">
            <span class="shrink-0 flex items-center"><svg><path d="M530-140V-290.77"></path></svg></span>
            <span class="truncate" id="hc-forked">Forked conversation</span>
          </div>
          <div class="flex items-center gap-1 text-sm text-muted-foreground">
            <span class="shrink-0 flex items-center"><svg><path d="M0 0"></path></svg></span>
            <span class="truncate" id="hc-proj">Working</span>
          </div>
        </div>
      </div>
    </div>
    <span data-testid="automation-next-run" title="Approximate; may start a few minutes later" id="next-run">Settings</span>
    <footer aria-label="Plugin metadata" data-testid="plugin-detail-footer" id="pf">
      <dl>
        <div><dt id="pf-dev">Developer</dt><dd data-testid="plugin-detail-footer-author" id="pf-author">Settings</dd></div>
        <div><dt id="pf-ver">Version</dt><dd data-testid="plugin-detail-footer-version" id="pf-ver-val">Settings</dd></div>
        <div><dt id="pf-links">Links</dt></div>
      </dl>
    </footer>`);
  const doc = dom.window.document;
  const sb = doc.getElementById('sb-body');
  const link = doc.createElement('a');
  link.className = 'text-link hover:underline';
  link.textContent = 'Learn more';
  sb.append(doc.createTextNode('This command ran in the sandbox.'), doc.createTextNode(' '), link, doc.createTextNode('.'));
  dom.window.__AGY_ZH_RUNTIME__.translate(sb);

  assert.equal(text(doc, '#send-cmd'), '发送消息 ⌘⏎');
  assert.equal(text(doc, '#send-ctrl'), '发送消息 Ctrl+Enter');
  assert.equal(text(doc, '#queue-cmd'), '将消息加入队列 ⌘⏎');
  assert.equal(text(doc, '#imm-ctrl'), '立即发送 Ctrl+Enter');
  assert.equal(doc.getElementById('sb-trigger').getAttribute('aria-label'), '此命令在沙盒中运行。');
  assert.equal(sb.textContent, '此命令在沙盒中运行。 了解更多.');
  assert.equal(text(doc, '#other-hc'), 'This command ran in the sandbox.');
  assert.equal(text(doc, '#hc-action'), '需要采取行动');
  assert.equal(text(doc, '#hc-working'), '正在处理');
  assert.equal(text(doc, '#hc-forked'), '分支对话');
  assert.equal(text(doc, '#hc-proj'), 'Working');
  assert.equal(doc.getElementById('next-run').getAttribute('title'), '预计时间，可能会延迟几分钟启动');
  assert.equal(text(doc, '#next-run'), 'Settings');
  assert.equal(doc.getElementById('pf').getAttribute('aria-label'), '插件元数据');
  assert.equal(text(doc, '#pf-dev'), '开发者');
  assert.equal(text(doc, '#pf-ver'), '版本');
  assert.equal(text(doc, '#pf-links'), '链接');
  assert.equal(text(doc, '#pf-author'), 'Settings');
  assert.equal(text(doc, '#pf-ver-val'), 'Settings');
  dom.window.close();
});

test('2.34 zI tooltips, toolbar hints, git actions and notifications translate while preserving dynamic values', () => {
  const dom = mount(`
    <div role="tooltip" id="t-img">Environment paused. Click to resume it and load the image.</div>
    <div role="tooltip" id="t-vid">Environment paused. Click to resume it and load the video.</div>
    <div role="tooltip"><div id="t-search"></div></div>
    <div role="tooltip" id="t-skip">Skip (Esc), Skip All (⌘Esc)</div>
    <div role="tooltip" id="t-citc">This is a CitC workspace (Fig share)</div>
    <div role="tooltip" id="t-speed">Voice speed, 1.5x</div>
    <div role="tooltip" id="t-msg">Write a message</div>
    <div role="tooltip" id="t-appmenu">Managed by application menu</div>
    <div role="tooltip" id="t-org">managed by your organization</div>
    <div role="tooltip" id="t-nosb">Terminal sandbox is not supported in this environment</div>
    <div role="tooltip" id="t-saved">Saved!</div>
    <div id="plain-saved">Saved!</div>
    <div role="tooltip" id="t-wrap">Disable Word Wrap (Alt+Z)</div>
    <div role="tooltip" id="t-auto">Creates a local automation that runs on this computer</div>
    <div role="tooltip" id="t-sched">Change schedule</div>
    <div role="tooltip" id="t-model">Change model</div>
    <div role="tooltip" id="t-amend">Amend staged changes into the current commit</div>
    <div role="tooltip" id="t-amend-fp">Amend staged changes into the current commit. This commit is already pushed; amending will require a force push.</div>
    <div role="tooltip" id="t-push">Push 3 commits to origin/main</div>
    <div role="tooltip" id="t-pub">Publish feat/ui to origin</div>
    <div role="tooltip" id="t-chk">Checked out in /tmp/wt-1</div>
    <div role="status" id="n-commit">Committed to main.</div>
    <div role="status" id="n-push">Pushed 2 commits to origin/main.</div>
    <div role="status" id="n-read">Marked 4 conversations as read</div>
    <div role="status" id="n-ssh">This window's agents, files, and terminals are on devbox-1.</div>
    <button data-testid="voice-dock-compose" aria-label="Close message" id="b-compose"></button>
    <input placeholder="Search conversations, commands, and code..." id="i-search" />
  `);
  const doc = dom.window.document;
  const searchTip = doc.getElementById('t-search');
  searchTip.append(
    doc.createTextNode('Web search prioritized results from '),
    doc.createTextNode('developer.mozilla.org'),
    doc.createTextNode('. The LLM decided that this would yield the best results. If this is not desired, you can simply tell the agent to search without a domain filter.'),
  );
  dom.window.__AGY_ZH_RUNTIME__.translate(searchTip);

  assert.equal(text(doc, '#t-img'), '环境已暂停。点击恢复并加载图片。');
  assert.equal(text(doc, '#t-vid'), '环境已暂停。点击恢复并加载视频。');
  assert.equal(searchTip.textContent, '网页搜索优先展示了来自 developer.mozilla.org 的结果。大语言模型认为这样能获得最佳结果。如果不需要，可直接告知智能体不要按域名筛选搜索。');
  assert.equal(text(doc, '#t-skip'), '跳过（Esc），全部跳过（⌘Esc）');
  assert.equal(text(doc, '#t-citc'), '这是一个 CitC 工作区（Fig 共享）');
  assert.equal(text(doc, '#t-speed'), '语音速度，1.5x');
  assert.equal(text(doc, '#t-msg'), '输入消息');
  assert.equal(text(doc, '#t-appmenu'), '由应用菜单管理');
  assert.equal(text(doc, '#t-org'), '由您的组织管理');
  assert.equal(text(doc, '#t-nosb'), '当前环境不支持终端沙盒');
  assert.equal(text(doc, '#t-saved'), '已保存！');
  assert.equal(text(doc, '#plain-saved'), 'Saved!');
  assert.equal(text(doc, '#t-wrap'), '关闭自动换行（Alt+Z）');
  assert.equal(text(doc, '#t-auto'), '创建在此电脑上运行的本地自动化任务');
  assert.equal(text(doc, '#t-sched'), '更改计划');
  assert.equal(text(doc, '#t-model'), '更改模型');
  assert.equal(text(doc, '#t-amend'), '将已暂存更改追加到当前提交');
  assert.equal(text(doc, '#t-amend-fp'), '将已暂存更改追加到当前提交。该提交已推送，追加后需要强制推送。');
  assert.equal(text(doc, '#t-push'), '推送 3 个提交到 origin/main');
  assert.equal(text(doc, '#t-pub'), '将 feat/ui 发布到 origin');
  assert.equal(text(doc, '#t-chk'), '已在 /tmp/wt-1 检出');
  assert.equal(text(doc, '#n-commit'), '已提交到 main。');
  assert.equal(text(doc, '#n-push'), '已推送 2 个提交到 origin/main。');
  assert.equal(text(doc, '#n-read'), '已将 4 个对话标为已读');
  assert.equal(text(doc, '#n-ssh'), '此窗口的智能体、文件和终端均位于 devbox-1。');
  assert.equal(doc.getElementById('b-compose').getAttribute('aria-label'), '关闭消息输入框');
  assert.equal(doc.getElementById('i-search').getAttribute('placeholder'), '搜索对话、命令和代码...');
  dom.window.close();
});

test('2.34 cancel, voice record, settings shortcuts, MCP tool and token budget tooltips translate with shortcuts intact', () => {
  const dom = mount(`
    <button type="button" data-testid="input-cancel-button" aria-label="Cancel (⌃C)" id="btn-cancel-mac"></button>
    <button type="button" data-testid="input-cancel-button" aria-label="Cancel (Ctrl+D)" id="btn-cancel-win"></button>
    <div role="tooltip" id="t-cancel-mac">Cancel (⌃C)</div>
    <div role="tooltip" id="t-cancel-win">Cancel (Ctrl+D)</div>
    <div role="tooltip" id="t-rec"></div>
    <div role="tooltip" id="t-stop-rec"></div>
    <div role="tooltip" id="t-stop-send">Stop Recording and Send</div>
    <div role="tooltip"><span class="flex flex-col gap-1 whitespace-nowrap">
      <span id="sc-1">⌘⏎ Sends immediately</span>
      <span id="sc-2">⌥⏎ Queues after the turn</span>
      <span id="sc-3">⌥⏎ On empty prompt, sends next in queue</span>
    </span></div>
    <div role="tooltip" id="t-sub">Submit (⏎)</div>
    <div role="tooltip" id="t-cont">Continue (Enter)</div>
    <div role="tooltip" id="t-cmt">Comment (⌘M)</div>
    <div role="tooltip" id="t-dis">Click to disable tool</div>
    <div role="tooltip" id="t-en">Click to enable tool</div>
    <div role="tooltip" id="t-blk">Blocked by organization policy</div>
    <div role="tooltip" id="t-copy">Copied to clipboard</div>
    <div role="tooltip" id="t-unarch">Unarchive</div>
    <div role="tooltip" id="t-mute">Mute Antigravity</div>
    <div role="tooltip" id="t-mplug">Managed by the GitHub plugin</div>
    <div role="tooltip" id="t-b1">2 rules exceeded the rules budget and were demoted from full inline content to a file-path pointer.</div>
    <div role="tooltip" id="t-b2">All tools in this MCP server (12,400 tokens) exceeded the customization budget and were excluded from context.</div>
  `);
  const doc = dom.window.document;
  for (const [id, label] of [['t-rec', 'Record Audio'], ['t-stop-rec', 'Stop Recording']]) {
    const el = doc.getElementById(id);
    const key = doc.createElement('span');
    key.className = 'opacity-50';
    key.textContent = '⇧⌘R';
    el.append(doc.createTextNode(label), doc.createTextNode(' '), key);
    dom.window.__AGY_ZH_RUNTIME__.translate(el);
  }
  assert.equal(doc.getElementById('btn-cancel-mac').getAttribute('aria-label'), '取消（⌃C）');
  assert.equal(doc.getElementById('btn-cancel-win').getAttribute('aria-label'), '取消（Ctrl+D）');
  assert.equal(text(doc, '#t-cancel-mac'), '取消（⌃C）');
  assert.equal(text(doc, '#t-cancel-win'), '取消（Ctrl+D）');
  assert.equal(text(doc, '#t-rec'), '录制音频 ⇧⌘R');
  assert.equal(text(doc, '#t-stop-rec'), '停止录制 ⇧⌘R');
  assert.equal(text(doc, '#t-stop-send'), '停止录制并发送');
  assert.equal(text(doc, '#sc-1'), '⌘⏎ 立即发送');
  assert.equal(text(doc, '#sc-2'), '⌥⏎ 在当前轮次后排队发送');
  assert.equal(text(doc, '#sc-3'), '⌥⏎ 输入为空时发送队列中的下一条');
  assert.equal(text(doc, '#t-sub'), '提交（⏎）');
  assert.equal(text(doc, '#t-cont'), '继续（Enter）');
  assert.equal(text(doc, '#t-cmt'), '评论（⌘M）');
  assert.equal(text(doc, '#t-dis'), '点击禁用工具');
  assert.equal(text(doc, '#t-en'), '点击启用工具');
  assert.equal(text(doc, '#t-blk'), '组织策略已禁止');
  assert.equal(text(doc, '#t-copy'), '已复制到剪贴板');
  assert.equal(text(doc, '#t-unarch'), '取消归档');
  assert.equal(text(doc, '#t-mute'), '静音 Antigravity');
  assert.equal(text(doc, '#t-mplug'), '由插件“GitHub”管理');
  assert.equal(text(doc, '#t-b1'), '2 条规则超出了规则预算，已从完整内联内容降级为文件路径指针。');
  assert.equal(text(doc, '#t-b2'), '此 MCP 服务器中的所有工具（12,400 个 token）超出了自定义预算，已从上下文中排除。');
  dom.window.close();
});
