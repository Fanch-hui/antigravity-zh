// 2.39 套餐选择器、远程 MCP 服务器、媒体链接预览与精选轮播成员瓷砖：核对动态叶节点与属性保护结构。
export function checkV239SettingsCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const missing = [];
  const planCards = marker('select-plan-card');
  if (planCards.length) {
    const valid = planCards.some(card =>
      marker('select-plan-row').some(row => childOf(card, row)
        && matching('span', 'leading-normal truncate').some(title => contains(row, title)
          && matching('span', 'font-medium').some(name => childOf(title, name) && /\.title\b/.test(content(name))))
        && matching('span', 'text-muted-foreground mt-0.5 leading-normal truncate').some(sub => contains(row, sub)
          && /^,\s*[\w$]+\.subtitle\s*$/.test(content(sub))))
      && matching('div', 'flex items-center gap-3').some(actions => childOf(card, actions)
        && matching('button', '').some(btn => contains(actions, btn) && /["']aria-label["']\s*:/.test(btn.props))));
    const lookupErrors = marker('select-plan-lookup-error');
    const validLookup = !lookupErrors.length || lookupErrors.some(box =>
      matching('span', 'leading-normal break-words').some(msg => contains(box, msg)
        && /^,\s*[\w$]+\.message\s*$/.test(content(msg))));
    if (!valid || !validLookup) missing.push('select-plan-content');
  }
  const mcpRows = marker('user-mcp-server-', true);
  if (mcpRows.length) {
    const valid = mcpRows.some(row => row.tag === 'li'
      && matching('div', 'flex flex-col').some(col => childOf(row, col)
        && matching('span', 'font-medium text-foreground truncate').some(name => childOf(col, name)
          && /^,\s*[\w$]+\.displayName\s*$/.test(content(name)))
        && matching('span', 'text-sm text-muted-foreground truncate').some(sub => childOf(col, sub)
          && /\.mcpServerUrl\b/.test(content(sub)) && /Connected/.test(content(sub))
          && /Expired/.test(content(sub)) && /Not signed in/.test(content(sub)))));
    if (!valid) missing.push('user-mcp-server-content');
  }
  const mediaTiles = marker('media-link-preview-tile');
  if (mediaTiles.length) {
    const valid = mediaTiles.some(tile => tile.tag === 'button'
      && /["']aria-label["']\s*:/.test(tile.props)
      && /\btitle\s*:\s*[\w$]+\.title\b/.test(tile.props)
      && matching('span', 'max-w-full truncate text-sm').some(label => contains(tile, label)
        && /\.title\b/.test(content(label))));
    if (!valid) missing.push('media-link-preview-content');
  }
  const spotlightTiles = marker('featured-carousel-member-tile');
  if (spotlightTiles.length) {
    const valid = spotlightTiles.some(tile => tile.tag === 'button'
      && /\btitle\s*:\s*[\w$]+\.readableTitle\b/.test(tile.props)
      && /["']aria-label["']\s*:\s*(?:[\w$]+\([\w$]+\)|`\$\{[\w$]+\.readableTitle\})/.test(tile.props));
    if (!valid) missing.push('spotlight-member-aria');
  }
  return missing;
}

// 2.39 智能话题路由、话题动态列表与团队聊天附件。
export function checkV239TopicRouteCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const missing = [];
  if (marker('topic-route-strip-match').length || marker('topic-route-strip-ambiguous').length
    || marker('topic-live-match-hints').length) {
    const liveHints = !marker('topic-live-match-hints').length
      || marker('topic-live-match-hints').some(box =>
        marker('topic-live-match-hint-', true).some(btn => contains(box, btn) && btn.tag === 'button'
          && matching('span', 'min-w-0 max-w-64 truncate').some(title => childOf(btn, title)
            && /["']Untitled thread["']/.test(content(title)))));
    const checking = !marker('topic-route-strip-checking').length
      || marker('topic-route-strip-checking').some(box =>
        marker('topic-route-thought-summary').some(thought => contains(box, thought))
        && marker('topic-route-shortlist-item-', true).some(btn => contains(box, btn) && btn.tag === 'button'
          && /\btitle\s*:/.test(btn.props)
          && matching('span', 'truncate').some(title => childOf(btn, title))));
    const error = !marker('topic-route-strip-error').length
      || marker('topic-route-strip-error').some(box => /["']?role["']?\s*:\s*["']alert["']/.test(box.props)
        && marker('topic-route-error-message').some(msg => contains(box, msg)));
    const match = !marker('topic-route-strip-match').length
      || marker('topic-route-strip-match').some(box =>
        marker('topic-route-match-title').some(title => contains(box, title))
        && marker('topic-route-match-reason').some(reason => contains(box, reason)));
    const ambiguous = !marker('topic-route-strip-ambiguous').length
      || marker('topic-route-strip-ambiguous').some(box =>
        matching('p', 'm-0 mt-1 break-words text-xs text-muted-foreground').some(reason => contains(box, reason))
        && marker('topic-route-row-', true).some(row => contains(box, row)
          && matching('span', 'truncate font-medium text-foreground').some(title => contains(row, title))
          && matching('div', 'mt-0.5 break-words text-xs text-muted-foreground').some(reason => contains(row, reason))));
    const details = matching('dl', '').some(dl =>
      /["']data-testid["']\s*:\s*[\w$]+/.test(dl.props)
      && matching('dd', '').some(dd => contains(dl, dd) && /-about`/.test(dd.props))
      && matching('dd', '').some(dd => contains(dl, dd) && /-people`/.test(dd.props)
        && /["']data-find-ignore["']\s*:\s*["']true["']/.test(content(dd)))
      && matching('dd', '').some(dd => contains(dl, dd) && /-started`/.test(dd.props)));
    if (!(liveHints && checking && error && match && ambiguous && details)) missing.push('topic-route-content');
  }
  if (marker('topic-feed-thread-row').length) {
    const row = marker('topic-feed-thread-open').some(btn => btn.tag === 'button'
      && marker('topic-feed-thread-title').some(title => contains(btn, title) && /["']Untitled thread["']/.test(content(title)))
      && marker('topic-feed-thread-summary').some(summary => contains(btn, summary))
      && marker('topic-feed-thread-last-reply').some(reply => contains(btn, reply))
      && marker('topic-feed-thread-live').some(live => contains(btn, live)));
    const composerError = !marker('topic-feed-composer-error').length
      || marker('topic-feed-composer-error').some(box => /["']?role["']?\s*:\s*["']alert["']/.test(box.props));
    if (!(row && composerError)) missing.push('topic-feed-thread-content');
  }
  if (marker('agent-remote-session-attachment-error').length || marker('agent-remote-session-attachment-file').length) {
    const errBtn = marker('agent-remote-session-attachment-error').some(btn => btn.tag === 'button'
      && /["']aria-label["']\s*:\s*["']Retry loading ["']/.test(btn.props)
      && /\btitle\s*:/.test(btn.props)
      && matching('span', 'truncate max-w-[14rem]').some(name => childOf(btn, name))
      && matching('span', 'text-muted-foreground').some(retry => childOf(btn, retry) && /Retry/.test(content(retry))));
    const fileBtn = marker('agent-remote-session-attachment-file').some(btn => btn.tag === 'button'
      && /["']aria-label["']\s*:[^,}]*Download /.test(btn.props)
      && /\btitle\s*:/.test(btn.props)
      && matching('span', 'truncate text-sm font-medium text-foreground').some(name => contains(btn, name))
      && matching('span', 'truncate text-xs text-error').some(err => contains(btn, err) && /Download failed/.test(content(err))));
    const tileBtn = !marker('agent-remote-session-attachment-tile').length
      || marker('agent-remote-session-attachment-tile').some(btn => btn.tag === 'button'
        && /["']aria-label["']\s*:\s*["']Preview ["']/.test(btn.props)
        && /\btitle\s*:/.test(btn.props));
    if (!(errBtn && fileBtn && tileBtn)) missing.push('chat-attachment-content');
  }
  return missing;
}

// 2.39 会话模型选择器、侧栏新团队智能体、侧边问题来源与自动化运行记录。
export function checkV239ChatUiCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const missing = [];
  if (source.includes('"agent-topics-composer-model-picker"') || source.includes('"topic-feed-composer-model-picker"')) {
    const valueSpan = matching('span', 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap').some(span =>
      /["']data-testid["']\s*:\s*`\$\{[\w$]+\}-value`/.test(span.props));
    const groupItem = matching(null, '').some(node => /["']data-model-base["']\s*:/.test(node.props)
      && /["']data-testid["']\s*:[^,]*-group`/.test(node.props)
      && matching('span', 'truncate text-left text-sm').some(label => childOf(node, label))
      && matching('span', 'shrink-0 text-sm opacity-70').some(effort => childOf(node, effort)));
    const leafItem = matching(null, '').some(node => /["']data-model-label["']\s*:/.test(node.props)
      && /["']data-testid["']\s*:\s*[\w$]+\?\.\(/.test(node.props)
      && matching('span', 'truncate text-left text-sm').some(label => contains(node, label))
      && matching('span', 'truncate text-xs text-muted-foreground').some(desc => contains(node, desc)));
    const effortItem = matching(null, '').some(node => /["']data-effort["']\s*:/.test(node.props)
      && /["']data-testid["']\s*:\s*[\w$]+\?\.\(/.test(node.props));
    if (!(valueSpan && groupItem && leafItem && effortItem)) missing.push('session-model-picker-content');
  }
  if (marker('new-team-agents-popover').length) {
    const valid = marker('new-team-agents-list').some(list =>
      marker('new-team-agent-row-', true).some(row => contains(list, row)
        && matching('span', 'truncate text-compact font-medium text-foreground').some(name => contains(row, name)
          && /^,\s*[\w$]+\.name\s*$/.test(content(name)))
        && matching('span', 'rounded-full').some(badge => contains(row, badge)
          && /^,\s*["']Member["']\s*$/.test(content(badge)))));
    if (!valid) missing.push('new-team-agents-content');
  }
  if (marker('side-question-origin').length) {
    const valid = marker('side-question-origin').some(btn => btn.tag === 'button'
      && matching('span', 'min-w-0 flex-1 truncate text-secondary-foreground').some(mid => childOf(btn, mid))
      && matching('span', 'shrink-0 font-medium text-secondary-foreground').some(show => childOf(btn, show)
        && /^,\s*["']Show["']\s*$/.test(content(show))));
    if (!valid) missing.push('side-question-origin-content');
  }
  if (marker('automation-run').some(btn => /["']data-outcome["']\s*:/.test(btn.props))) {
    const runValid = marker('automation-run').some(btn =>
      /["']data-outcome["']\s*:/.test(btn.props)
      && matching('span', 'truncate').some(label => contains(btn, label)));
    const modelValid = !source.includes('Pick a model to change it.')
      || marker('automation-model-unavailable').some(box =>
        /\.createElement\(\s*["']span["']\s*,\s*(?:null|\{\s*\})\s*,[^)]*Pick a model to change it\./.test(content(box)));
    if (!(runValid && modelValid)) missing.push('automation-run-content');
  }
  return missing;
}

// 2.39 电脑实时视图窗口标签/视口框/面板头、电脑步骤提示与确认卡标题：核对受保护动态叶节点结构。
export function checkV239ComputerCompatibility(source, queries, closing) {
  const { matching, contains, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const missing = [];
  const windowTabs = marker('computer-live-window-tab');
  if (windowTabs.length) {
    const valid = windowTabs.some(tab => tab.tag === 'button'
      && /\btitle\s*:\s*[\w$]+\.fullLabel\b/.test(tab.props)
      && matching('span', 'min-w-0 truncate').some(label => contains(tab, label)
        && /^,\s*[\w$]+\.label\s*$/.test(content(label))));
    if (!valid) missing.push('computer-live-window-strip');
  }
  const contentBoxes = matching('div', '').filter(node => node.attributes.has('data-agy-content-box'));
  if (marker('computer-live-viewport-frame').length || contentBoxes.some(box => box.attributes.has('aria-label'))) {
    const valid = contentBoxes.some(box => /["']aria-label["']\s*:\s*[\w$]+\.title\b/.test(box.props));
    if (!valid) missing.push('computer-live-viewport-box');
  }
  const stripRows = matching('div', '').filter(node => node.attributes.has('data-agy-strip-row'));
  if (stripRows.length) {
    const stripTitle = stripRows.some(row => matching('span', 'truncate shrink-0 font-medium')
      .some(title => contains(row, title) && /^,\s*[\w$]+\.title\s*$/.test(content(title))));
    const agentLabel = matching('span', 'truncate shrink min-w-0 text-muted-foreground')
      .some(label => /^,\s*[\w$]+\.agentLabel\s*$/.test(content(label)));
    if (!stripTitle || !agentLabel) missing.push('computer-live-pane-headers');
  }
  const filterBars = matching('div', '').filter(node => node.attributes.has('data-agy-agent-filter'));
  if (filterBars.length) {
    const valid = filterBars.some(bar => {
      const buttons = matching('button', '').filter(btn => contains(bar, btn));
      return buttons.some(btn => /^,\s*["']All agents["']\s*$/.test(content(btn)))
        && buttons.some(btn => /,\s*[\w$]+\.title\s*$/.test(content(btn)));
    });
    if (!valid) missing.push('computer-live-agent-filter');
  }
  const chips = matching('span', '').filter(node => node.attributes.has('data-agy-chip'));
  if (chips.length) {
    const valid = chips.some(chip => /["']data-agy-chip["']\s*:\s*[\w$]+\.key\b/.test(chip.props));
    if (!valid) missing.push('computer-live-chips');
  }
  const stepItems = marker('computer-subagent-step');
  if (stepItems.length) {
    const valid = stepItems.some(item => item.tag === 'li'
      && matching(null, 'min-w-0 truncate tabular-nums').some(span => contains(item, span)
        && /\btitle\s*:\s*[\w$]+\b/.test(span.props)));
    if (!valid) missing.push('computer-subagent-step-title');
  }
  const confirmCards = marker('computer-confirmation-card');
  if (confirmCards.length && confirmCards.some(card => matching(null, '').some(node =>
    contains(card, node) && /\blabel\s*:\s*["']Confirmation["']/.test(node.props)))) {
    const valid = matching('span', 'text-compact font-semibold text-foreground leading-snug break-words')
      .some(span => /^,\s*[\w$]+\s*$/.test(content(span)));
    if (!valid) missing.push('computer-confirmation-title');
  }
  return missing;
}

// 2.39 插件声明权限参数、用户消息折叠/附件无障碍标签与规则兜底标题：核对受保护边界结构。
export function checkV239WorkspaceCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const missing = [];
  const args = marker('declared-permissions-arg');
  if (args.length) {
    const valid = args.some(arg =>
      matching('label', '').some(label => childOf(arg, label) && /\.key\b/.test(content(label)))
      && matching('span', 'text-muted-foreground').some(desc => childOf(arg, desc) && /\.description\b/.test(content(desc)))
      && matching('span', 'truncate').some(folder => contains(arg, folder) && /["']No folder selected["']/.test(content(folder)))
      && marker('declared-permissions-arg-input').some(input => contains(arg, input)));
    if (!valid) missing.push('declared-permissions-args');
  }
  const steps = marker('user-input-step');
  if (steps.length) {
    const hasExpand = !source.includes('Expand message') || steps.some(step => marker('user-message-content').some(body =>
      contains(step, body) && /["']aria-label["']\s*:/.test(body.props)));
    const hasMediaLabels = source.includes('View video attachment') || source.includes('View image attachment');
    const hasMedia = !hasMediaLabels || (steps.some(step => /["']user-message-media-scroll["']/.test(content(step)))
      && source.includes('View video attachment') && source.includes('View image attachment'));
    if (!hasExpand || !hasMedia) missing.push('user-message-attachments');
  }
  const docTitles = marker('doc-row-title');
  if (docTitles.length && /(?:["']Rule ["']\+String\(|`Rule \$\{)/.test(source)) {
    const valid = docTitles.some(title => title.tag === 'span' && /^,\s*[\w$]+\s*$/.test(content(title)));
    if (!valid) missing.push('doc-row-fallback-title');
  }
  return missing;
}

export function checkV239ContentCompatibility(source, queries, closing) {
  return [
    ...checkV239SettingsCompatibility(source, queries, closing),
    ...checkV239TopicRouteCompatibility(source, queries, closing),
    ...checkV239ChatUiCompatibility(source, queries, closing),
    ...checkV239ComputerCompatibility(source, queries, closing),
    ...checkV239WorkspaceCompatibility(source, queries, closing),
  ];
}
