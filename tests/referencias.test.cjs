'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const cli=path.resolve(__dirname,'../skills/pulso-criativo/scripts/pulso.cjs');
const image=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

function fixture(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'pulso-ref-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const cwd=fs.realpathSync(root);
  const local=(...parts)=>path.join(cwd,'.pulso-criativo',...parts);
  fs.mkdirSync(local());
  const manifest=local('referencias.json');
  const write=refs=>fs.writeFileSync(manifest,JSON.stringify(refs));
  const run=(...args)=>{
    const r=spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8',timeout:5000});
    assert.ifError(r.error);
    return r;
  };
  const success=(...args)=>{
    const r=run(...args);
    assert.equal(r.status,0,r.stderr);
    return r.stdout;
  };
  const ref={title:'Uma luz na janela',cover:'luz.png'};
  fs.writeFileSync(local(ref.cover),image);
  return {cwd,local,manifest,write,run,success,ref};
}

test('recomendar e modelos priorizam capa e revisão aprovadas sem executar código',t=>{
  const {cwd,local,write,success,ref}=fixture(t);
  success('init','nostalgia','origem');
  fs.writeFileSync(path.join(cwd,'origem/cena.js'),"require('fs').writeFileSync('executou','erro')");
  success('guardar','janela','origem');
  success('guardar','janela@2','origem');
  write({nostalgia:{...ref,base:'janela@1'}});
  for(const args of [['modelos'],['recomendar','uma lembrança do colégio'],['recomendar','modelo janela@1']]){
    const text=success(...args);
    assert(text.includes(ref.title));
    assert(text.includes('Base · janela@1'));
    assert(text.includes('Exemplo visual · '+local(ref.cover)));
    assert(!text.includes('nostalgia.jpg'));
    if(args[0]==='modelos')assert(text.indexOf(ref.title)<text.indexOf('Bases de fábrica'));
  }
  assert(!fs.existsSync(path.join(cwd,'executou')));
  success('init','nostalgia','fabrica');
  assert(!fs.readFileSync(path.join(cwd,'fabrica/cena.js'),'utf8').includes('executou'));
  success('galeria','vitrine');
  assert(!fs.readFileSync(path.join(cwd,'vitrine/index.html'),'utf8').includes(ref.title));
  const other=fixture(t);
  assert(!other.success('modelos').includes(ref.title));
  assert.match(other.success('recomendar','saudade'),/nostalgia\.jpg/);
});

test('editorial vence tema de vídeo para feed, postagem e carrossel',t=>{
  const {write,success,ref}=fixture(t);
  write({editorial:ref,tutorial:{...ref,title:'O mapa'},original:{...ref,title:'Atalho'},
    historias:{...ref,title:'O encontro'},nostalgia:{...ref,title:'A lembrança'}});
  for(const brief of ['feed com humor','post que ensina a instalar','carrossel sobre 2005','duas postagens','carrosséis com história']){
    const text=success('recomendar',brief);
    assert.match(text,/Modelo recomendado · Editorial/);
    assert(text.includes(ref.title));
    assert(!text.includes('Base ·'));
  }
  assert.match(success('recomendar','um Reel sobre como usar o feed'),/O mapa/);
  assert.match(success('recomendar','modelo Original sobre nostalgia'),/Atalho/);
  assert.match(success('recomendar','uma história engraçada'),/O encontro/);
  assert.match(success('recomendar','sem tutorial, só saudade'),/A lembrança/);
});

test('alerta sobre referências ausentes e bases inválidas sem substituição silenciosa',t=>{
  const {local,write,success,ref}=fixture(t);
  write({original:{...ref,base:'serie@1',cover:'ausente.png'}});
  const incomplete=success('recomendar','um gesto');
  assert.match(incomplete,/Aviso · Base local/);
  assert.match(incomplete,/Aviso · Capa/);
  assert(!incomplete.includes('Exemplo visual'));
  assert(!incomplete.includes('Base ·'));
  assert.match(success('recomendar','tutorial'),/Aviso · Referência local/);
  fs.mkdirSync(local('modelos','serie@1'),{recursive:true});
  write({original:{...ref,base:'serie@1'}});
  assert.match(success('modelos'),/Aviso · Base local/);
  success('init','editorial','fonte');
  success('guardar','revista','fonte');
  write({original:{...ref,base:'revista@1'}});
  assert.match(success('recomendar','uma ação'),/Aviso · Base local/);
});

test('recusa caminhos, nomes reservados, links, título multilinha e manifestos excessivos',t=>{
  const {manifest,local,write,run,ref,success}=fixture(t);
  for(const change of [{cover:'../luz.png'},{cover:'https://example.test/x.png'},{cover:'cena.js'},{base:'../outra'},{base:'tutorial'}]){
    write({tutorial:{...ref,...change}});
    assert.equal(run('recomendar','tutorial').status,1);
  }
  write({tutorial:{...ref,title:'Linha\nBase · externo'}});
  assert(!success('recomendar','tutorial').includes('externo'));
  write({tutorial:{...ref,title:'x'.repeat(16384)}});
  assert.equal(run('modelos').status,1);
  write({original:{...ref,cover:'atalho.png'}});
  try{fs.symlinkSync(local(ref.cover),local('atalho.png'))}
  catch(e){if(e.code==='EPERM')return t.skip('Links indisponíveis');throw e}
  assert.equal(run('recomendar','um gesto').status,1);
  fs.renameSync(manifest,local('catalogo.json'));
  fs.symlinkSync(local('catalogo.json'),manifest);
  assert.equal(run('modelos').status,1);
});

test('o título da referência prevalece sobre uma palavra temática',t=>{
  const {write,success,ref}=fixture(t);
  write({nostalgia:ref,original:{...ref,title:'Primeira página'},editorial:{...ref,title:'Luzes do bairro'}});
  assert.match(success('recomendar','um reel como UMA LUZ NA JANELA com uma história'),/Modelo escolhido · Nostalgia/);
  assert.match(success('recomendar','primeira pagina, com saudade'),/Modelo escolhido · Original/);
  assert.match(success('recomendar','um carrossel sobre uma luz na janela'),/Modelo recomendado · Editorial/);
  assert.match(success('recomendar','modelo Original no clima Uma luz na janela'),/Modelo escolhido · Original/);
});

test('licenças declaradas acompanham o modelo e a prévia, outros textos não',t=>{
  const {cwd,success,run}=fixture(t);
  success('init','original','livro');
  const root=path.join(cwd,'livro'), json=path.join(root,'projeto.json'), p=JSON.parse(fs.readFileSync(json));
  const write=licenses=>fs.writeFileSync(json,JSON.stringify({...p,licenses}));
  fs.writeFileSync(path.join(root,'Fonte-LICENSE.txt'),'Licença do exemplo');
  fs.writeFileSync(path.join(root,'privado.txt'),'Não incluir');
  for (const licenses of [['privado.txt'],['../Fonte-LICENSE.txt'],['outra-LICENSE.txt'],'LICENSE.txt']) {
    write(licenses);assert.equal(run('check','livro').status,1);
  }
  write(['Fonte-LICENSE.txt']);
  success('guardar','copia','livro');
  success('init','copia@1','novo');
  success('preview','novo','previa');
  const out=path.join(cwd,'previa','editavel');
  assert.equal(fs.readFileSync(path.join(out,'Fonte-LICENSE.txt'),'utf8'),'Licença do exemplo');
  assert(!fs.existsSync(path.join(out,'privado.txt')));
});
