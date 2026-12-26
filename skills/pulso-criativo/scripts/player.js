'use strict';
window.pronto=(async function(){
  const $=id=>document.getElementById(id);
  const {p,media,fonts,audio}=JSON.parse($('data').textContent);
  const video=p.format==='motion'||p.format==='reel';
  const total=video?Math.round(p.fps*p.duration):p.format==='post'?1:p.slides.length;
  const points=video?p.chapters.map(c=>[Math.round(c.at*p.fps),c.label]):
    total>1?p.slides.map((s,i)=>[i,s.label]):[];
  const title=p.title;
  document.title=p.brand.name+' · '+title;
  $('sub').textContent=p.width+' × '+p.height+(video?' · '+p.fps+' fps':'');
  $('brand').textContent=p.brand.name;
  $('title').textContent=title;
  $('caption').textContent=p.caption;
  $('stage').style.setProperty('--ratio',p.width/p.height);
  const picture=$('art'), ctx=picture.getContext('2d',{alpha:false,willReadFrequently:true});
  picture.width=p.width;picture.height=p.height;
  const images=Object.create(null);
  for(const [key,src] of Object.entries(media)){
    let img=new Image();img.src=src;await img.decode();
    if(img.naturalWidth*img.naturalHeight>25000000)throw Error('Reduza a dimensão da imagem '+key+'.');
    images[key]=img;
  }
  for(const [family,url] of Object.entries(fonts)){
    const face=new FontFace(family,'url('+url+')');await face.load();document.fonts.add(face);
  }
  await document.fonts.ready;
  if(typeof draw!=='function')throw Error('A cena precisa declarar draw(ctx, p, t, media).');
  if(p.safe){
    const [top,right,bottom,left]=p.safe;
    $('limits').style.inset=[top/p.height,right/p.width,bottom/p.height,left/p.width].map(n=>100*n+'%').join(' ');
  }else $('guide').hidden=true;
  $('controls').hidden=total<2;
  $('play').hidden=!video;
  $('seek').max=total-1;
  $('sound').textContent=video?(audio?'Só efeitos':'Sem áudio'):'';
  const snd=audio?new Audio(audio):null;
  let current=0,playing=false,start=0,raf,chapter=-1,tactile=false,fresh=video;
  const stops=(p.hotspots||[]).map(h=>Math.ceil(h.from*p.fps));
  const bounded=i=>Math.max(0,Math.min(total-1,Math.round(i)));
  function paint(i){
    const t=video?i/p.fps:i;
    ctx.reset();ctx.fillStyle=p.brand.colors[0];ctx.fillRect(0,0,p.width,p.height);
    ctx.save();draw(ctx,p,t,images);ctx.restore();
  }
  const buttons=points.map(([f,name])=>{
    const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>jump(f);
    $('chapters').append(btn);return btn;
  });
  const hits=(p.hotspots||[]).map(h=>{
    const btn=document.createElement('button');btn.className='hit';btn.title=h.label;
    btn.setAttribute('aria-label',h.label);btn.hidden=true;
    Object.assign(btn.style,{left:h.x*100+'%',top:h.y*100+'%',width:h.w*100+'%',height:h.h*100+'%'});
    btn.onclick=()=>{jump(h.seek*p.fps);play()};$('stage').append(btn);return btn;
  });
  function update(i){
    current=bounded(i);paint(current);
    $('seek').value=current;
    const caption=video?(current/p.fps).toFixed(1)+' / '+p.duration+' s':(current+1)+' / '+total;
    $('pos').textContent=caption;
    const active=points.findLastIndex(([f])=>current>=f);
    if(active!==chapter){
      chapter=active;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===active?'true':'false'));
      picture.setAttribute('aria-label',title+(points[active]?' · '+points[active][1]:''));
      if(buttons[active]){
        const el=buttons[active],bar=$('chapters');
        bar.scrollLeft=el.offsetLeft-(bar.clientWidth-el.offsetWidth)/2;
      }
    }
    $('prev').disabled=current===0;
    $('next').disabled=current===total-1;
    hits.forEach((el,n)=>{const h=p.hotspots[n];el.hidden=!tactile||current/p.fps<h.from||current/p.fps>=h.to});
  }
  function stop(){
    playing=false;cancelAnimationFrame(raf);if(snd)snd.pause();
    $('play').textContent=current===total-1?'Rever':'Reproduzir';
  }
  function jump(i){fresh=false;stop();update(i);stop()}
  function tick(now){
    if(!playing)return;
    const seconds=snd&&!snd.ended?snd.currentTime:(now-start)/1000;
    const f=Math.floor(seconds*p.fps);
    if(tactile){
      const next=stops.find(frame=>current<frame && frame<=f);
      if(next!==undefined){jump(next);return}
    }
    if(f>=total||snd?.ended){update(total-1);stop();return}
    if(f!==current)update(f);
    raf=requestAnimationFrame(tick);
  }
  function play(){
    if(!video)return;
    if(playing){stop();return}
    if(fresh||current>=total-1)update(0);
    fresh=false;
    start=performance.now()-1000*current/p.fps;
    if(snd){
      snd.currentTime=current/p.fps;
      snd.play().catch(e=>{if(playing&&e.name!=='AbortError'){stop();$('error').textContent='Não foi possível tocar os efeitos neste navegador.'}});
    }
    playing=true;$('play').textContent='Pausar';raf=requestAnimationFrame(tick);
  }
  $('play').onclick=play;
  $('seek').oninput=e=>jump(+e.target.value);
  $('prev').onclick=()=>jump(video?(points.findLast(([f])=>f<current)?.[0]??0):current-1);
  $('next').onclick=()=>jump(video?(points.find(([f])=>f>current)?.[0]??total-1):current+1);
  $('guide').onclick=()=>{
    $('limits').hidden=!$('limits').hidden;
    $('guide').setAttribute('aria-pressed',String(!$('limits').hidden));
  };
  $('hot').hidden=!hits.length;
  $('hot').onclick=()=>{
    tactile=!tactile;
    $('hot').setAttribute('aria-pressed',String(tactile));
    if(tactile)jump(Math.ceil(p.hotspots[0].from*p.fps));else update(current);
  };
  $('tip').textContent=hits.length?'Interagir pausa em cada ação. Toque no destaque para continuar.':
    video?'Use as setas para examinar quadro a quadro.':total>1?'Deslize ou use as setas.':'';
  let down;
  picture.onpointerdown=e=>{down=[e.clientX,e.clientY];picture.setPointerCapture(e.pointerId)};
  picture.onpointercancel=()=>{down=null};
  picture.onpointerup=e=>{
    if(!down)return;
    const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))$(dx<0?'next':'prev').click();
    else if(Math.hypot(dx,dy)<12)play();
  };
  document.addEventListener('keydown',e=>{
    if(e.target.matches('input')||e.ctrlKey||e.metaKey||e.altKey)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){jump(current+(e.key==='ArrowLeft'?-1:1));e.preventDefault()}
    if(e.code==='Space'&&!e.target.matches('button')&&video){play();e.preventDefault()}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(p.caption);$('copy').textContent='Legenda copiada'}
    catch{const r=document.createRange();r.selectNodeContents($('caption'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);$('copy').textContent='Seleção pronta para copiar'}
  };
  update(video?p.cover*p.fps:0);
  return {paint,total};
})().catch(e=>{document.getElementById('error').textContent='Erro ao abrir a cena. '+e.message;throw e});
