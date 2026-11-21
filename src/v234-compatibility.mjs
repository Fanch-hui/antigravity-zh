export function checkV234ContentCompatibility(source, queries, closing) {
  const missing = [];
  const { matching, contains, childOf, marker } = queries;
  const requireRule = (name, valid) => { if (!valid) missing.push(name); };
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const escape = name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  if (marker('inline-card-details').length || marker('inline-card-risk').length) {
    const details = marker('inline-card-details').some(owner =>
      matching('dt', '').some(dt => contains(owner, dt) && /\.label\b/.test(content(dt)))
      && matching('dd', 'font-mono').some(dd => contains(owner, dd) && /\.value\b/.test(content(dd))));
    const risk = marker('inline-card-risk').some(owner =>
      matching('span', '').some(node => contains(owner, node) && /\.risk\b/.test(content(node))));
    const options = marker('inline-card-option-', true).some(button =>
      matching('span', 'rounded-full text-primary shrink-0').some(badge =>
        contains(button, badge) && /^,\s*["']Recommended["']\s*$/.test(content(badge))));
    const answered = marker('inline-card').some(card =>
      /["']data-inline-card-state["']\s*:\s*["']answered["']/.test(card.props)
      && matching('span', 'font-medium break-words').some(node => childOf(card, node)));
    requireRule('inline-card-content', details && risk && options && answered && marker('inline-card-error').length > 0);
  }

  if (marker('inline-permission-card').length) {
    const valid = marker('inline-permission-card').some(card =>
      marker('inline-permission-scope-', true).some(button => contains(card, button)
        && matching('span', 'text-compact leading-5 break-words flex-1 min-w-0').some(node =>
          childOf(button, node) && /^,\s*[\w$]+\.label\s*$/.test(content(node))))
      && marker('inline-permission-error').some(node => contains(card, node))
      && marker('subagent-permission-source').some(node => contains(card, node))
      && matching('p', 'm-0 text-sm text-muted-foreground leading-relaxed break-words').some(node =>
        contains(card, node) && /\.reason\b/.test(content(node))));
    requireRule('inline-permission-content', valid);
  }

  if (marker('orchestrator-picker-row').length) {
    const menuModel = marker('model-selector-orchestrator-model').some(node => node.tag === 'span');
    const rows = marker('orchestrator-picker-row').some(row =>
      matching('span', 'truncate').some(node => contains(row, node) && /\.label\b|\.base\b/.test(content(node))));
    const effort = marker('orchestrator-picker-effort').length > 0;
    const settingsCalls = matching(null, '').filter(node =>
      /\btestId\s*:\s*["']orchestrator-(?:executor-)?model["']/.test(node.props));
    const settingsPicker = settingsCalls.length >= 2 && settingsCalls.some(call => {
      const component = source.slice(call.open + 1).match(/^\s*([\w$]+)/)?.[1];
      const declaration = component && new RegExp(
        `(?:var|const|function)\\s+${escape(component)}\\s*=?\\s*\\(\\s*\\{[^}]*\\btestId\\s*:\\s*([\\w$]+)[^}]*\\}\\)`
      ).exec(source);
      if (!declaration) return false;
      return source.includes('orchestrator-picker-value-')
        && matching('span', 'min-w-0 truncate').some(node => /^,\s*[\w$]+\s*$/.test(content(node)));
    });
    requireRule('orchestrator-model-content', menuModel && rows && effort && settingsPicker);
  }

  if (marker('marketplace-filter-menu').length) {
    const options = marker('marketplace-category-option-', true).some(item =>
      /^,\s*[\w$]+\.label\s*$/.test(content(item)));
    const chip = source.includes('"marketplace-category-chip"')
      && matching('span', 'inline-flex items-center').some(node =>
        /["']data-testid["']\s*:\s*[\w$]+\.testId\b/.test(node.props)
        && matching('button', '').some(button => childOf(node, button)
          && /["']aria-label["']\s*:\s*[\w$]+\.removeLabel\b/.test(button.props)));
    requireRule('marketplace-filter-content', options && chip);
  }

  if (marker('plugin-nav-items').length) {
    const showItem = marker('plugins-nav-show-item').some(item =>
      /^,\s*[\w$]+\.title\s*$/.test(content(item)));
    const entryItems = marker('plugin-nav-items').some(list =>
      matching(null, '').some(node => contains(list, node) && /\bentry\s*:\s*[\w$]+/.test(node.props)))
      && matching(null, '').some(node => /["']data-entry-key["']\s*:\s*[\w$]+\.key\b/.test(node.props)
        && /\btext\s*:\s*[\w$]+\.title\b/.test(node.props));
    const moreButton = marker('plugin-sidebar-more-button').some(button =>
      /["']aria-label["']\s*:\s*`More options for \$\{[\w$]+\.title\}`/.test(button.props));
    requireRule('plugin-sidebar-nav-content', showItem && entryItems && moreButton);
  }

  if (marker('image-strip-viewer-caption').length) {
    const caption = marker('image-strip-viewer-caption').some(node => /\.alt\b/.test(content(node)));
    const thumbnail = marker('image-strip-viewer-thumbnail').some(node =>
      /["']aria-label["']\s*:\s*[\w$]+\.alt\b/.test(node.props));
    requireRule('image-strip-content', caption && thumbnail);
  }

  return missing;
}
