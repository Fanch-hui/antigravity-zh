export function checkV234ContentCompatibility(source, queries, closing) {
  const missing = [];
  const { matching, contains, childOf, marker } = queries;
  const requireRule = (name, valid) => { if (!valid) missing.push(name); };
  const content = node => source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')'));
  const escape = name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const componentName = node => source.slice(node.open + 1).match(/^\s*([\w$]+)/)?.[1];
  const callsWithTestId = pattern => matching(null, '').filter(node => pattern.test(node.props));

  function componentBody(name, paramsPattern) {
    if (!name) return null;
    const match = new RegExp(`(?:\\b${escape(name)}\\s*=\\s*\\(\\s*\\{([^}]*)\\}\\s*\\)\\s*=>|function\\s+${escape(name)}\\s*\\(\\s*\\{([^}]*)\\}\\s*\\)\\s*\\{)`).exec(source);
    if (!match) return null;
    const params = match[1] ?? match[2] ?? '';
    if (paramsPattern && !paramsPattern.test(params)) return null;
    const start = match.index;
    const arrowEnd = match.index + match[0].length;
    // 2.36 arrow components may use a block body (`=> { var c = ...; return ... }`).
    const arrowBody = arrowEnd + source.slice(arrowEnd).search(/\S/);
    const bodyStart = match[2] !== undefined ? arrowEnd - 1
      : source[arrowBody] === '{' ? arrowBody : source.indexOf('(', arrowEnd);
    const openChar = source[bodyStart] === '{' ? '{' : '(';
    const end = closing(source, bodyStart, openChar, openChar === '{' ? '}' : ')');
    return end > bodyStart ? { params, start: bodyStart, end, slice: source.slice(bodyStart, end + 1) } : null;
  }

  function sharedDetailsComponent(calls) {
    return calls.some(call => {
      const body = componentBody(componentName(call), /\btestId\s*:\s*([\w$]+)/);
      const testIdVar = body?.params.match(/\btestId\s*:\s*([\w$]+)/)?.[1];
      if (!body || !testIdVar) return false;
      const inBody = node => node.open >= body.start && node.open < body.end;
      const list = matching('dl', '').some(dl => inBody(dl)
        && new RegExp(`["']data-testid["']\\s*:\\s*${escape(testIdVar)}\\b`).test(dl.props));
      const dt = matching('dt', '').some(node => inBody(node) && /(?:\.label\b|^,\s*[\w$]+\s*$)/.test(content(node)));
      const dd = matching('dd', 'font-mono').some(node => inBody(node) && /(?:\.value\b|^,\s*[\w$]+\s*$)/.test(content(node)));
      return list && dt && dd;
    });
  }

  function sharedOptionComponent(calls) {
    return calls.some(call => {
      const body = componentBody(componentName(call), /\btestId\s*:\s*([\w$]+)/);
      const testIdVar = body?.params.match(/\btestId\s*:\s*([\w$]+)/)?.[1];
      const labelVar = body?.params.match(/\blabel\s*:\s*([\w$]+)/)?.[1];
      if (!body || !testIdVar || !labelVar) return false;
      const inBody = node => node.open >= body.start && node.open < body.end;
      return matching('button', '').some(button => inBody(button)
        && new RegExp(`["']data-testid["']\\s*:\\s*${escape(testIdVar)}\\b`).test(button.props)
        && matching('span', 'break-words min-w-0').some(span => contains(button, span)
          && new RegExp(`^,\\s*${escape(labelVar)}\\s*$`).test(content(span))));
    });
  }

  function sharedErrorComponent(calls) {
    return calls.some(call => {
      const body = componentBody(componentName(call), /\btestId\s*:\s*([\w$]+)/);
      const testIdVar = body?.params.match(/\btestId\s*:\s*([\w$]+)/)?.[1];
      return Boolean(body && testIdVar && matching('div', 'text-error').some(node =>
        node.open >= body.start && node.open < body.end
        && /(?:["']role["']|\brole)\s*:\s*["']alert["']/.test(node.props)
        && new RegExp(`["']data-testid["']\\s*:\\s*${escape(testIdVar)}\\b`).test(node.props)));
    });
  }

  if (marker('inline-card-details').length || marker('inline-card-risk').length
    || source.includes('"inline-card-details"') || source.includes('"inline-card-freeform-answer"')) {
    const legacyDetails = marker('inline-card-details').some(owner =>
      matching('dt', '').some(dt => contains(owner, dt) && /\.label\b/.test(content(dt)))
      && matching('dd', 'font-mono').some(dd => contains(owner, dd) && /\.value\b/.test(content(dd))));
    const sharedDetails = sharedDetailsComponent(callsWithTestId(/\btestId\s*:\s*["']inline-card-details["']/));
    const risk = !marker('inline-card-risk').length || marker('inline-card-risk').some(owner =>
      matching('span', '').some(node => contains(owner, node) && /\.risk\b/.test(content(node))));
    const legacyOptions = marker('inline-card-option-', true).some(button =>
      matching('span', 'rounded-full text-primary shrink-0').some(badge =>
        contains(button, badge) && /^,\s*["']Recommended["']\s*$/.test(content(badge))));
    const sharedOptionCalls = callsWithTestId(/\btestId\s*:\s*`inline-card-option-\$\{/);
    const sharedOptions = sharedOptionComponent(sharedOptionCalls)
      && sharedOptionCalls.some(call => matching('span', 'text-xs font-medium text-primary shrink-0').some(badge =>
        badge.start > call.start && badge.start < closing(source, call.open, '(', ')')
        && /^,\s*["']Recommended["']\s*$/.test(content(badge))))
      && (!source.includes('"inline-card-freeform-answer"')
        || sharedOptionComponent(callsWithTestId(/\btestId\s*:\s*["']inline-card-freeform-answer["']/)));
    const answered = marker('inline-card').some(card =>
      /["']data-inline-card-state["']\s*:\s*["']answered["']/.test(card.props)
      && matching('span', 'font-medium break-words').some(node => childOf(card, node)))
      || marker('inline-card-settled-label').length > 0;
    const errorReady = marker('inline-card-error').length > 0
      || sharedErrorComponent(callsWithTestId(/\btestId\s*:\s*["']inline-card-error["']/));
    const dismissReady = !source.includes('"inline-card-dismiss"') || marker('inline-card-dismiss').some(node => {
      if (/["']aria-label["']\s*:\s*(?:`Dismiss: \$\{|["']Dismiss: ["']\s*\+)/.test(node.props)) return true;
      // 2.39 hoists `"Dismiss: " + a.title` into a local variable before creating the button.
      const variable = node.props.match(/["']aria-label["']\s*:\s*([\w$]+)(?=\s*[,}])/)?.[1];
      return Boolean(variable && new RegExp(`\\b${escape(variable)}\\s*=\\s*(?:\`Dismiss: \\$\\{|["']Dismiss: ["']\\s*\\+)`)
        .test(source.slice(Math.max(0, node.start - 1200), node.start)));
    });
    requireRule('inline-card-content', (legacyDetails || sharedDetails) && risk
      && (legacyOptions || sharedOptions) && answered && errorReady && dismissReady);
  }

  if (marker('inline-permission-card').length) {
    const legacyValid = marker('inline-permission-card').some(card =>
      marker('inline-permission-scope-', true).some(button => contains(card, button)
        && matching('span', 'text-compact leading-5 break-words flex-1 min-w-0').some(node =>
          childOf(button, node) && /^,\s*[\w$]+\.label\s*$/.test(content(node))))
      && marker('inline-permission-error').some(node => contains(card, node))
      && marker('subagent-permission-source').some(node => contains(card, node))
      && matching('p', 'm-0 text-sm text-muted-foreground leading-relaxed break-words').some(node =>
        contains(card, node) && /\.reason\b/.test(content(node))));
    const scopeCalls = callsWithTestId(/\btestId\s*:\s*`inline-permission-scope-\$\{/);
    const errorCalls = callsWithTestId(/\btestId\s*:\s*["']inline-permission-error["']/);
    const sharedValid = marker('inline-permission-card').some(card => {
      const hasScopes = scopeCalls.some(call => contains(card, call) && /\.labelParts\b|\.label\b/.test(call.props))
        && sharedOptionComponent(scopeCalls);
      const hasError = errorCalls.some(call => contains(card, call)) && sharedErrorComponent(errorCalls);
      const hasSource = marker('subagent-permission-source').some(node => contains(card, node))
        || (() => {
          // 2.39 extracts the subagent source badge into a helper passed via header `trailing: fn(...)`.
          const helper = content(card).match(/\btrailing\s*:\s*([\w$]+)\s*\(/)?.[1];
          const declaration = helper && new RegExp(`function\\s+${escape(helper)}\\s*\\([^)]*\\)\\s*\\{`).exec(source);
          if (!declaration) return false;
          const bodyStart = declaration.index + declaration[0].length - 1;
          const bodyEnd = closing(source, bodyStart, '{', '}');
          return bodyEnd > bodyStart && marker('subagent-permission-source').some(node =>
            node.open > bodyStart && node.open < bodyEnd);
        })();
      const hasReason = matching('p', 'm-0 text-sm text-muted-foreground leading-relaxed break-words').some(node => {
        if (!contains(card, node)) return false;
        const body = content(node);
        if (/\.reason\b/.test(body)) return true;
        const variable = body.match(/^,\s*([\w$]+)\s*$/)?.[1];
        return Boolean(variable && new RegExp(`\\b${escape(variable)}\\s*=\\s*[\\w$]+\\.reasonText\\b`)
          .test(source.slice(Math.max(0, node.start - 2500), node.start)));
      });
      return hasScopes && hasError && hasSource && hasReason;
    });
    requireRule('inline-permission-content', legacyValid || sharedValid);
  }

  if (marker('orchestrator-picker-row').length) {
    const menuModel = marker('model-selector-orchestrator-model').some(node => node.tag === 'span');
    const rows = marker('orchestrator-picker-row').some(row =>
      matching('span', 'truncate').some(node => contains(row, node) && /\.label\b|\.base\b/.test(content(node))));
    const effort = marker('orchestrator-picker-effort').length > 0;
    const settingsCalls = matching(null, '').filter(node =>
      /\btestId\s*:\s*["']orchestrator-(?:executor-)?model["']/.test(node.props));
    const settingsPicker = settingsCalls.length >= 2 && settingsCalls.some(call => {
      const component = componentName(call);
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
