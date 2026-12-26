'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {mkdtempSync,writeFileSync,rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');

test('galeria offline, escolha do agente, navegação e segunda identidade', {timeout:90000}, async t=>{
  const cwd = mkdtempSync(join(tmpdir(),'pulso-galeria-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  const tool = join(__dirname,'../skills/pulso-criativo/scripts/pulso.cjs');
  const run = (...args)=>execFileSync(process.execPath,[tool,...args],{cwd});
  run('galeria','galeria');
  const url = pathToFileURL(join(cwd,'galeria/index.html')).href;
  const ids = ['original','historias','nostalgia','tutorial'];
  const brand = {name:'Margem',font:'Georgia',colors:['#261C2B','#714557','#FFD056','#FFF6E5','#F77B57']};
  writeFileSync(join(cwd,'marca.json'),JSON.stringify(brand));
  const browser = await chromium.launch({executablePath:process.env.PULSO_CHROME||undefined,headless:true});
  t.after(()=>browser.close());
  for(const width of [390,1440]){
    const mobile=width===390;
    const page=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,
      offline:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(6000);
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.clip=s}}}));
    const click=s=>mobile?page.tap(s):page.click(s);
    await page.goto(url);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      [...document.images].length===4 && [...document.images].every(i=>i.naturalWidth>0)));
    for(const id of ids){
      await click('#'+id+' button');
      for(const cmd of ['$pulso-criativo','/pulso-criativo']){
        await page.selectOption('#agent',cmd);
        await click('#copy');
        assert((await page.evaluate(()=>window.clip)).startsWith(cmd+' '));
      }
      await click('summary');
      await click('#cli');
      assert((await page.evaluate(()=>window.clip)).includes(' init '+id+' '));
      assert(await page.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth));
      await click('#close');
      await click('#'+id+' a');
      await page.waitForURL('**/'+id+'/index.html');
      assert(await page.evaluate(async()=> (await window.pronto).total>0));
      await page.goto(url);
    }
    for(const button of ['#suggest','#new']){
      await click(button);
      await click('#copy');
      assert(await page.evaluate(()=>window.clip===document.getElementById('request').value));
      await click('#close');
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  for(const id of ids){
    run('init',id,id,'--marca','marca.json');
    run('preview',id,id+'-teste');
    await page.goto(pathToFileURL(join(cwd,id+'-teste','index.html')).href);
    const painted=await page.evaluate(async name=>{
      const {paint,total}=await window.pronto;
      const ctx=document.querySelector('#art').getContext('2d');
      const original=ctx.fillText;
      let font;
      ctx.fillText=function(value,...args){
        if(value===name)font=ctx.font;
        return original.call(this,value,...args);
      };
      paint(total-1);
      return font;
    },brand.name);
    assert.ok(painted?.includes(brand.font),id+' precisa desenhar a assinatura com a fonte escolhida');
  }
});
