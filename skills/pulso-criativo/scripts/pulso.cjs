#!/usr/bin/env node
'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {spawn,spawnSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const {ok,isVideo,read}=require('./projeto.cjs');
const library=require('./modelos.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const help=[
  'Pulso Criativo · Node 20+',
  'node pulso.cjs modelos',
  'node pulso.cjs recomendar "objetivo do vídeo"',
  'node pulso.cjs galeria SAIDA',
  'node pulso.cjs init MODELO PROJETO [--marca perfil.json]',
  'node pulso.cjs guardar NOME[@VERSAO] PROJETO',
  'node pulso.cjs check PROJETO [--post] [--silent]',
  'node pulso.cjs preview PROJETO SAIDA [--post] [--silent]',
  'node pulso.cjs render PROJETO SAIDA [--post] [--silent]',
  'Revisar cena.js antes de abrir ou renderizar. Use um destino novo fora do projeto.'
].join('\n');
function pageSource(job){
  const get=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replace(/\r\n?/g,'\n');
  const js=[job.scene.replace(/\r\n?/g,'\n'),get('player.js')];
  ok(js.every(s=>!/<\/script/i.test(s)),'Remova a sequência de fechamento de script dos fontes.');
  const hashes=js.map(s=>"'sha256-"+crypto.createHash('sha256').update(s).digest('base64')+"'").join(' ');
  const payload=JSON.stringify({p:job.p,media:job.media,fonts:job.fonts,
    audio:job.audio?'data:audio/wav;base64,'+job.audio.toString('base64'):null}).replace(/</g,'\\u003c');
  const values={HASH:hashes,DATA:payload,SCENE:js[0],PLAYER:js[1]};
  return get('player.html').replace(/__(HASH|DATA|SCENE|PLAYER)__/g,(_,k)=>values[k]);
}
function save(dir,name,data){fs.writeFileSync(path.join(dir,name),data,{flag:'wx'})}
function writeSource(target,job){
  for(const [k,b] of job.files)save(target,k,k==='projeto.json'?JSON.stringify(job.p,null,2)+'\n':b);
}
function run(bin,args){
  const result=spawnSync(bin,args,{encoding:'utf8',timeout:120000,windowsHide:true});
  if(result.error?.code==='ENOENT')throw Error(bin+' ausente no PATH. Use preview ou configure o executável.');
  ok(result.status===0,bin+' falhou. '+(result.stderr||result.error?.message||'').slice(-550));
  return result.stdout;
}
async function record(page,p,dir,count){
  const destination=path.join(dir,'video-sem-som.mp4');
  const proc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-n','-f','image2pipe',
    '-framerate',String(p.fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264',
    '-pix_fmt','yuv420p','-preset','veryfast','-crf','16','-movflags','+faststart',destination],
    {stdio:['pipe','ignore','pipe'],windowsHide:true});
  let log='',failed;
  proc.stderr.on('data',d=>{log=(log+d).slice(-400)});
  proc.stdin.on('error',e=>{failed=e});
  const done=new Promise(resolve=>{proc.once('error',e=>{failed=e;resolve(-1)});proc.once('close',resolve)});
  let prior,repeat=0,longest=0;
  try{
    for(let i=0;i<count;i++){
      const buf=await getFrame(page,i);
      if(i===Math.min(count-1,Math.round(p.cover*p.fps)))save(dir,'capa.png',buf);
      const digest=sha(buf);
      if(prior===digest)repeat++;else repeat=0;
      longest=Math.max(repeat,longest);prior=digest;
      if(failed)throw Error(log||failed.message);
      await new Promise((resolve,reject)=>proc.stdin.write(buf,e=>e?reject(e):resolve()));
    }
    proc.stdin.end();
    ok(await done===0,'O codificador falhou. '+log);
  }catch(e){proc.kill();await done;throw e}
  ok(longest<count-1,'O projeto de vídeo gerou um único quadro repetido.');
  const out=path.join(dir,'video.mp4');
  if(p.sfx?.length){
    run('ffmpeg',['-v','error','-nostdin','-n','-i',destination,'-i',path.join(dir,'efeitos.wav'),
      '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',out]);
  }else fs.renameSync(destination,out);
  const probe=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',out])).streams;
  const v=probe.find(s=>s.codec_type==='video'),a=probe.filter(s=>s.codec_type==='audio');
  ok(v?.codec_name==='h264' && v.pix_fmt==='yuv420p' && Number(v.nb_frames)===count && v.width===p.width && v.height===p.height &&
    Math.abs(Number(v.duration)-p.duration)<.002,'MP4 divergente em tamanho, duração ou quadros.');
  ok(p.sfx?.length?(a.length===1 && a[0].codec_name==='aac' && Math.abs(Number(a[0].duration)-p.duration)<.06):!a.length,
     'Faixa de áudio divergente.');
  run('ffmpeg',['-v','error','-xerror','-nostdin','-i',out,'-f','null','-']);
  return {frames:count,codec:v.codec_name,audio:a[0]?.codec_name||null,holdFrames:longest+1};
}
async function getFrame(page,i){
  const url=await page.evaluate(async i=>{
    const a=await window.pronto;a.paint(i);return document.getElementById('art').toDataURL();
  },i);
  return Buffer.from(url.split(',')[1],'base64');
}
function playwright(){
  let loc;
  try{loc=require.resolve('playwright',{paths:[__dirname,process.cwd()]})}
  catch{throw Error('Playwright não encontrado. Use preview ou prepare as dependências do motor em ambiente confiável.')}
  return require(loc);
}
async function render(job,dir){
  const {p}=job, movie=isVideo(p);
  if(movie){run('ffmpeg',['-version']);run('ffprobe',['-version'])}
  const runtime=playwright();
  const browser=await runtime.chromium.launch({headless:true,executablePath:process.env.PULSO_CHROME||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1340,height:888},serviceWorkers:'block',offline:true});
    const url=pathToFileURL(path.join(dir,'index.html')).href;
    await page.route('**/*',r=>r.request().url()===url?r.continue():r.abort());
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url,{timeout:20000});
    const count=await page.evaluate(async()=> (await window.pronto).total);
    const indices=movie?[...new Set([0,count-1,Math.round(p.cover*p.fps),...p.chapters.flatMap((ch,i)=>{
      const end=p.chapters[i+1]?.at??p.duration;
      return [ch.at,(ch.at+end)/2];
    }).map(t=>Math.round(t*p.fps))].map(i=>Math.min(count-1,i)))].sort((a,b)=>a-b):Array.from({length:count},(_,i)=>i);
    const first=await getFrame(page,0);await getFrame(page,count-1);
    ok(first.equals(await getFrame(page,0)),'Rebobinar mudou o quadro inicial. Remova estado acumulado e aleatoriedade sem semente.');
    const jpg=await page.evaluate(async ({indices,movie})=>{
      const {paint}=await window.pronto,art=document.getElementById('art');
      const sheet=document.createElement('canvas'),cols=Math.min(5,indices.length);
      const w=252,h=Math.round(w*art.height/art.width);
      sheet.width=cols*(w+14)+14;sheet.height=Math.ceil(indices.length/cols)*(h+48)+14;
      const g=sheet.getContext('2d');g.fillStyle='#17171a';g.fillRect(0,0,sheet.width,sheet.height);
      g.imageSmoothingQuality='high';g.font='bold 15px monospace';g.fillStyle='#eeeef4';
      indices.forEach((i,j)=>{
        const x=14+j%cols*(w+14),y=14+Math.floor(j/cols)*(h+48);
        paint(i);g.drawImage(art,x,y,w,h);
        g.fillText(movie?'F '+String(i).padStart(4,'0'):String(i+1).padStart(2,'0'),x,y+h+23);
      });
      return sheet.toDataURL('image/jpeg',.94);
    },{indices,movie});
    save(dir,'prova.jpg',Buffer.from(jpg.split(',')[1],'base64'));
    let stats;
    if(movie)stats=await record(page,p,dir,count);
    else{
      const seen=new Set();
      for(let i=0;i<count;i++){
        const png=await getFrame(page,i),digest=sha(png);
        ok(!seen.has(digest),'Duas lâminas idênticas. Confira o índice recebido em draw().');
        seen.add(digest);save(dir,String(i+1).padStart(2,'0')+'.png',png);
      }
      stats={images:count};
    }
    ok(!errors.length,errors[0]);
    return {...stats,browser:browser.version(),sampled:indices,rewind:true};
  }finally{await browser.close()}
}
async function createOutside(rootDir,dest,build){
  const final=path.resolve(dest);
  ok(!fs.existsSync(final),'O destino já existe. Escolha outra versão.');
  function outside(){
    const root=fs.realpathSync(rootDir);
    let cursor=final;
    while(!fs.existsSync(cursor)){
      const up=path.dirname(cursor);
      ok(up!==cursor,'Volume de destino indisponível.');
      cursor=up;
    }
    const real=path.resolve(fs.realpathSync(cursor),path.relative(cursor,final));
    const rel=path.relative(root,real);
    ok(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Use um destino fora da pasta da cena.');
  }
  outside();
  const parent=path.dirname(final);
  fs.mkdirSync(parent,{recursive:true});
  outside();
  const dir=fs.mkdtempSync(path.join(parent,'.pulso-'));
  try{
    await build(dir);
    ok(!fs.existsSync(final),'O destino foi ocupado durante a execução.');
    fs.renameSync(dir,final);console.log('Concluído · '+dest);
  }finally{if(fs.existsSync(dir))fs.rmSync(dir,{recursive:true,force:true})}
}
async function exportProject(job,dir,command) {
  const {p,audio}=job;
  const edit=path.join(dir,'editavel');fs.mkdirSync(edit);
  writeSource(edit,job);
  save(dir,'index.html',pageSource(job));
  save(dir,'legenda.txt',p.caption.trim()+'\n');
  if(audio)save(dir,'efeitos.wav',audio);
  const details=command==='render'?await render(job,dir):{};
  const files={};
  for(const file of fs.readdirSync(dir).sort())if(fs.statSync(path.join(dir,file)).isFile())files[file]=sha(fs.readFileSync(path.join(dir,file)));
  save(dir,'relatorio.json',JSON.stringify({id:p.id,format:p.format,width:p.width,height:p.height,
    mode:command,effects:p.sfx?.length??0,...details,sha256:files},null,2)+'\n');
}
function gallery(dir) {
  // A vitrine distribuível contém exclusivamente os exemplos de fábrica.
  save(dir,'index.html',fs.readFileSync(path.join(library.assets,'galeria.html')));
  for (const id of library.bundled) {
    const sub=path.join(dir,id),file=id+'.jpg';
    fs.mkdirSync(sub);
    save(dir,file,fs.readFileSync(path.join(library.assets,'modelos',file)));
    const job=read(library.locate(id));
    save(sub,'index.html',pageSource(job));
    const edit=path.join(sub,'editavel');fs.mkdirSync(edit);
    writeSource(edit,job);
  }
}
async function main(argv){
  if(!argv.length||argv.includes('--help'))return console.log(help);
  const [verb,key,folder,flag,profile]=argv;
  if(verb==='modelos' && argv.length===1)return console.log(library.list());
  if(verb==='recomendar' && argv.length===2)return console.log(library.recommend(key));
  if(verb==='galeria' && argv.length===2)return createOutside(library.assets,key,gallery);
  if(verb==='guardar' && argv.length===3){
    const job=read(folder);
    return createOutside(job.root,library.destination(key,job.root),dir=>writeSource(dir,job));
  }
  if(verb==='init'){
    ok(argv.length===3 || (argv.length===5 && flag==='--marca'),help);
    const job=read(library.locate(key));
    if(profile!==undefined)library.adapt(job.p,profile);
    return createOutside(job.root,folder,dir=>writeSource(dir,job));
  }
  const options={silent:argv.includes('--silent'),post:argv.includes('--post')};
  const args=argv.filter(x=>!['--silent','--post'].includes(x));
  const [command,source,dest]=args;
  ok(['render','check','preview'].includes(command)&&args.length===(command==='check'?2:3),help);
  const job=read(source,options);
  if(command==='check')return console.log('Estrutura válida · '+job.p.id+' · '+job.p.format+' · sem executar cena.js');
  return createOutside(job.root,dest,dir=>exportProject(job,dir,command));
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error('Pulso · '+e.message);process.exitCode=1});
module.exports={pageSource,main};
