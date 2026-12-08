import { isAppPath } from './app-page.mjs';
import { checkOwnedLabelCompatibility } from './owned-label-compatibility.mjs';
import { checkContentCompatibility, checkFixedControlCompatibility, checkAdditionalContentCompatibility } from './content-compatibility.mjs';
import { checkV234ContentCompatibility } from './v234-compatibility.mjs';
import { checkV235ContentCompatibility } from './v235-compatibility.mjs';
import { checkV236ContentCompatibility, checkV236FeedCardCompatibility, checkV236FeedDetailsCompatibility,
  checkV236SearchCompatibility, checkV236AgentMessageCompatibility, checkV236SessionRefCompatibility } from './v236-compatibility.mjs';
import { checkV237ContentCompatibility, checkV237MentionCompatibility, checkV237ReactionCompatibility,
  checkV237QuoteCompatibility, checkV237PlanFooterCompatibility } from './v237-compatibility.mjs';
import { checkV238ComputerCompatibility, checkV238BrowserCompatibility, checkV238SettingsCompatibility, checkV238ContentCompatibility } from './v238-compatibility.mjs';
import { checkV239SettingsCompatibility, checkV239TopicRouteCompatibility, checkV239ChatUiCompatibility, checkV239ComputerCompatibility, checkV239WorkspaceCompatibility, checkV239ContentCompatibility } from './v239-compatibility.mjs';
import { closing, readElements } from './ui-structure.mjs';

function structureQueries(source, nodes) {
  function hasClasses(node, classes) {
    return !classes || classes.split(' ').every(name => node.classes.has(name));
  }
  function matching(tag, classes) {
    return nodes.filter(node => (!tag || node.tag === tag) && hasClasses(node, classes));
  }
  function contains(parent, child) {
    parent.end ??= closing(source, parent.open, '(', ')');
    return child.start > parent.propsEnd && child.start < parent.end;
  }
  function childOf(parent, child) {
    return contains(parent, child) && !nodes.some(node => node !== parent
      && node.start > parent.propsEnd && node.start < child.start
      && contains(parent, node) && contains(node, child));
  }
  function marker(name, prefix = false) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = prefix ? `\x60${escaped}\\$\\{` : `["']${escaped}["']`;
    return nodes.filter(node => {
      const value = node.attributes.get('data-testid');
      return value && new RegExp(pattern).test(value);
    });
  }
  return { matching, contains, childOf, marker };
}

function customizationStructures({ matching, contains, childOf }) {
  const cards = matching('div', 'relative flex items-center gap-3 p-3 rounded-xl');
  const titles = matching(null, 'font-medium text-foreground truncate');
  const protectedCard = (bodies, descriptions, candidates = cards) => candidates.some(card =>
    bodies.some(body => childOf(card, body) && titles.some(title => contains(body, title))
      && descriptions.some(description => childOf(body, description))));
  const modernCard = protectedCard(matching('div', 'flex-1 min-w-0 flex flex-col gap-0.5 pr-4'),
    matching(null, 'text-muted-foreground truncate'));
  const legacyCard = protectedCard(matching('div', 'flex-1 min-w-0 flex flex-col gap-0.5')
    .filter(body => !body.classes.has('pr-4')), matching(null, 'text-sm text-muted-foreground truncate'),
  cards.filter(card => card.classes.has('h-[72px]')));
  const dynamicSection = section => /["']aria-label["']\s*:\s*[\w$]+\.[\w$]+/.test(section.props);
  const modernShelf = matching('section', 'flex flex-col gap-3').some(section =>
    dynamicSection(section) && matching('div', 'flex flex-col gap-1 px-3').some(header => childOf(section, header)));
  const legacyShelf = matching('div', 'space-y-10').some(parent => matching('section', '').some(section =>
    childOf(parent, section) && dynamicSection(section)
    && matching('h2', 'text-xl font-medium text-foreground').some(title => childOf(section, title))
    && matching('p', 'text-xs text-muted-foreground mt-1').some(description => childOf(section, description))));
  const detail = (parents, headings, descriptions) => parents.some(parent =>
    headings.some(title => contains(parent, title)) && descriptions.some(description => childOf(parent, description)));
  const modernDetail = detail(matching('div', 'flex flex-col gap-3'),
    matching('h1', 'font-medium tracking-tight leading-tight text-foreground truncate min-w-0'),
    matching('p', 'text-muted-foreground leading-relaxed'));
  const legacyDetail = detail(matching('div', 'mt-2'),
    matching('h1', 'text-2xl font-bold tracking-tight leading-tight text-foreground truncate min-w-0'),
    matching('p', 'text-sm text-muted-foreground mt-3 leading-relaxed'));
  return { modernCard, legacyCard, modernShelf, legacyShelf, modernDetail, legacyDetail,
    legacy: legacyCard && legacyShelf && legacyDetail };
}

function checkPluginConfiguration(source, nodes, queries, requireRule) {
  const { matching, marker, contains, childOf } = queries;
  if (marker('plugin-install-conflict-modal').length) {
    const cards = nodes.filter(node => /["']data-testid["']\s*:\s*[\w$]+\s*}/.test(node.props));
    requireRule('plugin-conflict-content', ['conflict-current-plugin', 'conflict-incoming-plugin']
      .every(name => source.includes(`"${name}"`))
      && cards.some(card => matching('div', 'flex items-start').some(body => childOf(card, body)
        && matching('span', 'font-medium text-foreground truncate').some(title => contains(body, title))
        && matching('div', 'text-muted-foreground truncate').some(description => contains(body, description)))));
  }
  if (marker('mcp-config-variable').length) {
    requireRule('mcp-configuration-content', marker('mcp-config-variable').some(variable =>
      nodes.some(label => label.tag === 'label' && contains(variable, label))
      && matching('span', 'text-muted-foreground').some(description => childOf(variable, description))
      && marker('mcp-config-variable-input').some(input => childOf(variable, input))));
  }
  const cautions = marker('plugin-source-caution-modal');
  if (cautions.length) {
    // Plugin names stay protected inside the caution card or the bundle member rows.
    const names = matching('span', 'font-medium text-sm text-foreground truncate');
    const holds = (parents, parent) => parents.some(item => childOf(parent, item)
      && names.some(name => contains(item, name)));
    requireRule('source-caution-content', cautions.every(modal =>
      holds(matching('div', 'flex items-start'), modal)
      || matching('ul', '').some(list => childOf(modal, list) && holds(matching('li', ''), list))));
  }
  if (marker('plugin-context-provider-list').length) {
    requireRule('context-provider-content', marker('plugin-context-provider-list').some(list =>
      marker('plugin-context-provider-', true).some(card => contains(list, card)
        && matching('span', 'font-medium text-foreground truncate').some(title => contains(card, title))
        && matching('p', 'text-muted-foreground leading-relaxed').some(description => childOf(card, description)))));
  }
}

function hasActivityRows(source, nodes) {
  function component(pattern) {
    const node = nodes.find(item => pattern.test(item.props) && /\blabel\s*:\s*[\w$]+/.test(item.props));
    return node && source.slice(node.open + 1).match(/^\s*([\w$]+)/)?.[1];
  }
  const accumulated = component(/\btestId\s*:\s*`accumulated-item-\$\{/);
  const background = component(/\btestId\s*:\s*["']background-task-row["']/);
  if (!accumulated || accumulated !== background) return false;
  const escaped = accumulated.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const start = new RegExp(`\\b${escaped}\\s*=\\s*[\\w$]+\\.forwardRef\\s*\\(`).exec(source);
  if (!start) return false;
  const open = start.index + start[0].lastIndexOf('(');
  const end = closing(source, open, '(', ')');
  if (end < 0) return false;
  const renderer = source.slice(open, end + 1);
  const fields = renderer.match(/\btestId\s*:\s*([\w$]+)[\s\S]*?\blabel\s*:\s*([\w$]+)/);
  if (!fields || !new RegExp(`["']data-testid["']\\s*:\\s*${fields[1]}\\b`).test(renderer)
    || !/\blabelClassName\s*:\s*[\w$]+\(\s*["']min-w-0 truncate["']/.test(renderer)) return false;
  const content = renderer.match(/\.createElement\s*\(\s*([\w$]+)\s*,\s*\{[^}]*\blabel\s*:\s*[\w$]+[^}]*\blabelClassName\s*:/);
  if (!content) return false;
  const contentVar = content[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rowContent = renderer.match(new RegExp(`([\\w$]+)\\s*=\\s*[\\w$]+\\.createElement\\(\\s*[\\w$]+\\.Fragment\\s*,\\s*null\\s*,\\s*[\\w$]+\\.createElement\\(\\s*${contentVar}\\s*,`))?.[1]
    ?? renderer.match(new RegExp(`([\\w$]+)\\s*=\\s*[\\w$]+\\.createElement\\(\\s*${contentVar}\\s*,`))?.[1];
  const rowProps = renderer.match(new RegExp(`([\\w$]+)\\s*=\\s*\\{[^{}]*["']data-testid["']\\s*:\\s*${fields[1]}\\b`))?.[1];
  if (!rowContent || !rowProps) return false;
  const rowNodes = readElements(renderer).filter(node => ['a', 'button', 'div'].includes(node.tag)
    && new RegExp(`^\\{\\s*\\.\\.\\.${rowProps}(?:[,}])`).test(node.props));
  if (!rowNodes.length || rowNodes.some(node => !new RegExp(`^,\\s*${rowContent}(?:\\s*,\\s*[\\w$]+)?\\s*$`).test(
    renderer.slice(node.propsEnd + 1, closing(renderer, node.open, '(', ')'))))) return false;
  const contentName = content[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const declaration = new RegExp(`function\\s+${contentName}\\s*\\(\\s*\\{[^}]*\\blabel\\s*:\\s*([\\w$]+)[^}]*\\blabelClassName\\s*:\\s*([\\w$]+)[^}]*\\}\\s*\\)\\s*\\{`).exec(source);
  if (!declaration) return false;
  const bodyStart = declaration.index + declaration[0].length - 1;
  const bodyEnd = closing(source, bodyStart, '{', '}');
  const body = source.slice(bodyStart, bodyEnd + 1);
  const fragment = /\breturn\s+[\w$]+\.createElement\(\s*[\w$]+\.Fragment\s*,\s*null\s*,/.exec(body);
  if (!fragment) return false;
  const fragmentOpen = body.indexOf('(', fragment.index);
  const fragmentEnd = closing(body, fragmentOpen, '(', ')');
  const contentNodes = readElements(body);
  const label = contentNodes.find(node => node.tag === 'span' && node.start > fragmentOpen && node.start < fragmentEnd
    && new RegExp(`^\\{\\s*className\\s*:\\s*(?:${declaration[2]}|[\\w$]+\\(\\s*["']agy-hover-label["']\\s*,\\s*${declaration[2]}\\s*\\))\\s*\\}$`).test(node.props)
    && new RegExp(`^,\\s*${declaration[1]}\\s*$`).test(body.slice(node.propsEnd + 1, closing(body, node.open, '(', ')'))));
  return !!label && !contentNodes.some(node => node !== label && node.start > fragmentOpen && node.start < label.start
    && closing(body, node.open, '(', ')') > label.start);
}

export function checkUiCompatibility(source) {
  const missing = [];
  const nodes = readElements(source);
  missing.push(...checkOwnedLabelCompatibility(source, nodes, closing));
  const queries = structureQueries(source, nodes);
  missing.push(...checkContentCompatibility(source, queries, closing));
  missing.push(...checkFixedControlCompatibility(source, queries, closing));
  missing.push(...checkAdditionalContentCompatibility(source, queries, closing));
  missing.push(...checkV234ContentCompatibility(source, queries, closing));
  missing.push(...checkV235ContentCompatibility(source, queries, closing));
  missing.push(...checkV236ContentCompatibility(source, queries, closing));
  missing.push(...checkV237ContentCompatibility(source, queries, closing));
  missing.push(...checkV238ContentCompatibility(source, queries, closing));
  missing.push(...checkV239ContentCompatibility(source, queries, closing));
  const { matching, childOf, marker } = queries;
  const customizations = customizationStructures(queries);
  const requireRule = (name, valid) => { if (!valid) missing.push(name); };
  checkPluginConfiguration(source, nodes, queries, requireRule);
  if (source.includes('"featured-carousel-actions"')) {
    requireRule('featured-carousel-content', ['headline', 'description'].every(name =>
      nodes.some(node => new RegExp(`["']data-testid["']\\s*:\\s*[\\w$]+\\s*\\?\\s*["']featured-carousel-${name}["']`).test(node.props))));
  }
  if (source.includes('"Active Tasks & Conversations:"')) {
    requireRule('update-task-content', matching('div', 'mt-3 bg-background/50 border border-border/50 rounded p-2 max-h-40 overflow-y-auto')
      .some(panel => matching('ul', 'space-y-1').some(list => childOf(panel, list)
        && matching('li', 'text-muted-foreground truncate max-w-[340px]').some(item => childOf(list, item)))));
  }
  for (const name of ['user-input-step', 'planner-response-text', 'pending-user-messages',
    'terminal-active', 'setup-script-output', 'file-title-name',
    'breadcrumb-segment', 'project-selector-item', 'branch-option',
    'model-selector-item', 'input-attachment']) {
    requireRule(name, marker(name).length > 0);
  }
  requireRule('activity-lane-label', marker('activity-lane-label').length > 0 || hasActivityRows(source, nodes));
  for (const name of ['terminal-tab-surface', 'entity-pill', 'subagent-tab-header-title', 'github-repo-option']) {
    const legacyReplacement = {
      'terminal-tab-surface': marker('terminal-surface').length && marker('terminal-split-container').length,
      'entity-pill': nodes.some(node => /["']data-uri["']\s*:/.test(node.props)
        && /["']data-quotable-inline["']\s*:\s*["']true["']/.test(node.props)),
      'subagent-tab-header-title': marker('subagent-node').length && matching('span', 'text-xs font-medium truncate flex-1 min-w-0').length,
      'github-repo-option': true,
    }[name];
    requireRule(name, marker(name === 'github-repo-option' ? name + '-' : name,
      name === 'github-repo-option').length > 0 || customizations.legacy && legacyReplacement);
  }
  requireRule('settings-surface', matching(null, 'max-w-2xl mx-auto flex-col gap-4').length > 0);
  const modelNames = matching('span', 'truncate text-left');
  requireRule('model-name-content', marker('model-selector-panel').length > 0
    && marker('model-selector-effort-group').some(group => modelNames.includes(group))
    && marker('model-selector-effort-option').length > 0
    && modelNames.some(node => /^,\s*[\w$]+\.label\s*$/.test(
      source.slice(node.propsEnd + 1, closing(source, node.open, '(', ')')))));
  requireRule('plugin-card-content', customizations.modernCard || customizations.legacyCard);
  const shelfHeaders = matching('div', 'flex flex-col gap-1 px-3');
  requireRule('marketplace-shelf-content', customizations.modernShelf || customizations.legacyShelf);
  if (source.includes('"marketplace-bundles-shelf"') || marker('bundle-card-', true).length) {
    // 2.33 moved bundle cards from the marketplace shelf to a dedicated bundles page.
    requireRule('bundle-shelf', marker('marketplace-bundles-shelf').some(section =>
      shelfHeaders.some(header => childOf(section, header)))
      || marker('bundles-page').some(page => shelfHeaders.some(header => queries.contains(page, header))));
    requireRule('bundle-card-content', marker('bundle-card-', true).some(card =>
      matching('div', 'min-w-0 flex flex-col gap-2').some(body => childOf(card, body)
        && matching('h3', 'font-medium text-foreground truncate').some(title => queries.contains(body, title))
        && matching('div', 'text-muted-foreground leading-relaxed').some(description => childOf(body, description)))));
  }
  requireRule('plugin-detail-content', customizations.modernDetail || customizations.legacyDetail);
  return { compatible: missing.length === 0, missing };
}

export async function assertUiCompatibility(client, origin) {
  const url = new URL(origin);
  if (url.protocol !== 'https:' || url.hostname !== '127.0.0.1' || !url.port
    || url.origin !== origin) throw new Error('界面兼容检查地址无效。');
  const expression = `(async () => {
    ${isAppPath.toString()}
    if (window.top !== window || location.origin !== ${JSON.stringify(origin)} || !isAppPath(location.pathname)) {
      return { compatible: false, missing: ['application-page'] };
    }
    try {
      const response = await fetch('/main.js', { method: 'GET', credentials: 'omit',
        redirect: 'error', mode: 'same-origin', cache: 'force-cache', signal: AbortSignal.timeout(5000) });
      if (!response.ok) return { compatible: false, missing: ['static-script'] };
      ${[closing, readElements, structureQueries, customizationStructures, checkPluginConfiguration, hasActivityRows, checkOwnedLabelCompatibility, checkContentCompatibility, checkFixedControlCompatibility, checkAdditionalContentCompatibility, checkV234ContentCompatibility, checkV235ContentCompatibility, checkV236FeedCardCompatibility, checkV236FeedDetailsCompatibility, checkV236SearchCompatibility, checkV236AgentMessageCompatibility, checkV236SessionRefCompatibility, checkV236ContentCompatibility, checkV237MentionCompatibility, checkV237ReactionCompatibility, checkV237QuoteCompatibility, checkV237PlanFooterCompatibility, checkV237ContentCompatibility, checkV238ComputerCompatibility, checkV238BrowserCompatibility, checkV238SettingsCompatibility, checkV238ContentCompatibility, checkV239SettingsCompatibility, checkV239TopicRouteCompatibility, checkV239ChatUiCompatibility, checkV239ComputerCompatibility, checkV239WorkspaceCompatibility, checkV239ContentCompatibility, checkUiCompatibility].map(fn => fn.toString()).join('\n')}
      return checkUiCompatibility(await response.text());
    } catch { return { compatible: false, missing: ['static-script'] }; }
  })()`;
  const result = await client.call('Runtime.evaluate', {
    expression, awaitPromise: true, returnByValue: true,
  }, 10000);
  const value = result.result?.value;
  if (result.exceptionDetails || value?.compatible !== true) {
    const missing = Array.isArray(value?.missing) ? value.missing.filter(name => /^[a-z-]+$/.test(name)) : [];
    const error = new Error(`当前界面结构与汉化保护规则不兼容${missing.length ? `：${missing.join('、')}` : '。'}`);
    if (!result.exceptionDetails && missing.length === 1 && missing[0] === 'application-page') {
      error.code = 'AGY_APPLICATION_PAGE_PENDING';
    }
    throw error;
  }
  return value;
}
