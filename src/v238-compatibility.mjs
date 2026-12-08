// 2.38 电脑操控设置行、授权卡片应用标识与敏感操作确认卡片：核对被 runtime/surfaces.mjs 保护的动态叶节点结构。
export function checkV238ComputerCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const escape = name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const missing = [];
  if (marker('computer-app-policies').length || marker('computer-app-policy').length) {
    const legacyRows = matching('span', 'flex min-w-0 items-center gap-2 font-medium').some(wrap =>
      matching('span', 'truncate').some(name => childOf(wrap, name) && /^,\s*[\w$]+\.name\s*$/.test(content(name))))
      && matching('span', 'block truncate').some(line => /\.bundleId\b/.test(content(line)) && /\.lastUsedAt\b/.test(content(line)));
    // 2.39 moves `font-medium` to the inner name span and renders bundleId alone in a mono block span.
    const currentRows = matching('span', 'flex min-w-0 items-center gap-2').some(wrap =>
      matching('span', 'min-w-0 truncate font-medium text-foreground').some(name => childOf(wrap, name)
        && /^,\s*[\w$]+\.name\s*$/.test(content(name))))
      && matching('span', 'block min-w-0 truncate font-mono').some(line => /^,\s*[\w$]+\.bundleId\s*$/.test(content(line)));
    if (!legacyRows && !currentRows) missing.push('computer-policy-rows');
    const legacyIdentity = marker('computer-app-policy').some(tag =>
      matching('span', 'max-w-[45%] truncate font-medium text-foreground').some(name => childOf(tag, name)
        && /^,\s*[\w$]+\.name\s*$/.test(content(name)))
      && matching('span', 'min-w-0 truncate text-secondary-foreground').some(id => childOf(tag, id)
        && /^,\s*[\w$]+\.bundleId\s*$/.test(content(id)))
      && matching('span', '').some(verify => childOf(tag, verify) && /shrink-0/.test(verify.props)
        && /identity not verified/.test(content(verify))));
    // 2.39 conditionally switches name width class, adds font-mono to bundleId and shortens the badge to "Unverified".
    const currentIdentity = marker('computer-app-policy').some(tag =>
      matching('span', '').some(name => childOf(tag, name)
        && /truncate\s+text-compact\s+font-medium\s+text-foreground/.test(name.props)
        && /^,\s*[\w$]+\.name\s*$/.test(content(name)))
      && matching('span', 'min-w-0 truncate font-mono text-muted-foreground').some(id => childOf(tag, id)
        && /^,\s*[\w$]+\.bundleId\s*$/.test(content(id)))
      && matching('span', 'shrink-0').some(verify => childOf(tag, verify)
        && /^,\s*["']Unverified["']\s*$/.test(content(verify))));
    if (!legacyIdentity && !currentIdentity) missing.push('computer-card-identity');
  }
  const cards = marker('computer-confirmation-card');
  if (cards.length) {
    const legacyTitle = matching('div', 'font-medium').some(head => cards.some(card => childOf(card, head))
      && /^,\s*["']Confirm before the agent continues["']/.test(content(head))
      && matching('span', 'text-secondary-foreground').some(label => childOf(head, label)
        && /^,\s*["'][^"']*["']\s*,\s*[\w$]+\s*$/.test(content(label))));
    const legacyAgent = marker('computer-confirmation-agent').some(box =>
      matching('div', 'whitespace-pre-wrap break-words').some(body => childOf(box, body)
        && /^,\s*[\w$]+\s*$/.test(content(body)))
      && matching('div', 'font-medium').some(head => childOf(box, head)
        && /^,\s*["']Agent's description \(not verified\)["']\s*$/.test(content(head))));
    const legacyReceipt = matching('div', 'flex flex-col gap-1 rounded-lg border p-2').some(box =>
      matching('div', 'font-medium').some(head => childOf(box, head)
        && /Verified by/.test(content(head)) && /["']Verified["']/.test(content(head))))
      && matching('div', 'flex gap-1.5').some(row =>
        matching('span', 'shrink-0 text-secondary-foreground').some(label => childOf(row, label)
          && /^,\s*[\w$]+\s*,\s*":"\s*$/.test(content(label)))
        && matching('span', 'break-words').some(value => childOf(row, value) && /^,\s*[\w$]+\s*$/.test(content(value))));
    // 2.39 migrates computer-confirmation-card to the shared decision card with a <dl> receipt and single-node agent note.
    const currentCard = cards.some(card => {
      const header = matching(null, '').some(node => contains(card, node)
        && /\blabel\s*:\s*["']Confirmation["']/.test(node.props)
        && /\btitle\s*:\s*[\w$]+\b/.test(node.props));
      const agent = marker('computer-confirmation-agent').some(box => {
        if (!contains(card, box)) return false;
        const variable = content(box).match(/^,\s*([\w$]+)\s*$/)?.[1];
        return Boolean(variable && new RegExp(`\\b${escape(variable)}\\s*=\\s*["']Agent note: ["']\\s*\\+`)
          .test(source.slice(Math.max(0, card.start - 500), card.start)));
      });
      const receiptCall = matching(null, '').find(node => contains(card, node)
        && /\breceipt\s*:\s*[\w$]+/.test(node.props) && /\bdetailRows\s*:\s*[\w$]+/.test(node.props));
      const receiptName = receiptCall && source.slice(receiptCall.open + 1).match(/^\s*([\w$]+)/)?.[1];
      const declaration = receiptName && new RegExp(`function\\s+${escape(receiptName)}\\s*\\(`).exec(source);
      if (!header || !agent || !declaration) return false;
      const paramOpen = declaration && declaration.index + declaration[0].length - 1;
      const paramClose = paramOpen >= 0 ? closing(source, paramOpen, '(', ')') : -1;
      const bodyStart = paramClose >= 0 ? source.indexOf('{', paramClose) : -1;
      const bodyEnd = bodyStart >= 0 ? closing(source, bodyStart, '{', '}') : -1;
      return bodyEnd > bodyStart
        && matching('dl', '').some(dl => dl.open > bodyStart && dl.open < bodyEnd
          && matching('dt', 'whitespace-nowrap text-muted-foreground').some(dt => contains(dl, dt))
          && matching('dd', '').some(dd => contains(dl, dd) && /\bm-0 min-w-0 text-foreground break-words\b/.test(dd.props)))
        && marker('computer-confirmation-crop').some(img => img.open > bodyStart && img.open < bodyEnd);
    });
    if (!(legacyTitle && legacyAgent && legacyReceipt) && !currentCard) missing.push('computer-confirmation-content');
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
    const valid = tabs.some(tab => /\btitle\s*:\s*(?:`\$\{[^}]*\.name\}[^`]*\$\{[^}]*\.page\}`|[^,}]*\.name\s*\+\s*["'][^"']*["']\s*\+\s*[^,}]*\.page)/.test(tab.props)
      && matching('span', 'truncate font-medium').some(name => childOf(tab, name) && /^,\s*[^,]*\.name\s*$/.test(content(name)))
      && matching('span', 'truncate text-muted-foreground').some(page => childOf(tab, page) && /^,\s*[^,]*\.page\s*$/.test(content(page))));
    if (!valid) missing.push('browser-live-tab');
  }
  const addresses = marker('live-browser-tab-address');
  if (addresses.length) {
    const escape = name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const valid = addresses.some(address =>
      matching('span', 'shrink-0 truncate font-medium').some(title => {
        if (!childOf(address, title)) return false;
        const body = content(title);
        if (/^,\s*[\w$]+\.title\.trim\(\)\s*\|\|\s*["']Untitled["']\s*$/.test(body)) return true;
        // 2.39 assigns the trimmed title fallback (`H = b.title.trim(); H ||= "Untitled"`) before rendering.
        const variable = body.match(/^,\s*([\w$]+)\s*$/)?.[1];
        if (!variable) return false;
        const before = source.slice(Math.max(0, address.start - 800), address.start);
        return new RegExp(`\\b${escape(variable)}\\s*=\\s*[\\w$]+\\.title\\.trim\\(\\)`).test(before)
          && new RegExp(`\\b${escape(variable)}\\s*\\|\\|=\\s*["']Untitled["']`).test(before);
      })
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
    const escape = name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const valid = marker('workspace-trust-modal').some(modal =>
      matching('p', 'text-base text-foreground').some(body => {
        if (!childOf(modal, body)) return false;
        const text = content(body);
        if (/^,\s*["']This project is in Restricted Mode because it contains an untrusted folder\./.test(text)) return true;
        // 2.39 returns the leading sentence from a dedicated helper function.
        const helper = text.match(/^,\s*([\w$]+)\(\)/)?.[1];
        return Boolean(helper && new RegExp(
          `function\\s+${escape(helper)}\\s*\\(\\)\\s*\\{\\s*return\\s*["']This project is in Restricted Mode because it contains an untrusted folder\\.`
        ).test(source));
      })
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
