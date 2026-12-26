// Exemplo editorial original. Cada prancha ocupa 1080 × 1350 unidades.
function draw(ctx, p, t, media) {
  const post = p.format === 'post'
  const data = post ? p.post : p.slides[t]
  const [ink, cream, pink, clay, gold, brick, white] = p.brand.colors
  const title = data.headline
  const tau = 2 * Math.PI
  const { sin, cos } = Math
  const serif = 'Georgia, "Times New Roman", serif'
  const sans = 'Arial, sans-serif'
  ctx.save()
  ctx.scale(p.width / 1080, p.height / 1350)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  let seed = 37 + (post ? 5 : t)
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function group(x, y, size, angle, fn, flip = false) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(flip ? -size : size, size)
    fn()
    ctx.restore()
  }
  function paint(path, fill, stroke, weight) {
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill(path)
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = weight
      ctx.stroke(path)
    }
  }
  function shape(d, fill, stroke, weight = 5) {
    paint(new Path2D(d), fill, stroke, weight)
  }
  function line(d, color = ink, weight = 5) {
    shape(d, null, color, weight)
  }
  function oval(x, y, rx, ry, fill, stroke, weight = 5) {
    const path = new Path2D()
    path.ellipse(x, y, rx, ry, 0, 0, tau)
    paint(path, fill, stroke, weight)
  }
  function area(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function type(text, x, base, size, color, max, align = 'center', face = serif, italic = false, space = -0.05) {
    ctx.save()
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.textBaseline = 'alphabetic'
    ctx.font = (italic ? 'italic ' : '') + 'bold ' + size + 'px ' + face
    ctx.letterSpacing = size * space + 'px'
    const w = ctx.measureText(text).width
    if (w > max * 1.48) throw new Error('Encurte o título ou recomponha a lâmina ' + data.label)
    ctx.fillText(text, x, base, max)
    ctx.restore()
  }
  function body(text, x, base, size, maxWidth, rows, align = 'left', color = ink) {
    ctx.save()
    ctx.font = 'normal ' + size + 'px ' + sans
    ctx.letterSpacing = '-0.8px'
    ctx.textAlign = align
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = color
    const lines = ['']
    for (const word of text.split(/\s+/)) {
      const s = (lines[lines.length - 1] + ' ' + word).trim()
      if (ctx.measureText(s).width > maxWidth) lines.push(word)
      else lines[lines.length - 1] = s
    }
    if (lines.length > rows || lines.some(s => ctx.measureText(s).width > maxWidth)) {
      throw new Error('Texto longo demais para ' + data.label)
    }
    lines.forEach((s, i) => ctx.fillText(s, x, base + i * size * 1.18))
    ctx.restore()
  }
  function flower(x, y, r, fill, center = ink, angle = 0) {
    group(x, y, r / 100, angle, () => {
      for (let j = 0; j < 8; j++) {
        group(0, 0, 1, j * tau / 8, () => oval(0, -56, 26, 44, fill))
      }
      oval(0, 0, 36, 36, center)
      line('M-10 -23 Q-27 -4 -8 3 Q5 7 1 26', fill, 5)
    })
  }
  function glint(x, y, r, c) {
    group(x, y, r / 100, 0, () => {
      shape('M0 -100 Q6 -6 79 0 Q6 6 0 100 Q-6 6 -79 0 Q-6 -6 0 -100', c)
    })
  }
  function heading(bg, color = ink, mark = color) {
    area(0, 0, 1080, 1350, bg)
    flower(102, 98, 43, mark, bg, 0.1)
    type(p.brand.name, 156, 121, 75, color, 362, 'left')
    const label = post ? p.brand.category : p.brand.category + '    /    ' +
      String(t + 1).padStart(2, '0') + ' – ' + String(p.slides.length).padStart(2, '0')
    type(label, 1009, 108, 26, color, 456, 'right', sans, false, 0.08)
  }
  function checker(y, base, alt) {
    area(0, y, 1080, 1350 - y, base)
    let row = 0
    for (let top = y; top < 1350;) {
      const bottom = top + 44 * Math.pow(1.46, row)
      for (let i = -10; i <= 9; i++) {
        if ((i + row) % 2) continue
        const a = 88 + (top - y) * 0.43
        const b = 88 + (bottom - y) * 0.43
        shape('M' + (540 + a*i) + ' ' + top + 'h' + a + 'L' + (540+b*(i+1)) + ' ' + bottom + 'h-' + b + 'Z', alt)
      }
      row++
      top = bottom
    }
  }
  function bean(x, y, size, rot, color, seam) {
    group(x, y, size, rot, () => {
      oval(0, 0, 38, 57, color)
      line('M-8 -56 C31 -8 -31 4 10 56', seam, 6)
      line('M-16 -32 Q-26 -21 -26 -6', seam, 3)
    })
  }
  function leaf(x, y, size, rot, color = ink, veins = cream, flip = false) {
    group(x, y, size, rot, () => {
      shape('M0 0 Q-53 -144 36 -229 Q123 -319 256 -282 Q222 -266 225 -188 C229 -78 128 -44 74 -38 Q25 -31 0 0', color)
      line('M-1 0 Q53 -177 221 -267 M44 -97 Q36 -138 59 -190 M46 -101 Q111 -90 176 -136 M101 -178 L111 -233 M100 -177 Q140 -169 187 -198', veins, 5)
    }, flip)
  }
  function sprig(x, y, size, rot, bg, flip = false) {
    group(x, y, size, rot, () => {
      line('M0 30 Q121 -186 -50 -408', ink, 15)
      leaf(41, -161, 0.64, 0.53, ink, bg)
      leaf(23, -235, 0.52, 0.05, ink, bg, true)
      leaf(-6, -330, 0.64, -0.04, ink, bg)
      for (const [a, b] of [[8,-62],[-46,-116],[22,-155]]) {
        oval(a, b, 43, 48, clay, ink, 6)
        line('M'+(a-24)+' '+(b-9)+'q4 -18 20 -19', pink, 10)
      }
      flower(-62, -397, 99, white, ink, -0.13)
    }, flip)
  }
  function cup(fill, trim, face = false) {
    const handle = 'M218 -41 C444 -151 396 138 201 119'
    line(handle, ink, 92)
    line(handle, fill, 71)
    line('M290 -56 Q361 -74 357 9', trim, 12)
    oval(0, 190, 128, 32, fill, ink, 10)
    shape('M-266 -76 C-266 135 -155 201 0 201 C155 201 266 135 266 -76Z', fill, ink, 10)
    if (!face) {
      shape('M-236 3 Q-202 172 0 187 Q-179 156 -181 22Z', brick)
      line('M194 18 Q187 73 159 101', trim, 19)
      flower(0, 99, 74, fill === cream ? clay : trim, ink, 0.14)
    } else {
      for (const a of [-62, 47]) {
        oval(a, 73, 17, 32, ink)
        oval(a-7, 62, 6, 7, white)
      }
      line('M-89 125 Q-14 192 62 122 M-101 137 Q-102 119 -79 119 M51 116 Q74 116 75 136', ink, 10)
      for (const a of [-140, 117]) oval(a, 93, 28, 13, pink)
    }
    oval(0, -77, 266, 88, trim, ink, 10)
    oval(0, -77, 232, 66, ink)
    line('M-197 -77 Q-157 -115 -83 -115 M-52 -119 L-35 -121', trim, 10)
    line('M40 -33 Q146 -39 173 -72', brick, 9)
    oval(180, -90, 9, 5, trim)
  }
  function steam(x, y, size, c) {
    group(x, y, size, 0, () => {
      shape('M0 0 C107 -85 -120 -109 6 -246 C-37 -140 178 -76 0 0Z', c)
    })
  }
  function cover() {
    heading(pink)
    type(title[0], 532, 310, 191, ink, 875)
    type(title[1], 533, 485, 206, ink, 928, 'center', serif, true)
    type(data.body, 540, 569, 45, ink, 898, 'center', sans, false, -0.025)
    checker(1058, cream, clay)
    sprig(90, 1052, 0.90, 0.28, pink)
    sprig(1005, 1103, 0.95, -0.15, pink, true)
    oval(524, 1190, 471, 87, ink)
    oval(511, 1148, 410, 111, gold, ink, 13)
    oval(511, 1138, 384, 90, cream, ink, 7)
    group(484, 952, 1.16, -0.085, () => cup(clay, cream))
    steam(421, 837, 0.84, white)
    steam(526, 842, 0.98, white)
    glint(287, 679, 53, ink)
    glint(678, 654, 43, white)
    glint(751, 738, 31, brick)
    bean(940, 1213, 0.78, -0.78, ink, cream)
    bean(856, 1264, 0.62, 0.98, ink, cream)
  }

  // Bule, suporte e filtro.
  function kettle() {
    line('M-167 -15 Q-244 118 -381 41 C-476 -11 -486 179 -631 136', ink, 48)
    line('M-167 -15 Q-244 118 -381 41 C-476 -11 -486 179 -631 136', clay, 30)
    line('M168 -36 C386 -213 382 193 180 172', ink, 53)
    shape('M-131 -140 Q-148 -56 -229 183 Q-237 222 -188 222 H188 Q237 222 229 183 Q148 -56 131 -140Z', clay, ink, 10)
    shape('M-79 -130 Q-90 -60 -154 176 H-77 L-37 -130Z', pink)
    line('M-190 189 H200', ink, 9)
    shape('M-141 -119 Q-99 -224 0 -224 Q99 -224 141 -119Z', clay, ink, 10)
    oval(0, -228, 42, 26, ink)
    flower(59, 41, 94, cream)
  }
  function filter() {
    line('M135 -151 Q288 -196 211 -24 Q162 57 98 46', ink, 41)
    line('M135 -151 Q288 -196 211 -24 Q162 57 98 46', cream, 22)
    shape('M-190 -158 L-44 84 H44 L190 -158Z', pink, ink, 10)
    for (let i = -3; i <= 3; i++) line('M'+(i*46)+' -144L'+(i*10)+' 59', brick, 7)
    oval(0, -158, 190, 42, cream, ink, 10)
    shape('M-134 -149 L-181 -222 Q0 -280 179 -222 L134 -149 Q0 -113 -134 -149Z', white, ink, 6)
    oval(0, -222, 178, 29, cream, ink, 6)
    oval(0, 86, 135, 19, cream, ink, 8)
  }
  function prepare() {
    heading(cream, ink, clay)
    type(title[0], 74, 290, 140, ink, 548, 'left')
    type(title[1], 71, 423, 150, brick, 631, 'left', serif, true)
    group(951, 486, 0.74, -0.19, kettle)
    line('M513 673 Q410 672 426 730 T388 850', clay, 17)
    line('M499 702 Q444 710 448 738', pink, 10)
    group(383, 1077, 0.99, 0, filter)
    oval(385, 848, 54, 8, null, clay, 5)
    glint(204, 777, 47, clay)
    glint(277, 694, 32, ink)
    body(data.body, 82, 535, 42, 491, 3)
    body(data.sub, 667, 837, 42, 361, 7)
    line('M669 775 H1001', ink, 3)
    line('M77 1249 H1003', ink, 3)
    bean(797, 1153, 0.67, 0.72, ink, cream)
    bean(896, 1155, 0.59, -0.81, brick, cream)
  }
  function bloom() {
    heading(ink, cream, pink)
    type(title[0], 532, 316, 150, cream, 927)
    body(data.body, 540, 403, 48, 953, 1, 'center', cream)
    const cx = 523, cy = 770
    group(cx, cy, 1, 0, () => {
      line('M202 130 Q435 278 319 349 Q233 430 123 215', pink, 66)
      for (let i = 0; i < 42; i++) {
        group(0, 0, 1, i * tau / 42, () => oval(0, 280, 26, 49, pink))
      }
      oval(0, 0, 293, 293, ink)
      oval(0, 0, 273, 273, cream)
      for (let i = 0; i < 48; i++) {
        group(0, 0, 1, i * tau / 48, () => line('M0 228 L0 264', gold, 4))
      }
      oval(0, 0, 225, 225, brick, ink, 6)
      oval(2, 0, 194, 192, clay)
      for (let j = 0; j < 355; j++) {
        const a = random() * tau, d = Math.sqrt(random()) * 211
        const r = Math.pow(random(), 4) * 13 + 1
        oval(d*cos(a), d*sin(a), r, r, j % 3 === 0 ? ink : gold)
      }
      const spiral = new Path2D()
      for (let j = 0; j <= 160; j++) {
        const a = j / 160 * tau * 2.3 - 3
        spiral.lineTo((j+16)*cos(a), (j+16)*sin(a))
      }
      paint(spiral, null, cream, 13)
      line('M-29 -10 Q122 -219 315 -129 Q456 -50 595 -178', ink, 57)
      line('M-29 -10 Q122 -219 315 -129 Q456 -50 595 -178', pink, 39)
      oval(-35, -3, 29, 31, ink, cream, 8)
    })
    glint(128, 660, 49, gold)
    glint(944, 922, 57, cream)
    glint(104, 938, 28, cream)
    type(data.sub, 539, 1250, 94, pink, 907, 'center', serif, true)
  }
  function pot() {
    line('M153 -124 Q352 -214 306 20 Q284 159 178 135', ink, 56)
    line('M153 -124 Q352 -214 306 20 Q284 159 178 135', pink, 26)
    const bodyShape = 'M-134 -210 L-265 -310 H160 L119 -194 L263 221 Q283 295 203 308 H-201 Q-279 300 -259 221 L-134 -210Z'
    shape(bodyShape, cream, ink, 11)
    ctx.save()
    ctx.clip(new Path2D(bodyShape))
    shape('M-270 25 Q-166 -30 4 19 T270 19 V311 H-270Z', ink)
    line('M-161 40 Q-90 12 16 55 Q73 75 152 49', brick, 13)
    line('M-87 -179 L-207 227 Q-211 251 -178 259', pink, 22)
    for (let j = 0; j < 5; j++) {
      const y = -33+58*j
      line('M85 '+y+'h'+(j%2 ? 38 : 64), j === 0 ? ink : gold, 9)
    }
    ctx.restore()
    line('M-108 -202 L127 -202', ink, 53)
    line('M-108 -202 L127 -202', pink, 32)
    line('M-138 -267 H111', brick, 7)
    flower(-27, 157, 86, cream, clay)
  }
  function pour() {
    heading(clay, ink)
    type(title[0], 70, 333, 193, cream, 793, 'left')
    type(title[1], 62, 506, 201, cream, 856, 'left', serif, true)
    body(data.body, 83, 687, 50, 425, 4)
    type(data.amount, 66, 982, 166, ink, 416, 'left')
    body(data.sub, 82, 1108, 40, 418, 4)
    group(770, 1008, 0.81, -0.08, pot)
    group(747, 675, 0.75, -0.08, () => {
      shape('M0 -45 Q-51 25 0 27 Q51 25 0 -45Z', ink)
      line('M-64 -51 C-335 -61 23 -189 251 -113 C475 -37 -54 64 -182 -12 Q-259 -55 -77 -109', cream, 11)
      shape('M-92 -140 L-35 -123 L-73 -79Z', cream)
    })
    glint(960, 398, 42, ink)
  }

  function taste() {
    heading(pink)
    type(title[0], 531, 350, 184, ink, 902)
    body(data.body, 540, 447, 50, 933, 1, 'center')
    for (let i = 0; i < 2; i++) {
      const x = i ? 776 : 302
      const color = i ? cream : clay
      oval(x, 837, 171, 22, ink)
      group(x + (i ? 24 : -24), 683, 0.61, i ? 0.09 : -0.12, () => cup(color, i ? cream : white), i === 1)
      steam(x, 586, 0.44, brick)
      type(data.tips[i][0], x, 964, 53, ink, 398)
      body(data.tips[i][1], x, 1031, 39, 398, 3, 'center')
    }
    glint(549, 622, 51, white)
    glint(924, 555, 36, ink)
    glint(108, 568, 40, ink)
    line('M539 906 V1120', ink, 3)
    area(0, 1174, 1080, 176, ink)
    type(data.sub, 540, 1277, 51, cream, 930, 'center', serif, true)
  }
  function pause() {
    heading(gold)
    type(title[0], 532, 297, 158, ink, 906)
    type(title[1], 534, 493, 181, ink, 820, 'center', serif, true)
    checker(1210, clay, cream)
    oval(520, 1197, 394, 26, ink)
    // Sapatos, pernas e braços do personagem.
    line('M407 939 Q396 1083 191 1097 M509 948 Q527 1068 765 1066', ink, 48)
    function shoe() {
      shape('M-35 -52 L18 -67 Q31 -81 47 -62 L77 -20 C174 -69 224 54 118 63 H-20 Q-49 66 -49 37Z', pink, ink, 10)
      line('M-43 21 H137 M47 -25 L38 -3 M72 -32 L64 -10', ink, 9)
      line('M113 -15 Q134 -17 138 1', cream, 10)
    }
    group(195, 1119, 0.96, 0.35, shoe, true)
    group(738, 1115, 1.04, -0.26, shoe)
    line('M282 797 Q211 816 112 923', ink, 38)
    group(129, 943, 0.79, -0.45, () => {
      shape('M-29 -60 C-86 -39 -95 26 -58 45 Q-44 63 -24 51 Q-8 75 15 61 Q32 72 48 39 Q99 6 36 -42Z', cream, ink, 10)
      line('M-31 17 L-24 51 M14 28 L15 60 M-45 -40 L19 -70', ink, 8)
    })
    group(423, 771, 0.99, -0.16, () => cup(cream, white, true))
    steam(318, 647, 0.44, white)
    steam(424, 622, 0.32, white)
    line('M651 795 Q723 947 878 838', ink, 38)
    line('M930 968 Q876 838 894 680', ink, 11)
    leaf(893, 798, 0.29, -0.25, ink, gold, true)
    leaf(895, 825, 0.41, 0.13, ink, gold)
    flower(898, 611, 108, clay, ink, -0.2)
    group(883, 846, 0.91, 0.07, () => {
      shape('M-78 -15 Q-58 -45 -13 -53 C19 -107 83 -50 56 -22 Q84 -8 58 18 Q64 63 1 60 Q-68 75 -78 -15Z', cream, ink, 10)
      line('M23 -28 L56 -22 M20 15 L58 18 M-74 -19 L-48 60', ink, 7)
    })
    glint(153, 598, 53, cream)
    glint(679, 549, 37, ink)
    glint(317, 1149, 20, clay)
    line('M37 777 H132 M75 819 H109 M551 1142 H614', ink, 8)
  }

  if (post) pause()
  else [cover, prepare, bloom, pour, taste][t]()

  // Grão de impressão com semente fixa. Preserva a reprodutibilidade por lâmina.
  const frame = ctx.getImageData(0, 0, p.width, p.height)
  for (let j = 0; j < frame.data.length; j += 4) {
    const noise = 28 * (random() - 0.5)
    for (let channel = 0; channel < 3; channel++) frame.data[j + channel] += noise
  }
  ctx.putImageData(frame, 0, 0)
  ctx.restore()
}
