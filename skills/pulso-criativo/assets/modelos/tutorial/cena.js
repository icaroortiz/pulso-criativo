// Aparelho ilustrado. Cada coluna da tela compartilha a projeção do aro e do toque.
function draw(ctx,p,t) {
  const [ink,blue,sun,paper,sky]=p.brand.colors, c=p.content;
  const {cos,sin,PI,min,max,round}=Math, tau=2*PI,X=516;
  let g=ctx;
  function ease(a,b){const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
  function bounce(start,d=.42){const v=1-max(0,min(1,(t-start)/d));return 1+1.6*v*v-2.6*v*v*v}
  function at(x,y,angle,s,fn) {
    if(s<=0)return;
    g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore();
  }
  function fill(color){g.fillStyle=color;g.fill()}
  function box(x,y,w,h,r,col){
    g.beginPath();g.roundRect(x,y,w,h,r);fill(col)
  }
  function dot(x,y,r,col){g.beginPath();g.arc(x,y,r,0,tau);fill(col)}
  function line(points,col,w,closed=false){
    g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);
    if(closed){g.closePath();fill(col)}
    else {g.strokeStyle=col;g.lineWidth=w;g.stroke()}
  }
  function grad(y1,y2,...cols){
    const b=g.createLinearGradient(0,y1,0,y2);
    cols.forEach((color,j)=>b.addColorStop(j/(cols.length-1),color));return b;
  }
  function type(str,x,y,size,width,col,weight=800,align='center'){
    g.font=weight+' '+size+'px "'+p.brand.font+'", sans-serif';
    const s=min(1,width/max(1,g.measureText(str).width));
    at(x,y,0,s,()=>{
      g.textBaseline='middle';g.textAlign=align;g.fillStyle=col;g.fillText(str,0,0);
      if(weight>=850){g.strokeStyle=col;g.lineWidth=.025*size;g.strokeText(str,0,0)}
    });
  }
  function pin(x,y,s,col,hole){
    at(x,y,0,s,()=>{dot(0,0,22,col);line([[-20,10],[0,40],[20,10]],col,0,true);dot(0,0,9,hole)})
  }
  function stamp(x,y,r,col){
    at(x,y,.22,r/100,()=>{
      for(const radius of [96,82]){g.beginPath();g.arc(0,0,radius,0,tau);g.strokeStyle=col;g.lineWidth=4;g.stroke()}
      for(let i=-1;i<=1;i++) {
        g.beginPath();g.moveTo(80,i*20);g.bezierCurveTo(148,-48+i*20,171,35+i*20,272,-17+i*20);
        g.strokeStyle=col;g.lineWidth=5;g.stroke()
      }
      pin(0,-26,1.13,col,paper);type(c.postmark,0,41,26,111,col)
    })
  }
  // Paisagens em camadas, com recortes de papel e reflexos calculados por tempo.
  function landscape(x,y,w,h,variant=0,r=0) {
    const sea=[blue,ink,sky][variant], hills=[ink,blue,ink][variant], disc=[sun,paper,sun][variant];
    g.save();g.translate(x,y);
    box(0,0,w,h,r,grad(0,h*.74,...[[sky,paper],[sun,sky],[blue,sky]][variant]));g.clip();
    g.scale(w/600,h/540);
    const sx=365+variant*47;
    dot(sx,183,101,disc);
    for(let i=0;i<4;i++){
      const a=(t*14+i*147)%795-140, y=69+i%3*43;
      box(a,y,113,5,2,paper+'cc');box(a+53,y+10,41,3,2,paper);
    }
    g.fillStyle=grad(252,534,sky,sea,sea);g.fillRect(0,252,600,308);
    for(let i=0;i<30;i++) {
      const y=253+i*9, x=sx+sin(i*9+t*2)*17, w=86-i*2+10*cos(i*8+t);
      box(x-w,y,w*2,4,2,disc+(i<12?'df':'66'))
    }
    line([[0,142],[94,174],[153,235],[235,249],[333,289],[0,289]],blue,0,true);
    line([[0,194],[84,207],[154,281],[201,299],[310,332],[0,332]],hills,0,true);
    line([[605,187],[518,245],[500,265],[435,296],[605,296]],hills,0,true);
    for(let i=0;i<26;i++)box((i*33+19*sin(i*4+t))%566,322+(i*29)%223,19+12*sin(i*3),4,2,paper+'77');
    if(!variant){
      at(116,220,0,1,()=>{
        line([[-15,-87],[15,-87],[26,20],[-26,20]],paper,0,true);
        box(-19,-77,38,23,0,sun);box(-25,-92,50,7,2,ink);
        box(-14,-120,28,29,0,ink);box(-10,-115,20,18,0,paper);
        line([[-21,-120],[0,-139],[21,-120]],sun,0,true);box(-4,-34,8,14,0,ink);
      });
    }
    for(let i=0;i<3;i++) {
      const x=198+i*34+6*t,y=51+16*sin(t*.7+i*2);
      g.beginPath();g.moveTo(x-13,y);g.quadraticCurveTo(x-5,y, x,y+8);
      g.quadraticCurveTo(x+5,y,x+13,y);g.strokeStyle=hills;g.lineWidth=4;g.stroke();
    }
    at(232+32*sin(t*.7+variant),411+5*cos(t*2),.04*sin(t*3),variant?.63:1,()=>{
      line([[-54,-13],[55,-13],[34,8],[-41,8]],paper,0,true);line([[-54,-13],[55,-13]],ink,7);
      line([[3,-134],[3,-19],[-48,-19]],paper,0,true);
      line([[10,-107],[10,-19],[47,-19]],sun,0,true);
    });
    g.restore();
  }
  function postal(x,y,r,s,variant=0) {
    at(x,y,r,s,()=>{
      box(-330,-350,660,700,7,paper);
      landscape(-303,-323,606,537,variant);
      pin(-268,274,.84,blue,paper);
      type(c.photoLabel,-230,281,53,425,ink,850,'left');
      stamp(225,257,74,ink);
    })
  }
  function stack(end){
    const z=end?ease(17.21,17.74):1-ease(1.68,2.14);
    const y=1027+14*sin(t*3)+420*(1-z);
    for(const side of [-1,1]){
      const a=side*(.32+.12*sin(t*2)), f=side===1?2:1;
      at(X+side*206*z,y+23,a,z,()=>{box(-309,-340,618,680,5,ink+'38');box(-309,-350,618,680,5,paper);landscape(-282,-323,564,620,f)});
    }
    at(X,y,-.122+.05*sin(t*3),z*(end?.96:1.03),()=>{
      box(-334,-330,668,720,12,ink+'33');postal(0,0,0,1)
    });
    const lines=end?c.finish:c.intro;
    at(X,313+55*(1-z),0,z,()=>type(lines[0],0,0,142,810,paper,900));
    at(X,463+82*(1-z),-.04,z,()=>type(lines[1],0,0,165,815,sun,900));
    at(X,1505,0,z,()=>type(p.brand.name,0,0,85,765,ink,900));
  }
  function tap(x,y,when){
    const d=when-t,ring=ease(when,when+.33);
    if(d>.6||d<-.33)return;
    const s=ease(when-.34,when-.08)*(1-ring);
    g.save();g.globalAlpha=.79*s;
    dot(x,y,53+ring*69,paper);dot(x,y,44+ring*63,blue);
    dot(x,y,34-14*Math.exp(-d*d*232),paper);g.restore();
  }
  function pill(text,x,y,w,color,fg) {
    box(x-w/2,y-64,w,128,64,color);type(text,x,y+4,47,w-45,fg,860)
  }
  function check(x,y,r){
    dot(x,y,r,blue);
    line([[x-.42*r,y+.02*r],[x-.1*r,y+.34*r],[x+.44*r,y-.32*r]],paper,r*.16);
  }
  function ui(){
    g.lineCap='round';g.lineJoin='round';
    const gallery=t>=3.88&&t<5.88, edit=t>=5.88, reveal=t>=11.95;
    box(0,0,720,1340,84,paper);g.clip();
    box(264,28,192,46,24,ink);dot(419,51,9,blue);
    for(let i=0;i<4;i++)box(64+i*12,64-i*6,8,10+i*6,4,ink);
    box(604,47,57,25,6,ink);box(663,54,4,10,2,ink);box(609,52,42,15,3,paper);
    type(!edit?(gallery?c.albumTitle:p.brand.name):reveal?c.preview:c.placeTitle,360,161,63,520,ink,860);
    if(!gallery&&!edit){
      for(const i of [2,1,0])at(360,627,(i-1)*.11+(i===0?.05:0),1,()=>{
        box(-260,-341,520,682,28,paper);
        landscape(-250,-331,500,662,i,25);
      });
      pill(c.open,360,1130,550,blue,paper);tap(360,1130,3.6);
    }else if(gallery){
      landscape(40,261,640,534,0,32);
      type(c.album,50,863,50,515,ink,830,'left');
      landscape(40,927,307,260,1,31);landscape(373,927,307,260,2,31);
      tap(354,578,5.56);
      if(t>=5.56)check(617,330,40*bounce(5.56,.23));
    }else if(!reveal){
      const framed=ease(7.5,7.91), geo=ease(9.33,9.6);
      const l=34+48*framed, w=720-2*l;
      box(38,246,644,645,20,ink+'16');box(40,240,640,645,20,sky+'55');
      landscape(l,235+52*framed,w,648-215*framed,0,30-30*framed);
      if(geo>0)at(132,795,0,geo,()=>{
        pin(-23,-5,1.05,blue,paper);type(c.photoLabel,22,0,52,422,ink,820,'left')
      });
      if(t<7.98) {
        box(52,934,616,132,66,ink+'12');box(59+framed*305,941,296,118,59,blue);
        c.styles.forEach((txt,i)=>type(txt,207+i*305,1004,49,240,(i===0)===(framed<.5)?paper:ink,820));
        tap(512,1000,7.5);
      }else if(t<10){
        type(c.place,62,1009,51,399,ink,840,'left');
        box(480,943,181,120,60,geo>.5?blue:ink+'88');dot(540+geo*61,1003,48,paper);tap(569,1002,9.33);
      }else{
        const typed=Array.from(c.note),k=round(typed.length*ease(10.14,11.47));
        type(typed.slice(0,k).join(''),59,1008,50,596,ink,800,'left');
        box(59,1082,600,5,2,blue);
      }
    }else{
      at(360,643,-.06,1,()=>{
        box(-296,-315,592,630,14,ink+'28');
        postal(0,-8,0,.88)
      });
      type(c.note,360,1001,48,580,ink,700);
      if(t<14.63){pill(c.submit,360,1130,550,blue,paper);tap(360,1130,14.6)}
      else at(360,1130,0,bounce(14.63),()=>{
        check(-205,0,44);type(c.done,39,2,56,372,ink,840)
      });
    }
    box(241,1297,238,11,6,ink);
  }
  // Construção em perspectiva por faixas verticais. Nos closes a câmera fica de frente.
  function phone(cx,cy,k,roll,yaw){
    at(cx,cy,roll,k,()=>{
      const turn=sin(yaw),facing=cos(yaw),d=2550;
      const metal=grad(-706,706,ink,paper,blue,ink,sky,paper,ink);
      const screenWidth=720,screenHeight=1340;
      if(Math.abs(yaw)<.001){
        box(-384,-694,768,1388,104,metal);box(-380,-690,760,1380,101,ink);
        at(-360,-670,0,1,ui);
        return;
      }
      // A tela auxiliar é redesenhada por inteiro a cada quadro.
      const surface=draw.buffer||(draw.buffer=document.createElement('canvas'));
      surface.width=screenWidth;surface.height=screenHeight;
      g=surface.getContext('2d');ui();g=ctx;
      function projection(x,z){
        const scale=d/(d+x*turn-z*facing);
        return [(x*facing+z*turn)*scale,scale];
      }
      for(let z=-46;z<=0;z+=2){
        const edges=[];
        for(const [sx,sy,from] of [[1,-1,-PI/2],[1,1,0],[-1,1,PI/2],[-1,-1,PI]]){
          for(let j=0;j<=12;j++){
            const a=from+j*PI/24;
            const [x,s]=projection(sx*280+104*cos(a),z);
            edges.push([x,(sy*590+104*sin(a))*s]);
          }
        }
        line(edges,z===0?ink:metal,0,true);
      }
      for(let x=-360;x<360;x+=3){
        const [l,s]=projection(x,0),[r,h]=projection(x+3,0);
        g.drawImage(surface,x+360,0,3,1340,l,-335*(s+h),r-l+.57,670*(s+h));
      }
    })
  }
  g.lineCap='round';g.lineJoin='round';
  g.fillStyle=grad(0,1920,ink,blue,sky);g.fillRect(0,0,1080,1920);
  for(let j=0;j<14;j++){
    g.beginPath();g.moveTo(-10,1400+j*46);
    const drift=40*sin(j*.28+t);
    g.bezierCurveTo(355,1390+j*26+drift,810,1200+j*48,1090,981+j*72+drift);
    g.strokeStyle=paper+'48';g.lineWidth=3;g.stroke()
  }
  dot(1036+41*sin(t),1308,296,sun);dot(13,1074+130*cos(t*.86),130,sky);
  if(t<2.1)stack(false);
  if(t>=1.7&&t<17.78){
    const arrive=ease(1.72,2.4),leave=ease(16.94,17.72);
    const album=ease(3.83,4.64)-ease(5.67,6.32);
    const detail=ease(6.31,6.98)-ease(11.65,12.35);
    const save=ease(13.62,14.13)-ease(14.86,15.56);
    const zoom=album+detail+save;
    const yaw=.6*(1-ease(2.22,3.38))-.58*ease(15.51,17.4)+.35*sin(PI*ease(11.68,12.47));
    const angle=-.095*(1-ease(2.15,3.36))+.097*ease(15.71,17.32);
    const cy=1004+1689*(1-arrive+leave)+230*album-205*detail-199*save;
    phone(X,cy,.84+.27*zoom+.07*detail+.01*save,angle,yaw);
    if(t>=2&&t<17.42){
      const n=p.chapters.findLastIndex(a=>t>=a.at)-1;
      const enter=ease(p.chapters[n+1].at,p.chapters[n+1].at+.22);
      g.fillStyle=grad(0,445,ink,ink,ink,ink,ink+'00');g.globalAlpha=min(1,zoom*5);g.fillRect(0,0,1080,445);g.globalAlpha=1;
      type(c.steps[n],X,271+22*(1-enter),112,811,paper,900);
      const progress=(t-2)/15.5;
      box(302,366,428,7,4,paper+'4a');box(302,366,428*progress,7,4,sun);
    }
  }
  if(t>=17.25)stack(true);
}
