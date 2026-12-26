'use strict';

// Conferência local e somente leitura. Não abre o HTML nem executa as cenas.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { read, isVideo } = require('../skills/pulso-criativo/scripts/projeto.cjs');
const { pageSource } = require('../skills/pulso-criativo/scripts/pulso.cjs');

const demos = [
  ['Velo-Reel', 'skills/pulso-criativo/assets/produto'],
  ['Coare-Carrossel', 'skills/pulso-criativo/assets/editorial'],
  ['Coare-Post', 'skills/pulso-criativo/assets/editorial', { post: true }],
  ['Folhario-Post', 'examples/folhario']
];

function bytes(dir, file) {
  const src = path.join(dir, file);
  const info = fs.lstatSync(src);
  assert.ok(info.isFile() && info.size > 0, file + ' ausente, vazio ou irregular');
  return fs.readFileSync(src);
}

function checkPNG(name, data, p) {
  assert.equal(data.toString('hex', 0, 16), '89504e470d0a1a0a0000000d49484452', name + ' sem assinatura PNG e IHDR');
  assert.equal(data.readUInt32BE(16), p.width, name + ' com largura inesperada');
  assert.equal(data.readUInt32BE(20), p.height, name + ' com altura inesperada');
  assert.equal(data.subarray(-12).toString('hex'), '0000000049454e44ae426082', name + ' sem IEND');
}

function checkVideo(dir, name, p, sound) {
  const data = execFileSync('ffprobe', [
    '-v', 'error', '-protocol_whitelist', 'file', '-f', 'mov', '-show_streams',
    '-show_format', '-of', 'json', path.join(dir, name)
  ], { encoding: 'utf8', timeout: 30000, windowsHide: true });
  const { format, streams } = JSON.parse(data);
  assert.equal(streams.length, sound ? 2 : 1, name + ' com número incorreto de faixas');
  const video = streams.find(s => s.codec_type === 'video');
  assert.equal(video?.codec_name, 'h264', name + ' sem vídeo H.264');
  assert.equal(video.pix_fmt, 'yuv420p');
  assert.equal(video.width, p.width);
  assert.equal(video.height, p.height);
  assert.equal(Number(video.nb_frames), Math.round(p.duration * p.fps));
  const [n, d] = video.avg_frame_rate.split('/').map(Number);
  assert.equal(n / d, p.fps, name + ' com taxa de quadros divergente');
  assert.ok(Math.abs(video.duration - p.duration) < 0.002, name + ' com duração de vídeo divergente');
  assert.ok(Math.abs(format.duration - p.duration) < 0.06, name + ' com duração total divergente');
  if (sound) {
    const audio = streams.find(s => s.codec_type === 'audio');
    assert.equal(audio?.codec_name, 'aac', name + ' sem faixa AAC');
    assert.ok(Math.abs(audio.duration - p.duration) < 0.06, name + ' com duração de áudio divergente');
  }
}

function verify(dir, source, options) {
  const job = read(path.resolve(__dirname, '..', source), options);
  const { p } = job;
  assert.ok(fs.lstatSync(dir).isDirectory(), 'Pasta inválida');
  const report = JSON.parse(bytes(dir, 'relatorio.json').toString('utf8'));
  for (const field of ['id', 'format', 'width', 'height']) assert.equal(report[field], p[field], field);
  assert.equal(report.mode, 'render');
  assert.equal(report.effects, p.sfx?.length ?? 0);
  const edit = path.join(dir, 'editavel');
  assert.ok(fs.lstatSync(edit).isDirectory(), 'Pasta editavel inválida');
  for (const [name, src] of job.files) {
    const item = bytes(edit, name);
    if (name === 'projeto.json') assert.deepEqual(JSON.parse(item.toString('utf8')), p, 'Projeto divergente da fonte');
    else assert.ok(item.equals(src), name + ' divergente da fonte');
  }

  const expected = ['index.html', 'legenda.txt', 'prova.jpg'];
  if (isVideo(p)) {
    expected.push('capa.png', 'video.mp4');
    if (job.audio) expected.push('efeitos.wav', 'video-sem-som.mp4');
    assert.equal(report.frames, Math.round(p.duration * p.fps));
    assert.equal(report.codec, 'h264');
    assert.equal(report.audio, job.audio ? 'aac' : null);
  } else {
    const count = p.format === 'post' ? 1 : p.slides.length;
    assert.equal(report.images, count);
    for (let i = 1; i <= count; i++) expected.push(String(i).padStart(2, '0') + '.png');
  }

  // Os caminhos vêm da lista esperada, nunca de uma chave fornecida pelo relatório.
  assert.deepEqual(Object.keys(report.sha256).sort(), expected.sort(), 'Inventário SHA-256 divergente');
  for (const name of expected) {
    const data = bytes(dir, name);
    assert.equal(createHash('sha256').update(data).digest('hex'), report.sha256[name], name + ' com SHA-256 incorreto');
    if (name.endsWith('.png')) checkPNG(name, data, p);
    if (name === 'index.html') assert.ok(data.equals(Buffer.from(pageSource(job))), 'Prévia desatualizada');
    if (name === 'legenda.txt') assert.equal(data.toString('utf8'), p.caption.trim() + '\n', 'Legenda divergente');
    if (name === 'efeitos.wav') assert.ok(data.equals(job.audio), 'Efeitos divergentes da fonte');
    if (name.endsWith('.mp4')) checkVideo(dir, name, p, name === 'video.mp4' && !!job.audio);
  }
  return expected.length;
}

if (process.argv.length !== 3) {
  console.error('Uso: node tests/entrega.cjs /pasta/com/demos');
  process.exitCode = 2;
} else {
  for (const [name, source, options] of demos) {
    try {
      const count = verify(path.resolve(process.argv[2], name), source, options);
      console.log('OK · ' + name + ' · ' + count + ' arquivos conferidos e fontes correspondentes');
    } catch (error) {
      console.error('Falha · ' + name + ' · ' + (error.code === 'ENOENT' && error.syscall === 'spawnSync ffprobe'
        ? 'Instale ffprobe ou inclua-o no PATH.' : error.message));
      process.exitCode = 1;
    }
  }
}
