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

const badge = text => `<span class="inline-flex items-center text-[11px] leading-4 px-2 py-0.5 rounded-full shrink-0 font-normal">${text}</span>`;

function bundleCard(id, { name, description, footer = '', disabled = false }) {
  return `<div data-testid="bundle-card-${id}" class="agy-card group relative flex flex-col justify-between gap-3 p-3 rounded-xl border border-border">
    <div class="min-w-0 flex flex-col gap-2">
      <div class="flex items-center gap-3 min-w-0"><div aria-hidden="true"></div>
        <div class="flex items-center gap-2 min-w-0"><h3 class="font-medium text-foreground truncate m-0 min-w-0"><a href="#">${name}</a></h3>${disabled ? badge('Disabled') : ''}</div></div>
      <div class="text-sm text-muted-foreground line-clamp-2 leading-relaxed">${description}</div>
    </div>
    <div class="flex items-center justify-between gap-3 mt-auto">
      <div class="min-w-0 flex items-center gap-2">${footer}</div>
      <div class="relative z-10 flex-shrink-0 flex items-center"><button aria-label="Add bundle ${name}" class="btn"><svg></svg>Add bundle</button></div>
    </div></div>`;
}

test('2.33 locale loads and the standalone bundles page translates only fixed text', () => {
  assert.ok(locales.some(record => record.id === 'v233.bundles.page-title'));
  const dom = mount(`<div data-testid="bundles-page" class="flex-1 flex flex-col overflow-hidden h-full min-h-0 bg-background">
    <div class="flex-1 overflow-y-auto min-h-0"><div class="w-full max-w-4xl mx-auto px-4 pt-8 pb-6 flex flex-col gap-6">
      <div class="flex flex-col gap-1 px-3"><h1 class="text-xl font-medium text-foreground m-0">Bundles</h1>
        <p class="text-sm text-muted-foreground m-0">Curated sets of plugins for common workflows and roles.</p></div>
      <div class="grid gap-2 grid-cols-1 sm:grid-cols-2">
        ${bundleCard('one', { name: 'Bundles', description: 'Add bundle', disabled: true,
    footer: '<div class="text-[11px] text-muted-foreground flex-shrink-0">3 plugins</div><span aria-hidden="true">·</span><span tabindex="0" data-testid="bundle-unavailable-note" class="text-xs text-muted-foreground/70">No longer available</span>' })}
        ${bundleCard('two', { name: 'Disabled', description: 'No longer available' })}
      </div></div></div>
    <div data-testid="bundles-page-empty"><div class="text-muted-foreground px-3 py-4">Bundles</div></div>
    <div role="tooltip">Removed from the marketplace. Stays installed until you uninstall it.</div>
    <div role="menu"><div role="menuitem"><span class="flex items-center gap-1.5">Remove bundle</span></div></div>`);
  const doc = dom.window.document;
  const [first, second] = doc.querySelectorAll('[data-testid^="bundle-card-"]');
  assert.equal(doc.querySelector('h1').textContent, '插件组合包');
  assert.equal(doc.querySelector('[data-testid="bundles-page"] p').textContent, '为常见工作流程和角色精选的插件组合。');
  assert.equal(first.querySelector('h3').textContent, 'Bundles');
  assert.equal(first.querySelector('.line-clamp-2').textContent, 'Add bundle');
  assert.equal(first.querySelector('span.rounded-full').textContent, '已禁用');
  assert.equal(first.querySelector('[data-testid="bundle-unavailable-note"]').textContent, '已下架');
  assert.equal(first.querySelector('button').textContent, '添加组合包');
  assert.equal(first.querySelector('button').getAttribute('aria-label'), '添加组合包 Bundles');
  assert.equal(second.querySelector('h3').textContent, 'Disabled');
  assert.equal(second.querySelector('.line-clamp-2').textContent, 'No longer available');
  assert.equal(second.querySelector('button').getAttribute('aria-label'), '添加组合包 Disabled');
  assert.equal(doc.querySelector('[role="tooltip"]').textContent, '已从市场中移除。在你卸载之前仍会保持安装状态。');
  assert.equal(doc.querySelector('[role="menuitem"]').textContent, '移除组合包');
  assert.equal(doc.querySelector('[data-testid="bundles-page-empty"] div').textContent, 'Bundles');
  dom.window.close();
});

test('bundles page empty and loading states plus the marketplace banner translate on exact containers', () => {
  const dom = mount(`<div data-testid="bundles-page"><div>
      <div class="text-muted-foreground px-3 py-4">No bundles available.</div>
      <span role="status" class="sr-only">Loading bundles...</span>
      <div class="markdown">No bundles available.</div></div></div>
    <section aria-label="Bundles" data-testid="marketplace-bundles-banner" class="group relative isolate flex items-center gap-3 p-3 rounded-3xl border">
      <div class="min-w-0 flex-1 flex items-baseline gap-2"><h2 class="font-medium text-foreground m-0 flex-shrink-0"><a href="/customizations/bundles">Bundles</a></h2>
        <p class="text-sm text-muted-foreground truncate m-0">Curated sets of plugins for common workflows and roles.</p></div></section>
    <div data-testid="planner-response-text">Bundles</div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('.px-3.py-4').textContent, '暂无可用的插件组合包。');
  assert.equal(doc.querySelector('[role="status"]').textContent, '正在加载插件组合包…');
  assert.equal(doc.querySelector('.markdown').textContent, 'No bundles available.');
  assert.equal(doc.querySelector('section').getAttribute('aria-label'), '插件组合包');
  assert.equal(doc.querySelector('h2 a').textContent, '插件组合包');
  assert.equal(doc.querySelector('section p').textContent, '为常见工作流程和角色精选的插件组合。');
  assert.equal(doc.querySelector('[data-testid="planner-response-text"]').textContent, 'Bundles');
  dom.window.close();
});

test('bundle detail summaries, badges and installed-separately markers keep names and descriptions', () => {
  const summaryOf = text => `<div class="flex flex-col gap-1"><h2 class="font-semibold text-foreground m-0">What's in this bundle</h2><p class="text-sm text-muted-foreground m-0">${text}</p></div>`;
  const summaries = [
    '1 plugin, all already installed. Adding the bundle installs plugins it gains later.',
    '4 plugins. Adding the bundle installs plugins it gains later.',
    '1 plugin. Add bundle installs it.',
    '5 plugins. Add bundle installs all of them.',
    '5 plugins. Add bundle installs 2; the ones you already have stay as they are.',
    '3 plugins. Disabling or removing the bundle applies only to the ones it installed.',
    '3 plugins. Something else the app may say later.',
  ];
  const dom = mount(`<div data-testid="bundle-detail"><div class="flex flex-col gap-3">
      <div class="flex items-center gap-2 min-w-0"><h1 class="text-xl font-medium tracking-tight leading-tight text-foreground truncate min-w-0">Disabled</h1>${badge('Disabled')}</div>
      <button aria-label="Add bundle Disabled">Add bundle</button>
      <p class="text-muted-foreground leading-relaxed m-0">Add bundle</p>
      <div data-testid="bundle-source-caution-banner" class="p-3 rounded-md border"><div class="flex items-center gap-2"><span>Alpha (Prototype) and Beta (Experimental, Third-party) may have looser code review. Review their contents before adding the bundle.</span></div></div>
      ${summaries.map(text => `<section aria-label="What's in this bundle">${summaryOf(text)}</section>`).join('')}
      <div class="flex items-center gap-0.5"><span tabindex="0" data-testid="bundle-installed-separately" class="text-xs text-muted-foreground/70">Installed separately</span></div>
      <div class="row">${badge('Skill')}${badge('Disabled')}</div></div>
    </div><div role="tooltip">Disabling or removing this bundle doesn't affect it.</div>`);
  const doc = dom.window.document;
  const texts = [...doc.querySelectorAll('section p')].map(p => p.textContent);
  assert.deepEqual(texts, [
    '1 个插件，均已安装。添加组合包后，将自动安装其日后新增的插件。',
    '4 个插件。添加组合包后，将自动安装其日后新增的插件。',
    '1 个插件。添加组合包将安装该插件。',
    '5 个插件。添加组合包将安装全部插件。',
    '5 个插件。添加组合包将安装其中 2 个，已有的插件保持不变。',
    '3 个插件。禁用或移除组合包仅影响由其安装的插件。',
    '3 plugins. Something else the app may say later.',
  ]);
  assert.equal(doc.querySelector('h1').textContent, 'Disabled');
  assert.equal(doc.querySelector('.m-0.leading-relaxed').textContent, 'Add bundle');
  assert.equal(doc.querySelector('button').textContent, '添加组合包');
  assert.equal(doc.querySelector('.items-center.gap-2 > span.rounded-full').textContent, '已禁用');
  assert.equal(doc.querySelector('[data-testid="bundle-source-caution-banner"] span').textContent,
    'Alpha (Prototype) and Beta (Experimental, Third-party) 的代码审查标准可能较宽松。添加组合包前，请先审阅它们的内容。');
  assert.equal(doc.querySelector('[data-testid="bundle-installed-separately"]').textContent, '已单独安装');
  assert.deepEqual([...doc.querySelectorAll('.row > span')].map(item => item.textContent), ['技能', '已禁用']);
  assert.equal(doc.querySelector('[role="tooltip"]').textContent, '禁用或移除此组合包不会影响它。');
  dom.window.close();
});

const dialogShell = (title, body) => `<div role="dialog"><div class="flex items-center mb-4 justify-between"><h2 class="text-lg font-medium text-foreground">${title}</h2></div>
  <div class="overflow-y-auto flex-1 min-h-0">${body}</div></div>`;
const actions = `<div class="flex flex-wrap items-center justify-end gap-3">
  <a data-testid="review-plugin-source-caution" href="#">Review contents</a>
  <button data-testid="cancel-plugin-source-caution">Cancel</button>
  <button data-testid="confirm-plugin-source-caution">Add anyway</button></div>`;

test('plugin and skill source cautions translate the fixed prompt and badges, not names or descriptions', () => {
  const dom = mount([
    dialogShell('Review plugin before installing', `<div data-testid="plugin-source-caution-modal">
      <div class="text-secondary-foreground text-sm mb-4">This plugin's source is in prototypes/ and config/users/, which can have looser review standards than standard Google code. Review its contents before installing.</div>
      <div class="flex items-start gap-3 p-3 mb-4 rounded-lg border"><div class="flex-1 min-w-0 flex flex-col gap-1">
        <div class="flex flex-wrap items-center gap-1.5 min-w-0"><span class="font-medium text-sm text-foreground truncate">Third-party</span>${badge('Skill')}${badge('Prototype')}${badge('Experimental')}</div>
        <div class="text-xs text-muted-foreground line-clamp-2">Review contents</div></div></div>${actions}</div>`),
    dialogShell('Review skill before installing', `<div data-testid="plugin-source-caution-modal">
      <div class="text-secondary-foreground text-sm mb-4">This skill's source is in third_party/, which can have looser review standards than standard Google code. Review its contents before installing.</div>${actions}</div>`),
  ].join(''));
  const doc = dom.window.document;
  const [plugin, skill] = doc.querySelectorAll('[role="dialog"]');
  assert.equal(plugin.querySelector('h2').textContent, '安装前审阅插件');
  assert.equal(plugin.querySelector('[data-testid="plugin-source-caution-modal"] > .mb-4').textContent,
    '此插件的来源位于 prototypes/ 和 config/users/，该位置的审查标准可能比标准 Google 代码更宽松。安装前请先审阅其内容。');
  assert.equal(plugin.querySelector('.flex-wrap > .font-medium').textContent, 'Third-party');
  assert.deepEqual([...plugin.querySelectorAll('.rounded-full')].map(item => item.textContent), ['技能', '原型', '实验性']);
  assert.equal(plugin.querySelector('.line-clamp-2').textContent, 'Review contents');
  assert.equal(plugin.querySelector('[data-testid="review-plugin-source-caution"]').textContent, '审阅内容');
  assert.equal(plugin.querySelector('[data-testid="cancel-plugin-source-caution"]').textContent, '取消');
  assert.equal(plugin.querySelector('[data-testid="confirm-plugin-source-caution"]').textContent, '仍然添加');
  assert.equal(skill.querySelector('h2').textContent, '安装前审阅技能');
  assert.equal(skill.querySelector('[data-testid="plugin-source-caution-modal"] > .mb-4').textContent,
    '此技能的来源位于 third_party/，该位置的审查标准可能比标准 Google 代码更宽松。安装前请先审阅其内容。');
  dom.window.close();
});

test('bundle review dialog translates fixed prompt and member badges while member names stay original', () => {
  const member = (name, badges) => `<li class="flex items-center gap-2.5 px-2 py-1.5 min-w-0"><span class="font-medium text-sm text-foreground truncate min-w-0">${name}</span>
    <div class="flex items-center gap-1.5 flex-shrink-0">${badges.map(badge).join('')}</div></li>`;
  const dom = mount([
    dialogShell('Review bundle before adding', `<div data-testid="plugin-source-caution-modal">
      <div class="text-secondary-foreground text-sm mb-4">This plugin in Review contents may have looser code review. Review its contents before adding the bundle.</div>
      <ul class="list-none m-0 mb-4 p-1">${member('Experimental', ['Experimental'])}${member('Prototype', ['Prototype', 'Third-party'])}</ul>${actions}</div>`),
    dialogShell('Review bundle before adding', `<div data-testid="plugin-source-caution-modal">
      <div class="text-secondary-foreground text-sm mb-4">These plugins in Dev Kit may have looser code review. Review their contents before adding the bundle.</div></div>`),
  ].join(''));
  const doc = dom.window.document;
  const [single, many] = doc.querySelectorAll('[role="dialog"]');
  assert.equal(single.querySelector('h2').textContent, '添加前审阅组合包');
  assert.equal(single.querySelector('[data-testid="plugin-source-caution-modal"] > .mb-4').textContent,
    'Review contents 中的这个插件的代码审查标准可能较宽松。添加组合包前，请先审阅其内容。');
  assert.deepEqual([...single.querySelectorAll('li > span')].map(item => item.textContent), ['Experimental', 'Prototype']);
  assert.deepEqual([...single.querySelectorAll('li .rounded-full')].map(item => item.textContent), ['实验性', '原型', '第三方']);
  assert.equal(many.querySelector('[data-testid="plugin-source-caution-modal"] > .mb-4').textContent,
    'Dev Kit 中的这些插件的代码审查标准可能较宽松。添加组合包前，请先审阅它们的内容。');
  dom.window.close();
});

test('plan progress, response actions and setup routine steps translate fixed state only', () => {
  const row = (prefix, detail) => `<div class="group flex w-full min-w-0 items-center min-h-8 py-1 px-2 select-none">
    <div class="flex min-w-0 items-center gap-x-1"><span class="truncate"><span class="shimmer-text-mask"><span class="shimmer-text-content">
      <div class="flex flex-row items-center gap-1 overflow-hidden whitespace-nowrap text-muted-foreground"><span class="text-muted-foreground">${prefix}</span><span class="truncate">${detail}</span></div>
    </span></span></span></div></div>`;
  const item = (status, title, label) => `<li data-testid="step-plan-item" data-status="${status}" class="flex min-w-0 items-center gap-3">
    <span aria-hidden="true"></span><span class="min-w-0 truncate text-base" title="${title}">${title}</span><span class="sr-only">${label}</span></li>`;
  const dom = mount(`<div data-testid="step-plan" class="my-1.5 rounded-xl border"><ol aria-label="Plan, 2 of 4 steps done" class="m-0 flex list-none flex-col gap-2.5 p-0">
      ${item('pending', 'Done', 'Not started')}${item('in_progress', 'Failed', 'In progress')}${item('done', 'Skipped', 'Done')}${item('skipped', 'In progress', 'Skipped')}${item('failed', 'Not started', 'Failed')}
    </ol></div>
    <button data-testid="step-plan-chip" aria-expanded="false" aria-label="2/4 steps · 1 failed · 1 skipped. Show plan"><svg></svg><span>2/4 steps · 1 failed · 1 skipped</span></button>
    <button data-testid="step-plan-chip" aria-expanded="true" aria-label="1 failed. Hide plan"><svg></svg><span>1 failed</span></button>
    <button data-testid="step-plan-chip" aria-label="3/3 steps. Show plan"><span>3/3 steps</span></button>
    <div data-testid="planner-response-text">2/4 steps · 1 failed</div>
    <fieldset aria-label="Response actions" class="min-w-0"><button>Copy</button></fieldset>
    <div data-testid="planner-response-text"><fieldset aria-label="Response actions"></fieldset></div>
    ${row('Saving setup routine', 'setup.sh')}${row('Saved setup routine', 'setup.sh')}${row('Canceled saving setup routine', 'setup.sh')}
    ${row('Deleting setup routine', 'setup.sh')}${row('Deleted setup routine', 'setup.sh')}${row('Canceled deletion of setup routine', 'setup.sh')}
    <button type="button" class="text-sm text-muted-foreground hover:text-foreground underline-offset-2 hover:underline">Open in settings</button>
    <div data-testid="user-message-content">Open in settings</div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('ol').getAttribute('aria-label'), '计划：4 个步骤中已完成 2 个');
  assert.deepEqual([...doc.querySelectorAll('li .truncate')].map(node => node.textContent), ['Done', 'Failed', 'Skipped', 'In progress', 'Not started']);
  assert.deepEqual([...doc.querySelectorAll('li .truncate')].map(node => node.title), ['Done', 'Failed', 'Skipped', 'In progress', 'Not started']);
  assert.deepEqual([...doc.querySelectorAll('li .sr-only')].map(node => node.textContent), ['未开始', '进行中', '已完成', '已跳过', '失败']);
  const chips = [...doc.querySelectorAll('[data-testid="step-plan-chip"]')];
  assert.deepEqual(chips.map(chip => chip.textContent), ['2/4 步 · 1 项失败 · 1 项已跳过', '1 项失败', '3/3 步']);
  assert.deepEqual(chips.map(chip => chip.getAttribute('aria-label')),
    ['2/4 步 · 1 项失败 · 1 项已跳过。显示计划', '1 项失败。隐藏计划', '3/3 步。显示计划']);
  assert.equal(doc.querySelector('[data-testid="planner-response-text"]').textContent, '2/4 steps · 1 failed');
  const fieldsets = doc.querySelectorAll('fieldset');
  assert.equal(fieldsets[0].getAttribute('aria-label'), '回复操作');
  assert.equal(fieldsets[1].getAttribute('aria-label'), 'Response actions');
  assert.deepEqual([...doc.querySelectorAll('.flex-row > span:first-child')].map(node => node.textContent), [
    '正在保存设置脚本', '已保存设置脚本', '已取消保存设置脚本', '正在删除设置脚本', '已删除设置脚本', '已取消删除设置脚本']);
  assert.equal(doc.querySelector('.flex-row > span.truncate').textContent, 'setup.sh');
  assert.equal(doc.querySelector('button.underline-offset-2').textContent, '在设置中打开');
  assert.equal(doc.querySelector('[data-testid="user-message-content"]').textContent, 'Open in settings');
  dom.window.close();
});

test('side question insert action, tooltips and notifications translate while the pane content is unchanged', () => {
  const toast = (tag, text) => `<div data-testid="toast-notification" data-notification-tag="${tag}"><div class="text-sm font-medium leading-normal"><span>${text}</span></div></div>`;
  const dom = mount(`<div data-testid="side-question-tab-header-title">Insert into main conversation</div>
    <button data-testid="side-question-insert-to-main" aria-label="Insert into main conversation" data-tooltip-id="insert-1"></button>
    <button aria-label="Insert into main conversation" id="other"></button>
    <div role="tooltip">Insert into main conversation</div><div role="tooltip">Unarchive the main conversation to insert</div>
    ${toast('side-question-composer-unavailable', "The main conversation's input isn't available right now.")}
    ${toast('side-question-unavailable', "This side question isn't available in this conversation.")}
    ${toast('other-error', "This side question isn't available in this conversation.")}
    <div role="menu"><button role="menuitem">Side Question Selection</button><button role="menuitem">Interrupt Agent</button></div>
    <div data-testid="user-input-step">Interrupt Agent</div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('[data-testid="side-question-tab-header-title"]').textContent, 'Insert into main conversation');
  assert.equal(doc.querySelector('[data-testid="side-question-insert-to-main"]').getAttribute('aria-label'), '插入主会话');
  assert.equal(doc.querySelector('#other').getAttribute('aria-label'), 'Insert into main conversation');
  assert.deepEqual([...doc.querySelectorAll('[role="tooltip"]')].map(node => node.textContent),
    ['插入主会话', '请先取消归档主会话，再执行插入']);
  const toasts = [...doc.querySelectorAll('[data-testid="toast-notification"] span')].map(node => node.textContent);
  assert.deepEqual(toasts, ['主会话的输入框当前不可用。', '此附加问题在当前会话中不可用。', "This side question isn't available in this conversation."]);
  assert.deepEqual([...doc.querySelectorAll('[role="menuitem"]')].map(node => node.textContent), ['就选中内容提出附加问题', '中断智能体']);
  assert.equal(doc.querySelector('[data-testid="user-input-step"]').textContent, 'Interrupt Agent');
  dom.window.close();
});

test('microphone errors and voice dictation states translate in their own surfaces only', () => {
  const pill = text => `<div class="w-64 h-8 flex items-center justify-between gap-2 border rounded-lg px-1.5"><span class="text-sm text-red-500 font-medium">${text}</span></div>`;
  const card = (title, message) => `<div class="flex flex-col p-2.5 pl-3 rounded-2xl border bg-card shadow-md"><div class="flex items-center justify-between gap-2">
    <div class="flex items-center gap-1.5 select-none overflow-hidden text-ellipsis whitespace-nowrap text-sm text-secondary-foreground font-medium min-w-0"><span class="shrink-0 flex items-center"></span><span class="overflow-hidden text-ellipsis">${title}</span></div>
    <div class="flex items-center gap-1 shrink-0"><button aria-label="Dismiss"></button></div></div>
    <div class="text-foreground"><div class="pt-1.5 break-words">${message}</div></div></div>`;
  const status = text => `<div role="status" aria-live="polite" class="flex items-center gap-1.5 px-2 h-8 border rounded-lg text-xs"><span>${text}</span><button type="button" aria-label="Stop transcription"></button></div>`;
  const dom = mount(`${pill('Microphone access is blocked by your operating system. Grant microphone permission in System Settings and try again.')}
    ${pill('No microphone was found on this machine. Connect or enable an input device and try again.')}
    ${pill('Microphone is already in use by another recording session.')}${pill('Microphone capture failed.')}
    ${pill('Microphone capture ended unexpectedly.')}${pill('Microphone open timed out')}${pill('Failed to connect to host microphone server')}
    <div data-testid="toast-notification" data-notification-tag="host-audio-capture-warning"><div class="text-sm font-medium leading-normal"><span>Microphone silent</span></div>
      <div class="text-sm"><span class="whitespace-pre-line">Check that the microphone is unmuted and the right input device is selected.</span></div></div>
    <div data-testid="toast-notification" data-notification-tag="host-audio-capture-warning"><div class="text-sm font-medium leading-normal"><span>Microphone problem</span></div>
      <div class="text-sm"><span class="whitespace-pre-line">Microphone capture is not supported in this environment.</span></div></div>
    <div data-testid="toast-notification" data-notification-tag="other"><span>Microphone problem</span></div>
    ${card('Voice dictation unavailable', "Speech recognition service is failing, and the current model doesn't support direct audio file input.")}
    ${status('Transcribing audio…')}${status('Retrying transcription (attempt 2)…')}
    <div data-testid="user-message-content">Microphone capture failed.</div><div data-testid="planner-response-text">Transcribing audio…</div>`);
  const doc = dom.window.document;
  assert.deepEqual([...doc.querySelectorAll('.w-64 > span')].map(node => node.textContent), [
    '麦克风访问已被操作系统阻止。请在“系统设置”中授予麦克风权限后重试。',
    '未在此设备上找到麦克风。请连接或启用输入设备后重试。',
    '麦克风正被另一个录音会话占用。', '麦克风录音失败。', '麦克风录音意外中断。', '打开麦克风超时',
    'Failed to connect to host microphone server']);
  const toasts = [...doc.querySelectorAll('[data-testid="toast-notification"] span')].map(node => node.textContent);
  assert.deepEqual(toasts, ['麦克风无声音', '请检查麦克风是否已取消静音，以及是否选择了正确的输入设备。',
    '麦克风出现问题', '当前环境不支持麦克风录音。', 'Microphone problem']);
  assert.equal(doc.querySelector('span.overflow-hidden.text-ellipsis').textContent, '语音输入不可用');
  assert.equal(doc.querySelector('.break-words').textContent, '语音识别服务出现故障，且当前模型不支持直接输入音频文件。');
  assert.deepEqual([...doc.querySelectorAll('[role="status"] > span')].map(node => node.textContent), ['正在转写音频…', '正在重试转写（第 2 次）…']);
  assert.equal(doc.querySelector('[role="status"] > button').getAttribute('aria-label'), '停止转写');
  assert.equal(doc.querySelector('[data-testid="user-message-content"]').textContent, 'Microphone capture failed.');
  assert.equal(doc.querySelector('[data-testid="planner-response-text"]').textContent, 'Transcribing audio…');
  dom.window.close();
});

test('coordinator icon and color labels translate only inside the picker', () => {
  const dom = mount(`<button type="button" aria-label="Choose icon and color" data-testid="coordinator-icon-picker"></button>
    <div role="radiogroup" aria-label="Icon">
      ${['smart_toy:Robot', 'account_tree:Tree', 'hub:Hub', 'tune:Sliders', 'terminal:Terminal window', 'terminal_2:Command prompt', 'code_blocks:Code',
    'auto_awesome:Sparkles', 'build:Wrench', 'shield:Shield', 'speed:Speedometer', 'speed_2:Gauge', 'visibility:Eye', 'science:Flask', 'radar:Radar', 'robot_2:Bot']
    .map(pair => { const [id, label] = pair.split(':'); return `<button role="radio" data-testid="coordinator-icon-option-${id}" aria-label="${label}"></button>`; }).join('')}
    </div>
    <div role="radiogroup" aria-label="Color">
      ${['blue:Blue', 'purple:Purple', 'teal:Teal', 'green:Green', 'amber:Amber', 'orange:Orange', 'red:Red', 'indigo:Indigo']
    .map(pair => { const [id, label] = pair.split(':'); return `<button role="radio" data-testid="coordinator-color-option-${id}" aria-label="${label}"></button>`; }).join('')}
    </div>
    <button aria-label="Code"></button><button aria-label="Eye" data-testid="file-row"></button><div class="markdown"><button aria-label="Tree"></button></div>`);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('[data-testid="coordinator-icon-picker"]').getAttribute('aria-label'), '选择图标和颜色');
  const groups = doc.querySelectorAll('[role="radiogroup"]');
  assert.deepEqual([...groups].map(group => group.getAttribute('aria-label')), ['图标', '颜色']);
  assert.deepEqual([...groups[0].querySelectorAll('button')].map(button => button.getAttribute('aria-label')), [
    '机器人', '树形图', '枢纽', '滑块', '终端窗口', '命令提示符', '代码', '闪光', '扳手', '盾牌', '速度计', '仪表盘', '眼睛', '烧瓶', '雷达', '机器人头像']);
  assert.deepEqual([...groups[1].querySelectorAll('button')].map(button => button.getAttribute('aria-label')),
    ['蓝色', '紫色', '蓝绿色', '绿色', '琥珀色', '橙色', '红色', '靛蓝色']);
  assert.equal(doc.querySelector('body > button[aria-label="Code"]').getAttribute('aria-label'), 'Code');
  assert.equal(doc.querySelector('[data-testid="file-row"]').getAttribute('aria-label'), 'Eye');
  assert.equal(doc.querySelector('.markdown button').getAttribute('aria-label'), 'Tree');
  dom.window.close();
});
