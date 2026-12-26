// Um objeto atravessa os seis planos. Os centros das bolas são relativos ao cone.
function draw(g,p,t) {
  const [ink,berry,lemon,cream,mint]=p.brand.colors, c=p.content;
  const {sin,cos,PI,min,max}=Math, tau=2*PI;
  const u=(a,b)=>max(0,min(1,(t-a)/(b-a)));
  function ease(a,b){const k=u(a,b);return k*k*(3-2*k)}
  function pop(a,d=.29){const v=1-u(a,a+d);return 1+1.7*v*v-2.7*v*v*v}
  function layer(x,y,r,s,f){
    if(s<=0)return;
    g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);f();g.restore();
  }
  function fill(col,stroke,w=7){
    if(col){g.fillStyle=col;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  }
  function shape(d,col,line,w){
    const path=new Path2D(d);
    g.fillStyle=col;g.fill(path);
    if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(path)}
  }
  function oval(x,y,w,h,col,line,b){g.beginPath();g.ellipse(x,y,w,h,0,0,tau);fill(col,line,b)}
  function box(x,y,w,h,r,col,line,b){g.beginPath();g.roundRect(x,y,w,h,r);fill(col,line,b)}
  function shade(y,z,...colors){
    const l=g.createLinearGradient(0,y,0,z);
    colors.forEach((color,i)=>l.addColorStop(i/(colors.length-1),color));return l;
  }
  function type(text,x,y,size,width,color,edge=0){
    g.font='900 '+size+'px "'+p.brand.font+'", sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    const s=min(1,width/Math.max(1,g.measureText(text).width));
    layer(x,y,0,s,()=>{
      g.lineWidth=size*.034;g.strokeStyle=color;g.fillStyle=color;
      if(edge){g.lineWidth=edge;g.strokeStyle=ink;g.strokeText(text,0,0);g.lineWidth=size*.034;g.strokeStyle=color}
      g.strokeText(text,0,0);g.fillText(text,0,0);
    });
  }
  function gleam(x,y,r,col){
    layer(x,y,.15,r/50,()=>shape('M0 -52Q4 -5 38 0Q4 5 0 52Q-4 5 -38 0Q-4 -5 0 -52',col))
  }
  function cone(){
    const body=new Path2D('M-182 75L-18 552Q0 591 18 552L182 75Z');
    g.save();g.clip(body);g.fillStyle=shade(75,560,ink,lemon,lemon,berry);
    g.fillRect(-190,70,380,520);
    for(let i=-4;i<=15;i++){
      for(const side of [1,-1]){
        g.beginPath();g.moveTo(-194,i*63-143*side);g.lineTo(194,i*63+143*side);fill(null,ink+'80',14);
        g.translate(0,-7);fill(null,cream+'BA',6);g.translate(0,7);
      }
    }
    shape('M65 80L-15 557L22 568L192 77Z',ink+'42');
    g.restore();g.strokeStyle=ink;g.lineWidth=10;g.stroke(body);
    box(-198,57,396,64,21,lemon,ink,9);
  }
  function scoop(i){
    const flavor=[berry,mint,lemon,cream,ink][i];
    const glaze=[lemon,berry,cream,mint,lemon][i];
    const surface=g.createRadialGradient(-82,-107,8,0,-20,224);
    surface.addColorStop(0,cream);surface.addColorStop(.57,flavor);surface.addColorStop(.77,flavor);surface.addColorStop(1,ink);
    const body='M-206 16C-233 -225 129 -291 194 -70Q202 -45 203 6C264 53 218 122 157 99Q126 165 64 114Q-3 153 -64 112Q-119 151 -158 100Q-267 121 -206 16Z';
    shape(body,surface,ink,10);
    shape('M-203 2Q-155 99 -84 45Q-17 100 28 44Q90 87 116 42Q204 61 195 -56Q230 26 183 69Q132 95 96 76Q-17 144 -93 83Q-202 110 -203 2',ink+'22');
    // Filete de calda e confeitos em posições estáveis.
    shape('M-181 -93C-114 -238 90 -212 157 -121Q200 -60 145 -73Q104 -106 106 -43Q100 33 67 -21Q59 -91 22 -75Q-53 -59 -76 -109Q-120 -151 -137 -62Q-174 -9 -181 -93Z',glaze,ink,7);
    for(let j=0;j<8;j++)layer(-124+j*35,-124-32*sin(j*.45)-17*cos(j*9+i),j*5+i,1,()=>box(-6,-16,12,32,6,[ink,berry,cream,mint][j%4]));
    layer(-130,-22,.36,1,()=>oval(0,0,17,39,cream+'CD'));
    oval(-92,27,11,11,cream+'DC');
    if(!i) {
      const blink=1-.91*Math.pow(max(0,cos(t*3.3)),42);
      for(const x of [-50,50])oval(x,22,14,24*blink,ink);
      g.beginPath();g.arc(0,45,t>=4.13&&t<8.13?14:24,0,t>=4.13&&t<8.13?tau:PI);
      fill(t>=4.13&&t<8.13?ink:null,ink,8);
    }
  }
  function tower(x,y,angle,scale,balls){
    layer(x,y,angle,scale,()=>{
      cone();
      let tip=0;
      balls.forEach((s,i)=>{
        const sway=i*6*sin(i+t*4), top=-205*i;
        layer(sway,top,-.055*i*sin(t*3),s,()=>scoop(i));tip+=s;
      });
      // Cereja com haste flexível.
      layer(35,-193-205*(tip-1),.24*sin(t*4),1,()=>{
        g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-25,-65,46,-113);fill(null,ink,10);
        oval(0,0,49,46,ink);
        oval(1,-2,40,36,berry);
        oval(-12,-12,11,9,cream);
      });
    });
  }
  function bubble(text){
    box(-392,-105,784,210,86,ink);
    box(-392,-120,784,210,86,cream,ink,8);
    shape('M-220 78L-241 138L-128 77',cream);
    box(-322,-172,192,77,38,lemon,ink);
    type(c.friend,-226,-130,46,158,ink);
    type(text,0,-1,85,696,ink);
  }
  function cursor(x,y,tap){
    layer(x,y,-.25,1-.17*Math.exp(-450*(t-tap)**2),()=>{
      shape('M0 0L3 144L42 106L82 172L117 146L74 87L138 81Z',cream,ink,10);
    })
  }
  const X=515,F=t>=4.13&&t<6.15,ending=t>=11.76;
  const paper=F?berry:ending?mint:t>=2.35&&t<4.13?mint:lemon;
  g.lineJoin='round';g.lineCap='round';
  g.fillStyle=shade(0,1920,paper,paper,F?ink:cream);g.fillRect(0,0,1080,1920);
  layer(X,1010,.06*t,1,()=>{
    for(let i=0;i<20;i++)layer(0,0,tau*i/20,1,()=>shape('M0 0L-103 -1398L87 -1398Z',cream+(F?'30':'45')));
  });
  for(let i=0;i<44;i++){
    const x=28+(i*557)%1030;
    if(x>100&&x<959)continue;
    const y=(i*367+50*t)%2010-40;
    if(i%4===0)gleam(x,y,28+13*sin(i+t*4),ink);
    else layer(x,y,t+i,1,()=>box(-8,-22,16,44,8,[mint,lemon,berry,cream][i%4],ink,4));
  }
  const start=t<2.35?ease(2.12,2.57):0,reduce=ease(7.6,8.38);
  const first=[1,0,0,0,0], full=first.map(()=>1);
  const bounce=16*sin(t*4);
  if(t<2.35||t>=9.26&&!ending){
    const entry=t<2.35?0:9.26;
    layer(X,414+24*(1-pop(entry)),.03*sin(t*2)-.06,(.92+.08*pop(entry))*(1-.22*start),()=>bubble(entry?c.explanation:c.request));
    tower(X+20,911+bounce,.12*sin(3*t)-.05,1.075-.5*start,first);
    gleam(188,704,47+9*sin(t*4),cream);gleam(838,1070,66+12*cos(t*5),berry);
  }else if(t<4.13) {
    const n=min(4,max(0,Math.floor((t-2.95)/.31)+1));
    type(c.finger,X,302,132,810,ink);
    const balls=full.map((v,i)=>i?pop(2.95+.31*(i-1),.18):v);
    tower(X,805+(balls.reduce((a,b)=>a+b)-1)*52,.04*sin(t*7),.55,balls);
    box(202,1394,626,137,69,ink);type(c.count[n],X,1468,86,174,cream);
    for(const sign of [-1,1]){
      const cx=X+sign*238;
      oval(cx,1462,53,53,sign===1?lemon:cream);
      box(cx-25,1457,50,10,4,ink);if(sign===1)box(cx-5,1437,10,50,4,ink);
    }
    cursor(755+50*(1-ease(2.42,2.93)),1464,2.95+.31*max(0,n-1));
  }else if(F){
    layer(X,344,-.1,.81+.19*pop(4.13),()=>type(c.panic,0,0,206,796,cream,24));
    tower(X-42+10*sin(t*35),1173,.22+.15*cos(t*7),.584+.015*cos(t*9),full);
    for(let i=0;i<7;i++)gleam(168+i*122,1030+438*sin(i*2.8+t*2),38+8*cos(t*5+i),cream);
  }else if(t<9.26){
    const balls=full.map((v,i)=>i?1-ease(7.7+.12*(4-i),7.85+.12*(4-i)):v);
    type(t<8.23?c.fix:c.fixed,X,294,116,824,ink);
    tower(X,998-247*reduce,.04*sin(t*5),.51+.42*reduce,balls);
    layer(X,1413,0,1-.08*Math.exp(-375*(t-7.67)**2),()=>{
      box(-293,-84,586,168,84,ink);
      type(c.undo,0,3,80,477,cream);
    });
    if(t<8.06)cursor(698+166*(1-ease(6.6,7.6)),1430+92*(1-ease(6.6,7.6)),7.67);
  }else{
    const balls=full.map((_,i)=>i?pop(11.81+(i-1)*.23,.24):1);
    tower(X,1113,.22*sin(t*4),.457,balls);
    layer(X,323,-.056,.94+.06*pop(11.76),()=>{
      type(c.ending[0],0,-49,136,810,ink);type(c.ending[1],0,93,152,828,ink);
    });
    layer(X,1492,0,pop(12.26),()=>type(p.brand.name,0,0,112,767,ink));
  }
  for(const cut of [2.35,6.15,9.26,11.76]){
    if(t>cut-.17&&t<cut+.18){
      const k=u(cut-.17,cut+.18);
      layer(-1030+3140*k,950,-.12,1,()=>{
        box(-895,-1520,1790,3040,345,ink);box(-867,-1520,1734,3040,345,cream);
      });
    }
  }
}
