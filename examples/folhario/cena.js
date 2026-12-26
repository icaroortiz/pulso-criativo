// Ensaio de marca fictícia. Forma e horário do convite vêm do briefing.
// tema.css define o papel, tinta, dois pigmentos, Georgia e Arial.
// Para quem quer a primeira planta, convidar ao sábado no ateliê.
// Cartaz em quatro cores. O vaso pisca para uma borboleta que acaba de pousar.
function draw(ctx,p,t,media) {
  const [paper,ink,moss,orange]=p.brand.colors, copy=p.content;
  const path=(d,c)=>{const a=new Path2D(d);ctx.fillStyle=c;ctx.fill(a);return a}
  const line=(d,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(d))}
  function group(x,y,s,a,run){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);run();ctx.restore()}
  function dot(x,y,rx,ry,c,a=0){
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,2*Math.PI);ctx.fill()
  }
  function type(text,x,y,style,tracking,maxWidth){
    ctx.save()
    ctx.textAlign='center';ctx.font=style;ctx.letterSpacing=tracking+'px'
    ctx.fillStyle=ink
    if(ctx.measureText(text).width>maxWidth)throw Error('Recompor esta linha: '+text)
    ctx.fillText(text,x,y);ctx.restore()
  }
  ctx.lineCap='round';ctx.lineJoin='round'
  ctx.fillStyle=paper;ctx.fillRect(0,0,p.width,p.height)
  group(400,94,.82,-.17,()=>{
    path('M0 23 Q-40 9 -32 -24 Q0 -18 0 23',moss)
    path('M3 27 Q0 -17 44 -32 Q51 6 3 27',orange)
  })
  type(p.brand.name,575,116,'bold 67px '+p.brand.title,-3,340)
  type(copy.line1,535,292,'bold 192px '+p.brand.title,-5,950)
  type(copy.line2,530,483,'italic bold 226px '+p.brand.title,-6,965)

  // Folha bilateral com fenestras. Os recortes deixam aparecer o papel.
  function leaf(mirror=false){
    ctx.save();if(mirror)ctx.scale(-1,1)
    const shape = new Path2D(`M0 0 C-39 -106 -153 -142 -210 -60
      C-247 -10 -223 -12 -190 -16 C-139 -20 -95 -15 -76 -2
      C-61 8 -67 16 -96 12 C-197 -3 -258 5 -259 80
      C-260 146 -201 77 -119 68 C-92 65 -92 77 -116 85
      C-208 115 -262 144 -219 213 C-200 242 -191 215 -182 202
      C-144 148 -78 135 -103 156 C-175 214 -207 235 -151 296
      C-128 319 -126 306 -111 278 C-74 210 -51 221 -67 245
      C-154 371 -37 355 3 439
      C12 367 126 346 101 289 C90 264 48 220 72 232
      C119 254 111 335 164 271 C203 223 189 199 116 150
      C90 132 113 125 145 142 C211 177 207 241 236 179
      C262 123 246 95 143 71 C110 63 93 52 120 51
      C209 50 268 130 253 34 C242 -31 193 -20 111 -15
      C64 -12 74 -24 116 -32 C158 -41 230 -40 197 -86
      C127 -175 19 -77 0 0 Z`)
    for(const [x,y,w,h,a] of [[-43,57,11,25,.94],[-45,127,12,25,.59],[-27,197,8,17,.3],[39,30,11,24,-.87],[52,102,14,29,-.75],[34,179,10,22,-.62]]){
      shape.moveTo(x+w*Math.cos(a),y+w*Math.sin(a));shape.ellipse(x,y,w,h,a,0,2*Math.PI)
    }
    ctx.clip(shape,'evenodd');ctx.fillStyle=ink;ctx.fillRect(-265,-163,530,640)
    path('M0 -160 H-270 V450 H2 Q-4 212 0 -160Z',moss)
    path('M-8 -3 C-4 91 -13 270 3 429 Q7 53 8 -8Z',paper)
    for(const [d,c] of [
      ['M-5 10 Q-97 -91 -188 -57 Q-97 -80 -5 18Z',ink],
      ['M-5 40 Q-148 6 -228 72 Q-135 16 -5 48Z',ink],
      ['M-4 89 Q-131 94 -208 190 Q-125 105 -4 96Z',ink],
      ['M-3 158 Q-100 182 -146 278 Q-92 190 -3 165Z',ink],
      ['M-4 231 Q-65 260 -86 333 Q-54 262 -3 238Z',ink],
      ['M1 3 Q102 -100 175 -80 Q113 -110 1 -6Z',moss],
      ['M1 13 Q143 -32 232 35 Q157 -35 1 6Z',moss],
      ['M1 69 Q152 69 222 153 Q153 59 1 61Z',moss],
      ['M1 138 Q90 143 162 247 Q95 136 1 130Z',moss],
      ['M1 214 Q75 256 85 321 Q83 262 1 205Z',moss]
    ])path(d,c)
    ctx.restore()
  }

  dot(520,1153,278,20,ink)
  line('M520 964 C490 810 645 692 762 679',ink,21)
  line('M499 966 Q445 696 335 734',ink,18)
  line('M514 955 C493 810 633 698 700 691',moss,5)
  group(335,734,.71,.59,()=>leaf(true))
  group(762,679,.9,-.45,leaf)

  // Vaso de cerâmica
  group(505,938,1,0,()=>{
    path('M-172 3 H172 L133 182 Q128 213 93 215 L-94 215 Q-130 213 -134 182Z',orange)
    path('M-175 10 L173 13 L163 57 Q78 37 -163 56Z',ink)
    path('M-183 -4 Q-192 -2 -192 12 L-191 29 Q-191 42 -182 42 H180 Q193 42 193 32 V6 Q193 -4 182 -4Z',orange)
    dot(-45,102,13,23,ink,.08);dot(-49,93,4,7,paper,.08)
    line('M27 102 Q45 76 68 100',ink,11)
    line('M-34 143 Q-1 187 40 139',ink,10)
    for(const i of [-1,1])for(let j=0;j<3;j++){
      const x=i*(69+11*j)
      line('M'+x+' 125 l-4 10',paper,4)
    }
  })

  // Borboleta-laranja
  group(204,585,.93,.36,()=>{
    path('M-2 12 C-23 -24 -106 -57 -101 -13 Q-97 18 -52 26 C-80 51 -21 94 -2 12Z',orange)
    path('M1 11 C-15 -36 37 -108 59 -71 C71 -51 55 -19 43 -6 C80 -2 64 58 1 11Z',orange)
    line('M-6 28 L4 -3 M3 -3 Q6 -22 -1 -28 M2 -2 Q13 -19 23 -19',ink,4)
    dot(0,10,5,19,ink,.36);dot(-1,-29,4,4,ink);dot(24,-20,4,4,ink)
    dot(-74,-7,13,8,ink,.53);dot(40,-47,9,15,ink,.53)
    dot(-45,43,7,8,paper);dot(44,14,8,7,paper)
  })
  type(copy.when,540,1270,'bold 72px '+p.brand.body,-2.8,945)
  let state=91413
  const rng=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296
  const image=ctx.getImageData(0,0,p.width,p.height)
  for(let i=0;i<image.data.length;i+=4){
    const n=18*(rng()-.5)
    image.data[i]+=n;image.data[i+1]+=n;image.data[i+2]+=n
  }
  ctx.putImageData(image,0,0)
}
