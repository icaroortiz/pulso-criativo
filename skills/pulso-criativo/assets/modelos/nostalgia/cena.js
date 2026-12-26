// Nostalgia · Três versões do arquivo e uma mudança de suporte.
function draw(g,p,t){
  const [ink,blue,lime,paper,pink]=p.brand.colors;
  const copy=p.content;
  const {sin,cos,PI,min,max,abs}=Math;
  const tau=2*PI;
  const clamp=u=>max(0,min(1,u));
  const unit=(a,b)=>clamp((t-a)/(b-a));
  const ease=(a,b)=>1-(1-unit(a,b))**3;
  const bounce=(a,b)=>{
    const q=1-unit(a,b);
    return 1+1.45*q*q-2.45*q*q*q;
  };
  const phase=p.chapters.findLastIndex(c=>t>=c.at);
  const start=p.chapters[phase].at;
  const centered=(x,y,scale,rotation,paint)=>{
    if(scale<=0)return;
    g.save();g.translate(x,y);g.rotate(rotation);g.scale(scale,scale);
    paint();g.restore();
  };
  const fill=c=>{g.fillStyle=c;g.fill()};
  function bar(x,y,w,h,r,c){
    g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);fill(c);
  }
  function oval(x,y,w,h,c){
    g.beginPath();g.ellipse(x,y,w,h,0,0,tau);fill(c);
  }
  function grad(y,end,...stops){
    const color=g.createLinearGradient(0,y,0,end);
    stops.forEach((s,i)=>color.addColorStop(i/(stops.length-1),s));
    return color;
  }
  function type(str,x,y,size,limit,color,weight=900){
    const choose=size=>weight+' '+size+'px "'+p.brand.font+'", sans-serif';
    g.font=choose(size);
    const n=size*min(1,limit/max(1,g.measureText(str).width));
    g.font=choose(n);g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
    if(weight>800){g.lineWidth=.043*n;g.strokeStyle=color;g.strokeText(str,x,y);}
    g.fillStyle=color;g.fillText(str,x,y);
  }
  function sparkle(x,y,size){
    centered(x,y,size*(.7+.25*sin(t*5+x)),0,()=>{
      const path=new Path2D('M0 -1 Q.08 -.08 1 0 Q.08 .08 0 1 Q-.08 .08 -1 0 Q-.08 -.08 0 -1');
      g.fillStyle=paper;g.fill(path);
    });
  }
  function cloud(color){
    g.beginPath();
    g.moveTo(-196,101);g.bezierCurveTo(-322,101,-325,-89,-181,-86);
    g.bezierCurveTo(-144,-222,64,-242,111,-111);
    g.bezierCurveTo(180,-139,224,-90,218,-53);
    g.bezierCurveTo(315,-46,319,101,196,101);
    g.closePath();fill(color);
  }
  function disk(happy){
    // Carcaça, trava metálica, janela, etiqueta e dois furos.
    bar(0,14,493,493,51,ink);
    bar(0,0,493,493,51,grad(-247,248,paper,pink,pink));
    bar(0,1,467,465,38,pink);
    bar(0,-159,304,183,15,ink);
    bar(19,-163,241,176,12,grad(-251,-73,paper,blue,paper,paper));
    bar(71,-165,49,131,4,ink);
    bar(0,93,369,285,15,ink);
    bar(0,96,351,278,10,paper);
    bar(0,205,351,57,[0,0,10,10],blue);
    for(const s of [-1,1]){
      bar(211*s,192,28,34,4,ink);
      oval(99*s,93,29,16,pink+'b0');
      if(happy && s<0){
        g.beginPath();g.arc(64*s,67,19,PI,tau);
        g.strokeStyle=ink;g.lineCap='round';g.lineWidth=11;g.stroke();
      }else{
        oval(64*s,55,16,26,ink);oval(64*s-4,46,5,6,paper);
      }
    }
    g.lineWidth=10;g.lineCap='round';g.strokeStyle=ink;
    g.beginPath();g.arc(0,78,26,.1*PI,.9*PI);g.stroke();
  }
  function title(lines,top=345){
    lines.forEach((s,i)=>{
      const enter=bounce(start+i*.1,start+.38+i*.1);
      centered(520,top+i*150+42*(1-enter),.85+.15*enter,-.048,()=>{
        type(s,0,12,139,838,ink+'95');
        type(s,0,0,139,838,i===0?paper:lime);
      });
    });
  }
  function popup(item){
    bar(0,16,795,220,28,ink+'63');
    bar(0,0,795,219,26,ink);
    bar(0,-3,781,213,21,grad(-110,-26,paper,blue,blue));
    bar(0,34,763,124,12,paper);
    type(copy.noticeTitle,-143,-67,41,370,paper,700);
    bar(328,-66,63,60,10,pink);
    centered(328,-66,1,.785,()=>{
      bar(0,0,43,8,4,ink);bar(0,0,8,43,4,ink);
    });
    centered(-302,33,.17,-.1,()=>disk(false));
    type(item.file,43,36,53,570,ink,700);
  }
  function pointer(){
    const move=ease(9.42,9.96);
    const press=max(0,1-abs(t-9.97)/.11);
    centered(863-169*move,1447-130*move,(1-press*.24)*bounce(8.93,9.34)*(1-ease(10.03,10.31)),-.22,()=>{
      const arrow=new Path2D('M0 0H24V24H48V48H72V72H96V96H120V120H72V144H96V188H52V144H28V119H0Z');
      g.strokeStyle=ink;g.lineWidth=15;g.stroke(arrow);g.fillStyle=paper;g.fill(arrow);
    });
  }
  // Céu e dois morros com velocidades diferentes.
  g.fillStyle=grad(0,1650,ink,blue,blue,paper);
  g.fillRect(0,0,1080,1920);
  for(let i=0;i<6;i++){
    centered((i*721+336+t*(i+4)*4)%2020-490,650+(i*121)%690,.54+i*.07,0,()=>{
      cloud(paper+'43');
    });
  }
  for(let j=0;j<2;j++){
    const y=1501+j*194;
    oval(1027-894*j+sin(.41*t)*85*(1+j),y+478,1576,610,grad(y-134,y+296,lime,blue));
  }
  for(let i=0;i<16;i++){
    centered((i*323+62+sin(.41*t)*217+1360)%1350-125,1661+(151*i)%271,.5+i%4*.25,i+t*.27,()=>{
      for(let k=0;k<6;k++){
        g.rotate(PI/3);oval(14,0,11,6,paper);
      }
      oval(0,0,8,8,pink);
    });
  }
  sparkle(140,652,35);sparkle(935,210,43);sparkle(938,1305,43);sparkle(116,1230,44);

  if(phase===0){
    title(copy.intro,357);
    centered(521,1040+sin(3*t)*34-640*unit(1.97,2.25)**2,.86+.25*bounce(0,.5),-.14+sin(t*3)*.11,()=>{
      disk(t>1.15&&t<1.39);
    });
    sparkle(788,787,79);
  }else if(phase===1){
    const n=min(2,Math.floor((t-start)/1.85));
    const on=start+n*1.85;
    centered(520,403,.84+.16*bounce(on,on+.32),-.046,()=>{
      type(copy.notices[n].line,0,12,142,764,ink+'70');
      type(copy.notices[n].line,0,0,142,764,paper);
      g.strokeStyle=lime;g.lineCap='round';g.lineWidth=16;
      g.beginPath();g.moveTo(-159,98);g.quadraticCurveTo(-79,65,-159+314*ease(on,on+.42),98);g.stroke();
    });
    copy.notices.forEach((item,i)=>{
      const a=start+i*1.85, enter=bounce(a,a+.39),exit=unit(7.68+i*.04,7.92+i*.04);
      const y=726+i*254+73*(1-enter)+sin(t*3+i)*6;
      centered(516+exit**2*1110,y,enter,-.02+.02*i,()=>popup(item));
    });
  }else if(phase===2){
    title(copy.change);
    const transfer=ease(10.03,10.54),done=transfer===1;
    centered(520,865+sin(t*3)*13,.72+.32*transfer,-.037,()=>{
      centered(0,19,1,0,()=>cloud(blue+'80'));
      cloud(paper);
      if(transfer>0){
        centered(0,-23,bounce(10.4,10.81),0,()=>{
          g.strokeStyle=blue;g.lineWidth=36;g.lineCap='round';g.lineJoin='round';
          g.beginPath();g.moveTo(-93,-25);g.lineTo(-29,35);g.lineTo(84,-73);g.stroke();
        });
      }
    });
    centered(520,1037-224*transfer,.49*(1-transfer)*bounce(8,8.48),-.17+transfer*.5,()=>disk(false));
    centered(520,1283,bounce(8.32,8.73)*(1-.06*max(0,1-abs(t-9.97)/.12)),0,()=>{
      bar(0,11,686,176,88,ink);
      bar(0,0,686,172,86,paper);
      bar(0,0,668,153,77,done?lime:blue);
      type(done?copy.confirm:copy.action,0,0,62,584,done?ink:paper);
    });
    pointer();
  }else{
    const last=phase===4, arrive=bounce(12,12.46);
    const mid=ease(14,14.43);
    centered(520,1117-mid*225+sin(t*3)*15,.9+.1*mid,0,()=>{
      centered(0,-202+87*(1-arrive),.83*arrive,-.14+.07*sin(t*3),()=>disk(true));
      centered(0,165,1.07,0,()=>cloud(paper));
      sparkle(316,-27,57);
    });
    if(!last)title(copy.question);
    else centered(520,1280,.77+.23*bounce(14,14.42),0,()=>{
      bar(0,0,802,184,94,ink);type(p.brand.name,0,0,106,713,paper);
    });
  }
}
