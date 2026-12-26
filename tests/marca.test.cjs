'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const script = path.resolve(__dirname, '../skills/pulso-criativo/scripts/marca.cjs');
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pulso-css-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  function save(name, body) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
    return file;
  }
  function run(...files) {
    const res = spawnSync(process.execPath, [script, ...files], {
      cwd: dir, encoding: 'utf8', timeout: 5000,
    });
    assert.ifError(res.error);
    return res;
  }
  function read(...files) {
    const res = run(...files);
    assert.equal(res.status, 0, res.stderr);
    assert.equal(res.stderr, '');
    return JSON.parse(res.stdout);
  }
  function reject(...files) {
    const res = run(...files);
    assert.equal(res.status, 1);
    assert.equal(res.stdout, '');
    assert.ok(res.stderr.startsWith('Use de 1 a 12'));
    assert.ok(!res.stderr.includes(dir));
  }
  return { dir, save, read, run, reject };
}

test('CSS local, contagem, fonte, papéis, temas e proveniência sem copiar caminhos', t => {
  const f = fixture(t);
  const a = f.save('estilos/café.css', [
    '/* #101010 */ #abc { color: #bCd }',
    ':root { --color-brand: #BbCCdd; --font-title: "Café do Sul", serif; }',
    '.dark { --bg: #202020; --fg: #eee }',
    '[data-theme="light"] { --text: #222; background-color: #fafafa }',
    '@media(prefers-color-scheme:dark) { p { border-color: #EEE!important } }',
  ].join('\n'));
  f.save('corpo.css', 'p { font-family: serif; color: #BCD; color: var(--cor) }');
  const before = fs.readFileSync(a);
  const data = f.read('./estilos/café.css', 'corpo.css');
  assert.deepEqual(data.temas.map(x => x.tema), ['base', 'claro', 'escuro']);
  const [base, light, dark] = data.temas;
  assert.equal(data.arquivos, 2);
  assert.deepEqual(base.cores, [
    { hex:'#BBCCDD', ocorrencias:3, papeis:['texto','marca'], arquivos:[1,2] },
  ]);
  assert.deepEqual(base.fontes.map(x => [x.familia, x.ocorrencias]), [['serif', 2], ['Café do Sul', 1]]);
  assert.equal(base.fontes[1].papeis[0], 'título');
  assert.deepEqual(dark.cores[0].papeis, ['texto', 'borda']);
  assert.equal(light.contrastes[0].clara, '#FAFAFA');
  assert.equal(dark.contrastes[0].escura, '#202020');
  assert.ok(!JSON.stringify(data).includes('café.css'));
  assert.deepEqual(fs.readFileSync(a), before);
  assert.equal(fs.readdirSync(f.dir).length, 2);
});

test('atribui papel a tinta, papel e listas de fontes de título e corpo em português', t => {
  const f = fixture(t);
  f.save('tema.css', [
    ':root{--papel:#f1efda;--tinta:#112c1d;--musgo:#468352;--semente:#ee733c;',
    '--titulo:Georgia, serif;--corpo:Arial, sans-serif}',
    'h1{font-family:var(--titulo)}body{font-family:var(--corpo);background:var(--papel);color:var(--tinta)}',
    '.dark{--cor-papel:#111;--cor-tinta:#eee;--titulo:"Noto Serif",serif!important}',
  ].join('\n'));
  const [base, dark] = f.read('tema.css').temas;
  assert.deepEqual(base.cores.map(c => [c.hex, c.papeis]), [
    ['#F1EFDA', ['fundo']], ['#112C1D', ['texto']], ['#468352', ['outros']], ['#EE733C', ['outros']],
  ]);
  assert.deepEqual(base.fontes.map(x => [x.familia, x.papeis, x.ocorrencias]), [
    ['Georgia', ['título'], 1], ['serif', ['título'], 1],
    ['Arial', ['corpo'], 1], ['sans-serif', ['corpo'], 1],
  ]);
  assert.equal(dark.tema, 'escuro');
  assert.deepEqual(dark.cores.map(c => c.papeis), [['fundo'], ['texto']]);
  assert.deepEqual(dark.fontes[0], { familia:'Noto Serif', papeis:['título'], arquivos:[1], ocorrencias:1 });
});

test('não interpreta campos editoriais, contatos ou estilos como famílias', t => {
  const f = fixture(t);
  f.save('publicacao.css', [
    ':root { --titulo: "Texto editorial"; --corpo: "Texto, serif"; --title: Resumo;',
    '--titulo: "exemplo@example.invalid", serif; --corpo: "+00 99999 9999", sans-serif;',
    '--titulo-autor: "Texto privado",serif; --display: grid;',
    '--fonte-peso: bold; --font-style: normal; --font-size: medium; --body: var(--fonte); }',
  ].join('\n'));
  assert.deepEqual(f.read('publicacao.css').temas, []);
});

test('contraste sRGB sólido e avaliação antes de arredondar', t => {
  const f = fixture(t);
  f.save('cinza.css', '.f { color:#fff; --fg:#000; --border:#777; --ink:#767676 }');
  const list = f.read('cinza.css').temas[0].contrastes;
  assert.deepEqual(list[0], {
    clara:'#FFFFFF', escura:'#000000', razao:21, minimo45:true, minimo3:true,
  });
  const gray = list.find(x => x.clara === '#FFFFFF' && x.escura === '#777777');
  assert.equal(gray.razao, 4.478);
  assert.equal(gray.minimo45, false);
  assert.equal(gray.minimo3, true);
  assert.equal(list.find(x => x.clara === '#FFFFFF' && x.escura === '#767676').minimo45, true);
  f.save('limiar.css', 'p { color: #d34620; background: #fff }');
  const pair = f.read('limiar.css').temas[0].contrastes[0];
  assert.equal(pair.razao, 4.4999);
  assert.equal(pair.minimo45, false); // 4,4999705… antes de formatar
});

test('ignora comentários, conteúdo, imports, URLs, alfa, funções e nomes sensíveis', t => {
  const f = fixture(t);
  f.save('ignorado.css', 'p{ color: #f00 }');
  f.save('teste.css', [
    '@import "./ignorado.css";',
    '/* x { --text: #ff0 } */',
    'a { content:"; color:#abc;"; background:url(data:text/abc;color:#123;); }',
    'b { background:linear-gradient(#fff,#000); fill: #fff0; stroke: #125678ee; }',
    'c { font-family: "Bearer exemplo"; --brand:var(--x,#777); --api-key: #abc; }',
    'd { --font-private-key: "Segredo"; font-family: url(exemplo); }',
  ].join('\n'));
  assert.deepEqual(f.read('teste.css').temas, []);
});

test('recusa arquivos e caminhos fora do contrato sem saída parcial', t => {
  const f = fixture(t);
  const file = f.save('normal.css', 'p{color:#abc}');
  for (const name of ['.env.css','segredo.css','conf.env.css','fotos.txt','pasta.css/foo.css']) {
    f.save(name, 'p{color:#abc}');
  }
  f.reject();
  for (const name of [file, '../normal.css', '/etc/teste.css', 'https://example.invalid/ex.css',
    '\\\\rede\\teste.css', 'C:\\dir\\normal.css', '*.css', '.env.css', 'conf.env.css', 'segredo.css',
    'fotos.txt','pasta.css','faltando.css', './normal.css']) {
    f.reject('normal.css', name);
  }
  f.save('binario.css', Buffer.from([0xc3, 0x28]));
  f.reject('binario.css');
  f.save('zero.css', Buffer.alloc(6));
  f.reject('zero.css');
  f.save('quebrado.css', 'a { color:#222; /*');
  f.reject('quebrado.css');
});

test('recusa links de arquivo, pasta e cópia física ligada', t => {
  const f = fixture(t);
  const file = f.save('pasta/cores.css', 'h1{color:#fee}');
  const symlink = path.join(f.dir, 'estilos.css');
  try {
    fs.symlinkSync(file, symlink, 'file');
  } catch (e) {
    if (e.code === 'EPERM' && process.platform === 'win32') {
      t.skip('Criação de links simbólicos indisponível nesta conta');
      return;
    }
    throw e;
  }
  fs.symlinkSync(path.dirname(file), path.join(f.dir, 'link'), 'dir');
  f.reject('estilos.css');
  f.reject('link/cores.css');
  fs.linkSync(file, path.join(f.dir, 'outro.css'));
  f.reject('outro.css');
});

test('limita arquivos, profundidade e volume de leitura', t => {
  const f = fixture(t);
  f.save('grande.css', Buffer.alloc(2 * 1024 * 1024 + 1, 32));
  f.reject('grande.css');
  const group = Array.from({ length: 13 }, (_, i) => i + '.css');
  for (const key of group) f.save(key, Buffer.alloc(350000, 32));
  f.reject(...group);
  f.save('a.css', Buffer.alloc(2 * 1024 * 1024, 32));
  f.save('b.css', Buffer.alloc(2 * 1024 * 1024, 32));
  f.reject('a.css', 'b.css', '0.css');
  f.save('nested.css', '.a{'.repeat(65) + '}'.repeat(65));
  f.reject('nested.css');
});
