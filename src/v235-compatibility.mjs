export function checkV235ContentCompatibility(source, queries, closing) {
  const missing = [];
  const { matching, contains, childOf, marker } = queries;
  const requireRule = (name, valid) => { if (!valid) missing.push(name); };
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));

  if (marker('plugin-permission-name').length || marker('plugin-grant-card').length) {
    const escape = name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hasAriaPrefix = (node, prefix) => {
      if (new RegExp(`["']aria-label["']\\s*:\\s*(?:\`${prefix}\\$\\{|["']${prefix}["']\\s*\\+)`).test(node.props)) return true;
      // 2.39 hoists `"Revoke: " + ...` and `"Revoke all: " + ...` into local variables.
      const variable = node.props.match(/["']aria-label["']\s*:\s*([\w$]+)(?=\s*[,}])/)?.[1];
      return Boolean(variable && new RegExp(`\\b${escape(variable)}\\s*=\\s*(?:\`${prefix}\\$\\{|["']${prefix}["']\\s*\\+)`)
        .test(source.slice(Math.max(0, node.start - 1500), node.start)));
    };
    const row = (marker('plugin-permission-row').some(node => /\btitle\s*:\s*[\w$]+\.grant\b/.test(node.props))
      || /["']data-testid["']\s*:\s*["']plugin-permission-row["'][^}]*\btitle\s*:\s*[\w$]+\.grant\b/.test(source))
      && matching(null, '').some(node => hasAriaPrefix(node, 'Revoke: '));
    const name = marker('plugin-permission-name').some(node => node.tag === 'span'
      && /["']Name unavailable["']/.test(content(node)));
    const group = marker('plugin-permission-group').some(node =>
      matching('span', 'truncate').some(span => contains(node, span) && /^,\s*[\w$]+\s*$/.test(content(span)))
      && matching(null, '').some(button => contains(node, button)
        && hasAriaPrefix(button, 'Revoke all: ')));
    const defaultRow = marker('plugin-permission-default-row').some(node => /\btitle\s*:\s*[\w$]+\.grant\b/.test(node.props))
      || /["']data-testid["']\s*:\s*["']plugin-permission-default-row["'][^}]*\btitle\s*:\s*[\w$]+\.grant\b/.test(source);
    const grantCard = marker('plugin-grant-card').some(node =>
      /\btitle\s*:\s*[\w$]+\.grant\b/.test(node.props)
      && matching('button', '').some(button => contains(node, button)
        && /^,\s*["']Manage permissions["']\s*$/.test(content(button))));
    requireRule('plugin-permission-content', row && name && group && defaultRow && grantCard);
  }

  if (marker('coordinator-hover-card').length || marker('sidebar-agent-hover-card').length) {
    const coord = marker('coordinator-hover-card').some(card =>
      marker('coordinator-hover-card-title').some(node => childOf(card, node))
      && marker('coordinator-hover-card-description').some(node => childOf(card, node)));
    const agent = marker('sidebar-agent-hover-card').some(card =>
      marker('sidebar-agent-hover-card-title').some(node => contains(card, node) && /\.name\b/.test(content(node)))
      && marker('sidebar-agent-hover-card-description').some(node => childOf(card, node)));
    const row = marker('sidebar-agent-row-', true).some(item =>
      /\btitle\s*:/.test(item.props)
      && matching('span', 'truncate').some(node => contains(item, node) && /\.name\b/.test(content(node))));
    const showItem = marker('coordinators-show-item').some(item => /^,\s*[\w$]+\s*$/.test(content(item)));
    requireRule('sidebar-agent-content', coord && agent && row && showItem);
  }

  if (marker('dictation-language-option-', true).length) {
    const option = marker('dictation-language-option-', true).some(item =>
      matching('span', 'text-foreground').some(node => contains(item, node) && /\.name\b/.test(content(node)))
      && matching('span', 'text-muted-foreground truncate').some(node => contains(item, node) && /\.nativeName\b/.test(content(node))));
    const pill = marker('dictation-language-pill-', true).length > 0;
    requireRule('dictation-languages-content', option && pill);
  }

  if (marker('permission-trigger-command').length || marker('filter-custom-', true).length) {
    const trigger = marker('permission-trigger-command').some(node =>
      /\btitle\s*:\s*[\w$]+\b/.test(node.props)
      && matching('span', 'font-mono').some(span => childOf(node, span)));
    const customFilter = marker('filter-custom-', true).some(item =>
      /["']aria-label["']\s*:\s*[\w$]+\.label\b/.test(item.props) && /^,\s*[\w$]+\.label\s*$/.test(content(item)));
    const docTitle = marker('doc-row-title').some(node => node.tag === 'span');
    const celSelf = matching(null, '').some(node =>
      /\btestId\s*:\s*`trigger-cel-self-\$\{/.test(node.props)
      && /\bdescription\s*:\s*["']Matches this automation's active identity\.["']/.test(node.props));
    const wslLabel = marker('sidebar-wsl-label').some(node => /^,\s*["']WSL: ["']\s*(?:,|\+)\s*[\w$]+\s*$/.test(content(node)));
    const projectItem = source.includes('`conversation-project-${');
    requireRule('workspace-trigger-content', trigger && customFilter && docTitle && celSelf && wslLabel && projectItem);
  }

  return missing;
}
