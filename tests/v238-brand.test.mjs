import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createRuntimeScript } from '../src/runtime-script.mjs';

const script = await createRuntimeScript();

// React 将模板外的字面量与品牌变量渲染为相邻的独立文本节点，这里按节点逐个构造。
function mount(build) {
  const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://127.0.0.1:42000/', runScripts: 'outside-only' });
  const doc = dom.window.document;
  const el = (tag, attrs = {}, ...children) => {
    const node = doc.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    node.append(...children);
    return node;
  };
  doc.body.append(...build(el));
  dom.window.eval(script);
  return dom;
}

const text = (dom, id) => dom.window.document.getElementById(id).textContent;

test('2.38 远程品牌名为 Cloud 时设置权限区块与删除数据对话框译为云端', () => {
  const dom = mount(el => [
    el('div', { class: 'max-w-2xl mx-auto flex flex-col gap-4' },
      el('span', { id: 'subtitle' }, 'Configure what the agent can do in local and cloud conversations.', ' ',
        el('a', { class: 'text-link' }, 'Learn more'), '.'),
      el('span', { id: 'dropdown-label-local' }, 'This computer'),
      el('span', { id: 'dropdown-label-cloud' }, 'Cloud'),
      el('span', { id: 'dropdown-description-cloud' }, 'Controls permissions for cloud conversations.')),
    el('div', { role: 'dialog' }, el('p', { id: 'delete' },
      'This permanently deletes all of your ', 'Cloud Agents',
      ' conversations, projects, scheduled tasks, connected plugins and settings, and stops any running ', 'cloud agents',
      ". It can't be undone. Data in the desktop app and your Google account are not affected, and you can keep using ",
      'Cloud Agents', ' afterwards.')),
  ]);
  assert.match(text(dom, 'subtitle'), /^配置智能体在本地和云端会话中可以执行的操作。/);
  assert.equal(text(dom, 'dropdown-label-local'), '此电脑');
  assert.equal(text(dom, 'dropdown-label-cloud'), '云端');
  assert.equal(text(dom, 'dropdown-description-cloud'), '控制云端会话的权限。');
  assert.match(text(dom, 'delete'), /^这会永久删除所有云端智能体会话/);
  dom.window.close();
});

test('2.38 位置切换、克隆说明与侧栏分组按品牌名翻译并保留项目与仓库名', () => {
  const dom = mount(el => [
    el('div', { 'data-testid': 'project-location-toggle', role: 'radiogroup' },
      el('button', { role: 'radio', 'data-location-kind': 'local', id: 'toggle-local' }, 'This Computer'),
      el('button', { role: 'radio', 'data-location-kind': 'cloud', id: 'toggle-cloud' }, 'Cloud')),
    el('div', { role: 'menuitem', 'data-testid': 'project-selector-clone-local-item', 'data-project-name': 'Cloud' },
      el('span', { class: 'flex min-w-0 flex-col' },
        el('span', { class: 'truncate', id: 'clone-name' }, el('span', { class: 'truncate flex-1 min-w-0' }, 'Cloud')),
        el('span', { class: 'truncate text-sm text-muted-foreground', id: 'clone-desc' }, 'acme/repo · Open in Cloud'))),
    el('div', { 'data-sidebar-section-drop-id': 'location-cloud' },
      el('span', { class: 'truncate', id: 'group-cloud' }, 'Cloud')),
    el('div', { 'data-sidebar-section-drop-id': 'location-rc~a' },
      el('span', { class: 'truncate', id: 'group-machine' }, 'Cloud')),
  ]);
  assert.equal(text(dom, 'toggle-local'), '此电脑');
  assert.equal(text(dom, 'toggle-cloud'), '云端');
  assert.equal(text(dom, 'clone-name'), 'Cloud');
  assert.equal(text(dom, 'clone-desc'), 'acme/repo · 在云端打开');
  assert.equal(text(dom, 'group-cloud'), '云端');
  assert.equal(text(dom, 'group-machine'), 'Cloud');
  dom.window.close();
});
