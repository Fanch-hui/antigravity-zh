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
const settings = body => `<div class="max-w-2xl mx-auto flex-col gap-4">${body}</div>`;
const tooltip = (id, body) => `<div role="tooltip" id="${id}" class="compact-tooltip surface-glass">${body}</div>`;

test('2.39 设置页新增项、搜索二级路径、反馈与 API 密钥重启提示正确翻译并保留动态内容', () => {
  const dom = mount(settings(`
    <button data-testid="settings-nav-item-AgentAccess" id="nav-access">Agent Access</button>
    <span id="shortcut-search">Search Settings</span>
    <span id="sandbox-desc">Run commands in sandbox; ask before sensitive operations.</span>
    <span id="guided-label">Guided model selection</span>
    <span id="guided-desc">Use each model's recommended thinking level. Turn off to choose thinking levels manually.</span>
    <div data-testid="telemetry-setting-row"><span id="tel-off">Telemetry is turned off for your account. This means Antigravity does not collect any of your prompts, content, or model responses, but will still collect general usage patterns (e.g., feature adoption, active user counts).</span></div>
    <span id="sites-chrome">Allow, ask, or block websites the agent can visit in the browser or read directly (same list as General → Permissions). Browser subagent requires Google Chrome.</span>
    <span id="subagent-chrome">Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires Google Chrome.</span>
    <span id="plan-adc">Your plan (ADC)</span>
    <h3 id="dict-sec">Dictation</h3>
    <span id="emote-label">Agent emotes</span>
    <span id="emote-desc">Play hover and status emotes on agent avatars</span>
    <span class="font-semibold" id="preset-full">Full machine</span>
    <span class="font-semibold" id="preset-turbo">Turbo mode</span>
    <textarea id="cloud-script" placeholder="example:&#10;npm ci &amp;&amp; npm run build"></textarea>
    <span id="del-proj">Delete project</span>
    <span class="text-sm text-muted-foreground" id="flags-unref">Not referenced by any feature (4)</span>
    <div id="fb-gen">For any feedback that does not fit into the above categories.</div>
    <label id="fb-as">Send feedback as dev@example.com</label>
    <div data-testid="api-keys-section">
      <span data-testid="api-keys-status-badge" id="key-relaunch-note">Changes take effect after relaunching Antigravity.</span>
      <button type="button" data-testid="gemini-api-key-relaunch-button" id="key-relaunch">Relaunch</button>
      <button type="button" data-testid="gemini-api-key-relaunch-button" id="key-relaunching" disabled>Relaunching...</button>
    </div>
    <p id="build-empty">There are currently no Build with Antigravity plugins available.</p>`) + `
    <div class="p-6 text-muted-foreground" id="ws-unavail">This workspace isn't available here right now.</div>
    <div class="p-6 text-muted-foreground" id="proj-unavail">This project isn't available here right now.</div>
    <div data-testid="running-row"><div data-testid="running-row-select"><span class="sr-only" id="run-sel">Select npm run dev</span></div>
      <span class="text-foreground truncate" id="run-title">npm run dev</span></div>
    <div class="bg-muted/5 border border-border p-4 rounded-lg"><div class="flex justify-between items-center mb-2"><div class="text-sm text-foreground/40" id="hook-h">Handler #2</div></div></div>
    <ul role="listbox" data-testid="settings-search-results">
      <li role="option"><span class="text-xs text-muted-foreground truncate" title="Models › Model Selection" id="sr-model">Models › Model Selection</span></li>
      <li role="option"><span class="text-xs text-muted-foreground truncate" title="General › Dictation" id="sr-dict">General › Dictation</span></li>
    </ul>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#nav-access'), '智能体访问权限');
  assert.equal(text(doc, '#shortcut-search'), '搜索设置');
  assert.equal(text(doc, '#sandbox-desc'), '在沙盒中运行命令；在进行敏感操作前询问。');
  assert.equal(text(doc, '#guided-label'), '引导式模型选择');
  assert.equal(text(doc, '#guided-desc'), '使用各模型推荐的思考强度。关闭后可手动选择思考强度。');
  assert.equal(text(doc, '#tel-off'), '你的账号已关闭遥测。这意味着 Antigravity 不会收集你的任何提示词、内容或模型回复，但仍会收集常规使用模式（例如功能采用率、活跃用户数）。');
  assert.equal(text(doc, '#sites-chrome'), '允许、询问或禁止智能体在浏览器中访问或直接读取的网站（与“常规 → 权限”中的列表相同）。浏览器子智能体需要安装 Google Chrome。');
  assert.equal(text(doc, '#subagent-chrome'), '配置浏览器子智能体允许和禁止访问的网址（通过 /browser 调用）。需要安装 Google Chrome。');
  assert.equal(text(doc, '#plan-adc'), '你的订阅方案 (ADC)');
  assert.equal(text(doc, '#dict-sec'), '听写');
  assert.equal(text(doc, '#emote-label'), '智能体表情动画');
  assert.equal(text(doc, '#emote-desc'), '在智能体头像上播放悬停和状态表情动画');
  assert.equal(text(doc, '#preset-full'), '完整本机');
  assert.equal(text(doc, '#preset-turbo'), 'Turbo 模式');
  assert.equal(attr(doc, '#cloud-script', 'placeholder'), '示例：\nnpm ci && npm run build');
  assert.equal(text(doc, '#del-proj'), '删除项目');
  assert.equal(text(doc, '#flags-unref'), '未被任何功能引用（4）');
  assert.equal(text(doc, '#fb-gen'), '适用于不属于上述类别的任何反馈。');
  assert.equal(text(doc, '#fb-as'), '以 dev@example.com 身份发送反馈');
  assert.equal(text(doc, '#key-relaunch-note'), '更改将在重启 Antigravity 后生效。');
  assert.equal(text(doc, '#key-relaunch'), '重新启动');
  assert.equal(text(doc, '#key-relaunching'), '正在重新启动...');
  assert.equal(text(doc, '#build-empty'), '当前没有可用的“使用 Antigravity 开发”插件。');
  assert.equal(text(doc, '#ws-unavail'), '此工作区当前无法在此处使用。');
  assert.equal(text(doc, '#proj-unavail'), '此项目当前无法在此处使用。');
  assert.equal(text(doc, '#run-sel'), '选择 npm run dev');
  assert.equal(text(doc, '#run-title'), 'npm run dev');
  assert.equal(text(doc, '#hook-h'), '处理程序 #2');
  assert.equal(text(doc, '#sr-model'), '模型 › 模型选择');
  assert.equal(attr(doc, '#sr-model', 'title'), '模型 › 模型选择');
  assert.equal(text(doc, '#sr-dict'), '常规 › 听写');
  assert.equal(attr(doc, '#sr-dict', 'title'), '常规 › 听写');
  dom.window.close();
});

test('2.39 套餐选择器静态界面文案正确翻译并保留品牌名与链接', () => {
  const dom = mount(`
    <div data-testid="onboarding-brand-shell">
      <div role="status"><span id="p-loading">Loading plans...</span></div>
      <div data-testid="select-plan-screen">
        <h1 id="p-title">Select plan</h1>
        <div data-testid="select-plan-scroll-area">
          <h2 id="p-yours">Your plans</h2>
          <div role="radiogroup" aria-label="Available plans" id="p-rg"></div>
          <div data-testid="select-plan-empty">
            <span class="font-medium leading-normal" id="p-empty-t">No plan found</span>
            <span class="text-muted-foreground mt-0.5 leading-normal break-words" id="p-empty-d">No plan found for this account. Antigravity may not be set up or available for your organization yet.</span>
            <a id="p-req" href="#">Request access</a>
            <a id="p-org" href="#">Get access through my organization</a>
          </div>
        </div>
        <button type="button" data-testid="select-plan-other-billing">
          <span class="flex flex-col min-w-0">
            <span id="p-other-btn">Other plan options</span>
            <span class="text-sm mt-0.5" id="p-other-sub">I have a Gemini Enterprise plan or a Google Cloud project</span>
          </span>
        </button>
        <p id="p-free-note">Free tier conversations may be used to improve Google products and AI models, and may be reviewed by people. Avoid sharing confidential information. <a href="https://antigravity.google/terms">Learn more</a></p>
        <span role="alert" id="p-err-proj">This project could not be used.</span>
        <span role="alert" id="p-err-plan">This plan could not be selected.</span>
      </div>
      <div data-testid="select-plan-screen">
        <h1 id="p-other-h1">Other plan options</h1>
        <div role="radiogroup" aria-label="Other plan options" data-testid="select-plan-other-options" id="p-other-rg">
          <div role="radio">
            <div class="font-medium" id="p-ent-t">Gemini Enterprise</div>
            <div class="text-sm text-muted-foreground" id="p-ent-d">Use a Gemini Enterprise license purchased on your own Google Cloud project.</div>
          </div>
          <div role="radio">
            <div class="font-medium" id="p-paygo-t">Gemini platform API</div>
            <div class="text-sm text-muted-foreground" id="p-paygo-d">Pay only for the tokens you use, billed through Gemini platform API.</div>
          </div>
        </div>
      </div>
    </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#p-loading'), '正在加载套餐...');
  assert.equal(text(doc, '#p-title'), '选择套餐');
  assert.equal(text(doc, '#p-yours'), '你的套餐');
  assert.equal(attr(doc, '#p-rg', 'aria-label'), '可用套餐');
  assert.equal(text(doc, '#p-empty-t'), '未找到套餐');
  assert.equal(text(doc, '#p-empty-d'), '未找到此账号对应的套餐。你的组织可能尚未设置或启用 Antigravity。');
  assert.equal(text(doc, '#p-req'), '申请访问权限');
  assert.equal(text(doc, '#p-org'), '通过我的组织获取访问权限');
  assert.equal(text(doc, '#p-other-btn'), '其他套餐选项');
  assert.equal(text(doc, '#p-other-sub'), '我已有 Gemini Enterprise 套餐或 Google Cloud 项目');
  assert.equal(text(doc, '#p-free-note'), '免费版会话可能会用于改进 Google 产品和 AI 模型，并可能由人工审阅。请避免分享机密信息。 了解更多');
  assert.equal(text(doc, '#p-err-proj'), '无法使用此项目。');
  assert.equal(text(doc, '#p-err-plan'), '无法选择此套餐。');
  assert.equal(text(doc, '#p-other-h1'), '其他套餐选项');
  assert.equal(attr(doc, '#p-other-rg', 'aria-label'), '其他套餐选项');
  assert.equal(text(doc, '#p-ent-t'), 'Gemini Enterprise');
  assert.equal(text(doc, '#p-ent-d'), '使用在你自己的 Google Cloud 项目上购买的 Gemini Enterprise 许可证。');
  assert.equal(text(doc, '#p-paygo-t'), 'Gemini 平台 API');
  assert.equal(text(doc, '#p-paygo-d'), '仅为实际使用的 token 付费，通过 Gemini 平台 API 计费。');
  dom.window.close();
});

test('2.39 套餐卡片只翻译固定副标题，保留套餐名称、项目 ID 与服务端提示', t => {
  const subtitles = [
    ['Limited usage at no cost', '有限用量，免费使用'],
    ['Limited usage, billed through Google One', '有限用量，通过 Google One 计费'],
    ['Higher usage limits, billed through Google One', '更高用量限额，通过 Google One 计费'],
    ['Higher usage limits', '更高用量限额'],
    ['Managed by your organization', '由你的组织管理'],
    ['Managed by Acme Corp', '由 Acme Corp 管理'],
    ['Location: us-central1', '位置：us-central1'],
  ];
  const cards = subtitles.map(([subtitle], i) => `<div data-testid="select-plan-card">
    <div role="radio" data-testid="select-plan-row">
      <div class="flex flex-col flex-grow min-w-0">
        <span class="leading-normal truncate"><span class="font-medium" id="plan-name-${i}">${i === 5 ? 'Gemini Enterprise for Acme Corp' : 'Settings'}</span>${i === 6 ? ' - <span class="text-muted-foreground" id="plan-project">my-gcp-project</span>' : ''}</span>
        <span class="text-muted-foreground mt-0.5 leading-normal truncate" id="plan-subtitle-${i}">${subtitle}</span>
      </div>
    </div>
    <div class="flex items-center gap-3"><button type="button" aria-label="Close"></button></div>
  </div>`).join('');
  const dom = mount(`<div data-testid="onboarding-brand-shell"><div data-testid="select-plan-screen">
    <div role="radiogroup" aria-label="Available plans">${cards}</div>
    <div role="alert" data-testid="select-plan-lookup-error">
      <div class="flex flex-col flex-grow basis-48 min-w-0"><span class="leading-normal break-words" id="plan-error">Try again</span></div>
      <div class="flex flex-wrap items-center gap-2 flex-shrink-0"><button type="button" id="plan-retry">Try again</button></div>
    </div>
  </div></div>`);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  for (const [i, [, translated]] of subtitles.entries()) assert.equal(text(doc, `#plan-subtitle-${i}`), translated);
  assert.equal(text(doc, '#plan-name-0'), 'Settings');
  assert.equal(text(doc, '#plan-name-5'), 'Gemini Enterprise for Acme Corp');
  assert.equal(text(doc, '#plan-project'), 'my-gcp-project');
  assert.equal(attr(doc, '[data-testid="select-plan-card"] button', 'aria-label'), 'Close');
  assert.equal(text(doc, '#plan-error'), 'Try again');
  assert.equal(text(doc, '#plan-retry'), '重试');
});

test('2.39 远程 MCP 服务器仅翻译连接状态，保留自定义名称和 URL', t => {
  const url = 'https://mcp.example.com/mcp';
  const statuses = [['Connected', '已连接'], ['Expired', '已过期'], ['Not signed in', '未登录'], ['', '']];
  const rows = statuses.map(([status], i) => `<li data-testid="user-mcp-server-${i}">
    <div class="flex flex-col gap-0.5 min-w-0">
      <span class="font-medium text-foreground truncate" id="mcp-name-${i}">Settings</span>
      <span class="text-sm text-muted-foreground truncate" id="mcp-status-${i}">${url}${status ? `<!-- --> · ${status}` : ''}</span>
    </div>
  </li>`).join('');
  const dom = mount(settings(`<section data-testid="user-mcp-servers"><ul>${rows}</ul></section>`));
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  for (const [i, [, translated]] of statuses.entries()) {
    assert.equal(text(doc, `#mcp-name-${i}`), 'Settings');
    assert.equal(text(doc, `#mcp-status-${i}`), translated ? `${url} · ${translated}` : url);
  }
});

test('2.39 AI 回复与用户消息的媒体预览只翻译 aria-label，保留标题、来源域名和预览计数', t => {
  const labels = [
    ['video', '3 of 5, Open, 2 more', '打开第 3/5 个视频预览，Open，另有 2 项', 'Open'],
    ['video', '3 of 5, 2 more', '打开第 3/5 个视频预览，另有 2 项'],
    ['video', '1 of 2, Open, part 2', '打开第 1/2 个视频预览，Open, part 2', 'Open, part 2'],
    ['video', '1 of 2', '打开第 1/2 个视频预览'],
    ['image', '3 of 5, Close, 2 more', '打开第 3/5 张图片预览，Close，另有 2 项', 'Close'],
    ['image', '3 of 5, 2 more', '打开第 3/5 张图片预览，另有 2 项'],
    ['image', '1 of 2, Close, part 2', '打开第 1/2 张图片预览，Close, part 2', 'Close, part 2'],
    ['image', '1 of 2', '打开第 1/2 张图片预览'],
  ];
  const url = 'https://media.example.com/preview';
  const host = 'media.example.com';
  const strip = prefix => `<div data-testid="media-link-preview-strip">${labels.map(([kind, label, , title], i) => `
    <button type="button" data-testid="media-link-preview-tile" data-media-kind="${kind}" id="${prefix}-${i}" title="${title ?? url}" aria-label="Open ${kind} preview ${label}">
      <span class="max-w-full truncate text-sm">${title ?? host}</span>
    </button>`).join('')}</div>`;
  const dom = mount(`<div class="min-w-0"><p>AI reply</p>${strip('reply')}</div>
    <div data-testid="user-input-step"><div class="min-w-0"><p>User message</p>${strip('user')}</div></div>`);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  for (const prefix of ['reply', 'user']) {
    for (const [i, [, , translated, title]] of labels.entries()) {
      const selector = `#${prefix}-${i}`;
      assert.equal(attr(doc, selector, 'aria-label'), translated, selector);
      assert.equal(attr(doc, selector, 'title'), title ?? url, selector);
      assert.equal(text(doc, `${selector} span`), title ?? host, selector);
    }
  }
});

test('2.39 精选轮播插件只翻译 aria-label 里的安装状态', t => {
  const statuses = [['Blocked', '已阻止'], ['Disabled', '已禁用'], ['Installed', '已安装'], ['Installing', '正在安装']];
  const dom = mount(`<div data-testid="featured-carousel" role="tablist">${statuses.map(([status], i) => `
    <button type="button" role="tab" data-testid="featured-carousel-member-tile" data-member-name="Open" id="featured-${i}" title="Open" aria-label="Open, ${status}"></button>`).join('')}</div>`);
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  for (const [i, [, translated]] of statuses.entries()) {
    assert.equal(attr(doc, `#featured-${i}`, 'aria-label'), `Open，${translated}`);
    assert.equal(attr(doc, `#featured-${i}`, 'title'), 'Open');
  }
});

test('2.39 凭据弹窗、MCP 工具/账户与远程 MCP 服务器添加界面正确翻译并保留动态值', () => {
  const dom = mount(`
    <div role="dialog"><h2 id="c-add-env">Add environment variable: GITHUB_TOKEN</h2>
      <div data-testid="credential-modal">
        <div role="alert" data-testid="credential-modal-error" id="c-err-res">Environment variable "PATH" is reserved by the system and cannot be used. Choose a different key.</div>
        <div role="alert" data-testid="credential-modal-error" id="c-err-used">Environment variable "API_KEY" is already used by a Network Secret ("Prod") in this scope. Choose a different key or delete the existing credential.</div>
      </div>
    </div>
    <div role="dialog"><h2 id="c-add-sec">Add network secret: STRIPE_KEY</h2><div data-testid="credential-modal"></div></div>
    <div role="dialog"><div data-testid="mcp-config-modal"><div class="text-sm text-red-500 bg-red-500/10 p-2 rounded" id="mcp-save-err">Failed to save configuration: permission denied</div></div></div>
    <button type="button" aria-pressed="true" aria-label="Disable list_files tool for github" id="tool-dis"></button>
    <button type="button" aria-pressed="false" aria-label="Enable list_files tool for github" id="tool-en"></button>
    <div class="border border-border rounded p-4"><span class="opacity-80" id="mcp-read-err">Could not read MCP config file</span></div>
    <div class="border border-border rounded p-4"><span class="opacity-80" id="def-err">Couldn't make alice@example.com the default: network timeout</span></div>
    <section aria-label="Accounts">
      <span class="rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground" id="acc-api">API key</span>
      <span class="rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground" id="acc-basic">Basic auth</span>
      <p class="mt-1 truncate text-sm text-muted-foreground" id="acc-dom">Domains: api.github.com, uploads.github.com</p>
      <p class="mt-1 truncate text-sm text-muted-foreground" id="acc-used">Used for: gh, github-mcp</p>
      <p class="mt-1 text-sm text-red-500" role="alert" id="acc-fail">Sign-in failed: token expired</p>
    </section>
    <div class="flex flex-col items-center gap-2 py-2 text-center"><span class="text-sm text-muted-foreground" id="res-browse">Connect your account to browse Google Drive.</span></div>
    <section data-testid="user-mcp-servers">
      <h3><button type="button" id="umcp-title">Your MCP servers<span data-testid="customization-section-count">0</span></button></h3>
      <button type="button" data-testid="add-user-mcp-server" id="umcp-add-btn">Add MCP server</button>
      <p class="pl-3 text-sm text-muted-foreground" id="umcp-empty">Add a remote MCP server by URL to use its tools in your agents.</p>
    </section>
    <div role="dialog"><h2 id="umcp-modal-title">Add MCP server</h2>
      <form data-testid="add-user-mcp-server-form">
        <label id="umcp-url-label">Server URL<input type="url"></label>
        <fieldset><legend id="umcp-auth-legend">Authentication</legend>
          <label id="umcp-oauth-label"><input type="radio">Sign in with OAuth</label>
        </fieldset>
      </form>
    </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#c-add-env'), '添加环境变量：GITHUB_TOKEN');
  assert.equal(text(doc, '#c-add-sec'), '添加网络密钥：STRIPE_KEY');
  assert.equal(text(doc, '#c-err-res'), '环境变量“PATH”为系统保留，无法使用。请更换其他键名。');
  assert.equal(text(doc, '#c-err-used'), '环境变量“API_KEY”已被此作用范围内的网络密钥“Prod”占用。请更换其他键名，或删除现有凭据。');
  assert.equal(text(doc, '#mcp-save-err'), '保存配置失败：permission denied');
  assert.equal(attr(doc, '#tool-dis', 'aria-label'), '为 github 禁用 list_files 工具');
  assert.equal(attr(doc, '#tool-en', 'aria-label'), '为 github 启用 list_files 工具');
  assert.equal(text(doc, '#mcp-read-err'), '无法读取 MCP 配置文件');
  assert.equal(text(doc, '#def-err'), '无法将 alice@example.com 设为默认账号：network timeout');
  assert.equal(text(doc, '#acc-api'), 'API 密钥');
  assert.equal(text(doc, '#acc-basic'), '基本认证');
  assert.equal(text(doc, '#acc-dom'), '域名：api.github.com, uploads.github.com');
  assert.equal(text(doc, '#acc-used'), '用于：gh, github-mcp');
  assert.equal(text(doc, '#acc-fail'), '登录失败：token expired');
  assert.equal(text(doc, '#res-browse'), '连接你的账号以浏览 Google Drive。');
  assert.equal(text(doc, '#umcp-title'), '你的 MCP 服务器0');
  assert.equal(text(doc, '#umcp-add-btn'), '添加 MCP 服务器');
  assert.equal(text(doc, '#umcp-empty'), '通过 URL 添加远程 MCP 服务器，以便在你的智能体中使用其工具。');
  assert.equal(text(doc, '#umcp-modal-title'), '添加 MCP 服务器');
  assert.equal(text(doc, '#umcp-url-label'), '服务器 URL');
  assert.equal(text(doc, '#umcp-auth-legend'), '身份验证');
  assert.equal(text(doc, '#umcp-oauth-label'), '使用 OAuth 登录');
  dom.window.close();
});

test('2.39 企业 SSO、来源徽标、主题预设与 PR 合并权限严格限定作用范围', () => {
  const dom = mount(`
    <div class="entrance-auth-panel">
      <button type="button" data-testid="onboarding-enterprise-sso-toggle"><span id="sso-toggle">Use enterprise SSO</span></button>
      <label for="sso-url" id="sso-label">Workforce Identity Federation URL</label>
      <button type="button" data-testid="onboarding-sso-submit" id="sso-submit">Sign in with SSO</button>
    </div>
    <span data-tooltip-id="tip-inc" aria-label="Global: Included by rules.json" class="rounded-full" id="disc-inc-aria">Global</span>
    <span data-tooltip-id="tip-ins" aria-label="Workspace: Installed in .agent/skills" class="rounded-full" id="disc-ins-aria">Workspace</span>
    ${tooltip('tip-inc', 'Included by rules.json')}
    ${tooltip('tip-ins', 'Installed in .agent/skills')}
    ${settings(`
      <span id="dropdown-value-light">Legacy Light</span>
      <span id="dropdown-value-dark">Legacy Dark</span>
      <span data-testid="theme-preset-plugin-icon"><span class="sr-only" id="theme-from-named">, from Solarized</span></span>
      <span data-testid="theme-preset-plugin-icon"><span class="sr-only" id="theme-from-anon">, from a plugin</span></span>`)}
    <div data-section="pulls"><label><input type="checkbox"><span id="perm-merge">Merge</span></label></div>
    <button type="button" id="outside-merge">Merge</button>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#sso-toggle'), '使用企业 SSO');
  assert.equal(text(doc, '#sso-label'), 'Workforce Identity Federation 网址');
  assert.equal(text(doc, '#sso-submit'), '使用 SSO 登录');
  assert.equal(attr(doc, '#disc-inc-aria', 'aria-label'), '全局：由 rules.json 引入');
  assert.equal(attr(doc, '#disc-ins-aria', 'aria-label'), '工作区：安装于 .agent/skills');
  assert.equal(text(doc, '#tip-inc'), '由 rules.json 引入');
  assert.equal(text(doc, '#tip-ins'), '安装于 .agent/skills');
  assert.equal(text(doc, '#dropdown-value-light'), '经典浅色');
  assert.equal(text(doc, '#dropdown-value-dark'), '经典深色');
  assert.equal(text(doc, '#theme-from-named'), '，来自 Solarized');
  assert.equal(text(doc, '#theme-from-anon'), '，来自插件');
  assert.equal(text(doc, '#perm-merge'), '合并');
  assert.equal(text(doc, '#outside-merge'), 'Merge');
  dom.window.close();
});

test('2.39 浏览器流式视口、无域名证书警告与设备选择器精确提示正确翻译', () => {
  const dom = mount(`
    <div data-testid="remote-stream-host-missing">
      <div class="text-base font-medium" id="rs-title">Open Desktop Hub window required</div>
      <div class="text-sm text-muted-foreground max-w-sm" id="rs-desc">Open a Desktop Hub window on your host machine to stream and control built-in browser tabs.</div>
    </div>
    <div role="application" aria-label="Streamed browser viewport" data-testid="remote-stream-input-surface" id="rs-vp"></div>
    <div data-testid="browser-cert-interstitial">
      <div data-testid="browser-cert-advanced-panel">
        <p id="cert-date">this site normally uses encryption to protect your information. When the browser tried to connect to this site this time, the website sent back unusual and incorrect credentials. The certificate has expired or is not yet valid.</p>
        <p id="cert-auth">this site normally uses encryption to protect your information. When the browser tried to connect to this site this time, the website sent back unusual and incorrect credentials. The certificate is not issued by a trusted authority.</p>
        <p id="cert-cn">this site normally uses encryption to protect your information. When the browser tried to connect to this site this time, the website sent back unusual and incorrect credentials. The certificate is not valid for this site.</p>
        <p id="cert-rev">this site normally uses encryption to protect your information. When the browser tried to connect to this site this time, the website sent back unusual and incorrect credentials. The certificate has been revoked.</p>
        <p id="cert-ssl">this site normally uses encryption to protect your information. When the browser tried to connect to this site this time, the website sent back unusual and incorrect credentials. This site cannot provide a secure connection.</p>
        <p id="cert-tls">this site normally uses encryption to protect your information. When the browser tried to connect to this site this time, the website sent back unusual and incorrect credentials. This site uses an unsupported TLS protocol or cipher suite.</p>
        <button type="button" data-testid="browser-cert-proceed-button" id="cert-proceed">Proceed to this site (unsafe)</button>
      </div>
    </div>
    <div data-testid="webview-device-chooser-bubble">
      <div data-testid="webview-device-chooser-heading" id="dev-e-hid">An embedded page on this page wants to connect to a HID device</div>
      <div data-testid="webview-device-chooser-heading" id="dev-e-usb">An embedded page on this page wants to connect to a USB device</div>
      <div data-testid="webview-device-chooser-heading" id="dev-e-ser">An embedded page on this page wants to connect to a serial port</div>
      <div data-testid="webview-device-chooser-heading" id="dev-p-hid">This page wants to connect to a HID device</div>
      <div data-testid="webview-device-chooser-heading" id="dev-p-usb">This page wants to connect to a USB device</div>
      <div data-testid="webview-device-chooser-heading" id="dev-p-ser">This page wants to connect to a serial port</div>
    </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#rs-title'), '需要打开 Desktop Hub 窗口');
  assert.equal(text(doc, '#rs-desc'), '请在宿主机上打开一个 Desktop Hub 窗口，以串流并控制内置浏览器标签页。');
  assert.equal(attr(doc, '#rs-vp', 'aria-label'), '串流浏览器视口');
  assert.equal(text(doc, '#cert-date'), '此网站通常会使用加密技术保护你的信息。但本次浏览器尝试连接此网站时，该网站发回了异常且不正确的凭据。证书已过期或尚未生效。');
  assert.equal(text(doc, '#cert-auth'), '此网站通常会使用加密技术保护你的信息。但本次浏览器尝试连接此网站时，该网站发回了异常且不正确的凭据。证书并非由受信任的机构颁发。');
  assert.equal(text(doc, '#cert-cn'), '此网站通常会使用加密技术保护你的信息。但本次浏览器尝试连接此网站时，该网站发回了异常且不正确的凭据。证书对该网站无效。');
  assert.equal(text(doc, '#cert-rev'), '此网站通常会使用加密技术保护你的信息。但本次浏览器尝试连接此网站时，该网站发回了异常且不正确的凭据。证书已被吊销。');
  assert.equal(text(doc, '#cert-ssl'), '此网站通常会使用加密技术保护你的信息。但本次浏览器尝试连接此网站时，该网站发回了异常且不正确的凭据。此网站无法提供安全连接。');
  assert.equal(text(doc, '#cert-tls'), '此网站通常会使用加密技术保护你的信息。但本次浏览器尝试连接此网站时，该网站发回了异常且不正确的凭据。此网站使用了不受支持的 TLS 协议或加密套件。');
  assert.equal(text(doc, '#cert-proceed'), '继续前往此网站（不安全）');
  assert.equal(text(doc, '#dev-e-hid'), '此页面中的嵌入页面请求连接到 HID 设备');
  assert.equal(text(doc, '#dev-e-usb'), '此页面中的嵌入页面请求连接到 USB 设备');
  assert.equal(text(doc, '#dev-e-ser'), '此页面中的嵌入页面请求连接到串口设备');
  assert.equal(text(doc, '#dev-p-hid'), '此页面请求连接到 HID 设备');
  assert.equal(text(doc, '#dev-p-usb'), '此页面请求连接到 USB 设备');
  assert.equal(text(doc, '#dev-p-ser'), '此页面请求连接到串口设备');
  dom.window.close();
});

test('2.32 设备选择器翻译 HID、USB 和串口设备类型，保留顶层或嵌入页面来源', t => {
  const origin = 'https://devices.example.com:8443';
  const kinds = [['a HID device', 'HID 设备'], ['a USB device', 'USB 设备'], ['a serial port', '串口设备']];
  const dom = mount(kinds.map(([kind], i) => `<div data-testid="webview-device-chooser-bubble">
    <div data-testid="webview-device-chooser-heading" id="device-page-${i}">${origin} wants to connect to ${kind}</div>
    <div data-testid="webview-device-chooser-heading" id="device-frame-${i}">An embedded page at ${origin} wants to connect to ${kind}</div>
  </div>`).join(''));
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  for (const [i, [, translated]] of kinds.entries()) {
    assert.equal(text(doc, `#device-page-${i}`), `${origin} 请求连接到 ${translated}`);
    assert.equal(text(doc, `#device-frame-${i}`), `位于 ${origin} 的嵌入页面请求连接到 ${translated}`);
  }
});

test('2.39 语音错误与音色、输入框附件错误、配额重置、悬停卡与嵌入/LaTeX 错误正确翻译', () => {
  const dom = mount(`
    <span role="status" data-testid="voice-error-tip" id="mic-ssh">Microphone access for this SSH host was denied. Quit and reopen the app to be asked again.</span>
    <span role="status" data-testid="voice-error-tip" id="mic-host">Microphone access for devbox.internal was denied. Quit and reopen the app to be asked again.</span>
    <div><button data-testid="voice-picker-close">x</button>
      <div data-testid="voice-picker-name" id="vp-name">Fola</div>
      <div class="text-sm text-muted-foreground" id="vp-t1">Clear and friendly</div>
      <div class="text-sm text-muted-foreground" id="vp-t2">Confident and clear</div>
      <div class="text-sm text-muted-foreground" id="vp-t3">Warm and engaging</div>
      <div class="text-sm text-muted-foreground" id="vp-t4">Warm and approachable</div>
      <div class="text-sm text-muted-foreground" id="vp-t5">Deep and velvety</div>
      <div class="text-sm text-muted-foreground" id="vp-t6">Light and precise</div>
    </div>
    ${tooltip('send-tip', 'Type a message or attach a file to send')}
    <div role="alert" data-testid="chat-composer-media-error">
      <span class="min-w-0 break-words" id="me-max">Maximum number of attachments reached</span>
      <button type="button" data-testid="chat-composer-media-error-dismiss" aria-label="Dismiss attachment error" id="me-dis"></button>
    </div>
    <div role="alert" data-testid="chat-composer-media-error"><span class="min-w-0 break-words" id="me-img-20">Could not attach image: Image exceeds the 20 MB maximum size</span></div>
    <div role="alert" data-testid="chat-composer-media-error"><span class="min-w-0 break-words" id="me-img-404">Could not attach image: Image fetch failed (status 404)</span></div>
    <div role="alert" data-testid="chat-composer-media-error"><span class="min-w-0 break-words" id="me-img-other">Could not attach image: Unsupported image content type: image/tiff</span></div>
    <div role="alert" data-testid="chat-composer-media-error"><span class="min-w-0 break-words" id="me-dir-1000">Could not attach folder "assets": Folder has more than 1000 files</span></div>
    <div role="alert" data-testid="chat-composer-media-error"><span class="min-w-0 break-words" id="me-dir-other">Could not attach folder "assets": Folder is larger than 20MB</span></div>
    <div data-testid="input-box-notification-card">
      <span id="q-reset">Your quota for this model will reset on 12/8/2026, 3:00:00 PM. Switch to another available model to continue.</span>
      <span id="q-reached">Your quota for this model has been reached. Switch to another available model to continue.</span>
    </div>
    <button type="button" data-testid="hover-card-show-submitted-items"><span class="truncate" id="hc-sub">Show submitted (3)</span></button>
    <button type="button" data-testid="hover-card-see-all-items"><span class="truncate" id="hc-more">Show more (7)</span></button>
    <div class="p-2 border border-red-500 text-red-500 rounded text-base" id="emb-r">Invalid embed: /tmp/a.html (ENOENT)</div>
    <div class="p-2 border border-red-500 text-red-500 rounded text-base" id="emb-s">Invalid embed: bad://src</div>
    <span class="block box-border min-w-0 mb-1 px-2 py-1 bg-muted text-foreground rounded text-sm break-words whitespace-pre-line" id="latex-err">⚠️ Failed to render LaTeX: ParseError: expected '}'</span>
    <div class="markdown"><span class="block box-border min-w-0 mb-1 px-2 py-1 bg-muted text-foreground rounded text-sm break-words whitespace-pre-line" id="latex-md">⚠️ Failed to render LaTeX: ParseError</span></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#mic-ssh'), '此 SSH 主机的麦克风访问已被拒绝。请退出并重新打开应用以再次询问。');
  assert.equal(text(doc, '#mic-host'), 'devbox.internal 的麦克风访问已被拒绝。请退出并重新打开应用以再次询问。');
  assert.equal(text(doc, '#vp-name'), 'Fola');
  assert.equal(text(doc, '#vp-t1'), '清晰友善');
  assert.equal(text(doc, '#vp-t2'), '自信清晰');
  assert.equal(text(doc, '#vp-t3'), '温暖亲和');
  assert.equal(text(doc, '#vp-t4'), '温和亲切');
  assert.equal(text(doc, '#vp-t5'), '低沉柔和');
  assert.equal(text(doc, '#vp-t6'), '轻快精准');
  assert.equal(text(doc, '#send-tip'), '输入消息或添加文件后即可发送');
  assert.equal(text(doc, '#me-max'), '已达到附件数量上限');
  assert.equal(attr(doc, '#me-dis', 'aria-label'), '关闭附件错误提示');
  assert.equal(text(doc, '#me-img-20'), '无法添加图片：图片超过 20 MB 大小上限');
  assert.equal(text(doc, '#me-img-404'), '无法添加图片：获取图片失败（状态码 404）');
  assert.equal(text(doc, '#me-img-other'), '无法添加图片：Unsupported image content type: image/tiff');
  assert.equal(text(doc, '#me-dir-1000'), '无法添加文件夹“assets”：文件夹内文件超过 1000 个');
  assert.equal(text(doc, '#me-dir-other'), '无法添加文件夹“assets”：Folder is larger than 20MB');
  assert.equal(text(doc, '#q-reset'), '此模型的配额将于 12/8/2026, 3:00:00 PM 重置。请切换到其他可用模型以继续。');
  assert.equal(text(doc, '#q-reached'), '此模型的配额已用尽。请切换到其他可用模型以继续。');
  assert.equal(text(doc, '#hc-sub'), '显示已提交项（3）');
  assert.equal(text(doc, '#hc-more'), '展开更多（7）');
  assert.equal(text(doc, '#emb-r'), '无效的嵌入内容：/tmp/a.html（ENOENT）');
  assert.equal(text(doc, '#emb-s'), '无效的嵌入内容：bad://src');
  assert.equal(text(doc, '#latex-err'), '⚠️ LaTeX 渲染失败：ParseError: expected \'}\'');
  assert.equal(text(doc, '#latex-md'), '⚠️ Failed to render LaTeX: ParseError');
  dom.window.close();
});

test('2.39 会话操作失败 toast、远程主机状态与 GitHub PR 状态/连接提示正确翻译并隔离动态内容', () => {
  const toast = (tag, title, msg = '', id) => `
    <div data-testid="toast-notification" data-notification-tag="${tag}">
      <div class="font-medium leading-normal"><span id="${id}-t">${title}</span></div>
      ${msg ? `<div><span class="whitespace-pre-line" id="${id}-m">${msg}</span></div>` : ''}
    </div>`;
  const dom = mount([
    toast('pin-conversation-not-found', "Couldn't pin conversation", '', 'nf1'),
    toast('unpin-conversation-not-found', "Couldn't unpin conversation", '', 'nf2'),
    toast('archive-conversation-not-found', "Couldn't archive conversation", '', 'nf3'),
    toast('restore-conversation-not-found', "Couldn't restore conversation", '', 'nf4'),
    toast('mark-as-unread-conversation-not-found', "Couldn't mark as unread conversation", '', 'nf5'),
    toast('move-conversation-not-found', "Couldn't move conversation", '', 'nf6'),
    toast('set-permissions-conversation-not-found', "Couldn't set permissions for conversation", '', 'nf7'),
    toast('rename-conversation-not-found', "Couldn't rename conversation", '', 'nf8'),
    toast('delete-conversation-not-found', "Couldn't delete conversation", '', 'nf9'),
    toast('stop-conversation-not-found', "Couldn't stop conversation", '', 'nf10'),
    toast('respond-conversation-not-found', "Couldn't respond to conversation", '', 'nf11'),
    toast('revert-conversation-not-found', "Couldn't revert conversation", '', 'nf12'),
    toast('pin-conversation-error', 'Failed to pin conversation', '', 'fe1'),
    toast('unpin-conversation-error', 'Failed to unpin conversation', '', 'fe2'),
    toast('archive-conversation-error', 'Failed to archive conversation', '', 'fe3'),
    toast('restore-conversation-error', 'Failed to restore conversation', '', 'fe4'),
    toast('mark-as-unread-conversation-error', 'Failed to mark as unread conversation', '', 'fe5'),
    toast('move-conversation-error', 'Failed to move conversation', '', 'fe6'),
    toast('set-permissions-conversation-error', 'Failed to set permissions for conversation', '', 'fe7'),
    toast('pin-conversation-read-only', "Couldn't pin conversation", 'Mac Studio is not responding.', 'ro1'),
    toast('move-conversation-read-only', "Couldn't move conversation", 'Mac Studio is read-only.', 'ro2'),
    toast('send-disabled-reason', 'Mac Studio is offline.', '', 'sd1'),
    toast('send-disabled-reason', 'Update Antigravity on Mac Studio to continue here.', '', 'sd2'),
    `<div data-testid="location-composer-banner"><div class="min-w-0 flex-1 text-foreground" id="old-ver">Mac Studio runs an older version of Antigravity.</div></div>`,
    `<div><svg data-review-state="draft"></svg><span class="sr-only" id="pr-draft">Draft</span></div>`,
    `<div><svg data-review-state="merged"></svg><span class="sr-only" id="pr-merged">Merged</span></div>`,
    `<div><svg data-review-state="closed"></svg><span class="sr-only" id="pr-closed">Closed</span></div>`,
    `<span id="outside-draft">Draft</span><span id="outside-merged">Merged</span><span id="outside-closed">Closed</span>`,
    `<button data-testid="overview-decorator-row" data-decoration-id="github-error:host" aria-label="Connect GitHub: Run gh auth login in a terminal" id="gh-cli"></button>`,
    `<button data-testid="overview-decorator-row" data-decoration-id="github-error:repo" aria-label="Connect GitHub: Token expired" id="gh-err"></button>`,
    `<a data-testid="entity-pill" aria-label="owner/repo#12: Connect GitHub" id="gh-pill">owner/repo#12</a>`,
  ].join(''));
  const doc = dom.window.document;
  assert.equal(text(doc, '#nf1-t'), '无法置顶会话');
  assert.equal(text(doc, '#nf2-t'), '无法取消置顶会话');
  assert.equal(text(doc, '#nf3-t'), '无法归档会话');
  assert.equal(text(doc, '#nf4-t'), '无法恢复会话');
  assert.equal(text(doc, '#nf5-t'), '无法将会话标记为未读');
  assert.equal(text(doc, '#nf6-t'), '无法移动会话');
  assert.equal(text(doc, '#nf7-t'), '无法设置会话权限');
  assert.equal(text(doc, '#nf8-t'), '无法重命名会话');
  assert.equal(text(doc, '#nf9-t'), '无法删除会话');
  assert.equal(text(doc, '#nf10-t'), '无法停止会话');
  assert.equal(text(doc, '#nf11-t'), '无法回复会话');
  assert.equal(text(doc, '#nf12-t'), '无法撤销会话更改');
  assert.equal(text(doc, '#fe1-t'), '置顶会话失败');
  assert.equal(text(doc, '#fe2-t'), '取消置顶会话失败');
  assert.equal(text(doc, '#fe3-t'), '归档会话失败');
  assert.equal(text(doc, '#fe4-t'), '恢复会话失败');
  assert.equal(text(doc, '#fe5-t'), '将会话标记为未读失败');
  assert.equal(text(doc, '#fe6-t'), '移动会话失败');
  assert.equal(text(doc, '#fe7-t'), '设置会话权限失败');
  assert.equal(text(doc, '#ro1-m'), 'Mac Studio 无响应。');
  assert.equal(text(doc, '#ro2-m'), 'Mac Studio 为只读状态。');
  assert.equal(text(doc, '#sd1-t'), 'Mac Studio 已离线。');
  assert.equal(text(doc, '#sd2-t'), '请在 Mac Studio 上更新 Antigravity 以在此处继续。');
  assert.equal(text(doc, '#old-ver'), 'Mac Studio 运行的是旧版 Antigravity。');
  assert.equal(text(doc, '#pr-draft'), '草稿');
  assert.equal(text(doc, '#pr-merged'), '已合并');
  assert.equal(text(doc, '#pr-closed'), '已关闭');
  assert.equal(text(doc, '#outside-draft'), 'Draft');
  assert.equal(text(doc, '#outside-merged'), 'Merged');
  assert.equal(text(doc, '#outside-closed'), 'Closed');
  assert.equal(attr(doc, '#gh-cli', 'aria-label'), '连接 GitHub：在终端中运行 gh auth login');
  assert.equal(attr(doc, '#gh-err', 'aria-label'), '连接 GitHub：Token expired');
  assert.equal(attr(doc, '#gh-pill', 'aria-label'), 'owner/repo#12: Connect GitHub');
  dom.window.close();
});
