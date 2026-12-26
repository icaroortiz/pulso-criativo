// Velo. A mesma amostra de tempo deve produzir a mesma imagem, mesmo após rebobinar.
function draw(ctx, p, t, media) {
  const [ink, blue, lime, paper, orange] = p.brand.colors;
  const copy = p.content;
  const {PI, cos, sin, min, max, hypot, sqrt, atan2} = Math;
  const tau = 2 * PI;
  const clamp = x => min(1, max(0,x));
  const mix = (a,b,x) => a + (b-a) * x;
  const unit = (start, end) => clamp((t-start)/(end-start));
  const smooth = (a,b) => { const q = unit(a,b); return q*q*(3-2*q); };
  const out = (a,b) => 1 - (1-unit(a,b))**4;
  const bounce = (a,b) => {
    const x = 1-unit(a,b);
    return 1 + 1.58*x*x - 2.58*x*x*x;
  };
  function layer(x,y,scale,theta,fn,opacity=1) {
    if(scale<=0 || opacity<=0) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(theta);
    ctx.scale(scale,scale);
    ctx.globalAlpha *= clamp(opacity);
    fn();
    ctx.restore();
  }
  function paint(path, fill, stroke, weight) {
    if(fill) {ctx.fillStyle = fill; ctx.fill(path);}
    if(stroke) {ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(path);}
  }
  function shape(d, fill, stroke, weight) {
    paint(new Path2D(d),fill,stroke,weight);
  }
  function line(points, color, weight) {
    const path = new Path2D();
    for(const [i,[x,y]] of points.entries()) {
      if(!i) path.moveTo(x,y);
      else path.lineTo(x,y);
    }
    paint(path,null,color,weight);
  }
  function rect(x,y,width,height,fill,radius=0,stroke,weight) {
    const path = new Path2D();
    path.roundRect(x,y,width,height,radius);
    paint(path,fill,stroke,weight);
  }
  function circle(x,y,r,fill,stroke,weight) {
    const path = new Path2D();
    path.arc(x,y,r,0,tau);
    paint(path,fill,stroke,weight);
  }
  function gradient(x1,y1,x2,y2,...colors) {
    const gr = ctx.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));
    return gr;
  }
  // Corpo com espaçamento óptico e largura máxima. Para outra língua, reveja as quebras.
  function text(value,x,y,size,color,maxWidth,align='center',heavy=false) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = '900 '+size+'px Arial, sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.letterSpacing = -size*(heavy ? .036 : .023)+'px';
    if (heavy) {
      ctx.lineWidth = size*.032;
      ctx.strokeStyle = color;
      ctx.strokeText(value,x,y,maxWidth);
    }
    ctx.fillText(value,x,y,maxWidth);
    ctx.restore();
  }
  function wordmark(x,y,size,color) {
    layer(x,y,size,0,()=>{
      ctx.transform(1,0,-.2,1,0,0);
      shape('M-129 -29H-79L-95 -14H-129ZM-140 -6H-88L-104 9H-140ZM-151 17H-100L-116 32H-151Z',color);
      text(p.brand.name,-71,32,94,color,205,'left',true);
    });
  }
  function headline(words, start, fg, accent, y) {
    words.forEach((word,index)=>{
      const a = start+index*.145;
      const q = out(a,a+.48);
      layer(502,y+index*181+130*(1-q),.91+.09*q,0,()=>{
        if(index) ctx.transform(1,0,-.155,1,0,0);
        text(word,0,0,200,index?accent:fg,818,'center',true);
      },q);
    });
  }
  function streak(x,y,length,width,color) {
    layer(x,y,1,0,()=>{
      ctx.transform(1,0,-.75,1,0,0);
      rect(-length,-width/2,length,width,color);
    });
  }
  function wheel() {
    const angle = t*5.3;
    circle(0,0,174,null,ink,25);
    circle(0,0,160,null,paper,4);
    circle(0,0,167,null,'#54506B',4);
    layer(0,0,1,angle,()=>{
      for(let i=0;i<16;i++){
        const a = i*tau/16;
        line([[15*cos(a+.25),15*sin(a+.25)],[158*cos(a),158*sin(a)]],ink,2.4);
      }
      for(let n=0;n<2;n++){
        const path = new Path2D();
        path.arc(0,0,177,n*PI,n*PI+.45);
        paint(path,null,lime,6);
      }
      circle(0,0,23,ink);
      circle(0,0,13,paper);
    });
  }
  function bike() {
    // A perna acompanha a manivela. A posição do joelho preserva o comprimento da coxa e da canela.
    const crank = 5*t+.2;
    const pulse = sin(crank*2);
    const skin = '#B15B36', shine = '#F7A16B';
    function leg(theta,near) {
      const hip = [-80,-254+6*pulse];
      const ankle = [55*cos(theta)-20,54*sin(theta)-16];
      const dx = ankle[0]-hip[0], dy = ankle[1]-hip[1], len = hypot(dx,dy);
      const h = sqrt(164**2 - len*len/4);
      const knee = [hip[0]+dx/2+h*dy/len,hip[1]+dy/2-h*dx/len];
      const [ax,ay] = ankle;
      line([knee,ankle],near?skin:'#783321',43);
      if(near) line([[knee[0]+10,knee[1]-2],[mix(knee[0],ax,.62)+9,mix(knee[1],ay,.62)]],shine,6);
      line([hip,knee],near?ink:'#07060E',73);
      line([[ax,ay],[mix(ax,knee[0],.39),mix(ay,knee[1],.39)]],near?paper:'#AAAEC2',42);
      layer(ax,ay,1,.15*sin(theta),()=>{
        shape('M-20 -10L16 -9L23 -4L53 6Q58 7 56 16L-23 16Z',near?orange:'#803223',ink,4);
        line([[-20,13],[51,13]],paper,5);
        line([[12,-5],[4,4]],ink,4);
      });
      if(near) line([[hip[0]-1,hip[1]-7],[knee[0]-14,knee[1]-8]],blue,13);
    }
    layer(-254,0,1,0,wheel);
    layer(254,0,1,0,wheel);
    leg(crank+PI,false);
    shape('M-254 -25L-3 -38A38 38 0 0 1 -3 38L-254 25A25 25 0 0 1 -254 -25Z',null,ink,6);
    const frame = [[-254,0],[0,0],[-68,-202],[-254,0]];
    line(frame,ink,20);
    line([[0,0],[194,-183],[-68,-202]],ink,34);
    line([[254,0],[169,-279],[242,-276]],ink,24);
    line(frame,paper,11);
    line([[0,0],[194,-183],[-68,-202]],paper,23);
    line([[254,0],[169,-279],[242,-276]],paper,13);
    line([[-65,-200],[-81,-263]],ink,13);
    line([[-127,-258],[-45,-255]],ink,21);
    layer(105,-96,.32,-.753,()=>wordmark(0,0,.62,ink));
    circle(0,0,40,ink);
    circle(0,0,31,null,paper,4);
    line([[0,0],[55*cos(crank),54*sin(crank)]],ink,14);
    line([[55*cos(crank)-15,54*sin(crank)],[55*cos(crank)+15,54*sin(crank)]],ink,8);
    circle(0,0,9,paper);
    shape('M190 -279L248 -276C292 -272 281 -213 241 -219',null,ink,19);
    leg(crank,true);
    // Tronco, capacete e punhos. O braço compensa o balanço do ombro.
    layer(0,5*pulse,1,0,()=>{
      shape('M-129 -264Q-115 -343 16 -391L114 -370L110 -312L16 -276L-41 -226Z',ink);
      shape('M-141 -278Q-119 -353 28 -403L71 -407L130 -362L99 -318L20 -295L-110 -262Z',lime,ink,6);
      shape('M-133 -282L23 -321L-24 -294L57 -312L32 -299L-110 -266Z','#91BA02');
      line([[-84,-330],[-44,-346]],ink,8);
      line([[-98,-318],[-55,-334]],ink,6);
      shape('M74 -392L117 -429L151 -399L105 -357Z',skin,ink,5);
      layer(133,-414,1,.03*pulse,()=>{
        const tail = sin(t*12)*14;
        shape('M-30 -14 Q-68 -86 -145 '+(-24+tail)+' T-267 -18 Q-230 2 -180 '+(4+tail)+' Q-94 1 -84 -21 Q-77 -34 -36 2Z',ink);
        shape('M-57 0L-56 -28L-42 -32L-43 -4Z',orange);
        shape('M-37 -33L36 -49L52 -16L67 1L57 6L56 16L47 35L15 27L-6 12Z',shine,ink,6);
        pathHelmet();
      });
      const bend = 291;
      line([[98,-351],[169,-bend],[249,-276-5*pulse]],ink,42);
      line([[98,-351],[169,-bend],[249,-276-5*pulse]],shine,32);
      shape('M57 -353L79 -391Q108 -384 144 -334L106 -297L64 -326Z',lime,ink,5);
      line([[103,-309],[135,-338]],ink,7);
      circle(252,-274-5*pulse,24,ink);
      line([[243,-279-5*pulse],[259,-270-5*pulse]],orange,10);
    });
    function pathHelmet(){
      shape('M-73 -12C-52 -95 45 -93 70 -39L51 -24L-58 3Z',paper,ink,6);
      shape('M-56 -23L-12 -49L23 -50L-16 -37Z M-31 -17L-1 -31L34 -36L11 -25Z',ink);
      shape('M-16 -11L62 -31L58 -9L30 2L15 -9Z',ink);
      shape('M31 -17L54 -24L48 -13L37 -10Z',blue);
      line([[-16,-7],[8,30],[28,30]],ink,6);
      circle(-4,-7,9,skin);
      line([[42,10],[54,13]],ink,3);
    }
  }
  function city(finale) {
    rect(0,0,1080,1920,blue);
    const move = smooth(1.8,2.45);
    const speed = t*360;
    layer(540,1210,1,-.159,()=>{
      circle(154,-212,314,lime);
      for(let i=0;i<14;i++){
        layer((i*135-speed*.4+4000)%1740-870,170,1,0,()=>{
          const h = 250+120*sin(i*17);
          rect(-2,-h,138,h+130,i%3===0?'#0C1EE4':'#1731C4');
          for(let j=0;j<8;j++) {
            rect(14+j%2*40,-h+42*j+17,j%2?55:84,10,'#475EFF');
          }
        });
      }
      rect(-900,159,1800,920,ink);
      for(let i=0;i<7;i++) {
        streak((i*505-t*922+17100)%3500-1540,274,273,16,paper);
        streak((i*505-t*1500+23900)%3500-1540,412,355,52,blue);
        streak((i*505-t*1700+27000)%3500-1540,549,422,12,lime);
      }
      for(let i=0;i<12;i++){
        streak((i*269-t*773+19000)%1370-610,-564+i*51,166-49*cos(i),i%2?6:10,i%3?paper:lime);
      }
      const ride = finale ? 1 : out(.1,.89);
      layer(-970*(1-ride)-27+23*sin(t*2.3)+(finale?0:move*421),-18,.97,0,bike);
    });
    if(finale) {
      layer(505,454,bounce(9.77,10.35)*2.55,0,()=>wordmark(0,0,1,paper));
      layer(501,616,out(10.11,10.56),0,()=>text(copy.final,0,0,69,lime,815,'center',true));
    } else {
      layer(0,-282*move,1,0,()=>{
        wordmark(517,256,.64,lime);
        headline(copy.hook,-.32,paper,lime,447);
      },1-move);
    }
  }

  const route = [[-194,115],[-112,115],[-112,-22],[-32,-22],[42,-96],[42,-222],[151,-222],[151,-336]];
  const length = route.map(([x,y],n)=>n?hypot(x-route[n-1][0],y-route[n-1][1]):0);
  const total = length.reduce((a,b)=>a+b,0);
  function section(fraction) {
    let remain = total*fraction;
    const points = [route[0]];
    for(let n=1;n<route.length;n++) {
      const [x,y] = route[n-1];
      const [u,v] = route[n];
      const q = clamp(remain/length[n]);
      points.push([mix(x,u,q),mix(y,v,q)]);
      remain -= length[n];
      if(remain<=0) break;
    }
    return points;
  }
  function tap(x,y,at) {
    const q = unit(at,at+.53);
    const approach = out(at-.31,at);
    const strength = approach*(1-smooth(at+.06,at+.28));
    if(strength>0) layer(x+91*(1-approach),y+150*(1-approach),1,0,()=>{
      circle(0,0,47,paper,ink,3);
      circle(0,0,36,blue);
    },strength*.81);
    if(q>0 && q<1) {
      layer(x,y,1,0,()=>{
        circle(0,0,41+67*q,null,blue,9*(1-q));
      },1-q);
    }
  }
  function pin() {
    shape('M0 0Q-47 -44 -47 -75A47 47 0 1 1 47 -75Q47 -44 0 0Z',ink,paper,5);
    circle(0,-75,25,lime);
    shape('M-2 -91L-16 -70H-6V-62H3V-70H14L0 -91Z',ink);
  }
  function map(reveal,travel) {
    // As ruas e o percurso compartilham coordenadas. O mapa poderá sair do aparelho.
    rect(-1700,-1900,3400,3800,'#EDEADD');
    for(let i=-12;i<12;i++)for(let j=-14;j<12;j++){
      if((i*31+j*13)%3===0) rect(i*113+60,j*119+17,79,75,'#E4E0D3',9);
    }
    shape('M-377 352Q-360 97 -126 195T237 585L-35 682Z M80 -241L80 -405Q161 -540 349 -421L476 -272Q375 -172 80 -241Z','#B2DC8F');
    for(let i=-9;i<11;i++){
      const x=i*108+42;
      const y=i*99-22;
      line([[x,-1600],[x,1500]],paper,i%3?9:15);
      line([[-1500,y],[1400,y]],paper,10);
    }
    shape('M-470 -1442Q115 -366 -158 -128T-505 635Q-382 850 547 1588',null,'#84C8FF',56);
    shape('M-813 -115Q19 -667 654 -954M-655 -1032L306 46Q580 314 760 428M-511 435L327 -406',null,paper,23);
    line([[-112,531],[-112,-603]],paper,24);
    line([[-634,115],[547,115]],paper,19);
    line([[-564,-222],[543,-222]],paper,24);
    line(route,paper,29);
    for(let i=0;i<35;i++){
      const x=183+102*sin(i*37), y=-337+62*sin(i*23);
      circle(x,y,5+i%5,'#90BF64');
    }
    layer(-202,-289,1,-.49,()=>text(copy.district.toUpperCase(),0,0,21,'#636164',145));
    if(reveal>0){
      const points = section(reveal);
      line(points,paper,28);
      line(points,blue,17);
      const [x,y] = points[points.length-1];
      circle(x,y,13,lime,blue,6);
    }
    circle(-194,115,42,blue+'22');
    circle(-194,115,19,blue,paper,5);
    if (travel === 0) text(copy.origin,-194,75,28,ink,122);
    layer(151,-336,bounce(2.92,3.41),0,pin);
    if(travel>0) {
      const segment = section(travel);
      const [x,y] = segment[segment.length-1];
      const [ax,ay] = segment[segment.length-2];
      line(segment,ink,19);
      line(segment,lime,10);
      layer(x,y,1,atan2(y-ay,x-ax)+PI/2,()=>{
        circle(0,0,46+12*sin(10*t),null,blue+'44',9);
        circle(0,0,33,blue,paper,5);
        shape('M0 -21L-18 15L0 8L18 15Z',paper);
      });
    }
  }
  function bar() {
    rect(-74,-576,148,45,ink,26);
    circle(45,-554,10,'#292D40');
    text('9:41',-209,-543,28,ink,70);
    for(let i=0;i<4;i++)rect(155+i*7,-548-i*4,5,7+i*4,ink,2);
    rect(201,-561,46,21,null,6,ink,3);
    rect(205,-557,33,13,ink,3);
    line([[251,-553],[251,-548]],ink,3);
    wordmark(-187,-470,.55,ink);
  }
  function controls(){
    const on = smooth(4.09,4.55);
    layer(0,mix(191,155,on),1,0,()=>{
      rect(-309,9,618,607,ink+'25',53);
      rect(-309,18,618,607,paper,53);
      rect(-46,39,92,7,'#B5B4BE',5);
      layer(0,10*on,1,0,()=>{
        text(copy.prompt,-259,136,57,ink,512,'left',true);
        rect(-260,185,520,93,'#EBE8DD',46);
        circle(-202,230,16,null,ink,5);
        line([[-191,241],[-176,256]],ink,6);
        text(copy.destination,-145,245,38,ink,359,'left');
      },1-clamp(2*on));
      layer(0,27*(1-on),1,0,()=>{
        text(copy.destination,-256,131,61,ink,503,'left',true);
        text(copy.distance+'   ·   '+copy.estimate,-252,193,40,ink,504,'left');
        layer(0,294,1-.036*sin(unit(6.75,7.03)*PI),0,()=>{
          rect(-258,-62,516,124,lime,62);
          text(copy.start,-34,17,52,ink,307,'center',true);
          line([[126,1],[185,1]],ink,9);
          line([[163,-23],[186,1],[163,25]],ink,9);
        });
        tap(159,294,6.82);
      },clamp(2*on-1));
    });
    rect(-94,563,188,9,ink,5);
  }
  function device() {
    const reveal = smooth(4.32,5.88);
    const travel = .001+.999*smooth(7.46,9.37);
    const zoom = smooth(6.86,7.49);
    const point = section(travel).at(-1);
    const push = smooth(3.28,4.14), lower = smooth(5.66,6.51);
    const angle = -.13+.048*sin(t*2.3)+.117*push-.058*lower;
    const ty = 1254+161*(1-out(2.04,2.76))+104*push-446*lower;
    const tx = 506+31*sin(t*1.2);
    const scale = .70+.13*push+.23*lower+.15*out(2.18,3.08);
    const background = smooth(4.04,4.7);
    rect(0,0,1080,1920,paper);
    layer(540,820,1,-.61,()=>{
      for(let i=0;i<9;i++) rect(-1500,-780+190*i+74*sin(t),3000,88,'#EFE9D8');
    });
    rect(0,0,1080,1920,gradient(0,210,0,697,paper,paper+'00'));
    layer(0,0,1,0,()=>{
      layer(0,-122*background,1,0,()=>headline(copy.choose,2.03,ink,blue,426),1-clamp(background*2));
      layer(0,0,1,0,()=>headline(copy.trace,4.27,ink,blue,426),clamp(background*2-1));
    },1-smooth(5.46,5.81));
    layer(tx,ty,scale,angle,()=>{
      const skew=.065*sin(t*1.83);
      ctx.transform(1,skew,.022,1,0,0);
      const shine = gradient(-332,-110,337,145,'#686773','#FBFFFF','#777786','#E6E9F7','#686775');
      ctx.save();
      ctx.shadowColor = '#1913384A';
      ctx.shadowBlur = 48;
      ctx.shadowOffsetX = 27;
      ctx.shadowOffsetY = 44;
      rect(-331,-633,662,1271,ink,109);
      ctx.restore();
      for(const [y,h] of [[-446,63],[-335,97],[-208,97]])rect(-344,y,14,h,'#545562',7);
      rect(330,-314,12,158,'#3C3C46',5);
      rect(-337,-639,674,1278,shine,115,ink,3);
      rect(-332,-632,664,1264,ink,111,'#A0A1AC',3);
      const clip = new Path2D();
      clip.roundRect(-308,-608,616,1216,90);
      ctx.clip(clip);
      map(reveal,0);
      bar();
      controls();
      tap(151,-388,4.08);
      rect(-311,-608,622,1216,gradient(-329,-62,317,216,'#FFFFFF21','#FFFFFF00','#FFFFFF09'));
    });
    if(zoom>0){
      // O movimento transfere o foco do aparelho para o mapa.
      const anchorX=mix(tx,532,zoom), anchorY=mix(ty,1120,zoom);
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx-113,ty+80,1475*smooth(6.86,7.27),0,tau);
      ctx.clip();
      layer(anchorX,anchorY,mix(scale,2.385,zoom),mix(angle,-.25+.21*sin(t*3.7),zoom),()=>{
        ctx.translate(-point[0]*zoom,-point[1]*zoom);
        map(1,travel);
      });
      ctx.restore();
      layer(511,370+24*(1-zoom),bounce(7.16,7.61),0,()=>{
        rect(-411,-104,822,212,ink,106);
        text(copy.ride,-47,27,85,lime,586,'center',true);
        line([[292,40],[292,-39]],lime,14);
        line([[257,-4],[292,-39],[327,-4]],lime,14);
      });
    }
  }
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if(t<2.29) city(false);
  else if(t<9.77) device();
  else city(true);
  for(const cut of [2.29,9.77]) {
    const w = 1.13 + .11*sin(t*3);
    const slide = smooth(cut-.4,cut+.4);
    if(slide>0 && slide<1) {
      const x=mix(1810,-720,slide);
      const y=mix(1660,100,slide);
      const radius=1180*w*sin(slide*PI);
      circle(x,y,radius+190,lime);
      circle(x,y,radius+91,ink);
      circle(x,y,radius,blue);
      layer(x,y,min(3.15,radius/130),0,()=>wordmark(0,0,1,paper));
    }
  }
  ctx.restore();
}
