// 2.37 聊天提及、表情回应、消息引用与模型套餐底栏：核对被 runtime/surfaces.mjs 保护的动态叶节点结构。
export function checkV237MentionCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  if (!marker('chat-mention-option-', true).length) return [];
  const valid = marker('chat-mention-menu').some(menu =>
    marker('chat-mention-option-', true).some(option => contains(menu, option)
      && /["']?role["']?\s*:\s*["']option["']/.test(option.props)
      && matching('span', 'font-medium text-foreground truncate').some(handle => childOf(option, handle)
        && /^,\s*["']@["']\s*,/.test(content(handle)))
      && matching('span', 'min-w-0 truncate text-sm text-muted-foreground').some(label => childOf(option, label))
      && matching('span', 'ml-auto shrink-0 rounded-full').some(badge => childOf(option, badge)
        && /^,\s*["']Agent["']\s*$/.test(content(badge)))));
  return valid ? [] : ['chat-mention-content'];
}

export function checkV237ReactionCompatibility(source, queries, closing) {
  const { matching, contains, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  if (!marker('session-reaction-details').length) return [];
  const tooltip = marker('session-reaction-tooltip').some(tip =>
    matching('span', '').some(emoji => childOf(tip, emoji)
      && /["']aria-hidden["']\s*:\s*["']true["']/.test(emoji.props))
    && /\.createElement\(\s*["']span["']\s*,\s*(?:null|\{\s*\})\s*,\s*[\w$]+\s*\)/.test(content(tip)));
  const reactorList = marker('session-reaction-details-list').some(list => {
    const body = content(list);
    return /["']data-testid["']\s*:\s*["']session-reaction-reactor-row["']/.test(body)
      && /["']data-reactor-kind["']\s*:/.test(body)
      && matching('div', 'flex min-w-0 flex-1').some(wrap => contains(list, wrap)
        && matching('span', 'truncate font-normal leading-tight text-foreground').some(label => childOf(wrap, label)
          && /\.label\b/.test(content(label)))
        && matching('span', 'min-w-0 truncate leading-tight text-muted-foreground').some(sec => childOf(wrap, sec)
          && /\.secondaryLabel\b/.test(content(sec))));
  });
  return tooltip && reactorList ? [] : ['session-reaction-content'];
}

export function checkV237QuoteCompatibility(source, queries, closing) {
  const { matching, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const quotes = marker('session-message-quote-block');
  if (!quotes.length) return [];
  const loaded = quotes.some(node => node.tag === 'button'
    && matching('span', 'truncate font-medium').some(sender => childOf(node, sender))
    && matching('span', 'truncate text-muted-foreground').some(snippet => childOf(node, snippet)));
  const unloaded = quotes.some(node => node.tag === 'div'
    && /["']data-quote-unloaded["']\s*:\s*["']true["']/.test(node.props)
    && matching('span', 'italic').some(label => childOf(node, label)
      && /^,\s*["']Quoted message["']\s*$/.test(content(label))));
  return loaded && unloaded ? [] : ['session-quote-content'];
}

export function checkV237PlanFooterCompatibility(source, queries, closing) {
  const { matching, childOf, marker } = queries;
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  if (!source.includes('"model-selector-plan-footer"') && !source.includes('"model-quota-plan-footer"')) return [];
  const planName = marker('model-selector-plan-name').some(name => /\.planName\b/.test(content(name)));
  const hasSubtitle = marker('model-selector-plan-subtitle').length > 0 || source.includes('"model-quota-plan-footer"');
  const footer = !hasSubtitle || matching('span', 'flex flex-1 min-w-0 flex-col gap-0.5 text-left').some(wrap =>
    marker('model-selector-plan-name').some(name => childOf(wrap, name) && /\.planName\b/.test(content(name)))
    && marker('model-selector-plan-subtitle').some(sub => childOf(wrap, sub) && /\.planSubtitle\b/.test(content(sub))));
  const upgrade = !marker('model-selector-upgrade-for-access').length
    || marker('model-selector-upgrade-for-access').some(item =>
      matching('span', 'truncate text-left').some(text =>
        childOf(item, text) && /\.accessText\b/.test(content(text))));
  return planName && footer && upgrade ? [] : ['model-plan-footer-content'];
}

export function checkV237ContentCompatibility(source, queries, closing) {
  return [
    ...checkV237MentionCompatibility(source, queries, closing),
    ...checkV237ReactionCompatibility(source, queries, closing),
    ...checkV237QuoteCompatibility(source, queries, closing),
    ...checkV237PlanFooterCompatibility(source, queries, closing),
  ];
}
