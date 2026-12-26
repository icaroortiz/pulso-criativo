#!/usr/bin/env node
// Somente arquivos CSS locais explícitos. O relatório cobre literais, sem simular a cascata.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { TextDecoder } = require('node:util');
const { O_RDONLY, O_NOFOLLOW, O_NONBLOCK } = fs.constants;
const MAX = 2 * 1024 * 1024;
const suspicious = /(?:secret|segredo|senha|credential|auth[-_ ]?token|api[-_ ]?(?:key|token)|passw(?:or)?d|private[-_ ]?key|bearer|access[-_ ]?(?:key|token)|session[-_ ]?id|chave[-_ ]?privada)/i;
const invalid = () => { throw new Error('Entrada recusada'); };

function readLocal(file, seen, remaining) {
  if (file.length > 512 || path.isAbsolute(file) || /^[\\/]/.test(file)
      || /[:?#*<>"|\x00-\x1f]/.test(file) || !/\.css$/i.test(file) || suspicious.test(file)) invalid();
  const parts = file.replaceAll('\\', '/').replace(/^\.\//, '').split('/');
  if (parts.length > 32) invalid();
  let location = process.cwd();
  for (const [index, part] of parts.entries()) {
    if (!part || /^\./.test(part) || /[. ]$/.test(part) || /(?:^|\.)env(?:\.|$)/i.test(part)
        || /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(part)) invalid();
    location = path.join(location, part);
    const stat = fs.lstatSync(location);
    if (stat.isSymbolicLink() || (index < parts.length - 1 && !stat.isDirectory())) invalid();
  }
  const before = fs.lstatSync(location, { bigint: true });
  if (!before.isFile() || before.nlink !== 1n || before.size > Math.min(MAX, remaining)) invalid();
  const id = String(before.dev) + '/' + String(before.ino);
  if (seen.has(id)) invalid();
  seen.add(id);
  const fd = fs.openSync(location, O_RDONLY | (O_NOFOLLOW || 0) | (O_NONBLOCK || 0));
  try {
    const after = fs.fstatSync(fd, { bigint: true });
    if (!after.isFile() || before.dev !== after.dev || before.ino !== after.ino
        || before.size !== after.size || after.nlink !== 1n) invalid();
    const size = Number(after.size);
    const bytes = Buffer.alloc(size + 1);
    let n = 0;
    while (n <= size) {
      const count = fs.readSync(fd, bytes, n, bytes.length - n, n);
      if (!count) break;
      n += count;
    }
    if (n !== size || bytes.subarray(0, size).includes(0)) invalid();
    return { css: new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size)), size };
  } finally {
    fs.closeSync(fd);
  }
}

function theme(header, inherited) {
  if (header.length > 4096) return inherited;
  const context = header.toLowerCase();
  const modes = new Set();
  for (const match of context.matchAll(/(?:prefers-color-scheme\s*:\s*|(?:data-)?theme\s*=\s*["']?|\.)(light|dark)\b/g)) {
    modes.add(match[1]);
  }
  if (modes.size === 2) return 'misto';
  return modes.has('dark') ? 'escuro' : modes.has('light') ? 'claro' : inherited;
}

// Só emita rótulos pré-definidos, nunca seletores ou nomes brutos de variáveis.
const roles = [
  ['texto', /^color$|(?:^|[-_])(?:foreground|text|ink|texto|tinta|fg)(?:[-_]|$)/],
  ['borda', /(?:^|[-_])(?:border|line|outline|divider|borda)/],
  ['marca', /(?:^|[-_])(?:primary|brand|marca|principal)(?:[-_]|$)/],
  ['acento', /(?:^|[-_])(?:accent|secondary|acento|destaque)(?:[-_]|$)/],
  ['fundo', /(?:^|[-_])(?:bg|background|surface|canvas|paper|papel|fundo|card)(?:[-_]|$)/],
  ['estado', /(?:^|[-_])(?:success|danger|error|warning|alert|info)(?:[-_]|$)/],
  ['ilustração', /^(fill|stroke)$/]
];

function colorRole(name) {
  if (name.startsWith('--')) {
    if (!/^--[a-z][a-z0-9_-]{0,78}$/.test(name)) return null;
  } else if (!/^(?:(?:background|outline)(?:-color)?|fill|stroke|color|border-color|accent-color)$/.test(name)) {
    return null;
  }
  return roles.find(([, pattern]) => pattern.test(name))?.[0] || 'outros';
}

function record(table, key, role, file) {
  if (!table.has(key)) {
    if (table.size >= 4096) invalid();
    table.set(key, { ocorrencias: 0, papeis: new Set(), arquivos: new Set() });
  }
  const item = table.get(key);
  item.ocorrencias++;
  item.papeis.add(role);
  item.arquivos.add(file);
}

// Título e corpo também podem guardar texto editorial. Exija uma lista tipográfica
// com família genérica no fim antes de interpretar esses nomes ambíguos.
const shorthandFamily = /^--(?:titulo|corpo|title|body|heading|display)$/;
function fontRole(name, value) {
  if (shorthandFamily.test(name)) {
    if (!/,\s*(?:serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-(?:sans-serif|serif|monospace|rounded))$/i.test(value)) return null;
  } else if (name !== 'font-family') {
    if (!/^--(?:font|typeface|fonte)(?:[-_]|$)/.test(name)) return null;
    if (/(?:^|[-_])(?:size|weight|style|stretch|variant|peso|tamanho|estilo)(?:[-_]|$)/.test(name)) return null;
  }
  return /display|title|heading|titulo/.test(name) ? 'título'
    : /body|corpo/.test(name) ? 'corpo' : 'família';
}

function declaration(fragment, scope, file) {
  if (fragment.length > 1024 || suspicious.test(fragment)) return;
  const prop = fragment.match(/^\s*([a-zA-Z-][a-zA-Z0-9_-]{0,80})\s*:\s*([\s\S]*)$/);
  if (!prop) return;
  const name = prop[1].toLowerCase();
  const value = prop[2].replace(/!\s*important\s*$/i, '').trim();
  if (/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(value)) {
    const role = colorRole(name);
    const hex = value.toUpperCase();
    if (role) record(scope.colors, hex.length === 4 ? hex.replace(/[\dA-F]/g, '$&$&') : hex, role, file);
    return;
  }
  if (!value || /[(){}:;@/\\=<>%$#]/.test(value)) return;
  const role = fontRole(name, value);
  if (!role) return;
  const list = value.split(',');
  const valid = list.slice(0, 10).map(raw => raw.trim().replace(/^(['"])(.*)\1$/, '$2').replace(/\s+/g, ' '))
    .filter(word => word.length <= 58 && /^-?[\p{L}][\p{L}\d -]*$/u.test(word)
      && !/\d{4}|[\p{L}\d]{24}/u.test(word)
      && !/^(?:initial|inherit|unset|revert|revert-layer|null|token|password)$/i.test(word));
  if (shorthandFamily.test(name) && valid.length !== list.length) return;
  for (const word of valid) record(scope.fonts, word, role, file);
}

// Balizas simples preservam o contexto das chaves sem executar ou resolver importações.
function scan(css, file, scopes) {
  const stack = ['base'];
  let start = 0, depth = 0, quote = '';
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === '\\') { i++; continue; }
    if (quote) {
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end < 0) invalid();
      i = end + 1;
      continue;
    }
    if (ch === '(') { depth++; continue; }
    if (ch === ')') { if (--depth < 0) invalid(); continue; }
    if (depth || !'{};'.includes(ch)) continue;
    const part = css.slice(start, i).replace(/\/\*[\s\S]*?\*\//g, ' ').trim();
    start = i + 1;
    if (ch === '{') {
      if (stack.length > 64) invalid();
      stack.push(theme(part, stack.at(-1)));
    } else {
      if (stack.length > 1) declaration(part, scopes.get(stack.at(-1)), file);
      if (ch === '}') {
        if (stack.length === 1) invalid();
        stack.pop();
      }
    }
  }
  if (quote || depth || stack.length !== 1) invalid();
}

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16) / 255)
    .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function rank(table, field) {
  return Array.from(table, ([key, row]) => ({
    [field]: key, ocorrencias: row.ocorrencias,
    papeis: [...row.papeis], arquivos: [...row.arquivos],
  })).sort((a, b) => b.ocorrencias - a.ocorrencias).slice(0, 16);
}

function summarize([tema, scope]) {
  const cores = rank(scope.colors, 'hex');
  const fontes = rank(scope.fonts, 'familia');
  const sample = cores.slice(0, 8).map(({ hex }) => ({ hex, l: luminance(hex) }))
    .sort((a, b) => b.l - a.l);
  const pairs = [];
  for (const [i, a] of sample.entries()) {
    for (const b of sample.slice(i + 1)) {
      const ratio = (a.l + 0.05) / (b.l + 0.05);
      pairs.push({ clara: a.hex, escura: b.hex, razao: Math.floor(ratio * 10000) / 10000,
        minimo45: ratio >= 4.5, minimo3: ratio >= 3 });
    }
  }
  return { tema, cores, fontes, contrastes: pairs.sort((a, b) => b.razao - a.razao).slice(0, 6) };
}

try {
  const files = process.argv.slice(2);
  if (!files.length || files.length > 12) invalid();
  const scopes = new Map(['base', 'claro', 'escuro', 'misto']
    .map(k => [k, { colors: new Map(), fonts: new Map() }]));
  const seen = new Set();
  let remaining = 4 * 1024 * 1024;
  files.forEach((file, i) => {
    const { css, size } = readLocal(file, seen, remaining);
    remaining -= size;
    scan(css, i + 1, scopes);
  });
  const temas = [...scopes].map(summarize).filter(row => row.cores.length || row.fontes.length);
  console.log(JSON.stringify({
    versao: 1, arquivos: files.length, temas,
    limites: [
      'As referências de arquivos começam em 1 e seguem a ordem da entrada.',
      'Contagem de declarações literais. A cascata, o uso real e a identidade exigem inspeção visual.',
      'Amostra de pares hex opacos no mesmo escopo. Verifique texto e fundo na arte final.'
    ]
  }, null, 2));
} catch {
  console.error('Use de 1 a 12 arquivos .css UTF-8 locais, legíveis, distintos e relativos ao diretório atual. Verifique a sintaxe, os nomes, os limites de 2 MiB por arquivo e 4 MiB no total e a ausência de links.');
  process.exitCode = 1;
}
