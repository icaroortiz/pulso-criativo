'use strict';

// Exercita o CLI e os arquivos de saída. Não abre cenas em navegador nem chama FFmpeg.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Script } = require('node:vm');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');

const base = path.resolve(__dirname, '../skills/pulso-criativo/scripts');
const cli = path.join(base, 'pulso.cjs');
const { isVideo, read, validate } = require(path.join(base, 'projeto.cjs'));
const { types, wave } = require(path.join(base, 'efeitos.cjs'));
const sha = (data, encoding = 'hex') => createHash('sha256').update(data).digest(encoding);
const still = {
  id: 'aurora', title: 'Primeira luz', format: 'post', width: 1080, height: 1350,
  brand: { name: 'Aurora', colors: ['#303030', '#FFcC33'] }, caption: 'É manhã.',
};
const cue = { at: .2, type: 'pop', gain: .6 };
const area = { from: 0, to: .6, seek: .8, label: 'Ir ao fim', x: .1, y: .1, w: .2, h: .3 };
const motion = {
  ...still, format: 'motion', duration: 1, fps: 30, cover: .5,
  chapters: [{ at: 0, label: 'Sol' }, { at: .5, label: 'Fim' }],
  safe: [90, 90, 90, 90], hotspots: [area], sfx: [cue],
};
const scene = 'function draw(ctx, p, t) {\r\n ctx.fillRect(0, 0, t, 100);\r\n}\r\n';
const dot = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

function project(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pulso-motor-'));
  t.after(() => fs.rmSync(root, { force: true, recursive: true }));
  const local = name => path.join(root, name);
  const text = name => fs.readFileSync(local(name), 'utf8');
  const json = name => JSON.parse(text(name));
  function write(name, value) {
    fs.mkdirSync(path.dirname(local(name)), { recursive: true });
    fs.writeFileSync(local(name), value);
  }
  function source(p, code = scene) {
    write('fonte/projeto.json', JSON.stringify(p));
    write('fonte/cena.js', code);
  }
  function run(success, ...argv) {
    const r = spawnSync(process.execPath, [cli, ...argv], {
      cwd: root, timeout: 8000, encoding: 'utf8',
    });
    assert.ifError(r.error);
    assert.equal(r.status, success ? 0 : 1, [argv.join(' '), r.stderr].join('\n'));
    if (success) assert.equal(r.stderr, '');
    else assert.ok(r.stderr.trim());
    return r.stdout;
  }
  return { root, local, text, json, source, write, run };
}

function checkPage(html) {
  const match = html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const data = JSON.parse(match[1]);
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m => m[1]);
  assert.equal(scripts.length, 2);
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(policy);
  assert.match(policy[1], /connect-src 'none'/);
  assert.match(policy[1], /default-src 'none'/);
  const scriptPolicy = policy[1].split(';').map(x => x.trim()).find(x => x.startsWith('script-src '));
  assert.deepEqual(scriptPolicy.split(/\s+/).slice(1).sort(),
    scripts.map(src => "'sha256-" + sha(src, 'base64') + "'").sort());
  for (const src of scripts) new Script(src); // Apenas compila para detectar sintaxe inválida.
  return data;
}

test('init e check geram projetos utilizáveis dos dois modelos instalados', t => {
  const f = project(t);
  for (const example of ['produto', 'editorial']) {
    f.run(true, 'init', example, example);
    f.run(true, 'check', example);
    const job = read(f.local(example));
    assert.equal(isVideo(job.p), example === 'produto');
    assert.equal(job.p.format, example === 'produto' ? 'reel' : 'carousel');
    assert.ok(job.files.has('projeto.json') && job.files.has('cena.js'));
    assert.doesNotThrow(() => new Script(job.scene));
  }
  f.run(false, 'init', 'inventado', 'saida');
  f.run(false, 'check', 'produto', '--post');
  f.run(false, 'preview', 'editorial');
  f.run(false, 'check', 'ausente');
  assert.deepEqual(fs.readdirSync(f.root).sort(), ['editorial', 'produto']);
});

test('carrossel e post independente preservam a fonte, a ordem e as legendas', t => {
  const f = project(t);
  f.run(true, 'init', 'editorial', 'fonte');
  const before = f.text('fonte/projeto.json');
  const p = JSON.parse(before);
  f.run(true, 'preview', 'fonte', 'lâminas');
  f.run(true, 'preview', '--post', 'fonte', 'post');
  const carousel = checkPage(f.text('lâminas/index.html'));
  const one = checkPage(f.text('post/index.html'));
  assert.deepEqual(carousel.p.slides, p.slides);
  assert.equal(carousel.p.format, 'carousel');
  assert.equal(one.p.format, 'post');
  assert.equal(one.p.title, p.post.label);
  assert.equal(one.p.caption, p.post.caption);
  for (const [dest, data] of [['lâminas', carousel], ['post', one]]) {
    assert.deepEqual(data.p, f.json(dest + '/editavel/projeto.json'));
    assert.equal(f.text(dest + '/legenda.txt'), data.p.caption.trim() + '\n');
    assert.equal(data.audio, null);
    assert.equal(fs.existsSync(f.local(dest + '/efeitos.wav')), false);
  }
  assert.equal(f.text('fonte/projeto.json'), before);
});

test('check e preview não executam cena e não copiam arquivos alheios à composição', t => {
  const f = project(t);
  const p = { ...still, media:{ foto: 'imagem.png' }, caption: 'Texto </script> com <símbolos> & acentos.' };
  f.source(p, 'throw new Error("A cena não deveria executar agora");\r\n' + scene);
  f.write('fonte/imagem.png', dot);
  f.write('fonte/rascunho.txt', 'Nota fora da pasta final');
  f.run(true, 'check', 'fonte');
  assert.deepEqual(fs.readdirSync(f.root), ['fonte']);
  f.run(true, 'preview', 'fonte', 'saida');
  const html = f.text('saida/index.html');
  const data = checkPage(html);
  assert.deepEqual(data.p, p);
  assert.equal(data.media.foto, 'data:image/png;base64,' + dot.toString('base64'));
  assert.ok(!html.includes('Nota fora da pasta final'));
  assert.deepEqual(fs.readdirSync(f.local('saida/editavel')).sort(), ['cena.js', 'imagem.png', 'projeto.json']);
  assert.deepEqual(fs.readFileSync(f.local('saida/editavel/imagem.png')), dot);
  assert.equal(f.text('fonte/cena.js'), f.text('saida/editavel/cena.js'));
});

test('motion com efeitos e versão silenciosa têm editáveis, áudios e hashes coerentes', t => {
  const f = project(t);
  f.source(motion);
  for (const silent of [false, true]) {
    const dir = silent ? 'mudo' : 'com-efeitos';
    f.run(true, 'preview', 'fonte', dir, ...(silent ? ['--silent'] : []));
    const payload = checkPage(f.text(dir + '/index.html'));
    const report = f.json(dir + '/relatorio.json');
    assert.equal(report.format, 'motion');
    assert.equal(report.mode, 'preview');
    assert.equal(report.effects, silent ? 0 : 1);
    assert.equal(report.frames, undefined);
    assert.equal(fs.existsSync(f.local(dir + '/video.mp4')), false);
    assert.deepEqual(payload.p.hotspots, [area]);
    assert.deepEqual(f.json(dir + '/editavel/projeto.json').sfx, silent ? [] : [cue]);
    const expected = ['index.html', 'legenda.txt'];
    if (!silent) {
      expected.push('efeitos.wav');
      const wav = fs.readFileSync(f.local(dir + '/efeitos.wav'));
      assert.equal(payload.audio, 'data:audio/wav;base64,' + wav.toString('base64'));
      assert.deepEqual(wav, wave(motion.duration, motion.sfx));
    } else {
      assert.equal(payload.audio, null);
      assert.equal(fs.existsSync(f.local(dir + '/efeitos.wav')), false);
    }
    for (const file of expected) {
      assert.equal(report.sha256[file], sha(fs.readFileSync(f.local(dir + '/' + file))));
    }
  }
  assert.deepEqual(f.json('fonte/projeto.json'), motion);
});

test('efeitos curtos ficam nos instantes pedidos, sem som contínuo ou amostras externas', () => {
  const names = ['pop', 'click', 'swipe', 'impact', 'tick', 'drop', 'sparkle'];
  assert.deepEqual(new Set(types), new Set(names));
  const sounds = names.map((type, i) => ({ at: i + .1, type, gain: .8 }));
  const wav = wave(7, sounds);
  assert.deepEqual(wave(7, sounds), wav);
  assert.ok(wave(1, []).subarray(44).every(b => b === 0));
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 16), 'WAVEfmt ');
  assert.equal(wav.readUInt32LE(4), wav.length - 8);
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 48000);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.toString('ascii', 36, 40), 'data');
  assert.equal(wav.readUInt32LE(40), 7 * 48000 * 2);
  assert.equal(wav.length, 44 + 7 * 48000 * 2);
  const waves = new Set();
  for (let i = 0; i < sounds.length; i++) {
    const pcm = wav.subarray(44 + i * 96000, 44 + (i + 1) * 96000);
    assert.ok(pcm.subarray(0, 9600).every(b => !b));
    assert.ok(pcm.subarray(9600, 11520).some(b => b));
    assert.ok(pcm.subarray(48000).every(b => !b));
    waves.add(sha(pcm));
  }
  assert.equal(waves.size, names.length);
  const pile = wave(1, Array.from({ length: 120 }, () => ({ at: .96, type:'swipe', gain:1 })));
  let peak = 0;
  for (let byte = 44; byte < pile.length; byte += 2) peak = Math.max(peak, Math.abs(pile.readInt16LE(byte)));
  assert.ok(peak > 0 && peak < 32767);
  assert.equal(pile.readInt16LE(pile.length - 2), 0);
});

test('dimensões, recorte seguro, marca e identidade da publicação são validados', () => {
  for (const width of [320, 720, 1080, 4096]) {
    assert.doesNotThrow(() => validate({ ...still, width }));
  }
  const invalid = [
    { id:'../caminho' }, { id:'constructor' }, { format:'video' }, { title:'' }, { caption:'   ' },
    { width: 315 }, { width: 321 }, { height: 5000 }, { width: 4096, height: 4096 },
    { width: NaN }, { height: '1350' },
    { safe: [0, 540, 0, 540] }, { safe: [-1, 0, 0, 0] }, { safe: [0, 2] },
    { brand: null }, { brand: { name:'A', colors:['#ff0000'] } },
    { brand: { name:'A', colors:['#ff0000', '#0000'] } },
    { media: [] }, { fonts: 7 }, { sfx:[cue] }, { hotspots:[area] },
  ];
  for (const change of invalid) assert.throws(() => validate({ ...still, ...change }), JSON.stringify(change));
});

test('carrosséis têm de 2 a 20 lâminas identificadas e áudio não se aplica', () => {
  const group = count => ({
    ...still, format: 'carousel', slides: Array.from({ length: count }, (_, i) => ({ label: 'Parte ' + (i+1) })),
  });
  for (const count of [2, 5, 20]) assert.doesNotThrow(() => validate(group(count)));
  for (const count of [0, 1, 21]) assert.throws(() => validate(group(count)));
  for (const bad of [null, 'teste', {}, { label: '   ' }]) {
    assert.throws(() => validate({ ...group(2), slides: [{ label:'Capa' }, bad] }));
  }
  assert.throws(() => validate({ ...group(2), sfx:[cue] }));
});

test('reels e motions exigem quadros inteiros, eventos audíveis e interações contidas', () => {
  for (const format of ['motion', 'reel']) {
    for (const fps of [24,25,30,50,60]) assert.doesNotThrow(() => validate({ ...motion, format, fps }));
  }
  const bad = [
    { duration:0 }, { duration:121 }, { duration:1.01 }, { fps: 0 }, { fps: 29.97 }, { cover: 1 },
    { chapters:[] }, { chapters:[null] }, { chapters:[{ at:.01, label:'Início' }] },
    { chapters:[...motion.chapters, { at:.5, label:'Fim repetido' }] },
    { chapters:[...motion.chapters, { at:.501, label:'Mesmo quadro' }] },
    { chapters:[...motion.chapters, { at:.999, label:'Fora do filme' }] },
    { hotspots:[{...area, from:.61, to:.62}] },
    { hotspots:[{...area, from:.1}, area] },
    { hotspots:[{...area, seek:.999}] },
    { sfx: Array(401).fill(cue) }, { hotspots: Array(33).fill(area) },
    ...[{ type:'music' },{ gain:0 },{ gain:1.1 },{ gain:NaN },{ at:-1 },{ at:.999 }]
      .map(change => ({ sfx:[{ ...cue, ...change }] })),
    ...[{ label: '' },{ w:0 },{ x:.95 },{ y:-1 },{ h:1 },{ seek:1 },{ from:.6 },{ to:2 }]
      .map(change => ({ hotspots:[{ ...area, ...change }] })),
  ];
  for (const change of bad) {
    assert.throws(() => validate({ ...motion, ...change }), { name: 'Error' }, JSON.stringify(change));
  }
});

test('arquivos inválidos, URLs, travessia, formatos enganosos e chaves reservadas são recusados', t => {
  const f = project(t);
  f.write('fora.png', dot);
  f.write('fonte/mesma.png', dot);
  f.write('fonte/falsa.jpg', dot);
  f.write('fonte/falsa.woff2', dot);
  f.write('fonte/grande.png', dot);
  fs.truncateSync(f.local('fonte/grande.png'), 16 * 1024 * 1024 + 1);
  const bad = [
    { media:{ logo:'../fora.png' } }, { media:{ logo:f.local('fora.png') } },
    { media:{ logo:'https://example.invalid/fora.png' } }, { media:{ logo:'falsa.jpg' } },
    { media:{ logo:'inexistente.png' } }, { media:{ logo:'grande.png' } },
    { media:{ constructor:'mesma.png' } }, { media:{ ['__proto__']:'mesma.png' } },
    { fonts:{ Base:'falsa.woff2' } }, { fonts:{ Base:'mesma.png' } },
  ];
  for (const change of bad) {
    f.source({ ...still, ...change });
    assert.throws(() => read(f.local('fonte')), JSON.stringify(change));
  }
  f.source(still, '');
  assert.throws(() => read(f.local('fonte')));
  f.source(still);
  f.write('fonte/projeto.json', '{');
  f.run(false, 'check', 'fonte');
  f.write('fonte/projeto.json', JSON.stringify(still));
  fs.truncateSync(f.local('fonte/projeto.json'), 512 * 1024 + 1);
  assert.throws(() => read(f.local('fonte')));
});

test('sem sobrescrever saídas, sem alterar o original e sem deixar artefatos parciais', t => {
  const f = project(t);
  f.source(still);
  f.write('v1/revisado.txt', 'Aprovado');
  for (const cmd of ['preview', 'init']) f.run(false, cmd, cmd === 'init' ? 'editorial' : 'fonte', 'v1');
  f.run(false, 'preview', 'fonte', 'fonte/subdiretorio/saida');
  f.run(false, 'preview', 'fonte', 'v1/revisado.txt');
  assert.equal(f.text('v1/revisado.txt'), 'Aprovado');
  assert.deepEqual(fs.readdirSync(f.local('fonte')).sort(), ['cena.js','projeto.json']);
  f.source(still, scene + '// Marcador de fim </ScRiPt>');
  f.run(false, 'preview', 'fonte', 'incompleto');
  assert.deepEqual(fs.readdirSync(f.root).sort(), ['fonte','v1']);
});

test('links de mídia e destinos que retornam à origem não alteram o projeto', t => {
  const f = project(t);
  f.source(still);
  f.write('fora.png', dot);
  try {
    fs.symlinkSync(f.local('fonte'), f.local('atalho'), 'dir');
    fs.symlinkSync(f.local('fora.png'), f.local('fonte/link.png'), 'file');
  } catch (e) {
    if (e.code === 'EPERM' && process.platform === 'win32') {
      t.skip('Criação de links simbólicos indisponível nesta conta');
      return;
    }
    throw e;
  }
  f.run(false, 'preview', 'fonte', 'atalho/nova/saida');
  assert.ok(!fs.existsSync(f.local('fonte/nova')));
  assert.throws(() => read(f.local('atalho')));
  f.source({ ...still, media: { logo:'link.png' } });
  assert.throws(() => read(f.local('fonte')));
  assert.deepEqual(fs.readFileSync(f.local('fora.png')), dot);
});
