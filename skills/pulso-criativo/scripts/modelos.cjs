'use strict';

// A biblioteca de um cliente pertence apenas à pasta de trabalho atual.
const fs = require('node:fs');
const path = require('node:path');
const {ok,validate,read,isVideo} = require('./projeto.cjs');
const assets = path.resolve(__dirname, '../assets');
const families = {
  original: ['Original', 'Um gesto mostra o resultado em cinco cenas curtas.'],
  historias: ['Histórias', 'Uma situação entre pessoas ganha uma virada visual.'],
  nostalgia: ['Nostalgia', 'Uma lembrança reaparece com uma surpresa no fim.'],
  tutorial: ['Tutorial', 'A câmera acompanha cada passo até o resultado.']
};
const bundled = Object.keys(families);
const legacy = ['produto','editorial'];
const validId = /^([a-z][a-z0-9]*(?:-[a-z0-9]+)*)(?:@([1-9]\d{0,3}))?$/;
const reserved = /^(?:aux|com\d|lpt\d|prn|con|nul)$/;
function split(id) {
  const m = validId.exec(id);
  ok(m && m[1].length <= 60 && !reserved.test(m[1]), 'Escolha um nome como minha-serie ou minha-serie@2.');
  return [m[1], Number(m[2] || 0)];
}

function local(create=false) {
  let dir = process.cwd();
  for (const sub of ['.pulso-criativo','modelos']) {
    dir = path.join(dir, sub);
    let stat = fs.lstatSync(dir, {throwIfNoEntry:false});
    if (!stat) {
      if (!create) return;
      fs.mkdirSync(dir, {mode:0o700});
      stat = fs.lstatSync(dir);
    }
    ok(stat.isDirectory(), 'A biblioteca local precisa de pastas reais, sem links.');
    if (create && sub === '.pulso-criativo') {
      const ignore = path.join(dir,'.gitignore');
      if (!fs.lstatSync(ignore,{throwIfNoEntry:false})) fs.writeFileSync(ignore,'*\n',{flag:'wx'});
    }
  }
  return dir;
}
function versions() {
  const dir = local();
  const byName = new Map();
  if (!dir) return byName;
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    const m = validId.exec(entry.name);
    if (!entry.isDirectory() || !m?.[2] || m[1].length>60 || reserved.test(m[1]) ||
        legacy.includes(m[1]) || bundled.includes(m[1])) continue;
    if (!byName.has(m[1])) byName.set(m[1], []);
    byName.get(m[1]).push(Number(m[2]));
  }
  for (const list of byName.values()) list.sort((a,b)=>a-b);
  return byName;
}
// As aprovações são dados privados da pasta atual. Nunca mudam locate(), init ou a vitrine.
const categories = [...bundled,'editorial'];
const family = id=>id==='editorial' ? ['Editorial','Uma composição de feed ou uma sequência de lâminas.'] : families[id];
function references() {
  const dir=path.resolve('.pulso-criativo');
  const stat=fs.lstatSync(dir,{throwIfNoEntry:false});
  if(!stat)return;
  ok(stat.isDirectory(),'A pasta .pulso-criativo precisa ser real, sem link.');
  const file=path.join(dir,'referencias.json');
  const info=fs.lstatSync(file,{throwIfNoEntry:false});
  if(!info)return;
  ok(info.isFile() && info.size<=16384,'Use referencias.json local de até 16 KiB, sem link.');
  let refs;
  try{refs=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))}
  catch{throw Error('JSON inválido em .pulso-criativo/referencias.json.')}
  ok(refs && typeof refs==='object' && !Array.isArray(refs) && Object.keys(refs).every(k=>categories.includes(k)),
    'Use um objeto em referencias.json com as categorias '+categories.join(', ')+'.');
  return refs;
}
function reference(id,ref) {
  const [name]=family(id);
  if(!ref || typeof ref.title!=='string' || !ref.title.trim() || ref.title.length>160 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(ref.title))
    return ['Aviso · Referência local de '+name+' ausente ou sem título válido em referencias.json.'];
  const rows=['Referência local · '+name+' · '+ref.title.trim()];
  if(!ref.cover)return [...rows,'Aviso · Capa ausente em referencias.json.'];
  ok(typeof ref.cover==='string' && /^[\w-]{1,100}\.(?:jpe?g|png|webp)$/i.test(ref.cover),
    'Use cover com nome simples de JPG, PNG ou WebP em .pulso-criativo para '+name+'.');
  const cover=path.resolve('.pulso-criativo',ref.cover);
  const info=fs.lstatSync(cover,{throwIfNoEntry:false});
  if(info)ok(info.isFile(),'A capa de '+name+' deve ser um arquivo regular, sem link.');
  if(ref.base!==undefined){
    ok(typeof ref.base==='string' && !bundled.includes(ref.base) && !legacy.includes(ref.base),
      'Use apenas um modelo local como base de '+name+'.');
    split(ref.base);
    try{
      const folder=locate(ref.base);
      // read valida os arquivos sem avaliar cena.js.
      const {p}=read(folder);
      ok(isVideo(p)===(id!=='editorial'),'Formato incompatível.');
      rows.push('Base · '+path.basename(folder));
    }catch{
      rows.push('Aviso · Base local de '+name+' ausente, inválida ou de formato incompatível.');
    }
  }
  rows.push(info?.size?'Exemplo visual · '+cover:'Aviso · Capa de '+name+' ausente ou vazia em .pulso-criativo.');
  return rows;
}
function list() {
  const refs=references();
  const rows=[];
  if(refs){
    for(const id of categories)if(Object.hasOwn(refs,id))rows.push(...reference(id,refs[id]));
    rows.push('Bases de fábrica');
  }
  rows.push(...bundled.map(id=>id+' · '+families[id][1]));
  rows.push('Outras bases · produto e editorial');
  for (const [id,ns] of versions()) rows.push('Local · '+ns.map(n=>id+'@'+n).join(', '));
  return rows.join('\n');
}
function locate(id) {
  if (bundled.includes(id)) return path.join(assets,'modelos',id);
  if (legacy.includes(id)) return path.join(assets,id);
  const [key,v] = split(id);
  const revisions = versions().get(key);
  ok(revisions && (!v || revisions.includes(v)), 'Modelo ou versão ausente neste projeto. Use modelos.');
  return path.join(local(), key+'@'+(v || revisions.at(-1)));
}
function destination(id,source) {
  const [key,v] = split(id);
  ok(!legacy.includes(key) && !bundled.includes(key), 'Nome de fábrica reservado. Dê um nome próprio à variação.');
  const next = (versions().get(key)?.at(-1) || 0) + 1;
  ok((v || 1) === next && next <= 9999, 'Use uma nova versão explícita, '+key+'@'+next+'.');
  const root = path.resolve('.pulso-criativo','modelos');
  const diff = path.relative(fs.realpathSync(source),root);
  ok(diff==='..'||diff.startsWith('..'+path.sep)||path.isAbsolute(diff),'Guarde a partir de uma subpasta de criação separada.');
  return path.join(local(true),key+'@'+next);
}

// O arquivo de marca transfere só os campos descritos. Conteúdo e ativos
// continuam sob revisão do criador em uma cópia nova.
function adapt(p,filename) {
  ok(typeof filename==='string' && /\.json$/i.test(filename), 'Indique o arquivo JSON de marca.');
  const stat = fs.lstatSync(filename);
  ok(stat.isFile() && stat.size<=16384, 'Use um JSON de marca local de até 16 KiB, sem link.');
  let profile;
  try { profile = JSON.parse(fs.readFileSync(filename,'utf8').replace(/^\uFEFF/,'')); }
  catch { throw Error('JSON de marca inválido.'); }
  const {name,colors,font} = profile || {};
  ok(typeof name==='string' && name.trim() && name.length<=80 &&
     typeof font==='string' && /^[\p{L}\p{N} _-]{1,64}$/u.test(font) && font.trim() &&
     Array.isArray(colors) && colors.length===p.brand.colors.length && colors.every(s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)),
     'Use name, font e '+p.brand.colors.length+' cores #RRGGBB em colors.');
  p.brand = {...p.brand,name:name.trim(),colors,font:font.trim()};
  validate(p);
}

// Triagem opcional por intenção, sem rede ou acesso aos textos do projeto.
// A preferência e a referência explícitas da pessoa têm prioridade no chat.
function recommend(brief) {
  ok(brief.trim(), 'Indique o objetivo da peça.');
  const simple = brief.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  const excluded = new Set();
  const goal = simple
    .replace(/\bcomo (?:re)?usar (?:esse |este |o |meu )*(?:modelo|estilo|template)\b/g,' ')
    .replace(/\b(?:sem|sin|without|nada de|nao (?:quero|usar?|use|escolha)|no quiero)\s+(?:ser |virar |fazer )?(?:o |um |un |a |any )?(?:(?:modelo|estilo|template|style) )?(passo a passo|[a-z0-9-]+(?:@\d+)?)\b/g,
      (_,term)=>{excluded.add(term);return ' ';});
  const mentions = goal.matchAll(/\b(?:modelo|estilo|template|style)\s+(?:do\s+)?([a-z][a-z0-9-]*(?:@\d+)?)\b/g);
  const explicit = Array.from(mentions, m=>m[1]).find(key=>
    bundled.includes(key)||legacy.includes(key)||versions().has(key.split('@')[0]));
  const refs=references();
  // O título da peça é mais específico do que uma palavra temática no pedido.
  const words=s=>' '+s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
  const needle=words(goal);
  const asPost=/\b(posts?|postagens|postagem|feed|carrossel|carrosseis|carousels?)\b/.test(goal)
    && !/\b(reels?|videos?|motion)\b/.test(goal);
  const named=refs && categories.filter(key=>{
    const title=refs[key]?.title;
    if(excluded.has(key)||typeof title!=='string'||(asPost && key!=='editorial'))return false;
    const label=words(title);
    return label.trim().length>=6 && needle.includes(label);
  }).sort((a,b)=>refs[b].title.length-refs[a].title.length)[0];
  let id = excluded.has('original') ? bundled.find(key=>!excluded.has(key)) : 'original';
  if (explicit || named) {
    id = explicit || named;
  } else {
    if (!excluded.has('editorial') && asPost) id='editorial';
    else if (!excluded.has('tutorial') && /\b(tutorial|passo a passo|paso a paso|step[ -]by[ -]step|walkthrough|ensinar?|ensine|ensenar?|como (criar|usar|fazer|instalar|editar|configurar)|how to|onde (tocar|clicar))\b/.test(goal)) id='tutorial';
    else if (!excluded.has('nostalgia') && /\b(lembranca|lembrar|relembrar|lembre|saudade|nostalgi\w*|retro|antigamente|infancia|anos (?:\d{2,4}|noventa)|200[0-9]|recuerdos?|throwback|childhood)\b/.test(goal)) id='nostalgia';
    else if (!excluded.has('historias') && /\b(historia[s]?|virada|conversa|confusao|engracad\w+|humor|piada|mico|dialogo|chiste|story|funny|plot twist)\b/.test(goal)) id='historias';
  }
  ok(id, 'Nenhuma base adequada. Proponha uma direção inédita.');
  const root = locate(id);
  const [name,why] = categories.includes(id) ? family(id) : [id, 'Base escolhida no pedido.'];
  const head = [explicit===id||named===id?'Modelo escolhido · '+name:'Modelo recomendado · '+name, why];
  if(refs && categories.includes(id))return [...head,...reference(id,refs[id])].join('\n');
  if(refs && !legacy.includes(id)){
    const match=categories.find(key=>refs[key]?.base===path.basename(root));
    if(match)return [...head,...reference(match,refs[match])].join('\n');
  }
  return [...head,'Base · '+path.basename(root),
    bundled.includes(id)?'Exemplo visual · '+path.join(assets,'modelos',id+'.jpg'):'Confira os arquivos locais antes de gerar a prévia.'].join('\n');
}

module.exports = {bundled, assets, list, locate, destination, adapt, recommend};
