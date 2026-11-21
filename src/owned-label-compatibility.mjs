export function checkOwnedLabelCompatibility(source, nodes, closing) {
  const missing = [];
  function argumentsAfterProps(node) {
    const end = closing(source, node.open, '(', ')');
    const ranges = [];
    let start = node.propsEnd + 2;
    for (let index = start; index < end; index++) {
      const char = source[index];
      if ('\"\'`'.includes(char)) {
        while (++index < end) {
          if (source[index] === '\\') index++;
          else if (source[index] === char) break;
        }
      } else if ('([{'.includes(char)) {
        index = closing(source, index, char, { '(': ')', '[': ']', '{': '}' }[char]);
        if (index < 0) return [];
      } else if (char === ',') { ranges.push([start, index]); start = index + 1; }
    }
    if (start < end) ranges.push([start, end]);
    return ranges;
  }
  function directlyRendered(range, node) {
    let [start, end] = range;
    const nodeEnd = closing(source, node.open, '(', ')') + 1;
    if (node.start < start || nodeEnd <= node.start || nodeEnd > end) return false;
    const skipString = (index, limit) => {
      const quote = source[index];
      while (++index < limit) {
        if (source[index] === '\\') index++;
        else if (quote === '`' && source[index] === '$' && source[index + 1] === '{') {
          index = closing(source, index + 1, '{', '}');
          if (index < 0) return limit;
        } else if (source[index] === quote) return index;
      }
      return limit;
    };
    for (let step = 0; step < 32; step++) {
      while (start < end && /\s/.test(source[start])) start++;
      while (end > start && /\s/.test(source[end - 1])) end--;
      if (source[start] === '(' && closing(source, start, '(', ')') === end - 1) {
        start++; end--; continue;
      }
      let qIndex = -1, cIndex = -1, ternaryDepth = 0;
      const ops = [];
      for (let index = start; index < end; index++) {
        const char = source[index];
        if ('"\'`'.includes(char)) { index = skipString(index, end); continue; }
        if ('([{'.includes(char)) {
          index = closing(source, index, char, { '(': ')', '[': ']', '{': '}' }[char]);
          if (index < 0) return false;
          continue;
        }
        const pair = source.slice(index, index + 2);
        if (char === '?' && pair !== '?.' && pair !== '??') {
          if (qIndex < 0) qIndex = index;
          ternaryDepth++;
        } else if (char === ':' && ternaryDepth > 0) {
          ternaryDepth--;
          if (ternaryDepth === 0 && cIndex < 0) cIndex = index;
        } else if (ternaryDepth === 0 && (pair === '&&' || pair === '||' || pair === '??')) {
          ops.push({ pos: index, op: pair });
          index++;
        }
      }
      if (qIndex >= 0 && cIndex > qIndex) {
        if (node.start > qIndex && nodeEnd <= cIndex) { start = qIndex + 1; end = cIndex; continue; }
        if (node.start > cIndex) { start = cIndex + 1; continue; }
        return false;
      }
      if (ops.length) {
        let segStart = start, matched = false;
        for (let i = 0; i <= ops.length; i++) {
          const segEnd = i < ops.length ? ops[i].pos : end;
          const nextOp = i < ops.length ? ops[i].op : '';
          if (node.start >= segStart && nodeEnd <= segEnd) {
            if (nextOp === '&&') return false;
            start = segStart; end = segEnd; matched = true; break;
          }
          segStart = segEnd + 2;
        }
        if (matched) continue;
        return false;
      }
      break;
    }
    return node.start >= start && nodeEnd <= end
      && /^(?:[\w$]+(?:\.[\w$]+)*)?$/.test(source.slice(start, node.start).trim())
      && !source.slice(nodeEnd, end).trim();
  }
  const shelves = nodes.filter(node => node.tag === 'section' && node.classes.has('gap-3'));
  const parents = nodes.filter(node => node.tag === 'div'
    && ['flex', 'flex-col', 'gap-10'].every(name => node.classes.has(name)));
  if (source.includes('"More Plugins"') && parents.length) {
    const ranges = parents.flatMap(parent => {
      const children = argumentsAfterProps(parent);
      return children.map(range => ({ range, multiple: children.length > 1 }));
    });
    const fixed = shelves.filter(node => /["']aria-label["']\s*:\s*["'](?:More Plugins|Plugins|Skills)["']/.test(node.props));
    const fixedValid = fixed.length > 0 && fixed.every(node => !/\bkey\s*:/.test(node.props)
      && ranges.some(({ range }) => directlyRendered(range, node)));
    const dynamic = shelves.filter(node => /["']aria-label["']\s*:\s*[\w$]+\.displayName/.test(node.props));
    const dynamicValid = dynamic.length > 0 && dynamic.every(node => ranges.some(({ range: [start, end], multiple }) => {
        if (!multiple) return false;
        const argument = source.slice(start, end);
        const map = /^\s*[\w$]+\.map\s*\(\s*([\w$]+)\s*=>\s*\{/.exec(argument);
        if (!map || node.start < start || node.start >= end) return false;
        const open = start + argument.indexOf('(');
        if (source.slice(closing(source, open, '(', ')') + 1, end).trim()) return false;
        const name = map[1].replace(/[$]/g, '\\$');
        return new RegExp(`\\bkey\\s*:\\s*${name}\\.id\\b`).test(node.props)
          && new RegExp(`["']aria-label["']\\s*:\\s*${name}\\.displayName\\b`).test(node.props);
      }));
    if (!fixedValid || !dynamicValid) missing.push('marketplace-heading-source');
  }
  if (source.includes('"Goal Verification"')) {
    const renderer = /\bsystemMessage\s*:\s*\{[\s\S]*?\brenderer\s*:\s*\(\s*\{\s*step\s*:\s*[\w$]+\s*,\s*(?:metadata\s*:\s*[\w$]+\s*,\s*)?debugMode\s*:\s*[\w$]+\s*}\s*\)\s*=>\s*\{/.exec(source);
    const start = renderer ? renderer.index + renderer[0].length - 1 : -1;
    const body = start < 0 ? '' : source.slice(start, closing(source, start, '{', '}') + 1);
    const events = [['goal_stop', 'Goal Verification'], ['idle_no_message', 'Idle Guard Warning'], ['fork_notice', 'Fork Environment Notice']];
    if (!['auto_proceed_uri', 'renderInfo', 'fallbackMarkdown'].every(token => body.includes(token))
      || !events.every(([event, label]) => new RegExp(`case\\s*["']${event}["']\\s*:\\s*return\\s*["']${label}["']`).test(source))
      || !/\bstep\s*:\s*[\w$]+\.step\.value/.test(source)) missing.push('system-heading-source');
  }
  if (source.includes('"local_sot_item"')) {
    const local = nodes.some(node => /\btitle\s*:\s*["']Local Checkout["']/.test(node.props)
      && /\bname\s*:\s*["']computer["']/.test(node.props));
    const trigger = /case\s*["']sot["']\s*:\s*var\s+[\w$]+\s*=\s*[\w$]+\.createElement\([^;]*\bname\s*:\s*["']computer["'][^;]*;break\s+[\w$]+;default:[^;]*\bname\s*:\s*["']call_split["']/.test(source);
    if (!local || !trigger || !source.includes('M55.39-150.77v-60')) missing.push('checkout-label-source');
  }
  return missing;
}
