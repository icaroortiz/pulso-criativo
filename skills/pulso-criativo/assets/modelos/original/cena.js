// Original · O ponto no mapa ganha volume após o clique.
function draw(g, p, t) {
  const [ink, main, accent, paper, coral] = p.brand.colors;
  const copy = p.content;
  const {PI, sin, cos, min, max, abs} = Math;
  const tau = PI * 2;
  const unit = (n,a,b) => max(0,min((n-a)/(b-a),1));
  const ease = (n,a,b) => 1-(1-unit(n,a,b))**3;
  const pop = (n,a,b) => {
    const r = 1-unit(n,a,b);
    return 1+1.6*r*r-2.6*r*r*r;
  };
  const step = p.chapters.findLastIndex(c => t >= c.at);
  const age = t-p.chapters[step].at;
  const layer = (x,y,z,angle,draw) => {
    if(z<=0)return;
    g.save(); g.translate(x,y); g.rotate(angle); g.scale(z,z); draw(); g.restore();
  };
  function gradient(y,h,...palette){
    const c = g.createLinearGradient(0,y,0,y+h);
    palette.forEach((color,i)=>c.addColorStop(i/(palette.length-1),color));
    return c;
  }
  function disc(x,y,r,color,ry=r){
    g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);g.fillStyle=color;g.fill();
  }
  function box(x,y,w,h,r,color){
    g.fillStyle=color;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fill();
  }
  function text(value,x,y,size,width,color,weight=900){
    const font = 'px "'+p.brand.font+'", sans-serif';
    g.font = weight+' '+size+font;
    const fitted = size*min(1,width/max(1,g.measureText(value).width));
    g.font = weight+' '+fitted+font;
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.lineWidth=fitted*.033;g.strokeStyle=color;g.fillStyle=color;
    if(weight>=800)g.strokeText(value,x,y);
    g.fillText(value,x,y);
  }
  function star(x,y,r,color){
    g.beginPath();g.moveTo(x,y-r);
    for(const a of [0,PI/2,PI,PI*1.5]){
      g.quadraticCurveTo(x,y,x+cos(a)*r,y+sin(a)*r);
    }
    g.fillStyle=color;g.fill();
  }
  function halo(x,y,r,color){
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color+'b0');light.addColorStop(1,color+'00');
    disc(x,y,r,light);
  }
  function planet(blink){
    // Anel em dois planos, com a faixa da frente abaixo dos olhos.
    function ring(front){
      g.save(); g.rotate(-.21);
      for(const [a,b,line,color] of [[345,112,42,coral],[346,112,24,paper],[386,134,6,accent]]){
        g.beginPath();g.ellipse(0,13,a,b,0,front?0:PI,front?PI:tau);
        g.strokeStyle=color;g.lineWidth=line;g.stroke();
      }
      g.restore();
    }
    ring(false);
    const gas = g.createRadialGradient(-77,-145,5,-42,-96,319);
    gas.addColorStop(0,paper);gas.addColorStop(.45,accent);gas.addColorStop(.88,coral);gas.addColorStop(1,main);
    disc(0,0,225,gas);
    g.save();g.clip();g.rotate(-.21);
    for(const y of [-174,-146,54,73,155]){
      g.beginPath();g.moveTo(-280,y-48);g.quadraticCurveTo(0,y+47,280,y-48);
      g.lineWidth=y===54?21:9;g.strokeStyle=paper+'69';g.stroke();
    }
    g.restore();
    for(const side of [-1,1]){
      disc(side*144,-20,32,coral+'aa',19);
      const height=side===1?1-blink*.90:1;
      disc(side*98,-55,20,ink,33*height);
      if(height>.4)disc(side*98-5,-64,5,paper);
    }
    g.lineWidth=13;g.lineCap='round';g.strokeStyle=ink;
    g.beginPath();g.arc(0,-39,39,.15*PI,.85*PI);g.stroke();
    ring(true);
  }
  function constellation(){
    const zoom = step===2?1.16:1;
    // O centro (520, 1000) permanece ancorado ao alvo durante a pausa.
    layer(520,1000,zoom*(step===1?.74+.26*pop(age,0,.55):1),step===1?-.12*(1-ease(age,0,.55)):0,()=>{
      box(0,16,728,613,60,ink+'77');
      box(0,0,728,613,60,paper);
      box(0,0,703,588,51,ink);
      text(copy.sky,0,-223,48,564,paper,800);
      const points=[[-287,13],[-230,-76],[-135,-34],[-92,-107],[35,-88],[143,-129],[259,-32],[216,88],[102,123],[-14,122],[-145,80]];
      for(let j=0;j<56;j++){
        disc(((j*113+24)%640)-320,((j*j*33+8)%302)-158,2+j%4,paper+'50');
      }
      for(let j=0;j<points.length;j++){
        const [x,y]=points[j], [xx,yy]=points[j+1]||points[j];
        const u=unit(t,2.62+j*.12,2.82+j*.12);
        if(u<=0)continue;
        g.lineWidth=3;g.strokeStyle=paper+'65';
        g.beginPath();g.moveTo(x,y);g.lineTo(x+(xx-x)*u,y+(yy-y)*u);g.stroke();
        disc(x,y,8*u,paper);
      }
      const grow=pop(t,3.85,4.38),press=1-.21*max(0,1-abs(t-7.21)*7);
      if(grow>0){
        halo(0,0,89*grow,accent);
        star(0,0,(64+6*sin(t*6))*grow*press,accent);
        star(0,0,35*grow*press,paper);
      }
      if(step===2){
        text(copy.hint,0,222,39,534,paper);
        const pulse=unit(t,7.17,7.96);
        g.globalAlpha=1-pulse;g.lineWidth=5;g.strokeStyle=accent;
        g.beginPath();g.arc(0,0,75+3*sin(t*9)+pulse*230,0,tau);g.stroke();
      }
    });
  }
  function cursor(){
    const u=ease(t,6.67,7.2);
    layer(748-216*u,1073-65*u,pop(t,5.5,5.88)*(1-ease(t,7.41,7.64)),-.18,()=>{
      const tip=new Path2D('M0 0 L116 107 L62 107 L82 159 L48 171 L27 116 L-11 150 Z');
      g.strokeStyle=ink;g.lineWidth=12;g.lineJoin='round';g.stroke(tip);g.fillStyle=paper;g.fill(tip);
    });
  }

  g.fillStyle=gradient(0,2180,ink,main,coral);g.fillRect(0,0,1080,1920);
  for(let i=0;i<90;i++){
    const x=(i*397+t*(8+i%12))%1150-35;
    const y=(i*i*173+911*i)%1914;
    const r=2+(i%5)*(1+sin(i+t*3)*.5);
    if(i%6)disc(x,y,r,paper+'82');
    else star(x,y,r*4,paper);
  }
  // Um cometa atravessa o primeiro plano.
  const pass=(t+1.8)%3.4;
  layer(1450-940*pass,88+396*pass,1,-.4,()=>{
    const tail=g.createLinearGradient(0,0,460,0);
    tail.addColorStop(0,paper);tail.addColorStop(1,paper+'00');
    box(230,0,460,6,4,tail);star(0,0,21,paper);
  });
  layer(520,228,1,0,()=>{
    if(step===4)star(0,0,41,accent);
    else text(p.brand.name,0,0,56,648,paper);
  });
  const final=step===4;
  const headline=copy.headlines[step];
  for(let i=0;i<2;i++){
    const k=pop(age,i*.09,.43+i*.09);
    const size=final?104:120;
    layer(520,(final?1010:443)+i*size*1.05+44*(1-k),.83+.17*k,i===1?-.046:0,()=>{
      g.globalAlpha=step===0?1:min(1,.65+.35*k);
      text(headline[i],0,7,size,817,ink+'93');
      text(headline[i],0,0,size,817,i===0?paper:accent);
    });
  }
  if(step===0){
    halo(520,1040,480,coral);
    layer(520,1040+20*sin(t*3),.73+.27*pop(age,0,.43),-.14+.06*sin(t*3),()=>planet(0));
    star(792,832,39+12*cos(t*6),paper);
    star(245,1250,27+11*sin(t*6),accent);
  }else if(step<=2){
    constellation();
    if(step===2)cursor();
  }else{
    const blink=max(0,1-abs(t-12.35)*7);
    const f=final?.78:1;
    layer(520,(final?627:986)+13*sin(t*4),f*(.69+.31*pop(age,0,.44)),.12*cos(t*4),()=>planet(blink));
    layer(520,1380,pop(age,.32,.8),0,()=>{
      box(0,13,654,136,68,ink+'72');
      box(0,0,654,136,68,final?ink:paper);
      text(final?p.brand.name:copy.answer,0,2,72,554,final?paper:ink);
    });
  }
  for(const c of p.chapters.slice(1)){
    if(abs(t-c.at)>.27)continue;
    layer(540,956+(t-c.at)*6200,1,-.26,()=>{
      box(0,24,2048,264,0,coral);box(0,0,2048,216,0,accent);
    });
  }
}
