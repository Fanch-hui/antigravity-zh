import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { loadDesktopLocales } from '../src/locales.mjs';
import { createRuntimeScript } from '../src/runtime-script.mjs';

const locales = await loadDesktopLocales();
const script = await createRuntimeScript();
const settle = dom => new Promise(resolve => dom.window.setTimeout(resolve, 0));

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

function row(id, label, description, buttons, extra = '') {
  return `<div data-testid="credential-row-${id}" class="py-2 px-3 w-full bg-transparent flex justify-between gap-4 items-center">
    <div class="flex-1 flex flex-col gap-0.5">
      <div class="flex items-center gap-1.5"><span><span class="flex flex-wrap items-center gap-1.5">
        <span class="font-medium text-foreground" id="${id}-label">${label}</span>
        <span data-testid="credential-auth-pill" class="text-xs font-mono leading-none">Bearer</span>${extra}</span></span></div>
      <span class="text-sm text-muted-foreground whitespace-pre-wrap" id="${id}-desc">${description}</span>
    </div>
    <div class="shrink-0"><div class="flex items-center gap-1.5">${buttons}</div></div>
  </div>`;
}

function section(testId, title, subtitle, addId, addText, body) {
  return `<div data-testid="${testId}"><div class="space-y-2"><div class="flex flex-col gap-1">
    <div class="flex items-center justify-between"><div class="flex items-center gap-1.5"><h3 class="m-0 font-medium">${title}</h3></div>
      <button type="button" data-testid="${addId}">${addText}</button></div>
    <div class="text-sm text-muted-foreground leading-relaxed">${subtitle}</div></div>
    <div><div class="agy-card bg-transparent rounded-xl border border-border overflow-hidden divide-y divide-border">${body}</div></div></div></div>`;
}

test('2.36 environment credentials page translates chrome and keeps credential names, hosts and server errors', () => {
  for (const id of ['v236.settings.credentials-title', 'v236.settings.row-delete-aria', 'v236.settings.delete-body-env']) {
    assert.ok(locales.some(record => record.id === id), id);
  }
  const dom = mount(`<button data-testid="settings-nav-item-Environments"><span class="flex-1 truncate">Environments</span></button>
  <button data-testid="settings-nav-item-Credentials"><span class="flex-1 truncate text-foreground select-none" id="nav-cred">Environment</span></button>
  <div class="flex flex-col gap-4 w-full max-w-2xl mx-auto">
    <div class="flex flex-col gap-1 min-w-0"><h2 class="text-2xl m-0 font-medium truncate flex-1 text-foreground" id="page-title">Environment</h2>
      <div class="text-muted-foreground bg-transparent" id="page-desc">Configure global network secrets and environment variables for your remote environments.</div></div>
    <div class="flex flex-col gap-8 w-full"><div class="flex flex-col gap-8">
      ${section('environment-network-secrets-section', 'Network secrets', 'Kept outside your environment and sent only on requests to allowed hosts.',
        'add-network-secret-button', '+ Add secret',
        row('c1', 'Stripe key', '•••••••• · api.stripe.com · $STRIPE_KEY · user: bob',
          '<button aria-label="Replace Stripe key" data-testid="credential-rotate-c1" id="c1-replace">Replace</button><button aria-label="Delete Stripe key" data-testid="credential-delete-c1" id="c1-delete">Delete</button>', '<span data-testid="settings-row-badge" id="c1-badge">Global</span>')
        + row('plugin-github', 'GitHub token', '•••••••• · github.com',
          '<button aria-label="Configure GitHub token" data-testid="credential-rotate-plugin-github" id="c2-config">Configure</button>')
        + '<div class="p-3 text-sm text-muted-foreground" id="empty-net-project">No network secrets saved for this project yet.</div>'
        + '<div class="p-3 text-sm text-muted-foreground" id="empty-net-global">No global network secrets saved yet.</div>')}
      ${section('environment-env-vars-section', 'Environment variables', 'Available directly inside your environment. Code running in the environment can read these values.',
        'add-env-var-button', '+ Add variable',
        '<div class="p-3 text-sm text-muted-foreground" id="empty-env-project">No environment variables saved for this project yet.</div>'
        + '<div class="p-3 text-sm text-muted-foreground" id="empty-env-global">No global environment variables saved yet.</div>')}
    </div></div>
    <div role="alert" data-testid="credentials-error-banner"><div class="flex flex-col gap-0.5"><span class="font-medium" id="banner-title">Environment error</span><span id="banner-save">Failed to save credential.</span></div></div>
    <div role="alert" data-testid="credentials-error-banner"><div class="flex flex-col gap-0.5"><span class="font-medium">Environment error</span><span id="banner-delete">Failed to delete credential.</span></div></div>
    <div role="alert" data-testid="credentials-error-banner"><div class="flex flex-col gap-0.5"><span class="font-medium">Environment error</span><span id="banner-server">Quota exceeded for project Cancel</span></div></div>
  </div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '[data-testid="settings-nav-item-Environments"] span'), '环境');
  assert.equal(text(doc, '#nav-cred'), '环境凭据');
  assert.equal(text(doc, '#page-title'), '环境凭据');
  assert.equal(text(doc, '#page-desc'), '为您的远程环境配置全局网络密钥和环境变量。');
  assert.equal(text(doc, '[data-testid="environment-network-secrets-section"] h3'), '网络密钥');
  assert.equal(text(doc, '[data-testid="environment-env-vars-section"] h3'), '环境变量');
  assert.equal(text(doc, '[data-testid="environment-network-secrets-section"] .leading-relaxed'), '保存在您的环境之外，仅在向允许的主机发起请求时发送。');
  assert.equal(text(doc, '[data-testid="environment-env-vars-section"] .leading-relaxed'), '可直接在您的环境中使用。环境中运行的代码可以读取这些值。');
  assert.equal(text(doc, '[data-testid="add-network-secret-button"]'), '+ 添加密钥');
  assert.equal(text(doc, '[data-testid="add-env-var-button"]'), '+ 添加变量');
  assert.equal(text(doc, '#empty-net-project'), '此项目尚未保存网络密钥。');
  assert.equal(text(doc, '#empty-net-global'), '尚未保存全局网络密钥。');
  assert.equal(text(doc, '#empty-env-project'), '此项目尚未保存环境变量。');
  assert.equal(text(doc, '#empty-env-global'), '尚未保存全局环境变量。');
  assert.equal(text(doc, '#c1-replace'), '替换');
  assert.equal(attr(doc, '#c1-replace', 'aria-label'), '替换 Stripe key');
  assert.equal(attr(doc, '#c2-config', 'aria-label'), '配置 GitHub token');
  assert.equal(attr(doc, '#c1-delete', 'aria-label'), '删除 Stripe key');
  assert.equal(text(doc, '#c1-delete'), '删除');
  assert.equal(text(doc, '#c1-badge'), '全局');
  assert.equal(text(doc, '#c2-config'), '配置');
  assert.equal(text(doc, '#c1-label'), 'Stripe key');
  assert.equal(text(doc, '#c1-desc'), '•••••••• · api.stripe.com · $STRIPE_KEY · 用户：bob');
  assert.equal(text(doc, '#plugin-github-desc'), '•••••••• · github.com');
  assert.equal(text(doc, '[data-testid="credential-auth-pill"]'), 'Bearer');
  assert.equal(text(doc, '#banner-title'), '环境凭据错误');
  assert.equal(text(doc, '#banner-save'), '保存凭据失败。');
  assert.equal(text(doc, '#banner-delete'), '删除凭据失败。');
  assert.equal(text(doc, '#banner-server'), 'Quota exceeded for project Cancel');
  dom.window.close();
});

test('2.36 credential modal translates titles, fields, selects and validation errors while keeping names and values', () => {
  const dialog = (title, body = '') => `<div role="dialog"><div class="flex items-center mb-4 justify-between"><h2 class="text-lg font-medium text-foreground">${title}</h2></div>
    <div class="overflow-y-auto flex-1 min-h-0"><div class="flex flex-col gap-3" data-testid="credential-modal">${body}</div></div></div>`;
  const titles = ['Add Environment Variable', 'Add Network Secret', 'Replace environment variable: APP_ENV', 'Replace secret: Cancel',
    'Add environment variable: My Var', 'Add network secret: Stripe key'];
  const errors = [
    'No KEY=VALUE entries found in .env text.', 'Name is required.', 'Key is required.', 'Value is required.', 'Secret value is required.',
    'At least one allowed host is required.', 'Cookie name is required.', 'Query param is required.',
    'Key can only use letters, numbers, and underscores, and cannot start with a number or $.',
    'Environment variable name can only use letters, numbers, and underscores, and cannot start with a number or $.',
    'Environment variable "PATH" is reserved by the system and cannot be used. Choose a different key.',
    'Environment variable "PATH" is reserved by the system and cannot be used. Choose a different name.',
    'Environment variable "API_KEY" is already used by a Network Secret ("Stripe key") in this scope. Choose a different key or delete the existing credential.',
    'Environment variable "API_KEY" is already used by an Environment Variable in this scope. Choose a different name or delete the existing credential.',
    'Environment variable "API_KEY" is already used by "Stripe key" in this scope. Choose a different name or replace the existing credential.',
    'Environment variable "API_KEY" is already used by another credential in this scope. Choose a different key or replace the existing credential.',
    'Failed to save credential.', 'Credential store unavailable: Cancel',
  ];
  const dom = mount(titles.map(title => dialog(title)).join('')
    + dialog('Add Environment Variable', `
      <p data-testid="raw-secret-warning" class="m-0 text-xs text-muted-foreground" id="warn">Code in the environment can read this value directly. Use Network Secrets for API keys instead.</p>
      <div class="flex flex-col gap-2"><div class="flex items-center justify-between gap-1.5">
        <span class="text-xs text-muted-foreground" id="hint">Paste a single KEY=VALUE line or fill fields below</span>
        <button data-testid="credential-paste-dotenv-toggle" id="paste">Paste .env</button></div>
        <div><button data-testid="credential-dotenv-apply" id="parse">Parse .env</button></div></div>
      <div class="flex flex-col gap-1"><label for="cred-label" id="l-name">Name</label><input id="cred-label" data-testid="credential-label-input" placeholder="e.g. App Environment"></div>
      <div class="flex flex-col gap-1"><label for="cred-raw-env" id="l-key">Key</label><input id="cred-raw-env" data-testid="credential-env-input" placeholder="APP_ENV"></div>
      <div class="flex flex-col gap-1"><label for="cred-raw-val" id="l-value">Value</label></div>
      <div class="flex flex-col gap-1"><label for="cred-raw-val" id="l-new-value">New value</label></div>`)
    + dialog('Add Network Secret', `
      <div class="flex flex-col gap-1"><label for="cred-label-2">Name</label><input id="cred-label-2" data-testid="credential-label-input" placeholder="e.g. Service API Key"></div>
      <div class="flex flex-col gap-1"><label for="cred-secret" id="l-secret">Secret value</label><label for="cred-secret" id="l-new-secret">New secret value</label>
        <input id="cred-secret" type="password" data-testid="credential-secret-input" placeholder="Paste secret key (hidden after saving)"></div>
      <div class="flex flex-col gap-1"><label for="cred-hosts" id="l-hosts">Allowed hosts</label><input id="cred-hosts" placeholder="api.example.com, *.example.com"></div>
      <div class="flex flex-col gap-1"><span id="cred-location-label">Auth format</span>
        <button type="button" data-testid="credential-location-select" aria-labelledby="cred-location-label"><span class="block truncate" id="auth-current">Custom Header</span></button></div>
      <div class="flex flex-col gap-1"><label for="cred-header-name" id="l-header">Header name</label><label for="cred-header-name" id="l-cookie">Cookie name</label><label for="cred-header-name" id="l-query">Query param</label></div>
      <div class="flex flex-col gap-1"><label for="cred-header-prefix" id="l-prefix">Header prefix (optional)</label>
        <input id="cred-header-prefix" data-testid="credential-header-prefix-input" placeholder="e.g. Api-Token "></div>
      <div class="flex flex-col gap-1"><label for="cred-basic-user" id="l-user">Username (optional)</label><label for="cred-env" id="l-env">Env var (optional)</label></div>
      <div class="flex flex-col gap-1"><span id="cred-scope-label">Scope</span>
        <button type="button" data-testid="credential-scope-select"><span class="block truncate" id="scope-current">Project: Cancel</span></button></div>
      <div data-testid="credential-scope-display" id="scope-display">Global (all projects)</div>
      <div class="mt-2 flex items-center justify-end gap-2"><button data-testid="credential-modal-cancel" id="cancel">Cancel</button>
        <button data-testid="credential-modal-save" id="save-secret">Save Secret</button><button data-testid="credential-modal-save" id="save-variable">Save Variable</button>
        <button data-testid="credential-modal-save" id="replace-secret">Replace Secret</button><button data-testid="credential-modal-save" id="replace-variable">Replace Variable</button></div>`)
    + dialog('Add Network Secret', errors.map(message => `<div role="alert" data-testid="credential-modal-error">${message}</div>`).join(''))
    + `<div data-select-popup><div role="listbox">
      <div role="option" data-testid="credential-location-option-bearer"><div class="flex-grow"><span class="truncate" id="opt-bearer">Bearer</span></div></div>
      <div role="option" data-testid="credential-location-option-header"><div class="flex-grow"><span class="truncate" id="opt-header">Custom Header</span></div></div>
      <div role="option" data-testid="credential-location-option-basic"><div class="flex-grow"><span class="truncate" id="opt-basic">Basic</span></div></div>
      <div role="option" data-testid="credential-location-option-query"><div class="flex-grow"><span class="truncate" id="opt-query">Query</span></div></div>
      <div role="option" data-testid="credential-scope-option-__global__"><div class="flex-grow"><span class="truncate" id="opt-global">Global (all projects)</span></div></div>
      <div role="option" data-testid="credential-scope-option-p1"><div class="flex-grow"><span class="truncate" id="opt-project">Project: Save</span></div></div>
    </div></div>`);
  const doc = dom.window.document;
  const heads = [...doc.querySelectorAll('h2')].map(node => node.textContent);
  assert.deepEqual(heads.slice(0, titles.length), ['添加环境变量', '添加网络密钥', '替换环境变量：APP_ENV', '替换密钥：Cancel',
    '添加环境变量：My Var', '添加网络密钥：Stripe key']);
  assert.equal(text(doc, '#warn'), '环境中的代码可以直接读取此值。API 密钥请改用网络密钥。');
  assert.equal(text(doc, '#hint'), '粘贴单行 KEY=VALUE，或填写下方字段');
  assert.equal(text(doc, '#paste'), '粘贴 .env');
  assert.equal(text(doc, '#parse'), '解析 .env');
  assert.equal(text(doc, '#l-name'), '名称');
  assert.equal(text(doc, '#l-key'), '键名');
  assert.equal(text(doc, '#l-value'), '值');
  assert.equal(text(doc, '#l-new-value'), '新值');
  assert.equal(attr(doc, '#cred-label', 'placeholder'), '例如：App Environment');
  assert.equal(attr(doc, '#cred-label-2', 'placeholder'), '例如：Service API Key');
  assert.equal(attr(doc, '#cred-raw-env', 'placeholder'), 'APP_ENV');
  assert.equal(attr(doc, '[data-testid="credential-secret-input"]', 'placeholder'), '粘贴密钥（保存后将隐藏）');
  assert.equal(attr(doc, '[data-testid="credential-header-prefix-input"]', 'placeholder'), '例如：Api-Token ');
  assert.equal(attr(doc, '#cred-hosts', 'placeholder'), 'api.example.com, *.example.com');
  for (const [id, expected] of Object.entries({
    'l-secret': '密钥值', 'l-new-secret': '新密钥值', 'l-hosts': '允许的主机', 'cred-location-label': '认证格式', 'l-header': '请求头名称',
    'l-cookie': 'Cookie 名称', 'l-query': '查询参数名', 'l-prefix': '请求头前缀（可选）', 'l-user': '用户名（可选）', 'l-env': '环境变量（可选）',
    'cred-scope-label': '作用范围', 'scope-display': '全局（所有项目）', 'opt-global': '全局（所有项目）', 'scope-current': '项目：Cancel',
    'opt-project': '项目：Save', 'auth-current': '自定义请求头', 'opt-header': '自定义请求头', 'opt-bearer': 'Bearer', 'opt-basic': 'Basic',
    'opt-query': 'Query', 'cancel': '取消', 'save-secret': '保存密钥', 'save-variable': '保存变量', 'replace-secret': '替换密钥', 'replace-variable': '替换变量',
  })) assert.equal(text(doc, `#${id}`), expected, id);
  assert.deepEqual([...doc.querySelectorAll('[data-testid="credential-modal-error"]')].map(node => node.textContent), [
    '在 .env 文本中未找到 KEY=VALUE 条目。', '名称不能为空。', '键名不能为空。', '值不能为空。', '密钥值不能为空。', '至少需要一个允许的主机。',
    'Cookie 名称不能为空。', '查询参数名不能为空。',
    '键名只能包含字母、数字和下划线，且不能以数字或 $ 开头。',
    '环境变量名只能包含字母、数字和下划线，且不能以数字或 $ 开头。',
    '环境变量“PATH”为系统保留，无法使用。请更换其他键名。', '环境变量“PATH”为系统保留，无法使用。请更换其他名称。',
    '环境变量“API_KEY”已被此作用范围内的网络密钥“Stripe key”占用。请更换其他键名，或删除现有凭据。',
    '环境变量“API_KEY”已被此作用范围内的环境变量占用。请更换其他名称，或删除现有凭据。',
    '环境变量“API_KEY”已被此作用范围内的凭据“Stripe key”占用。请更换其他名称，或替换现有凭据。',
    '环境变量“API_KEY”已被此作用范围内的另一个凭据占用。请更换其他键名，或替换现有凭据。',
    '保存凭据失败。', 'Credential store unavailable: Cancel',
  ]);
  dom.window.close();
});

test('2.36 delete confirmation keeps the credential name after the translated unrecoverable warning', () => {
  const dom = mount(`<div role="dialog"><h2 id="t-env">Delete Environment Variable</h2>
    <div data-testid="delete-credential-modal"><div class="mb-4 text-sm text-secondary-foreground" id="body-env"></div>
      <button data-testid="credential-delete-cancel" id="del-cancel">Cancel</button><button data-testid="credential-delete-confirm" id="del-confirm">Delete</button></div></div>
    <div role="dialog"><h2 id="t-secret">Delete Network Secret</h2>
    <div data-testid="delete-credential-modal"><div class="mb-4 text-sm text-secondary-foreground" id="body-secret"></div></div></div>
    <div role="dialog"><h2 id="t-config">Configure Stripe key</h2><div data-testid="mcp-config-modal">
      <div class="text-secondary-foreground text-sm select-none" id="cfg-desc">Saved securely. Secret values are hidden after saving.</div></div></div>`);
  const doc = dom.window.document;
  for (const [id, name, tail] of [['body-env', 'my-var', 'Deleted environment variables cannot be recovered.'], ['body-secret', 'Cancel', 'Deleted secrets cannot be recovered.']]) {
    const body = doc.getElementById(id);
    const strong = doc.createElement('strong');
    strong.textContent = name;
    body.append(doc.createTextNode('Are you sure you want to delete'), doc.createTextNode(' '), strong,
      doc.createTextNode('?'), doc.createTextNode(' '), doc.createTextNode(tail));
    dom.window.__AGY_ZH_RUNTIME__.translate(body);
  }
  assert.equal(text(doc, '#t-env'), '删除环境变量');
  assert.equal(text(doc, '#t-secret'), '删除网络密钥');
  assert.equal(text(doc, '#body-env'), '确定要删除此环境变量吗？删除后将无法恢复：my-var');
  assert.equal(text(doc, '#body-secret'), '确定要删除此网络密钥吗？删除后将无法恢复：Cancel');
  assert.equal(text(doc, '#body-secret strong'), 'Cancel');
  assert.equal(text(doc, '#del-cancel'), '取消');
  assert.equal(text(doc, '#del-confirm'), '删除');
  assert.equal(text(doc, '#cfg-desc'), '已安全保存。保存后密钥值将被隐藏。');
  dom.window.close();
});

test('2.36 settings search translates chrome and keeps the typed query when the empty state updates', async () => {
  const dom = mount(`<div class="sticky top-0 bg-sidebar px-2 pt-3 pb-1"><div class="agy-field relative flex items-center h-8">
      <input type="text" role="combobox" aria-label="Search settings" placeholder="Search settings" data-testid="settings-search-input"></div></div>
    <p data-testid="settings-search-empty" class="m-0 px-4 py-1 text-sm text-muted-foreground" id="empty"></p>
    <ul role="listbox" aria-label="Settings search results" data-testid="settings-search-results" id="results">
      <li role="option"><span class="text-sm text-foreground truncate" title="Environment" id="res-cred">Environment</span></li>
      <li role="option"><span class="text-sm text-foreground truncate" title="Environments" id="res-envs">Environments</span></li></ul>`);
  const doc = dom.window.document;
  const empty = doc.getElementById('empty');
  const term = doc.createTextNode('Cancel');
  empty.append(doc.createTextNode('No settings match “'), term, doc.createTextNode('”'));
  dom.window.__AGY_ZH_RUNTIME__.translate(empty);
  assert.equal(attr(doc, 'input', 'aria-label'), '搜索设置');
  assert.equal(attr(doc, 'input', 'placeholder'), '搜索设置');
  assert.equal(attr(doc, '#results', 'aria-label'), '设置搜索结果');
  assert.equal(text(doc, '#res-cred'), '环境凭据');
  assert.equal(attr(doc, '#res-cred', 'title'), '环境凭据');
  assert.equal(text(doc, '#res-envs'), '环境');
  assert.equal(attr(doc, '#res-envs', 'title'), '环境');
  assert.equal(empty.textContent, '没有与“Cancel”匹配的设置');
  term.nodeValue = 'Save';
  await settle(dom);
  assert.equal(empty.textContent, '没有与“Save”匹配的设置');
  dom.window.close();
});

test('2.36 trigger self presets, event coverage and validation status translate while code and fields stay original', () => {
  const tooltip = (id, description, prefix, code) => `<div role="tooltip" id="${id}"><div class="flex flex-col gap-1 text-sm">
    <div class="flex items-center justify-between gap-2"><span class="font-mono font-medium text-foreground">Self (author)</span>
      <span class="rounded bg-secondary px-1.5 py-0.5 font-mono text-muted-foreground">self · target</span></div>
    ${description}<span class="text-muted-foreground" id="${id}-action">${prefix}<code class="rounded bg-secondary px-1 py-0.5 font-mono text-foreground">${code}</code></span></div></div>`;
  const dom = mount(`<div data-testid="trigger-cel-section">
      <span data-testid="trigger-cel-status" id="st-incompatible">Incompatible event type</span>
      <span data-testid="trigger-cel-status" id="st-missing">Missing required field</span>
      <span id="cel-error-wrap"><span role="alert" data-testid="trigger-cel-error" class="font-mono leading-snug" id="cel-error">Reviewers requires pull request.</span></span>
    </div>
    ${tooltip('tip-self', '<span class="text-secondary-foreground leading-snug" id="tip-desc">Matches this automation\'s active identity.</span>', '', 'author == self')}
    ${tooltip('tip-field', '', '', 'priority == "P0"')}
    <div data-testid="trigger-event-self-row" role="group" aria-label="Self-watch target presets" class="grid">
      <span class="truncate text-muted-foreground" id="ev-self">Self</span>
      <div class="flex flex-wrap items-center gap-1.5"><button data-testid="trigger-self-pill-author" id="pill-author">Self (author)</button>
        <button data-testid="trigger-self-pill-reviewers" id="pill-reviewers">Self (reviewers)</button><button data-testid="trigger-self-pill-x" id="pill-custom">Me</button></div>
    </div>
    <span data-testid="trigger-event-type-coverage" class="text-sm text-muted-foreground select-none" id="cov-name">Matches Cancel</span>
    <span data-testid="trigger-event-type-coverage" class="text-sm text-muted-foreground select-none" id="cov-count">Matches 3 of 7 event types</span>
    <div role="group" aria-label="Event type"><button data-testid="trigger-field-event_types-PR_MERGED" id="evt-1" aria-label="Pull Request Merged (excluded by current filter)">Pull Request Merged</button>
      <button data-testid="trigger-field-event_types-ISSUE" id="evt-2" aria-label="Issue (incompatible with current filter)">Issue</button></div>
    <div role="alert" data-testid="trigger-event-filter-error" class="text-sm text-error" id="filter-error">Reviewers requires pull request.</div>
    <div role="menu"><div role="menuitem" data-testid="trigger-add-filter-assignee"><span class="flex min-w-0 flex-col"><span class="flex items-center gap-1.5">
      <span id="field-name">Assignee</span><span class="rounded bg-secondary px-1.5 py-0.5 text-sm text-muted-foreground" id="badge">target</span></span></span></div></div>`);
  const doc = dom.window.document;
  const action = (id, prefix) => {
    const node = doc.getElementById(`${id}-action`);
    node.prepend(doc.createTextNode(prefix), doc.createTextNode(' '));
    dom.window.__AGY_ZH_RUNTIME__.translate(node);
    return node.textContent;
  };
  assert.equal(text(doc, '#st-incompatible'), '事件类型不兼容');
  assert.equal(text(doc, '#st-missing'), '缺少必填字段');
  assert.equal(text(doc, '#cel-error'), 'Reviewers requires pull request.');
  assert.equal(text(doc, '#filter-error'), 'Reviewers requires pull request.');
  assert.equal(text(doc, '#tip-desc'), '匹配此自动化任务当前运行所用的身份。');
  assert.equal(action('tip-self', 'Toggles:'), '切换： author == self');
  assert.equal(action('tip-field', 'Inserts:'), '插入： priority == "P0"');
  assert.equal(text(doc, '#tip-self .font-mono'), 'Self (author)');
  assert.equal(attr(doc, '[data-testid="trigger-event-self-row"]', 'aria-label'), '自身监听目标预设');
  assert.equal(text(doc, '#ev-self'), '自身（Self）');
  assert.equal(text(doc, '#pill-author'), '自身（author）');
  assert.equal(text(doc, '#pill-reviewers'), '自身（reviewers）');
  assert.equal(text(doc, '#pill-custom'), 'Me');
  assert.equal(text(doc, '#cov-name'), '匹配 Cancel');
  assert.equal(text(doc, '#cov-count'), '匹配 7 种事件类型中的 3 种');
  assert.equal(attr(doc, '#evt-1', 'aria-label'), 'Pull Request Merged（已被当前筛选条件排除）');
  assert.equal(attr(doc, '#evt-2', 'aria-label'), 'Issue（与当前筛选条件不兼容）');
  assert.equal(text(doc, '#evt-1'), 'Pull Request Merged');
  assert.equal(text(doc, '#field-name'), 'Assignee');
  assert.equal(text(doc, '#badge'), '目标');
  dom.window.close();
});

test('2.36 monospace badges, secret textareas and CEL self chips translate only through their exact content boundaries', () => {
  const dom = mount(`<div class="flex flex-col gap-4 w-full max-w-2xl mx-auto">
    ${row('e1', 'API token', '•••••••• · $API_TOKEN', '', '')}
    ${row('e2', 'Stripe key', '•••••••• · api.stripe.com', '', '<span data-testid="credential-plugin-pill" class="text-xs font-mono leading-none" id="plugin-pill">Plugin: Cancel</span>')}
    <span data-testid="credential-auth-pill" class="text-xs font-mono leading-none" id="env-pill">Env var</span>
    <span data-testid="credential-auth-pill" class="text-xs font-mono leading-none" id="custom-pill">X-API-Key</span>
    <span class="text-xs font-mono leading-none" id="other-mono">Env var</span>
  </div>
  <div role="dialog"><div data-testid="credential-modal">
    <textarea class="w-full text-sm font-mono" data-testid="credential-secret-input" id="raw-value" placeholder="Enter value (hidden after saving; multiline supported)"></textarea>
    <textarea class="w-full text-sm font-mono" id="other-textarea" placeholder="Enter value (hidden after saving; multiline supported)"></textarea>
    <textarea class="w-full text-xs font-mono" data-testid="credential-dotenv-textarea" id="dotenv" aria-label="Paste .env entries" placeholder="APP_ENV=production"></textarea>
    <textarea class="w-full text-xs font-mono" id="other-dotenv" aria-label="Paste .env entries"></textarea>
  </div></div>
  <div data-testid="trigger-cel-section"><div data-testid="trigger-cel-self-row" role="group">
    <button type="button" data-testid="trigger-cel-self-author" title="Self (author) — Toggles: author == self"><span id="chip-author">Self (author)</span></button>
    <button type="button" data-testid="trigger-cel-self-reviewers"><span id="chip-custom">Reviewers</span></button>
    <button type="button" data-testid="trigger-cel-token-author"><span id="token-chip">Self (author)</span></button>
  </div></div>`);
  const doc = dom.window.document;
  const pills = [...doc.querySelectorAll('[data-testid="credential-auth-pill"]')].map(node => node.textContent);
  assert.deepEqual(pills, ['Bearer', 'Bearer', '环境变量', 'X-API-Key']);
  assert.equal(text(doc, '#plugin-pill'), '插件：Cancel');
  assert.equal(text(doc, '#other-mono'), 'Env var');
  assert.equal(attr(doc, '#raw-value', 'placeholder'), '输入值（保存后将隐藏；支持多行）');
  assert.equal(attr(doc, '#other-textarea', 'placeholder'), 'Enter value (hidden after saving; multiline supported)');
  assert.equal(attr(doc, '#dotenv', 'aria-label'), '粘贴 .env 条目');
  assert.equal(attr(doc, '#dotenv', 'placeholder'), 'APP_ENV=production');
  assert.equal(attr(doc, '#other-dotenv', 'aria-label'), 'Paste .env entries');
  assert.equal(text(doc, '#chip-author'), '自身（author）');
  assert.equal(text(doc, '#chip-custom'), 'Reviewers');
  assert.equal(text(doc, '#token-chip'), 'Self (author)');
  assert.equal(attr(doc, '[data-testid="trigger-cel-self-author"]', 'title'), 'Self (author) — Toggles: author == self');
  dom.window.close();
});

test('2.36 settings search results use settings records and credential names stay original', () => {
  const dom = mount(`<ul role="listbox" aria-label="Settings search results" data-testid="settings-search-results">
      <li role="option"><span class="text-sm text-foreground truncate" title="Enable sounds for agent" id="res-sounds">Enable sounds for agent</span>
        <span class="text-xs text-muted-foreground truncate" id="res-sounds-sub">General</span></li>
      <li role="option"><span class="text-sm text-foreground truncate" title="Browser JavaScript execution policy" id="res-js">Browser JavaScript execution policy</span></li>
    </ul>
    <div class="flex flex-col gap-4 w-full max-w-2xl mx-auto">
      ${row('n1', 'Environment', '•••••••• · api.example.com', '<button data-testid="credential-delete-n1" aria-label="Delete Environment" id="n1-delete">Delete</button>')}
      <span class="font-medium text-foreground" id="outside-label">Environment</span>
    </div>
    <div role="dialog"><h2>Delete Network Secret</h2><div data-testid="delete-credential-modal"><div class="mb-4 text-sm text-secondary-foreground" id="del-body"></div></div></div>`);
  const doc = dom.window.document;
  assert.equal(text(doc, '#res-sounds'), '启用智能体提示音');
  assert.equal(attr(doc, '#res-sounds', 'title'), '启用智能体提示音');
  assert.equal(text(doc, '#res-sounds-sub'), '常规');
  assert.equal(text(doc, '#res-js'), '浏览器 JavaScript 执行策略');
  assert.equal(attr(doc, '#res-js', 'title'), '浏览器 JavaScript 执行策略');
  assert.equal(text(doc, '#n1-label'), 'Environment');
  assert.equal(text(doc, '#n1-delete'), '删除');
  assert.equal(attr(doc, '#n1-delete', 'aria-label'), '删除 Environment');
  assert.equal(text(doc, '#outside-label'), '环境');
  const body = doc.getElementById('del-body');
  const strong = doc.createElement('strong');
  strong.textContent = 'Environment';
  body.append(doc.createTextNode('Are you sure you want to delete'), doc.createTextNode(' '), strong,
    doc.createTextNode('?'), doc.createTextNode(' '), doc.createTextNode('Deleted secrets cannot be recovered.'));
  dom.window.__AGY_ZH_RUNTIME__.translate(body);
  assert.equal(body.textContent, '确定要删除此网络密钥吗？删除后将无法恢复：Environment');
  assert.equal(strong.textContent, 'Environment');
  dom.window.close();
});
