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
const toast = (tag, id, title, message = '') => `<div data-testid="toast-notification" data-notification-tag="${tag}">
  <div class="flex flex-col gap-1"><div class="flex items-start justify-between gap-2">
    <div class="font-medium leading-normal select-text flex-1 min-w-0"><span id="${id}-t">${title}</span></div></div>
    ${message ? `<div class="text-secondary-foreground leading-snug select-text flex flex-col gap-1"><span class="whitespace-pre-line" id="${id}-m">${message}</span></div>` : ''}</div></div>`;

test('2.38 离线机器通知、只读会话原因与项目标题后缀只翻译固定文案', () => {
  const dom = mount(`
    ${toast('conversation-location-offline', 'off', 'Build Box is offline', 'You can open its conversations when it reconnects.')}
    ${toast('delete-conversation-read-only', 'ro-del', "Couldn't delete conversation", "This conversation isn't available here right now.")}
    ${toast('set-permissions-conversation-read-only', 'ro-perm', "Couldn't set permissions for conversation", 'Machine paused by admin')}
    ${toast('pin-conversation-read-only', 'ro-pin', "Couldn't pin conversation", "This conversation isn't available here right now.")}
    ${toast('send-disabled-reason', 'send-a', "This conversation isn't available here right now.")}
    ${toast('send-disabled-reason', 'send-b', 'The models of this machine are still loading.')}
    ${toast('other-tag', 'other', 'Build Box is offline', "This conversation isn't available here right now.")}
    ${tooltip('tip-load', 'The models of this machine are still loading.')}
    <h3><button data-testid="project-header" aria-label="Demo, Build Box, Offline"><span class="flex-1"><span class="truncate"><span id="p-label">Demo</span><span class="text-muted-foreground" id="p-machine"> · Build Box</span><span class="text-muted-foreground" id="p-off"> · Offline</span></span></span></button></h3>
    <button data-testid="project-header" aria-label="Demo, Offline" id="ph2"></button>
    <button data-testid="other-header" aria-label="Demo, Offline" id="ph3"></button>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#off-t'), 'Build Box 已离线');
  assert.equal(text(doc, '#off-m'), '重新连接后即可打开其会话。');
  assert.equal(text(doc, '#ro-del-t'), '无法对会话执行“删除”操作');
  assert.equal(text(doc, '#ro-del-m'), '此会话当前无法在此处使用。');
  assert.equal(text(doc, '#ro-perm-t'), '无法对会话执行“设置权限”操作');
  assert.equal(text(doc, '#ro-perm-m'), 'Machine paused by admin');
  assert.equal(text(doc, '#ro-pin-t'), '无法对会话执行“置顶”操作');
  assert.equal(text(doc, '#send-a-t'), '此会话当前无法在此处使用。');
  assert.equal(text(doc, '#send-b-t'), '该电脑的模型仍在加载中。');
  assert.equal(text(doc, '#other-t'), 'Build Box is offline');
  assert.equal(text(doc, '#other-m'), "This conversation isn't available here right now.");
  assert.equal(text(doc, '#tip-load'), '该电脑的模型仍在加载中。');
  assert.equal(text(doc, '#p-label'), 'Demo');
  assert.equal(text(doc, '#p-machine'), ' · Build Box');
  assert.equal(text(doc, '#p-off'), ' · 离线');
  assert.equal(attr(doc, '[data-testid="project-header"]', 'aria-label'), 'Demo, Build Box, 离线');
  assert.equal(attr(doc, '#ph2', 'aria-label'), 'Demo, 离线');
  assert.equal(attr(doc, '#ph3', 'aria-label'), 'Demo, Offline');
  dom.window.close();
});

test('2.38 语音听写错误卡片、聊天输入框错误条与收尾状态翻译固定文案', () => {
  const card = (title, message) => `<div class="flex flex-col p-2.5 pl-3 rounded-2xl border bg-card shadow-md"><div class="flex items-center justify-between gap-2">
    <div class="flex items-center gap-1.5 select-none overflow-hidden text-ellipsis whitespace-nowrap text-sm text-secondary-foreground font-medium min-w-0"><span class="shrink-0 flex items-center"></span><span class="overflow-hidden text-ellipsis">${title}</span></div>
    <div class="flex items-center gap-1 shrink-0"><button aria-label="Dismiss"></button></div></div>
    <div class="text-foreground"><div class="pt-1.5 break-words">${message}</div></div></div>`;
  const messages = [
    'Permission was denied. Allow microphone access in your browser or system settings and try again.',
    'No microphone was found. Connect or enable an audio input device and try again.',
    'Could not access your microphone. Make sure no other app is using it and try again.',
    'Your sign-in session expired. Sign in again to use voice dictation.',
    'Voice dictation is temporarily busy or another session is active. Close other dictation sessions or try again in a moment.',
    'Voice dictation is unavailable right now. Check your permissions or try again later.',
    'Voice dictation timed out. Please try again.',
    'Voice dictation lost connection. Check your network and try again.',
    'Voice dictation failed. Please try again.',
  ];
  const dom = mount(`${card('Voice dictation error', 'Voice dictation timed out. Please try again.')}
    ${messages.map((message, index) => `<div role="alert" data-testid="chat-composer-dictation-error"><span class="min-w-0 break-words" id="bar-${index}">${message}</span><button data-testid="chat-composer-dictation-error-dismiss" aria-label="Dismiss voice dictation error" id="bar-dismiss-${index}">×</button></div>`).join('')}
    <div data-testid="chat-composer-dictation-finalizing" role="status"><svg></svg><span class="sr-only" id="fin">Finalizing transcription…</span></div>
    ${tooltip('fin-tip', 'Finalizing…')}
    <div data-testid="user-message-content" id="user-msg">Voice dictation timed out. Please try again.</div>
    <div data-testid="planner-response-text"><div class="pt-1.5 break-words" id="ai-msg">Voice dictation timed out. Please try again.</div></div>
    <div class="flex flex-col p-2.5"><div class="text-foreground"><div class="pt-1.5 break-words" id="plain-card">Voice dictation failed. Please try again.</div></div></div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('span.overflow-hidden.text-ellipsis').textContent, '语音输入出错');
  assert.equal(doc.querySelector('[class~="pt-1.5"]').textContent, '语音输入已超时，请重试。');
  assert.deepEqual(messages.map((_, index) => text(doc, `#bar-${index}`)), [
    '权限被拒绝。请在浏览器或系统设置中允许访问麦克风，然后重试。',
    '未找到麦克风。请连接或启用音频输入设备后重试。',
    '无法访问麦克风。请确认没有其他应用正在占用，然后重试。',
    '登录会话已过期。请重新登录后再使用语音输入。',
    '语音输入暂时繁忙，或另有会话正在使用。请关闭其他语音输入会话，或稍后重试。',
    '语音输入当前不可用。请检查权限，或稍后重试。',
    '语音输入已超时，请重试。',
    '语音输入连接中断。请检查网络后重试。',
    '语音输入失败，请重试。',
  ]);
  assert.equal(attr(doc, '#bar-dismiss-0', 'aria-label'), '关闭语音输入错误提示');
  assert.equal(text(doc, '#bar-dismiss-0'), '×');
  assert.equal(text(doc, '#fin'), '正在完成转写…');
  assert.equal(text(doc, '#fin-tip'), '正在完成…');
  assert.equal(text(doc, '#user-msg'), 'Voice dictation timed out. Please try again.');
  assert.equal(text(doc, '#ai-msg'), 'Voice dictation timed out. Please try again.');
  dom.window.close();
});

test('2.38 语音通话评分条、反馈标签与占位符翻译固定文案', () => {
  const chip = (id, label) => `<button type="button" data-testid="voice-call-feedback-chip-${id}" aria-pressed="false" id="chip-${id}">${label}</button>`;
  const dom = mount(`
    <div data-testid="voice-call-feedback" class="flex w-full max-w-xl flex-col pb-2">
      <div class="flex items-center gap-0.5 px-1"><span class="pr-1 text-sm text-muted-foreground select-none" id="rate">Rate call</span>
        <button data-testid="voice-call-feedback-up" aria-label="Good voice call" aria-pressed="true"></button>
        <button data-testid="voice-call-feedback-down" aria-label="Bad voice call" aria-pressed="false"></button></div>
      <div data-testid="voice-call-feedback-details">
        <div class="text-sm font-semibold text-foreground" id="prompt-up">What did you like? Select any that apply (optional).</div>
        <div class="flex w-full flex-wrap">${chip('got_it_done', 'Got it done')}${chip('clear_answers', 'Clear answers')}${chip('understood_me', 'Understood me')}${chip('accurate', 'Accurate')}${chip('natural_voice', 'Natural voice')}${chip('fast_replies', 'Fast replies')}</div>
        <textarea data-testid="voice-call-feedback-text" aria-label="Additional voice call feedback" placeholder="What did you like about this call? (optional)" id="note-up"></textarea>
        <button data-testid="voice-call-feedback-skip" id="skip">Skip</button><button data-testid="voice-call-feedback-submit" id="submit">Submit</button></div>
      <div data-testid="voice-call-feedback-details">
        <div class="text-sm font-semibold text-foreground" id="prompt-down">What was off? Select any that apply (optional).</div>
        <div class="flex w-full flex-wrap">${chip('misheard_me', 'Misheard me')}${chip('made_things_up', 'Made things up')}${chip('too_wordy', 'Too wordy')}${chip('too_slow', 'Too slow')}${chip('didnt_do_it', "Didn't do it")}${chip('call_dropped', 'Call dropped')}${chip('cut_me_off', 'Cut me off')}</div>
        <textarea data-testid="voice-call-feedback-text" aria-label="Additional voice call feedback" placeholder="Tell us anything else here (optional)" id="note-down"></textarea></div>
    </div>
    <div data-testid="voice-call-feedback-thanks"><svg></svg><span id="thanks">Thanks for the feedback</span></div>
    <div id="a11y-live-announcer"><div id="a11y-live-announcer-polite" aria-live="polite">Thanks for the feedback</div></div>
    <button id="plain-accurate">Accurate</button><span id="plain-text">Rate call</span><div data-testid="user-message-content" id="user-msg">Thanks for the feedback</div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#rate'), '评价通话');
  assert.equal(attr(doc, '[data-testid="voice-call-feedback-up"]', 'aria-label'), '通话良好');
  assert.equal(attr(doc, '[data-testid="voice-call-feedback-down"]', 'aria-label'), '通话不佳');
  assert.equal(text(doc, '#prompt-up'), '哪些方面你比较满意？可多选（可选）。');
  assert.equal(text(doc, '#prompt-down'), '哪些方面有问题？可多选（可选）。');
  assert.deepEqual([...doc.querySelectorAll('[data-testid^="voice-call-feedback-chip-"]')].map(node => node.textContent), [
    '完成了任务', '回答清晰', '理解了我', '准确', '声音自然', '回复迅速',
    '听错了我的话', '编造内容', '太啰嗦', '太慢', '没有完成', '通话中断', '打断了我']);
  assert.deepEqual([...doc.querySelectorAll('[data-testid="voice-call-feedback-text"]')].map(node => node.getAttribute('aria-label')),
    ['补充通话反馈', '补充通话反馈']);
  assert.equal(attr(doc, '#note-up', 'placeholder'), '你喜欢这次通话的哪些方面？（可选）');
  assert.equal(attr(doc, '#note-down', 'placeholder'), '还有什么想告诉我们的？请在此填写（可选）');
  assert.equal(text(doc, '#skip'), '跳过');
  assert.equal(text(doc, '#submit'), '提交');
  assert.equal(text(doc, '#thanks'), '感谢你的反馈');
  assert.equal(text(doc, '#a11y-live-announcer-polite'), '感谢你的反馈');
  assert.equal(text(doc, '#plain-accurate'), 'Accurate');
  assert.equal(text(doc, '#plain-text'), 'Rate call');
  assert.equal(text(doc, '#user-msg'), 'Thanks for the feedback');
  dom.window.close();
});

test('2.38 侧栏分区、已更改文件展开按钮、排队选项说明、筛选按钮与移动层级面板翻译固定文案', () => {
  const header = (title, id) => `<div data-testid="section-header" data-title="${title}" data-collapsed="false"><div data-testid="coordinator-section-header" class="group/section-header flex items-center justify-between select-none"><h2 class="text-sm select-none m-0"><button type="button" aria-expanded="true"><span class="truncate" id="${id}">${title}</span></button></h2></div></div>`;
  const dom = mount(`${header('Personal Agents', 'h-personal')}${header('Team Agents', 'h-team')}${header('Team Agents Archive', 'h-other')}
    <button data-testid="changed-files-show-more" id="more-a">Show 12 more</button>
    <button data-testid="changed-files-show-more" id="more-b">Show 200 more (1,350 remaining)</button>
    <button id="more-c">Show 12 more</button>
    <div class="max-w-2xl mx-auto flex-col gap-4"><span id="after-tool">Send after the current tool call.</span></div>
    <span id="outside">Send after the current tool call.</span>
    <button aria-label="Filter workspaces" id="f-ws"></button><button aria-label="Filter projects" id="f-pr"></button>
    ${tooltip('f-tip-1', 'Filter workspaces')}${tooltip('f-tip-2', 'Filter projects')}
    <div data-testid="mobile-layer-jump-sheet" aria-label="Navigation stack" role="dialog">
      <nav><div id="nav-stack" class="px-2 py-1 text-sm font-medium text-muted-foreground">Navigation stack</div><div><button>Home</button></div></nav>
      <nav><div id="nav-quick" class="px-2 py-1 text-sm font-medium text-muted-foreground">Quick switch</div><div><button>Quick</button></div></nav></div>
    `);
  const doc = dom.window.document;
  assert.equal(text(doc, '#h-personal'), '个人智能体');
  assert.equal(text(doc, '#h-team'), '团队智能体');
  assert.equal(text(doc, '#h-other'), 'Team Agents Archive');
  assert.equal(text(doc, '#more-a'), '再显示 12 个文件');
  assert.equal(text(doc, '#more-b'), '再显示 200 个文件（剩余 1,350 个）');
  assert.equal(text(doc, '#more-c'), 'Show 12 more');
  assert.equal(text(doc, '#after-tool'), '在当前工具调用结束后发送。');
  assert.equal(text(doc, '#outside'), 'Send after the current tool call.');
  assert.equal(attr(doc, '#f-ws', 'aria-label'), '筛选工作区');
  assert.equal(attr(doc, '#f-pr', 'aria-label'), '筛选项目');
  assert.equal(text(doc, '#f-tip-1'), '筛选工作区');
  assert.equal(text(doc, '#f-tip-2'), '筛选项目');
  assert.equal(attr(doc, '[data-testid="mobile-layer-jump-sheet"]', 'aria-label'), '导航层级');
  assert.equal(text(doc, '#nav-stack'), '导航层级');
  assert.equal(text(doc, '#nav-quick'), '快速切换');
  dom.window.close();
});

test('2.38 插件面板状态、用户数与新会话提示翻译固定文案并保护插件内容', () => {
  const dom = mount(`
    <div class="absolute inset-0 flex flex-col items-center justify-center" role="alert"><div id="pp-one">Could not load the plugin panel.</div><button>Retry</button></div>
    <div class="p-4 text-red-500 flex flex-col gap-2" role="alert"><div id="pp-many">Could not load plugin panels.</div><div><button>Retry</button></div></div>
    <div class="p-4 text-red-500 flex flex-col gap-2" role="alert"><div id="pp-unavailable">Plugin panel is unavailable.</div></div>
    <div class="p-4 text-red-500 flex flex-col gap-2" role="alert"><div id="pp-start">Could not start the plugin panel.</div><pre id="pp-error">Could not start the plugin panel.</pre></div>
    <div class="p-4 text-muted-foreground flex flex-col gap-2"><div id="pp-stopped">Plugin panel is stopped.</div><div><button>Start</button></div></div>
    <div data-testid="plugins-submenu-error" role="alert" class="px-2 py-1 text-sm text-error" id="pp-submenu">Could not load plugin panels</div>
    <div class="flex items-center gap-2 text-sm text-muted-foreground min-w-0 empty:hidden"><span class="inline-flex items-center gap-1 text-sm text-muted-foreground tabular-nums shrink-0"><span aria-hidden="true" class="inline-flex shrink-0"></span><span aria-hidden="true" data-testid="plugin-detail-user-count" id="uc-low">&lt;1K users</span><span class="sr-only" id="uc-low-sr">Fewer than 1,000 users</span></span></div>
    <span class="inline-flex items-center gap-1 text-sm text-muted-foreground tabular-nums shrink-0"><span aria-hidden="true" data-testid="plugin-detail-user-count" id="uc-many">12K users</span><span class="sr-only" id="uc-many-sr">12,345 users</span></span>
    <div class="agy-card relative isolate flex items-center gap-3 p-3 rounded-xl h-[72px]" data-testid="customization-card"><div class="flex-1 min-w-0 flex flex-col gap-0.5 pr-4">
      <div class="flex items-center gap-1.5 min-w-0"><div class="font-medium text-foreground truncate"><a id="uc-card-name">Add Skill</a></div>
        <span class="inline-flex items-center gap-0.5 text-xs text-muted-foreground tabular-nums shrink-0"><span aria-hidden="true" data-testid="customization-card-user-count" id="uc-card">12K</span><span class="sr-only" id="uc-card-sr">1 user</span></span></div>
      <div class="text-sm text-muted-foreground truncate" id="uc-card-desc">Available Locally</div></div></div>
    ${tooltip('uc-tip', '1,200,000 users')}${tooltip('uc-tip-low', 'Fewer than 1,000 users')}${tooltip('uc-tip-other', 'Alice has 5 users')}
    <span id="uc-plain">12K users</span><h1 class="text-2xl font-bold tracking-tight leading-tight text-foreground truncate min-w-0" id="uc-name">12K users</h1>
    <p data-testid="remote-new-conversation-hint" class="flex items-center gap-1.5 text-sm text-muted-foreground m-0"><svg></svg><span id="hint-a">Available in new conversations</span></p>
    <div data-testid="customizations-marketplace"><p data-testid="remote-new-conversation-hint" class="px-3"><svg></svg><span id="hint-b">Added customizations are available in new conversations</span></p></div>
    <span id="hint-plain">Available in new conversations</span>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#pp-one'), '无法加载插件面板。');
  assert.equal(text(doc, '#pp-many'), '无法加载插件面板。');
  assert.equal(text(doc, '#pp-unavailable'), '插件面板不可用。');
  assert.equal(text(doc, '#pp-start'), '无法启动插件面板。');
  assert.equal(text(doc, '#pp-error'), 'Could not start the plugin panel.');
  assert.equal(text(doc, '#pp-stopped'), '插件面板已停止。');
  assert.equal(text(doc, '#pp-submenu'), '无法加载插件面板');
  assert.equal(text(doc, '#uc-low'), '<1K 位用户');
  assert.equal(text(doc, '#uc-low-sr'), '不足 1,000 位用户');
  assert.equal(text(doc, '#uc-many'), '12K 位用户');
  assert.equal(text(doc, '#uc-many-sr'), '12,345 位用户');
  assert.equal(text(doc, '#uc-card'), '12K');
  assert.equal(text(doc, '#uc-card-sr'), '1 位用户');
  assert.equal(text(doc, '#uc-card-name'), 'Add Skill');
  assert.equal(text(doc, '#uc-card-desc'), 'Available Locally');
  assert.equal(text(doc, '#uc-tip'), '1,200,000 位用户');
  assert.equal(text(doc, '#uc-tip-low'), '不足 1,000 位用户');
  assert.equal(text(doc, '#uc-tip-other'), 'Alice has 5 users');
  assert.equal(text(doc, '#uc-plain'), '12K users');
  assert.equal(text(doc, '#uc-name'), '12K users');
  assert.equal(text(doc, '#hint-a'), '在新会话中可用');
  assert.equal(text(doc, '#hint-b'), '已添加的自定义配置将在新会话中可用');
  assert.equal(text(doc, '#hint-plain'), 'Available in new conversations');
  dom.window.close();
});

// 与 React 一致：相邻字符串子节点各自成为独立文本节点。
function mountSplit(html, splitSelectors) {
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`, { url: 'https://127.0.0.1:42000/', runScripts: 'outside-only' });
  for (const [selector, pieces] of splitSelectors) {
    const parent = dom.window.document.querySelector(selector);
    for (const node of [...parent.childNodes].filter(item => item.nodeType === 3)) node.remove();
    for (const piece of pieces) {
      if (typeof piece === 'string') parent.append(dom.window.document.createTextNode(piece));
      else parent.append(parent.querySelector(piece.keep));
    }
  }
  dom.window.eval(script);
  return dom;
}

test('2.38 技能删除、替换与上传界面翻译固定文案并保留技能名称', () => {
  const dom = mountSplit(`
    <div role="dialog" data-testid="delete-skill-modal">
      <div class="text-secondary-foreground mb-3" id="del-remote"><strong>my-skill</strong></div>
      <div class="text-secondary-foreground mb-3" id="del-local"><strong>my-skill</strong></div>
      <div data-testid="delete-skill-permanent-warning"><span id="warn-remote"><strong>This cannot be undone.</strong></span></div>
      <div data-testid="delete-skill-permanent-warning"><span id="warn-local"><strong>This cannot be undone.</strong></span></div>
    </div>
    <div role="dialog"><h2 id="replace-title">Replace Skill</h2>
      <div data-testid="replace-skill-modal"><div class="text-secondary-foreground mb-4" id="replace-body"><strong>my-skill</strong></div>
        <button data-testid="cancel-replace-skill">Cancel</button><button data-testid="confirm-replace-skill">Replace</button></div></div>
    <div role="menu"><div role="menuitem" id="menu-copy">Copy Path</div><div role="menuitem" id="menu-upload"><svg></svg>Upload to Remote</div></div>
    <span role="img" data-testid="skill-location-local" aria-label="Available Locally" id="loc-local"></span>
    <span role="img" data-testid="skill-location-remote" aria-label="Available in Remote" id="loc-remote"></span>
    ${tooltip('loc-tip-1', 'Available Locally')}${tooltip('loc-tip-2', 'Available in Remote')}
    <button data-testid="upload-local-skill-button" aria-label="Upload my-skill to Remote" id="up-btn"><svg></svg>Upload</button>
    <button data-testid="upload-local-skill-button" aria-label="Upload other to Remote" id="up-btn-busy"><svg></svg>Uploading...</button>
    <button data-testid="upload-all-local-skills-button" id="up-all"><svg></svg>Upload all local (3)</button>
    <button data-testid="upload-all-local-skills-button" id="up-all-busy"><svg></svg>Uploading...</button>
    <button data-testid="add-skill-button" aria-label="Add Skill" id="add-skill"></button>${tooltip('add-tip', 'Add Skill')}
    <div role="status" data-testid="uploading-skill-row"><svg></svg><span class="truncate" id="uploading"><strong>my-skill</strong></span></div>
    <span id="plain-upload">Upload</span><button id="plain-btn" aria-label="Upload my-skill to Remote">Upload</button>`, [
    ['#del-remote', ['Delete ', { keep: 'strong' }, '?', ' ', 'This removes it from your remote personal skills.']],
    ['#del-local', ['Delete ', { keep: 'strong' }, '?', ' ', 'This removes it from your config directory.']],
    ['#warn-remote', [{ keep: 'strong' }, ' ', 'Re-upload the folder if you want it back.']],
    ['#warn-local', [{ keep: 'strong' }, ' ', 'Copy the folder elsewhere first if you might want it back.']],
    ['#replace-body', ['A personal skill named ', { keep: 'strong' }, ' already exists. Replace it with the selected folder?']],
    ['#uploading', ['Uploading', ' ', { keep: 'strong' }, '...']],
  ]);
  const doc = dom.window.document;
  assert.equal(text(doc, '#del-remote'), '确定删除此技能吗？这会将其从远程个人技能中移除：my-skill');
  assert.equal(text(doc, '#del-local'), '确定删除此技能吗？这会将其从配置目录中移除：my-skill');
  assert.equal(text(doc, '#warn-remote'), '此操作无法撤销。 如果想找回，请重新上传该文件夹。');
  assert.equal(text(doc, '#warn-local'), '此操作无法撤销。 如果以后可能需要，请先将文件夹复制到其他位置。');
  assert.equal(text(doc, '#replace-title'), '替换技能');
  assert.equal(text(doc, '#replace-body'), '已存在同名的个人技能，是否用所选文件夹替换？技能名称：my-skill');
  assert.equal(doc.querySelector('#replace-body strong').textContent, 'my-skill');
  assert.equal(text(doc, '[data-testid="cancel-replace-skill"]'), '取消');
  assert.equal(text(doc, '[data-testid="confirm-replace-skill"]'), '替换');
  assert.equal(text(doc, '#menu-copy'), '复制路径');
  assert.equal(text(doc, '#menu-upload'), '上传到远程');
  assert.equal(attr(doc, '#loc-local', 'aria-label'), '本地可用');
  assert.equal(attr(doc, '#loc-remote', 'aria-label'), '远程可用');
  assert.equal(text(doc, '#loc-tip-1'), '本地可用');
  assert.equal(text(doc, '#loc-tip-2'), '远程可用');
  assert.equal(attr(doc, '#up-btn', 'aria-label'), '将 my-skill 上传到远程');
  assert.equal(attr(doc, '#up-btn-busy', 'aria-label'), '将 other 上传到远程');
  assert.equal(text(doc, '#up-btn'), '上传');
  assert.equal(text(doc, '#up-btn-busy'), '正在上传…');
  assert.equal(text(doc, '#up-all'), '上传全部本地技能（3）');
  assert.equal(text(doc, '#up-all-busy'), '正在上传…');
  assert.equal(attr(doc, '#add-skill', 'aria-label'), '添加技能');
  assert.equal(text(doc, '#add-tip'), '添加技能');
  assert.equal(text(doc, '#uploading'), '正在上传技能：my-skill');
  assert.equal(doc.querySelector('#uploading strong').textContent, 'my-skill');
  assert.equal(text(doc, '#plain-upload'), 'Upload');
  assert.equal(attr(doc, '#plain-btn', 'aria-label'), 'Upload my-skill to Remote');
  dom.window.close();
});

test('2.38 MCP 动态 OAuth 登录提示翻译固定文案并保留服务器地址与错误原因', () => {
  const k3 = (id, message) => `<div class="p-3 rounded-md border bg-warning/10 text-foreground flex items-center justify-between gap-3"><div class="flex items-center gap-2"><svg></svg><span id="${id}">${message}</span></div><button aria-label="Connect Demo">Connect</button></div>`;
  const dom = mount(`
    <div data-testid="plugin-detail">${k3('k3-url', 'Enter your server URL to connect an account.')}${k3('k3-host', 'Your connection expired. Enter your server hostname to reconnect.')}</div>
    <div role="dialog"><div data-testid="mcp-config-modal">
      <div class="text-secondary-foreground text-sm select-none" id="oauth-desc">Enter your server URL to continue to OAuth sign-in.</div>
      <div class="text-sm text-red-500 bg-red-500/10 p-2 rounded" id="oauth-error">Failed to start sign-in: Server URL must be an HTTPS URL</div>
      <div class="text-sm text-red-500 bg-red-500/10 p-2 rounded" id="oauth-required">Please fill in all required fields: Falcon MCP server URL</div>
      <div data-testid="dynamic-oauth-callback-uri-hint"><div class="flex flex-wrap items-center justify-between gap-2"><span class="text-muted-foreground" id="oauth-hint">If your server requires an OAuth redirect URI, register:</span>
        <button data-testid="dynamic-oauth-copy-callback-uri" aria-label="Copy OAuth redirect URI" id="oauth-copy">Copy</button></div>
        <code data-testid="dynamic-oauth-callback-uri" class="font-mono" id="oauth-uri">If your server requires an OAuth redirect URI, register:</code></div>
      <button data-testid="mcp-config-confirm" id="oauth-confirm">Continue to Sign In</button>
      <button data-testid="mcp-config-confirm" id="oauth-pending"><svg></svg>Connecting...</button></div></div>
    <div role="dialog"><div data-testid="dynamic-oauth-ready-modal"><a data-testid="dynamic-oauth-open-link" id="oauth-open">Open sign-in page<svg></svg></a></div></div>
    <div role="dialog"><div data-testid="mcp-config-modal"><div class="text-secondary-foreground text-sm select-none" id="other-desc">Enter your API key to continue to OAuth sign-in.</div></div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#k3-url'), '要连接账号，请输入你的服务器 URL。');
  assert.equal(text(doc, '#k3-host'), '连接已过期。要重新连接，请输入你的服务器主机名。');
  assert.equal(text(doc, '#oauth-desc'), '要继续 OAuth 登录，请输入你的服务器 URL。');
  assert.equal(text(doc, '#oauth-error'), '无法开始登录：Server URL must be an HTTPS URL');
  assert.equal(text(doc, '#oauth-required'), '请填写所有必填项：Falcon MCP server URL');
  assert.equal(text(doc, '#oauth-hint'), '如果你的服务器需要 OAuth 重定向 URI，请注册：');
  assert.equal(attr(doc, '#oauth-copy', 'aria-label'), '复制 OAuth 重定向 URI');
  assert.equal(text(doc, '#oauth-copy'), '复制');
  assert.equal(text(doc, '#oauth-uri'), 'If your server requires an OAuth redirect URI, register:');
  assert.equal(text(doc, '#oauth-confirm'), '继续登录');
  assert.equal(text(doc, '#oauth-pending'), '正在连接…');
  assert.equal(text(doc, '#oauth-open'), '打开登录页面');
  assert.equal(text(doc, '#other-desc'), 'Enter your API key to continue to OAuth sign-in.');
  dom.window.close();
});

test('2.38 /feedback 命令说明与通知只翻译官方命令及固定提示', () => {
  const row = (command, description, source = '') => `<div id="typeahead-item-${command}" role="option">
    <div class="flex w-full px-2 py-1 items-center gap-2"><span data-testid="menu-option-label">${command}</span>
      <span data-testid="menu-option-description" dir="auto">${description}</span>
      ${source ? `<span data-testid="menu-option-trailing-label">${source}</span>` : ''}</div></div>`;
  const dom = mount(`<div role="listbox" data-mention-menu aria-label="Mentions">
      ${row('feedback', 'Send feedback or report a problem.')}
      ${row('custom', 'Send feedback or report a problem.')}
      ${row('feedback', 'Send feedback or report a problem.', 'Example Plugin')}</div>
    ${toast('feedback-command-not-alone', 'fb-alone', 'Use /feedback on its own to open the feedback form')}
    ${toast('feedback-command-unavailable', 'fb-off', 'Feedback is not available here')}
    ${toast('another-tag', 'fb-other', 'Feedback is not available here')}`);
  const doc = dom.window.document;
  const descriptions = [...doc.querySelectorAll('[data-testid="menu-option-description"]')].map(node => node.textContent);
  assert.deepEqual(descriptions, ['发送反馈或报告问题。', 'Send feedback or report a problem.', 'Send feedback or report a problem.']);
  assert.deepEqual([...doc.querySelectorAll('[data-testid="menu-option-label"]')].map(node => node.textContent), ['feedback', 'custom', 'feedback']);
  assert.equal(text(doc, '#fb-alone-t'), '请单独使用 /feedback 以打开反馈表单');
  assert.equal(text(doc, '#fb-off-t'), '此处无法使用反馈功能');
  assert.equal(text(doc, '#fb-other-t'), 'Feedback is not available here');
  dom.window.close();
});

test('2.38 自动化编辑面板、命令空状态与离线账号提示翻译固定文案并保护动态内容', () => {
  const dom = mount(`
    <div data-testid="sidecar-detail"><div data-testid="automation-settings">
      <div data-testid="schedule-editor-panel" class="mt-3 flex flex-col gap-3 rounded-xl border border-border bg-card p-3">
        <div class="flex items-start gap-2"><span class="w-16 shrink-0 pt-1.5 text-muted-foreground select-none" id="lbl-schedule">Schedule</span></div>
        <div class="flex items-center gap-2"><span class="w-16 shrink-0 text-muted-foreground select-none" id="lbl-model">Model</span></div>
        <div class="flex flex-col gap-1"><div class="flex items-center gap-2"><span class="w-16 shrink-0 text-muted-foreground select-none" id="lbl-runs-in">Runs in</span>
          <button type="button" aria-label="Conversation" data-testid="schedule-editor-conversation-mode"><span class="truncate select-none" id="mode-label">Same conversation each run</span><svg></svg></button></div>
          <span class="pl-[72px] text-sm text-muted-foreground" data-testid="schedule-editor-conversation-mode-hint" id="mode-hint">Each run continues this automation’s latest unarchived conversation, or starts one if there is none.</span></div>
      </div></div></div>
    <div role="listbox"><div role="option" data-testid="schedule-editor-conversation-mode-option" data-value="continue" id="opt-continue">Same conversation each run</div>
      <div role="option" data-testid="schedule-editor-conversation-mode-option" data-value="new"><span id="opt-new">New conversation each run</span></div></div>
    ${tooltip('conv-tip', 'Change conversation')}
    <section data-testid="automation-command"><h2>Command</h2><div><div class="flex flex-col gap-2 p-4 leading-6 text-foreground">
      <p class="m-0 text-compact text-muted-foreground" id="cmd-desc">No command.</p><p class="m-0 text-muted-foreground" id="no-command">No command.</p></div></div></section>
    <div data-testid="remote-automation-oauth-consent-callout"><div class="flex items-center gap-2 text-left"><svg></svg><span id="consent-named">Connect an account for Drive, GitHub so the agent can run automations while you're offline.</span></div><button>Connect</button></div>
    <div data-testid="new-sidecar-oauth-consent-prompt"><div class="flex items-center gap-2 text-left"><svg></svg><span id="consent-plain">Connect an account so the agent can run automations while you're offline.</span></div></div>
    <span id="plain-runs" class="w-16 shrink-0 text-muted-foreground select-none">Runs in</span>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#lbl-schedule'), '计划');
  assert.equal(text(doc, '#lbl-model'), '模型');
  assert.equal(text(doc, '#lbl-runs-in'), '运行于');
  assert.equal(text(doc, '#mode-label'), '每次运行使用同一会话');
  assert.equal(attr(doc, '[data-testid="schedule-editor-conversation-mode"]', 'aria-label'), '会话');
  assert.equal(text(doc, '#mode-hint'), '每次运行都会沿用此自动化最近一个未归档的会话；若没有，则新建一个。');
  assert.equal(text(doc, '#opt-continue'), '每次运行使用同一会话');
  assert.equal(text(doc, '#opt-new'), '每次运行新建会话');
  assert.equal(text(doc, '#conv-tip'), '更改会话');
  assert.equal(text(doc, '#no-command'), '暂无命令。');
  assert.equal(text(doc, '#cmd-desc'), 'No command.');
  assert.equal(text(doc, '#consent-named'), '为 Drive, GitHub 连接账号，这样智能体在你离线时也能运行自动化。');
  assert.equal(text(doc, '#consent-plain'), '连接账号，这样智能体在你离线时也能运行自动化。');
  assert.equal(text(doc, '#plain-runs'), 'Runs in');
  dom.window.close();
});
