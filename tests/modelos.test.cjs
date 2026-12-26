'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs'),os=require('node:os'),path=require('node:path');
const cli=path.join(__dirname,'../skills/pulso-criativo/scripts/pulso.cjs');
function client(t){
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'pulso-catalogo-'));
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));
  const local=f=>path.join(cwd,f);
  const text=f=>fs.readFileSync(local(f),'utf8');
  const write=(f,b)=>fs.writeFileSync(local(f),b);
  function run(success,...args){
    const r=spawnSync(process.execPath,[cli,...args],{cwd,timeout:10000,encoding:'utf8'});
    assert.ifError(r.error);
    assert.equal(r.status,success?0:1,args.join(' ')+'\n'+r.stderr);
    return success ? r.stdout : r.stderr;
  }
  return {cwd,local,text,write,run};
}
const brand={name:'Margem',font:'Georgia',colors:['#261C2B','#714557','#FFD056','#FFF6E5','#F77B57']};
const names=['original','historias','nostalgia','tutorial'];

test('recomendação local dá motivo e capa, respeita pedidos explícitos e negativas',t=>{
  const f=client(t);
  for(const [brief,id] of [
    ['uma ação em 13 segundos','original'], ['uma conversa com virada','historias'],
    ['Quero um Reel que lembre a ansiedade de receber um bilhetinho na escola','nostalgia'],
    ['Quero sentir a saudade do colégio. Como usar esse modelo depois?','nostalgia'],
    ['Não quero o modelo Tutorial. Quero nostalgia.','nostalgia'],
    ['um guia paso a paso','tutorial'], ['a step-by-step video','tutorial'],
    ['no modelo Histórias, sobre como fazer um mapa','historias'],
    ['sem ser tutorial, uma história divertida','historias'],
    ['modelo Original, lembra os anos 2000','original']
  ]){
    const lines=f.run(true,'recomendar',brief).trim().split('\n');
    assert.equal(lines[2],'Base · '+id,brief);
    assert(lines[1].length>20);
    const file=lines[3].split(' · ')[1];
    assert.equal(path.basename(file),id+'.jpg');
    assert.equal(fs.readFileSync(file).subarray(0,3).toString('hex'),'ffd8ff');
  }
  assert.deepEqual(fs.readdirSync(f.cwd),[]);
});

test('marca aplicada em cópias, sem arquivos estranhos, sem alterar a base',t=>{
  const f=client(t);
  f.write('marca.json',JSON.stringify({...brand,ignorar:'fora da cena'}));
  for(const id of names){
    f.run(true,'init',id,id,'--marca','marca.json');
    f.run(true,'check',id);
    f.run(true,'init',id,'padrao-'+id);
    const a=JSON.parse(f.text(id+'/projeto.json'));
    const b=JSON.parse(f.text('padrao-'+id+'/projeto.json'));
    assert.deepEqual(a.brand,brand);
    assert.notEqual(b.brand.name,a.brand.name);
    assert.deepEqual({...a,brand:b.brand},b);
    assert.ok(a.hotspots.length && a.sfx.length && a.chapters.length>=5);
    assert.equal(a.width/a.height,9/16);
    assert(!f.text(id+'/projeto.json').includes('fora da cena'));
  }
  f.write('ruim.json',JSON.stringify({...brand,colors:brand.colors.slice(1)}));
  f.run(false,'init','original','erro','--marca','ruim.json');
  assert(!fs.existsSync(f.local('erro')));
});

test('modelo de cliente tem versões, mantém a primeira, não afeta outro projeto nem a vitrine',t=>{
  const f=client(t),other=client(t);
  f.run(true,'init','original','fonte');
  f.write('fonte/cena.js','throw Error("Não executar");\n'+f.text('fonte/cena.js'));
  f.write('fonte/anotacoes.md','excluir');
  f.run(true,'guardar','pedra','fonte');
  assert.deepEqual(fs.readdirSync(f.local('.pulso-criativo/modelos/pedra@1')).sort(),['cena.js','projeto.json']);
  f.run(false,'guardar','pedra','fonte');
  f.run(false,'guardar','pedra@1','fonte');
  f.run(false,'guardar','pedra@3','fonte');
  const p=JSON.parse(f.text('fonte/projeto.json'));
  p.title='Só para a loja do Oeste';
  f.write('fonte/projeto.json',JSON.stringify(p));
  f.run(true,'guardar','pedra@2','fonte');
  assert.match(f.run(true,'modelos'),/pedra@1, pedra@2/);
  assert.match(f.run(true,'recomendar','modelo pedra@1'),/Base · pedra@1/);
  f.run(true,'init','pedra@1','antiga');
  f.run(true,'init','pedra','recente');
  assert.notEqual(JSON.parse(f.text('antiga/projeto.json')).title,p.title);
  assert.equal(JSON.parse(f.text('recente/projeto.json')).title,p.title);
  assert.equal(f.text('recente/cena.js'),f.text('fonte/cena.js'));
  assert(!other.run(true,'modelos').includes('pedra'));
  other.run(false,'init','pedra','vazamento');
  f.run(true,'galeria','ver');
  f.run(false,'galeria','ver');
  assert(!f.text('ver/index.html').includes('pedra'));
  for(const id of names){
    assert(!f.text('ver/'+id+'/index.html').includes(p.title));
    assert.ok(fs.statSync(f.local('ver/'+id+'.jpg')).size>0);
    f.run(true,'check','ver/'+id+'/editavel');
  }
});
test('rejeita nomes reservados, caminhos e links na biblioteca',t=>{
  const f=client(t);
  f.run(true,'init','editorial','fonte');
  for(const name of [...names,'editorial','produto','../pasta','x/y','nova@0','aux','..','a--b']){
    f.run(false,'guardar',name,'fonte');
  }
  assert(!fs.existsSync(f.local('.pulso-criativo')));
  fs.mkdirSync(f.local('outro'));
  try{fs.symlinkSync(f.local('outro'),f.local('.pulso-criativo'),'dir')}
  catch(err){if(err.code==='EPERM')return t.skip('Links indisponíveis');throw err}
  f.run(false,'guardar','um','fonte');
  f.run(false,'modelos');
  assert.deepEqual(fs.readdirSync(f.local('outro')),[]);
});
