// 2.36 动态流、团队聊天搜索、Agents 显示菜单与链接预览：核对被 runtime/surfaces.mjs 保护的动态叶节点结构。
export function checkV236FeedCardCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const identifier = /^,\s*[\w$]+\s*$/;
  if (!marker('feed-card-body').length) return [];
  const wrapper = child => matching('div', 'min-w-0 flex-1').some(parent => childOf(parent, child));
  // 2.38 inserts `.shimmer-text-track` between the mask and its content.
  const tracks = matching('span', 'shimmer-text-track');
  const shimmer = matching('span', 'shimmer-text-mask').some(mask =>
    matching('span', 'shimmer-text-content').some(text => identifier.test(content(text)) && (childOf(mask, text)
      || tracks.some(track => childOf(mask, track) && childOf(track, text)))));
  const valid = marker('feed-card-body').some(body => {
    const title = matching('h3', 'min-w-0 truncate text-base font-medium text-foreground')
      .some(node => contains(body, node) && identifier.test(content(node)));
    const meta = matching('div', 'text-sm text-muted-foreground').some(row => contains(body, row) && wrapper(row)
      && matching('span', 'truncate').some(span => childOf(row, span)
        && /^,\s*[\w$]+\.join\(\s*["'](?:\s|\\u00b7|·)+["']\s*\)\s*$/.test(content(span))));
    const latest = marker('feed-card-latest-reply').some(node => node.tag === 'p' && contains(body, node)
      && identifier.test(content(node)));
    const nowDoing = marker('feed-card-now-doing').some(node => contains(body, node)
      && /^,\s*[\w$]+\.createElement\(\s*[\w$]+\s*,\s*null\s*,\s*[\w$]+\s*\)\s*$/.test(content(node)));
    const artifact = matching('div', 'truncate text-compact font-medium text-foreground').some(name =>
      contains(body, name) && wrapper(name)
      && matching('div', 'truncate text-sm text-muted-foreground').some(detail => wrapper(detail) && contains(body, detail)));
    return title && meta && latest && nowDoing && artifact;
  });
  const option = marker('feed-card-blocker').some(blocker => matching('button', '').some(button =>
    contains(blocker, button) && matching('span', 'min-w-0 flex-1').some(span => childOf(button, span)
      && identifier.test(content(span)))));
  return valid && shimmer && option ? [] : ['feed-card-content'];
}

export function checkV236FeedDetailsCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  if (!marker('feed-details').length) return [];
  const valid = marker('feed-details').some(aside => aside.tag === 'aside'
    && matching('header', '').some(header => childOf(aside, header)
      && matching('h2', 'text-lg font-medium text-foreground line-clamp-2 break-words')
        .some(title => childOf(header, title) && /^,\s*[\w$]+\s*$/.test(content(title)))
      && matching('span', 'truncate').some(label => contains(header, label)))
    && matching('div', 'rounded-xl border p-3').some(callout => contains(aside, callout)
      && matching('p', 'text-compact text-foreground').some(text => childOf(callout, text)))
    && matching('section', '').some(section => contains(aside, section)
      && matching('p', 'text-compact text-secondary-foreground').some(line => childOf(section, line)
        && matching('span', 'font-medium text-foreground').some(parent => childOf(line, parent)
          && /\.parentTitle\b/.test(content(parent)))))
    && matching('div', 'min-w-0 flex-1').some(wrap => contains(aside, wrap)
      && matching('div', 'truncate text-compact font-medium text-foreground').some(name => childOf(wrap, name))
      && matching('div', 'truncate text-sm text-muted-foreground').some(detail => childOf(wrap, detail)))
    && matching('footer', '').some(footer => childOf(aside, footer)
      && matching('span', 'truncate text-sm text-muted-foreground').some(name => childOf(footer, name))));
  const sections = marker('feed-details-step-plan').some(section => matching('h3', '').some(heading => childOf(section, heading)))
    && marker('feed-details-plan-content').length > 0;
  return valid && sections ? [] : ['feed-details-content'];
}

export function checkV236SearchCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  if (!marker('agent-remote-session-search-result').length) return [];
  const result = marker('agent-remote-session-search-result').some(button => button.tag === 'button'
    && matching('span', 'truncate font-medium text-foreground').some(sender => contains(button, sender))
    && matching('p', 'm-0 line-clamp-2 text-sm text-muted-foreground').some(snippet => childOf(button, snippet))
    && marker('agent-remote-session-search-thread-badge').some(badge => {
      if (!contains(button, badge)) return false;
      const inline = /["']Thread reply["']/.test(badge.props) && /`Thread: \$\{/.test(badge.props)
        && matching('span', 'truncate').some(root => childOf(badge, root) && /["']In thread["']/.test(content(root)));
      if (inline) return true;
      // 2.39 hoists the thread badge title and fallback label into local variables.
      const titleVar = badge.props.match(/\btitle\s*:\s*([\w$]+)(?=\s*[,}])/)?.[1];
      const textNode = matching('span', 'truncate').find(root => childOf(badge, root));
      const textVar = textNode && content(textNode).match(/^,\s*([\w$]+)\s*$/)?.[1];
      if (!titleVar || !textVar) return false;
      const before = source.slice(Math.max(0, button.start - 1500), button.start);
      const esc = name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${esc(titleVar)}\\s*=\\s*["']Thread: ["']\\s*\\+`).test(before)
        && new RegExp(`\\b${esc(titleVar)}\\s*=\\s*["']Thread reply["']`).test(before)
        && new RegExp(`\\b${esc(textVar)}\\s*=\\s*["']In thread["']`).test(before);
    }));
  const errors = marker('agent-remote-session-search-error');
  const row = errors.some(node => node.tag === 'div'
    && matching('span', 'min-w-0 truncate').some(text => childOf(node, text)));
  return result && row && errors.some(node => node.tag === 'span') ? [] : ['chat-search-content'];
}

export function checkV236AgentMessageCompatibility(source, queries, closing) {
  const { matching, contains, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  if (!marker('sidebar-agents-show-item').length) return [];
  const item = marker('sidebar-agents-show-item').some(node =>
    matching('span', 'truncate').some(name => contains(node, name) && /\.name\b/.test(content(name)))
    && matching('span', 'shrink-0 text-sm text-muted-foreground').some(tag => contains(node, tag)
      && /^,\s*["']Non-admin["']\s*$/.test(content(tag))));
  const message = matching(null, '').some(node => /\bcontentTestId\s*:\s*["']teammate-message-content["']/.test(node.props));
  return item && message ? [] : ['agent-message-content'];
}

export function checkV236SessionRefCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const identifier = /^,\s*[\w$]+\s*$/;
  if (!marker('session-ref-title').length && !marker('session-ref-pill').length) return [];
  const card = marker('session-ref-title').some(node => node.tag === 'span' && identifier.test(content(node)))
    && marker('session-ref-snippet').some(node => node.tag === 'span')
    && marker('session-ref-card-trigger').some(button => matching('span', 'truncate text-sm text-muted-foreground')
      .some(meta => contains(button, meta)));
  const pill = marker('session-ref-pill').some(node => matching('span', 'max-w-52 truncate font-medium text-foreground')
    .some(title => contains(node, title) && identifier.test(content(title))));
  const hover = marker('session-ref-hover-popover').some(popover =>
    matching('div', 'flex items-center justify-between gap-2 border-b border-border pb-1.5').some(header =>
      childOf(popover, header) && matching('span', 'truncate font-medium text-foreground').some(title => childOf(header, title)))
    && matching('span', 'truncate text-sm text-muted-foreground').some(meta => contains(popover, meta))
    && matching('p', '').some(body => contains(popover, body))
    && marker('session-ref-hover-messages').some(messages => contains(popover, messages)));
  return card && pill && hover ? [] : ['session-ref-content'];
}

export function checkV236ContentCompatibility(source, queries, closing) {
  return [
    ...checkV236FeedCardCompatibility(source, queries, closing),
    ...checkV236FeedDetailsCompatibility(source, queries, closing),
    ...checkV236SearchCompatibility(source, queries, closing),
    ...checkV236AgentMessageCompatibility(source, queries, closing),
    ...checkV236SessionRefCompatibility(source, queries, closing),
  ];
}
