'use strict';
const fs=require('node:fs'), path=require('node:path'), {types,wave,decodeSample}=require('./efeitos.cjs');
const maxBytes = 32*1024*1024;
function ok(value, message) { if(!value) throw new Error(message); }
const plain = x => !!x && typeof x==='object' && !Array.isArray(x);
const string = x => typeof x==='string' && x.trim().length>0;
const unit = v=> Number.isFinite(v) && v>=0 && v<=1;
const safeName = k=> typeof k==='string' && /^[A-Za-z][A-Za-z0-9_-]{0,62}$/.test(k) && !Object.hasOwn(Object.prototype,k);
const formats = ['motion','reel','post','carousel'];
const isVideo=p=>p.format==='motion'||p.format==='reel';
function validate(p){
  ok(plain(p) && safeName(p.id) && string(p.title) && formats.includes(p.format),'Confira id, title e format.');
  ok([p.width,p.height].every(n=>Number.isInteger(n)&&n>=320&&n<=4096&&n%2===0)
    && p.width*p.height<=8_847_360,'Use dimensões pares entre 320 e 4096, até 8,8 megapixels.');
  ok(plain(p.brand) && string(p.brand.name) && Array.isArray(p.brand.colors) && p.brand.colors.length>=2 &&
    p.brand.colors.every(c=>typeof c==='string' && /^#[a-f0-9]{6}$/i.test(c)),'Defina a marca e ao menos duas cores #RRGGBB.');
  ok(string(p.caption),'Inclua a legenda em caption.');
  if(p.safe!==undefined){
    ok(Array.isArray(p.safe) && p.safe.length===4 && p.safe.every(n=>Number.isInteger(n)&&n>=0)
      && p.safe[0]+p.safe[2]<p.height && p.safe[1]+p.safe[3]<p.width,'Margens safe inválidas.');
  }
  if(p.format==='carousel'){
    ok(Array.isArray(p.slides)&&p.slides.length>=2&&p.slides.length<=20&&p.slides.every(sl=>plain(sl)&&string(sl.label)),'Use 2 a 20 lâminas com label.');
  }
  if(isVideo(p)){
    ok([24,25,30,50,60].includes(p.fps) && Number.isFinite(p.duration) && p.duration>=1 && p.duration<=120 &&
       Math.abs(p.fps*p.duration-Math.round(p.fps*p.duration))<1e-7,'Confira fps e duration. Use um número inteiro de quadros em até 120 s.');
    const frames=Math.round(p.duration*p.fps);
    const frame=sec=>Math.round(sec*p.fps);
    const validAt=sec=>Number.isFinite(sec)&&sec>=0&&sec<p.duration;
    ok(validAt(p.cover),'A capa deve ficar dentro da duração.');
    ok(Array.isArray(p.chapters) && p.chapters.length && p.chapters[0]?.at===0 &&
      p.chapters.every((c,i,a)=>plain(c)&&string(c.label)&&validAt(c.at)&&frame(c.at)<frames&&
        (!i||frame(c.at)>frame(a[i-1].at))),'Ordene os capítulos em quadros distintos e comece em 0.');
    const sounds=p.sfx??[], samples=p.sampleFiles===undefined?{}:p.sampleFiles;
    ok(plain(samples)&&Object.entries(samples).every(([name,file])=>safeName(name)&&typeof file==='string'&&/^[\w-]{1,100}\.wav$/.test(file)),
      'sampleFiles exige chaves simples e arquivos .wav na pasta do projeto.');
    ok(Array.isArray(sounds) && sounds.length<=400 && sounds.every(c=>plain(c)&&validAt(c.at)&&(types.includes(c.type)||c.type==='sample')
      && unit(c.gain) && c.gain>0 && p.duration-c.at>=.015),'Efeito, volume ou instante inválido.');
    const used=new Set();
    for(const cue of sounds){
      if(cue.type==='sample'){
        ok(safeName(cue.sample)&&Object.hasOwn(samples,cue.sample),'Efeito sem WAV correspondente em sampleFiles.');
        used.add(cue.sample);
      }else ok(cue.sample===undefined,'Use type sample para um efeito WAV.');
    }
    ok(used.size===Object.keys(samples).length,'Remova os arquivos de sampleFiles que não aparecem em sfx.');
    const hot=p.hotspots??[];
    ok(Array.isArray(hot)&&hot.length<=32&&hot.every(h=>plain(h)&&string(h.label)&&validAt(h.from)&&Number.isFinite(h.to)&&
      h.to>h.from&&h.to<=p.duration&&validAt(h.seek)&&[h.x,h.y,h.w,h.h].every(unit)&&h.w>0&&h.h>0&&
      h.x+h.w<=1&&h.y+h.h<=1&&Math.ceil(h.from*p.fps)/p.fps<h.to&&frame(h.seek)<frames-1)
      &&hot.every((h,i)=>!i||h.from>=hot[i-1].from),'Área clicável inválida. Ordene por início e reserve um quadro para cada ação.');
  } else ok(p.sfx===undefined && p.sampleFiles===undefined && p.hotspots===undefined,'Áudio e áreas clicáveis exigem vídeo.');
  for(const prop of ['media','fonts'])ok(p[prop]===undefined||plain(p[prop]),prop+' precisa ser um objeto.');
}
function read(root,options={}){
  root=path.resolve(root);
  ok(fs.lstatSync(root).isDirectory(),'Escolha a pasta real do projeto.');
  const files=new Map();
  let weight=0;
  function take(name,limit=maxBytes){
    ok(typeof name==='string'&&/^[\w-]{1,100}\.[a-z0-9]+$/.test(name),'Use arquivos simples na pasta do projeto, sem caminhos.');
    if(files.has(name))return files.get(name);
    const file=path.join(root,name),st=fs.lstatSync(file);
    ok(st.isFile() && st.size>0 && st.size<=limit && (weight+=st.size)<=maxBytes,'Arquivo inválido, link ou tamanho excedido.');
    const b=fs.readFileSync(file);files.set(name,b);return b;
  }
  const data=take('projeto.json',512*1024);
  const scene=take('cena.js',768*1024).toString('utf8');
  let p;
  try{p=JSON.parse(data.toString('utf8').replace(/^\uFEFF/,''));}catch{throw Error('projeto.json inválido. Revise a sintaxe.')}
  if(options.post){
    ok(p?.format==='carousel' && p.post && string(p.post.label) && string(p.post.caption),'Inclua post.label e post.caption no carrossel.');
    p={...p,format:'post',title:p.post.label,caption:p.post.caption};
  }
  validate(p);
  if(options.silent&&isVideo(p)){p.sfx=[];delete p.sampleFiles}
  const media=Object.create(null),fonts=Object.create(null);
  for(const [name,file] of Object.entries(p.media||{})){
    ok(safeName(name)&&typeof file==='string'&&/\.(png|webp|jpg|jpeg)$/.test(file),'Use uma chave curta e mídia PNG, JPEG ou WebP.');
    const buf=take(file,16*1024*1024);
    const type=file.endsWith('.png')?'png':file.endsWith('.webp')?'webp':'jpeg';
    const valid=type==='png'?buf.subarray(0,8).toString('hex')==='89504e470d0a1a0a':
      type==='webp'?buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP':
      buf.subarray(0,3).toString('hex')==='ffd8ff';
    ok(valid,'A assinatura da mídia não corresponde à extensão.');
    media[name]='data:image/'+type+';base64,'+buf.toString('base64');
  }
  for(const [name,file] of Object.entries(p.fonts||{})){
    ok(safeName(name)&&typeof file==='string'&&file.endsWith('.woff2'),'Use um nome de fonte simples e um arquivo WOFF2.');
    const buf=take(file,4*1024*1024);
    ok(buf.toString('ascii',0,4)==='wOF2','Assinatura WOFF2 ausente.');
    fonts[name]='data:font/woff2;base64,'+buf.toString('base64');
  }
  // Acompanham a cópia editável. Nunca inclua arquivos não declarados.
  if(p.licenses!==undefined){
    ok(Array.isArray(p.licenses)&&p.licenses.length<=16,'Liste no máximo 16 licenças locais.');
    for(const name of p.licenses){
      ok(typeof name==='string' && /^(?:[\w-]+-)?LICENSE\.txt$/.test(name),'Use LICENSE.txt ou Nome-LICENSE.txt.');
      take(name,128*1024);
    }
  }
  const samples=new Map(),decoded=new Map();
  for(const [name,file] of Object.entries(p.sampleFiles||{})){
    if(!decoded.has(file)){
      try {decoded.set(file,decodeSample(take(file,8*1024*1024)))}
      catch(error){throw new Error('Falha no efeito '+file+': '+(error.code==='ENOENT'?'arquivo não encontrado.':error.message))}
    }
    samples.set(name,decoded.get(file));
  }
  const audio=p.sfx?.length?wave(p.duration,p.sfx,samples):null;
  return {p,files,scene,media,fonts,audio,root};
}
module.exports={ok,isVideo,read,validate};
