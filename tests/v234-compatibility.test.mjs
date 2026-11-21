import test from 'node:test';
import assert from 'node:assert/strict';
import { checkUiCompatibility, assertUiCompatibility } from '../src/ui-compatibility.mjs';
import { isAppPath } from '../src/app-page.mjs';

const origin = 'https://127.0.0.1:43123';

function element(tag, className = '', children = '', extra = '') {
  const props = `{${className ? `className:"${className}"` : ''}${extra}}`;
  return `A.createElement("${tag}",${props}${children ? `,${children}` : ''})`;
}

function baseFixture() {
  const markers = ['user-input-step', 'planner-response-text', 'pending-user-messages',
    'terminal-active', 'terminal-tab-surface', 'setup-script-output', 'file-title-name',
    'breadcrumb-segment', 'project-selector-item', 'branch-option', 'entity-pill',
    'activity-lane-label', 'subagent-tab-header-title', 'model-selector-item', 'input-attachment']
    .map(name => element('div', '', '', `"data-testid":"${name}"`));
  markers.push(element('div', '', '', '"data-testid":`github-repo-option-${id}`'));
  markers.push(element('div', 'max-w-2xl mx-auto flex-col gap-4'));
  markers.push(element('div', '', element('span', 'truncate text-left', 'model.label'), ',"data-testid":"model-selector-panel"'));
  markers.push(element('span', 'truncate text-left', 'group.base', ',"data-testid":"model-selector-effort-group"'));
  markers.push(element('div', '', 'effort', ',"data-testid":"model-selector-effort-option"'));
  markers.push(element('div', 'relative flex items-center gap-3 p-3 rounded-xl',
    element('div', 'flex-1 min-w-0 flex flex-col gap-0.5 pr-4',
      `${element('div', 'font-medium text-foreground truncate', 'plugin.name')},${element('div', 'text-muted-foreground truncate', 'plugin.description')}`)));
  markers.push(element('section', 'flex flex-col gap-3', element('div', 'flex flex-col gap-1 px-3', 'heading'), ',"aria-label":shelf.title'));
  markers.push(element('div', 'flex flex-col gap-3',
    `${element('h1', 'font-medium tracking-tight leading-tight text-foreground truncate min-w-0', 'plugin.name')},${element('p', 'text-muted-foreground leading-relaxed', 'plugin.description')}`));
  return markers.join(';');
}

function executingClient(source) {
  return {
    async call(method, params) {
      assert.equal(method, 'Runtime.evaluate');
      const run = new Function('window', 'location', 'fetch', `return ${params.expression}`);
      const windowObject = {};
      windowObject.top = windowObject;
      const value = await run(windowObject, { origin, pathname: '/' }, async () => ({ ok: true, text: async () => source }));
      return { result: { value } };
    },
  };
}

test('2.34 marketplace ownership accepts ternary loading skeleton while rejecting wrappers and conditions', async () => {
  const fixed = element('section', 'flex flex-col gap-3', '"More Plugins"', ',"aria-label":"More Plugins"');
  const dynamic = element('section', 'flex flex-col gap-3', 'item.displayName', ',key:item.id,"aria-label":item.displayName');
  const dynamicArgument = `items.map(item=>{return ${dynamic}})`;
  const ternaryFixed = `loading&&items.length===0?A.createElement(Skeleton,null):(items.length>0||hasMore)&&${fixed}`;
  const optionalChainFixed = `state?.loading?A.createElement(Skeleton,null):${fixed}`;
  const source = `${baseFixture()};${element('div', 'flex flex-col gap-10', `banner,${dynamicArgument}`)};${element('div', 'flex flex-col gap-10', `banner,${ternaryFixed}`)}`;
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  assert.equal((await assertUiCompatibility(executingClient(source), origin)).compatible, true);

  const optionalSource = source.replace(ternaryFixed, optionalChainFixed);
  assert.deepEqual(checkUiCompatibility(optionalSource), { compatible: true, missing: [] });

  for (const broken of [
    source.replace(ternaryFixed, `loading?A.createElement(Skeleton,null):wrap(${fixed})`),
    source.replace(ternaryFixed, `[${fixed}]`),
    source.replace(ternaryFixed, `${fixed}&&fallback`),
    source.replace(ternaryFixed, `${fixed}?A.createElement(Skeleton,null):null`),
  ]) {
    assert(checkUiCompatibility(broken).missing.includes('marketplace-heading-source'));
  }
});

test('2.34 content protection structures validate inline cards, permissions, orchestrator, filters, sidebar nav and image strip', async () => {
  const inlineCard = [
    element('dl', '', `${element('dt', '', 'q.label')},${element('dd', 'font-mono', 'q.value')}`, '"data-testid":"inline-card-details"'),
    element('div', '', element('span', '', 'a.risk'), '"data-testid":"inline-card-risk"'),
    element('button', '', element('span', 'rounded-full text-primary shrink-0', '"Recommended"'), '"data-testid":`inline-card-option-${y.id}`'),
    element('div', '', element('span', 'font-medium break-words', 'summary'), '"data-testid":"inline-card","data-inline-card-state":"answered"'),
    element('div', '', 'err', '"data-testid":"inline-card-error"'),
  ].join(';');
  const inlinePerm = element('div', '', [
    element('button', '', element('span', 'text-compact leading-5 break-words flex-1 min-w-0', 'opt.label'), '"data-testid":`inline-permission-scope-${opt.scope}`'),
    element('div', '', 'err', '"data-testid":"inline-permission-error"'),
    element('button', '', element('span', 'truncate', 'sub'), '"data-testid":"subagent-permission-source"'),
    element('p', 'm-0 text-sm text-muted-foreground leading-relaxed break-words', 'a.reason'),
  ].join(','), '"data-testid":"inline-permission-card"');
  const orchestrator = [
    element('span', 'min-w-0 truncate opacity-70', 'label', ',"data-testid":"model-selector-orchestrator-model"'),
    element('div', '', element('span', 'truncate', 'row.label'), '"data-testid":"orchestrator-picker-row"'),
    element('span', '', 'effort', '"data-testid":"orchestrator-picker-effort"'),
    `var Picker=({testId:k})=>{var id=\`orchestrator-picker-value-\${x}\`;return ${element('div', '', element('span', 'min-w-0 truncate', 'name'), '"data-testid":k')}}`,
    'A.createElement(Picker,{testId:"orchestrator-model"})',
    'A.createElement(Picker,{testId:"orchestrator-executor-model"})',
  ].join(';');
  const marketFilter = [
    element('div', '', element('div', '', 'cat.label', '"data-testid":`marketplace-category-option-${cat.id}`'), '"data-testid":"marketplace-filter-menu"'),
    'const chipCfg={testId:"marketplace-category-chip"}',
    element('span', 'inline-flex items-center', `chip.label,${element('button', '', '', '"aria-label":chip.removeLabel')}`, ',"data-testid":chip.testId'),
  ].join(';');
  const pluginNav = [
    element('div', '', 'h.title', '"data-testid":"plugins-nav-show-item"'),
    element('div', '', 'A.createElement(Row,{entry:q})', '"data-testid":"plugin-nav-items"'),
    'A.createElement(NavItem,{text:a.title,"data-entry-key":a.key})',
    element('button', '', '', '"data-testid":"plugin-sidebar-more-button","aria-label":`More options for ${a.title}`'),
  ].join(';');
  const imageStrip = [
    element('div', '', 'c+1," / ",a.length,g.alt', '"data-testid":"image-strip-viewer-caption"'),
    element('button', '', '', '"data-testid":"image-strip-viewer-thumbnail","aria-label":x.alt||`Image ${y+1}`'),
  ].join(';');

  const source = [baseFixture(), inlineCard, inlinePerm, orchestrator, marketFilter, pluginNav, imageStrip].join(';');
  assert.deepEqual(checkUiCompatibility(source), { compatible: true, missing: [] });
  assert.equal((await assertUiCompatibility(executingClient(source), origin)).compatible, true);

  for (const [before, after, rule] of [
    ['"Recommended"', '"Choice"', 'inline-card-content'],
    ['opt.label', 'opt.title', 'inline-permission-content'],
    ['orchestrator-picker-value-', 'changed-picker-value-', 'orchestrator-model-content'],
    ['chip.removeLabel', '"Static"', 'marketplace-filter-content'],
    ['More options for ${a.title}', 'Options', 'plugin-sidebar-nav-content'],
    ['x.alt||', '""||', 'image-strip-content'],
  ]) {
    assert(checkUiCompatibility(source.replace(before, after)).missing.includes(rule), `${rule}: ${before}`);
  }
});

test('app-page recognizes 2.33/2.34 bundles, installed, browse, chatski-connect and nested view routes', () => {
  for (const route of ['/customizations/bundles', '/customizations/installed', '/customizations/browse',
    '/chatski-connect', '/view/abc', '/view/abc/sub/detail', '/view/abc/']) {
    assert.equal(isAppPath(route), true, route);
  }
  for (const rejected of ['/view/', '/view//a', '/external/page', '/customizations/unknown']) {
    assert.equal(isAppPath(rejected), false, rejected);
  }
});
