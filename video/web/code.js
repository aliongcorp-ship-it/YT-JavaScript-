export const KW = new Set([
  'const', 'let', 'var', 'function', 'return', 'break', 'continue', 'throw', 'if', 'else', 'for', 'while',
  'new', 'typeof', 'undefined', 'null', 'true', 'false', 'of', 'in', 'this', 'async', 'await', 'class',
  'try', 'catch', 'switch', 'case', 'default', 'do', 'delete', 'void', 'instanceof', 'yield', 'import',
  'export', 'from', 'as', 'static', 'extends', 'super',
]);

export const THEME = {
  kw: '#c792ea',
  str: '#c3e88d',
  num: '#f78c6c',
  fn: '#82aaff',
  punct: '#9aa7c7',
  name: '#e6e6f0',
  comment: '#637777',
  other: '#e6e6f0',
};

const RE = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([{}()[\];,.:+\-*/=<>!&|?%^~]+)|(.)/g;

export function tokenize(line) {
  const toks = [];
  let col = 0;
  let m;
  RE.lastIndex = 0;
  while ((m = RE.exec(line)) !== null) {
    const type =
      m[1] !== undefined ? 'comment'
      : m[2] !== undefined ? 'str'
      : m[3] !== undefined ? 'num'
      : m[4] !== undefined ? (KW.has(m[4]) ? 'kw' : 'name')
      : m[5] !== undefined ? 'space'
      : m[6] !== undefined ? 'punct'
      : 'other';
    toks.push({ text: m[0], type, col });
    col += m[0].length;
    if (m[0].length === 0) RE.lastIndex++;
  }
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].type === 'name') {
      let j = i + 1;
      while (j < toks.length && toks[j].type === 'space') j++;
      if (j < toks.length && toks[j].text[0] === '(') toks[i].type = 'fn';
    }
    if (toks[i].type === 'punct' && toks[i].text === ';') toks[i].semi = true;
  }
  return toks;
}

export function prepare(lines) {
  return lines.map((l) => ({ text: l, toks: tokenize(l) }));
}

export function drawLine(ctx, ln, x0, y, cw, o = {}) {
  for (const tk of ln.toks) {
    if (tk.type === 'space') continue;
    if (o.skip && o.skip(tk)) continue;
    const al = o.alpha ? o.alpha(tk) : 1;
    if (al <= 0.001) continue;
    ctx.globalAlpha = Math.min(1, Math.max(0, al));
    ctx.fillStyle = (o.color && o.color(tk)) || THEME[tk.type] || THEME.name;
    const dx = o.dx ? o.dx(tk) : 0;
    const dy = o.dy ? o.dy(tk) : 0;
    ctx.fillText(tk.text, x0 + tk.col * cw + dx, y + dy);
  }
  ctx.globalAlpha = 1;
}
