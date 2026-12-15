// Echo Press. Paper, two passes of colour, then the key plate.
// Only textures are cached. The position of every moving part is a function of song time.
const paper = '#f5edd9', key = '#15151a', red = '#fa4226', blue = '#163ab6';
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const textureCache = new WeakMap();

function rect(g, fill, x, y, w, h) {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
}
function disk(g, fill, x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = fill;
  g.fill();
}
function arc(g, fill, r, w, start = 0, len = TAU) {
  g.beginPath();
  g.arc(0, 0, r, start, start + len);
  g.strokeStyle = fill;
  g.lineWidth = w;
  g.stroke();
}
function polygon(g, fill, points) {
  g.beginPath();
  g.moveTo(...points[0]);
  for (const p of points.slice(1)) g.lineTo(...p);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}
// A real halftone screen stays on the paper. Pin every dot to that coordinate system
// even under zoom or rotation so the moving masks do not generate travelling moiré.
function screened(g, pattern, base) {
  pattern.setTransform(g.getTransform().inverse().multiply(base));
  return pattern;
}
function texture(g, seed) {
  const hit = textureCache.get(g);
  if (hit?.seed === seed) return hit;
  let n = seed >>> 0;
  const random = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  const tile = (width, paint) => {
    const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(width, width) : document.createElement('canvas');
    c.width = c.height = width;
    paint(c.getContext('2d'), width);
    return g.createPattern(c, 'repeat');
  };
  const fibres = tile(649, (ctx, s) => {
    const im = ctx.createImageData(s, s);
    for (let k = 0; k < im.data.length; k += 4) {
      const tone = random() < .52 ? 0 : 255;
      im.data[k] = im.data[k+1] = im.data[k+2] = tone;
      im.data[k+3] = Math.floor(random() ** 2 * 35);
    }
    ctx.putImageData(im, 0, 0);
    for (let i = 0; i < 2400; i++) {
      const x = s * random(), y = s * random(), angle = TAU * random(), r = random() ** 3 * 9 + 1;
      ctx.strokeStyle = random() < .5 ? '#18000029' : '#fffbea40';
      ctx.lineWidth = random() * 1.85 + .25;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + r*cos(angle), y + .65*r*sin(angle));
      ctx.stroke();
    }
  });
  const dot = (color, period, r) => tile(period, (ctx, s) => {
    disk(ctx, color, s*.25, s*.25, r);
    disk(ctx, color, s*.75, s*.75, r);
  });
  const textures = { seed, fibres, ink: dot(key, 14, 3.6), pale: dot(paper, 18, 3.6) };
  textureCache.set(g, textures);
  return textures;
}

// Use an authored keyword when present. No line means a typefounder's ornament in its place.
function slug(line) {
  const input = String(line?.keyword || line?.text || '').trim();
  if (!input) return '';
  const han = input.match(/\p{Script=Han}/gu);
  if (han) {
    const candidates = han.filter(c => !'着地的得了去在我你他她它与把让再这和是'.includes(c));
    return candidates.at(-1) || han.at(-1);
  }
  const words = input.match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  return (words.filter(w => Array.from(w).length <= 9).sort((a,b) => b.length - a.length)[0] || words[0] || '').toUpperCase();
}

// Fit by visible ink bounds. The relief, knock-out and type are printed with the same matrix.
function sorts(g, word) {
  const base = g.getTransform();
  const han = /\p{Script=Han}/u.test(word);
  g.font = '800 500px Inter, "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  g.letterSpacing = '0px';
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const m = g.measureText(word);
  const x = m.actualBoundingBoxLeft, y = m.actualBoundingBoxAscent;
  const w = x + m.actualBoundingBoxRight, h = y + m.actualBoundingBoxDescent;
  const ratio = h && w ? w / h : 1;
  function print(color, cx, cy, width, height) {
    g.save();
    g.translate(cx, cy);
    if (!word || !w || !h) {
      const r = Math.min(width, height) * .5;
      for (let i = 0; i < 8; i++) {
        rect(g, typeof color === 'string' ? color : screened(g,color,base), -.09*r, -r, .18*r, 2*r);
        g.rotate(TAU/16);
      }
    } else {
      const H = Math.min(height, width / ratio * (han ? 1.03 : 1.87));
      const W = Math.min(width, height * ratio * (han ? 1.05 : 1.12));
      g.scale(W/w, H/h);
      g.fillStyle = g.strokeStyle = typeof color === 'string' ? color : screened(g,color,base);
      g.lineWidth = han ? 5 : 3;
      g.strokeText(word, x-w*.5, y-h*.5);
      g.fillText(word, x-w*.5, y-h*.5);
    }
    g.restore();
  }
  // The key plate rolls down onto the first two impressions. Do not withhold text
  // during a rapid run of lyrics: the coloured plates are legible from the first frame.
  function register(cx, cy, width, height, phase) {
    g.save();
    if (phase < 1) {
      g.beginPath();
      g.rect(cx-width*.6,cy-height*.55,width*1.2,height*1.1*phase);
      g.clip();
    }
    print(key,cx,cy,width,height);
    g.restore();
  }
  return { print, register, ratio, base };
}

// A pair of counter-rotating cylinders. The spiral vanes and the type move into register.
function cylinder(g, x, y, radius, angle, primary, alternate, tex) {
  const base = g.getTransform();
  g.save();
  g.translate(x,y);
  g.scale(radius/500, radius/500);
  g.rotate(angle);
  disk(g, primary, 0, 0, 500);
  arc(g, key, 497, 6, .2, 3.6);
  const blades = 8;
  for (let i=0; i<blades; i++) {
    g.beginPath();
    g.moveTo(0, -133);
    g.bezierCurveTo(105,-162,168,-336,0,-499);
    g.arc(0,0,499,-TAU/4,-TAU/4+.325);
    g.bezierCurveTo(310,-295,185,-111,0,-133);
    g.closePath();
    g.fillStyle = (i===0 || i===1) ? screened(g,tex.ink,base) : (i===5 ? alternate : paper);
    g.fill();
    g.rotate(TAU/blades);
  }
  disk(g,key,0,0,150);
  arc(g,paper,134,4);
  disk(g,alternate,0,0,94);
  disk(g,key,0,0,56);
  rect(g,paper,-33,-5,66,10);
  for(let i=0;i<6;i++) {
    disk(g,paper,0,-115,5);
    g.rotate(TAU/6);
  }
  g.restore();
}

function wide(g, f) {
  const { t, u, a, type, tex, impact, slip } = f;
  const span = clamp((type.ratio-1)/2.25);
  const cy = 427 + 16*sin(t*.69);
  const swing = Math.sin((u-.5)*Math.PI);
  const axis = 8 - span*261 - swing*34 + impact*10;
  const theta = .48*t + .15*sin(t*2.4);
  rect(g,paper,0,0,1920,1080);
  cylinder(g, axis+39, 283 + swing*63, 446, theta, blue, red, tex);
  cylinder(g, 1920-axis-37, 582 - swing*63, 458, -theta+.6, red, blue, tex);
  const w = (732+490*span)*(1+.016*a.rms), h = (603-152*span)*(1+.018*impact);
  const lead = 11 + 68*slip + 16*impact;
  // A short mechanical slide, registered to the onset of the word.
  const x = 960+17*swing;
  type.print(blue,x-lead,cy+9,w,h);
  type.print(red,x+lead,cy-8,w,h);
  type.register(x,cy,w,h,f.press);
  // Bed and slotted return carriage.
  polygon(g,key,[[0,735],[637,798],[1332,798],[1920,755],[1920,1080],[0,1080]]);
  const pos = 960+197*sin(t*1.24);
  rect(g,paper,pos-62,807,124,8);
  rect(g,red,pos-62,807,34,8);
}

// Sideways feed through a pair of paper folds. Adjacent leaves carry the first and second passes.
function travel(g,f) {
  const { t, u, type, a, tex, impact, slip } = f;
  rect(g,key,0,0,1920,1080);
  const W = 935 + 164*clamp((type.ratio-1)/2), h = 680;
  const angle = -.217+.067*(u-.5);
  g.save();
  g.translate(960,416);
  g.rotate(angle);
  const travel = 423*(.5-u) + 38*sin(t*1.61) + 53*slip;
  const belt = ((t*130) % 102);
  // Narrow strip of perforated waste, running in the opposite direction.
  rect(g,blue,-1330,-446,2660,84);
  for (let x=belt-1326; x<1350; x+=102) disk(g,key, x,-403,19);
  for (let n=-1;n<=1;n++) {
    g.save();
    g.translate(travel+W*n,0);
    const front = n === 0, back = n < 0;
    const field = front ? paper : back ? red : blue;
    rect(g,field,-W/2,-h/2,W+1,h);
    for (const side of [-1,1]) {
      const y = side*294;
      rect(g,key,-W/2,y-side*37,W,3);
      for (let i=0; i<18; i++) {
        const x = (i/18-.5)*W+W/36;
        disk(g,key,x,y,12);
      }
    }
    const w = W*.842, H = 416 + 13*a.low;
    if (front) {
      const offset = 13 + slip * 59 + impact * 15;
      type.print(blue,offset,7,w,H);
      type.print(red,-offset,-8,w,H);
      type.register(0,0,w,H,f.press);
    } else {
      type.print(key,18,15,w,H);
      type.print(paper,0,0,w,H);
      rect(g,screened(g,tex.ink,type.base),-W/2,151,W,103);
    }
    // Scored fold. The point of contact moves a little against the sheet.
    const edge = W*.5;
    const fold = 57 + 24*sin(t*1.89+n);
    const grad=g.createLinearGradient(edge-fold,0,edge,0);
    grad.addColorStop(0,'#110b1300'); grad.addColorStop(.96,'#130f1933'); grad.addColorStop(1,'#130f1988');
    rect(g,grad,edge-fold,-340,fold,680);
    rect(g,'#fffce786',-edge,-340,3,680);
    g.restore();
  }
  g.restore();
  polygon(g,key,[[0,833],[1080,805],[1920,790],[1920,1080],[0,1080]]);
}

// Close-up of the screen. An enlarging loupe isolates the last impression.
function detail(g, f) {
  const { t, u, type, a, tex, impact, slip } = f;
  // During the final feed, decelerate the drum and pull the two ink passes into register.
  const finish = clamp((u-.79)/.21);
  const lock = finish*finish*(3-2*finish);
  const clock = t - (f.duration || 0)*.105*finish*finish;
  rect(g,blue,0,0,1920,1080);
  const swing = Math.sin((u-.5)*Math.PI);
  g.save();
  g.translate(960-282*swing,400);
  g.rotate(-.13-.04*sin(clock));
  type.print(paper, 50,0,3210,1774);
  type.print(blue, 0,0,3210,1774);
  type.print(tex.pale, 0,0,3210,1774);
  g.restore();
  const cx = 960 + 158*swing*(1-lock), cy = 407 + 11*sin(clock*1.24);
  const radius = 358 + 15*sin(clock*1.15) + 6*impact*(1-lock);
  g.save();
  g.translate(cx,cy);
  disk(g,key,21,19,radius+12);
  disk(g,red,0,0,radius);
  arc(g,paper,radius+14,5,clock*.82,.59*TAU);
  arc(g,key,radius+28,18,-clock*.56,.22*TAU);
  g.beginPath();
  g.arc(0,0,radius,0,TAU);
  g.clip();
  const w = radius*(1.22+.41*clamp((type.ratio-1)/2)), h = radius*1.18;
  const offset = (18+slip*72+12*a.low)*(1-lock);
  type.print(key, -offset,14*(1-lock),w,h);
  type.print(paper,0,0,w,h);
  g.restore();
  polygon(g,key,[[0,822],[789,832],[1920,822],[1920,1080],[0,1080]]);
}

export function draw(g,{ t, u, a, shot, project, line, duration }) {
  g.save();
  const tex = texture(g, project.seed ?? 0);
  const type = sorts(g, slug(line));
  const impact = clamp(.55*a.beat + .28*a.onset + .17*a.low);
  const age = Math.max(0, t - (line?.start ?? -1));
  const time = Math.min(.24, Math.max(.06, ((line?.end ?? Infinity) - (line?.start ?? 0))*.28));
  const press = 1 - (1-clamp(age/time))**2;
  const slip = Math.exp(-12*age)*Math.cos(age*21);
  const view = shot.view==='travel' ? travel : shot.view==='detail' ? detail : wide;
  view(g,{ t, u, duration, a, type, tex, impact, slip, press });
  rect(g,tex.fibres,0,0,1920,1080);
  g.restore();
}
