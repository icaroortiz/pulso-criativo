'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const base=path.resolve(__dirname,'../skills/pulso-criativo/scripts');
const {decodeSample,wave,types}=require(path.join(base,'efeitos.cjs'));
const {read,validate}=require(path.join(base,'projeto.cjs'));
const sample={type:'sample',sample:'tap',gain:.5,at:.125};
const project={id:'aurora',title:'Rascunho',brand:{name:'Teste',colors:['#123456','#abcdef']},
  format:'reel',width:1080,height:1920,caption:'Prévia',duration:1,fps:30,cover:.5,
  chapters:[{at:0,label:'Teste'}],sfx:[sample],sampleFiles:{tap:'tap.wav'}};

// Fixture binária criada do zero, com bloco extra de comprimento ímpar.
function pcm(rate=48000,channels=1){
  const b=Buffer.alloc(56+rate*channels*2/10);
  b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);
  b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(channels,22);
  b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*channels*2,28);
  b.writeUInt16LE(channels*2,32);b.writeUInt16LE(16,34);
  b.write('JUNK',36);b.writeUInt32LE(3,40);b.write('abc',44);
  b.write('data',48);b.writeUInt32LE(b.length-56,52);
  b.writeInt16LE(24000,56);
  if(channels===2)b.writeInt16LE(-8000,58);
  return b;
}
function setup(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'pulso-sfx-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const dir=path.join(root,'src');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir,'cena.js'),'function draw(){}');
  fs.writeFileSync(path.join(dir,'projeto.json'),JSON.stringify(project));
  const fx=path.join(dir,'tap.wav');
  return {root,dir,fx};
}

test('o catálogo sintético continua idêntico byte a byte',()=>{
  const b=wave(2,types.map((type,i)=>({at:i/5,type,gain:.64})));
  assert.equal(createHash('sha256').update(b).digest('hex'),'b0d8233681ca1fc67dd7b5bdff5fadc4c4fff202f9da8d2969d1eb07d5b074df');
});
test('PCM mono e estéreo convertem a taxa, mantêm o começo e respeitam o ganho',()=>{
  for(const hz of [44100,48000])for(const channels of [1,2]){
    const s=decodeSample(pcm(hz,channels));
    assert.equal(s.length,4800);
    const mix=wave(1,[sample],new Map([['tap',s]]));
    const i=44+6000*2,peak=channels===1?12000:4000;
    assert.ok(mix.subarray(44,i).every(v=>v===0));
    assert.equal(mix.readInt16LE(i),peak);
    assert.equal(mix.readInt16LE(i+2),Math.round((1-hz/48000)*peak));
    assert.ok(mix.subarray(i+4).every(v=>v===0));
  }
});
test('sobreposição com foley contém o pico e encerra amostras truncadas em zero',()=>{
  const s=decodeSample(pcm()).fill(30000);
  const w=wave(1,[sample,sample,sample,{...sample,at:.97},{type:'click',gain:.8,at:.16}],new Map([['tap',s]]));
  assert.equal(w.readInt16LE(w.length-2),0);
  assert.ok(w.readInt16LE(44+6000*2)>10000);
  assert.notEqual(w.readInt16LE(44+6000*2),w.readInt16LE(44+7800*2));
});
test('preview incorpora a mistura e copia só os WAV usados. --silent exclui a fonte de áudio',t=>{
  const {root,dir,fx}=setup(t);
  fs.writeFileSync(fx,pcm(44100,2));
  const data=read(dir).audio;
  for(const silent of [true,false]){
    const out=path.join(root,silent?'silent':'audible');
    execFileSync(process.execPath,[path.join(base,'pulso.cjs'),'preview',dir,out,...(silent?['--silent']:[])]);
    const html=fs.readFileSync(path.join(out,'index.html'),'utf8'),copy=read(path.join(out,'editavel'));
    assert.equal(html.includes(data.toString('base64')),!silent);
    assert.equal(fs.existsSync(path.join(out,'editavel','tap.wav')),!silent);
    assert.equal(fs.existsSync(path.join(out,'efeitos.wav')),!silent);
    assert.deepEqual(copy.p.sampleFiles,silent?undefined:project.sampleFiles);
    assert.deepEqual(copy.audio,silent?null:data);
    if(!silent)assert.deepEqual(fs.readFileSync(path.join(out,'efeitos.wav')),data);
  }
});
test('falha com declaração inconsistente, travessia ou formato sem vídeo',()=>{
  for(const change of [
    {sampleFiles:undefined},{sampleFiles:null},{sampleFiles:['tap.wav']},{sampleFiles:{tap:'../tap.wav'}},
    {sampleFiles:{tap:'https://example.test/tap.wav'}},{sampleFiles:{tap:'tap.mp3'}},{sampleFiles:{tap:'tap.wav',other:'other.wav'}},
    {sampleFiles:{constructor:'x.wav'}},{sfx:[{...sample,sample:'other'}]},{sfx:[{...sample,type:'click'}]},
    {format:'post',sfx:undefined}
  ])assert.throws(()=>validate({...project,...change}));
});
test('recusa link simbólico para um efeito fora da peça',t=>{
  const {root,dir,fx}=setup(t);
  fs.writeFileSync(path.join(root,'outside.wav'),pcm());
  try{fs.symlinkSync('../outside.wav',fx)}
  catch(e){if(e.code==='EPERM')return t.skip('Links indisponíveis');throw e}
  assert.throws(()=>read(dir),/link/);
});
test('recusa arquivo faltante, excesso de tamanho e WAV truncado ou adulterado',t=>{
  const {root,dir,fx}=setup(t);
  assert.throws(()=>read(dir),/tap.wav.+encontrado/);
  fs.writeFileSync(fx,Buffer.alloc(8*1024*1024+1));
  assert.throws(()=>read(dir),/tamanho/);
  for(const at of [0,4,8,12,16,20,22,24,28,32,34,40,48,52]){
    const b=pcm();b[at]=255;
    fs.writeFileSync(fx,b);
    assert.throws(()=>read(dir),/WAV inválido/);
  }
  fs.writeFileSync(fx,pcm().subarray(0,68));
  assert.throws(()=>read(dir),/WAV inválido/);
});
