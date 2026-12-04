// 2.38 电脑操控设置行、授权卡片应用标识与敏感操作确认卡片：核对被 runtime/surfaces.mjs 保护的动态叶节点结构。
export function checkV238ComputerCompatibility(source, queries, closing) {
  const { matching, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const missing = [];
  if (marker('computer-app-policies').length || marker('computer-app-policy').length) {
    const rows = matching('span', 'flex min-w-0 items-center gap-2 font-medium').some(wrap =>
      matching('span', 'truncate').some(name => childOf(wrap, name) && /^,\s*[\w$]+\.name\s*$/.test(content(name))))
      && matching('span', 'block truncate').some(line => /\.bundleId\b/.test(content(line)) && /\.lastUsedAt\b/.test(content(line)));
    if (!rows) missing.push('computer-policy-rows');
    const identity = marker('computer-app-policy').some(tag =>
      matching('span', 'max-w-[45%] truncate font-medium text-foreground').some(name => childOf(tag, name)
        && /^,\s*[\w$]+\.name\s*$/.test(content(name)))
      && matching('span', 'min-w-0 truncate text-secondary-foreground').some(id => childOf(tag, id)
        && /^,\s*[\w$]+\.bundleId\s*$/.test(content(id)))
      && matching('span', '').some(verify => childOf(tag, verify) && /shrink-0/.test(verify.props)
        && /identity not verified/.test(content(verify))));
    if (!identity) missing.push('computer-card-identity');
  }
  const cards = marker('computer-confirmation-card');
  if (cards.length) {
    const title = matching('div', 'font-medium').some(head => cards.some(card => childOf(card, head))
      && /^,\s*["']Confirm before the agent continues["']/.test(content(head))
      && matching('span', 'text-secondary-foreground').some(label => childOf(head, label)
        && /^,\s*["'][^"']*["']\s*,\s*[\w$]+\s*$/.test(content(label))));
    const agent = marker('computer-confirmation-agent').some(box =>
      matching('div', 'whitespace-pre-wrap break-words').some(body => childOf(box, body)
        && /^,\s*[\w$]+\s*$/.test(content(body)))
      && matching('div', 'font-medium').some(head => childOf(box, head)
        && /^,\s*["']Agent's description \(not verified\)["']\s*$/.test(content(head))));
    const receipt = matching('div', 'flex flex-col gap-1 rounded-lg border p-2').some(box =>
      matching('div', 'font-medium').some(head => childOf(box, head)
        && /Verified by/.test(content(head)) && /["']Verified["']/.test(content(head))))
      && matching('div', 'flex gap-1.5').some(row =>
        matching('span', 'shrink-0 text-secondary-foreground').some(label => childOf(row, label)
          && /^,\s*[\w$]+\s*,\s*":"\s*$/.test(content(label)))
        && matching('span', 'break-words').some(value => childOf(row, value) && /^,\s*[\w$]+\s*$/.test(content(value))));
    if (!title || !agent || !receipt) missing.push('computer-confirmation-content');
  }
  return missing;
}

// 2.38 内置浏览器：站点信息弹窗的 Chrome 导入、实时浏览器标签与地址栏——核对被 runtime/surfaces.mjs 保护的动态叶节点结构。
export function checkV238BrowserCompatibility(source, queries, closing) {
  const { matching, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const missing = [];
  const tabs = marker('live-browser-tab');
  if (tabs.length) {
    const valid = tabs.some(tab => /\btitle\s*:\s*`\$\{[^}]*\.name\}[^`]*\$\{[^}]*\.page\}`/.test(tab.props)
      && matching('span', 'truncate font-medium').some(name => childOf(tab, name) && /^,\s*[^,]*\.name\s*$/.test(content(name)))
      && matching('span', 'truncate text-muted-foreground').some(page => childOf(tab, page) && /^,\s*[^,]*\.page\s*$/.test(content(page))));
    if (!valid) missing.push('browser-live-tab');
  }
  const addresses = marker('live-browser-tab-address');
  if (addresses.length) {
    const valid = addresses.some(address =>
      matching('span', 'shrink-0 truncate font-medium').some(title => childOf(address, title)
        && /^,\s*[\w$]+\.title\.trim\(\)\s*\|\|\s*["']Untitled["']\s*$/.test(content(title)))
      && matching('span', 'min-w-0 truncate text-muted-foreground').some(url => childOf(address, url)
        && /^,\s*[\w$]+\.url\s*$/.test(content(url))));
    if (!valid) missing.push('browser-live-address');
  }
  const selects = marker('url-security-chrome-profile-select');
  if (selects.length) {
    const valid = selects.some(trigger => trigger.tag === 'button'
      && /placeholder\s*:\s*["']Select Chrome profile["']/.test(content(trigger))
      && /\.displayName\b/.test(source.slice(trigger.start, trigger.start + 2400)));
    if (!valid) missing.push('browser-chrome-profile-select');
  }
  const debugging = marker('url-security-chrome-import-remote-debugging');
  if (debugging.length) {
    const valid = debugging.some(box => matching('span', 'text-secondary-foreground leading-relaxed').some(lead => childOf(box, lead)
      && /^,\s*["']Chrome blocked cookie access while running\. Open["']/.test(content(lead))
      && matching('code', 'text-foreground font-mono whitespace-nowrap').some(code => childOf(lead, code)
        && /chrome:\/\/inspect\/#remote-debugging/.test(content(code)))
      && /["']in Chrome, turn on remote debugging, then try again\.["']\s*$/.test(content(lead))));
    if (!valid) missing.push('browser-chrome-remote-debugging');
  }
  return missing;
}

// 2.38 远程实例状态标签、储备重置确认与工作区信任弹窗：核对被保护的动态内容结构。
export function checkV238SettingsCompatibility(source, queries, closing) {
  const { matching, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const missing = [];
  const descriptor = source.match(/\bdetail\s*:\s*[\w$]+\.look\s*&&\s*[\w$]+\.createElement\(\s*([\w$]+)\s*,\s*\{\s*state\s*:\s*[\w$]+\([\w$]+\)\s*\}\s*\)\s*,[^{}]*\battributes\s*:\s*\{\s*["']data-testid["']\s*:\s*`instance-selector-item-\$\{[\w$.]+\}`\s*\}/);
  if (descriptor) {
    const component = new RegExp(`function\\s+${descriptor[1].replace(/\$/g, '\\$')}\\(\\s*\\{\\s*state\\s*:\\s*[\\w$]+\\s*\\}\\s*\\)`).test(source);
    const label = matching('span', 'flex items-center gap-1').some(span =>
      /^,\s*([\w$]+)\.spinner\s*&&[^]*,\s*\1\.label\s*$/.test(content(span)));
    const slot = matching('div', 'shrink-0 pl-4 select-none text-sm text-muted-foreground').some(box =>
      /^,\s*[\w$]+\s*$/.test(content(box)));
    if (!component || !label || !slot) missing.push('instance-selector-status');
  }
  if (marker('banked-reset-confirm-description').length) {
    const description = matching('p', 'text-muted-foreground').some(p =>
      /^,\s*["']This will restore your["']/.test(content(p)) && /["']remaining afterwards\.["']\s*$/.test(content(p))
      && matching('span', 'text-foreground font-medium').filter(span => childOf(p, span)).length === 3);
    const warning = marker('banked-reset-quota-to-spare-warning').some(note =>
      /^,\s*["']You still have at least 20% quota remaining\. Unused quota won't carry over\.["']\s*$/.test(content(note)));
    const banner = marker('banked-reset-success-banner').some(box =>
      /^,\s*[\w$]+\.createElement\(\s*["']span["']\s*,\s*null\s*,\s*[\w$]+\s*\)\s*,/.test(content(box)));
    if (!description || !warning || !banner) missing.push('banked-reset-content');
  }
  if (marker('workspace-trust-modal').length) {
    const valid = marker('workspace-trust-modal').some(modal =>
      matching('p', 'text-base text-foreground').some(body => childOf(modal, body)
        && /^,\s*["']This project is in Restricted Mode because it contains an untrusted folder\./.test(content(body)))
      && marker('workspace-trust-folder-list').some(list => childOf(modal, list)
        && /["']aria-label["']\s*:\s*["']Untrusted folders["']/.test(list.props)
        && matching('li', 'font-mono').some(item => childOf(list, item) && /^,\s*[\w$]+\s*$/.test(content(item)))));
    if (!valid) missing.push('workspace-trust-content');
  }
  return missing;
}

export function checkV238ContentCompatibility(source, queries, closing) {
  return [
    ...checkV238ComputerCompatibility(source, queries, closing),
    ...checkV238BrowserCompatibility(source, queries, closing),
    ...checkV238SettingsCompatibility(source, queries, closing),
  ];
}
