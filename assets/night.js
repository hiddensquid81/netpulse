// The whole scene is drawn at low resolution, then scaled up without smoothing.
(() => {
  const canvas = document.getElementById('landscape');
  const beacon = document.querySelector('.beacon');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function paint() {
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch) return;
    const unit = Math.max(1.8, Math.min(4.5, cw / 520, ch / 278));
    const W = canvas.width = Math.round(cw / unit);
    const H = canvas.height = Math.round(ch / unit);
    const tall = W < H * .94;
    const round = Math.round;
    let seed = 7410;
    function rand() {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const pick = arr => arr[Math.floor(rand() * arr.length)];
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(round(x), round(y), round(w), round(h));
    }
    function line(x, y, endX, endY, color) {
      const n = Math.max(1, round(Math.max(Math.abs(x - endX), Math.abs(y - endY))));
      for (let i = 0; i <= n; i++) {
        rect(x + (endX - x) * i / n, y + (endY - y) * i / n, 1, 1, color);
      }
    }

    // Small stars, with the densest groups away from the lettering.
    for (let i = 0; i < W * H / 290; i++) {
      const x = rand() * W, y = rand() * H * .76;
      if (x > W * .19 && x < W * .81 && y > H * .27 && rand() > .19) continue;
      const fade = 1 - Math.max(0, y / H - .45) * 2.7;
      ctx.globalAlpha = (.18 + rand() * .75) * fade;
      rect(x, y, 1, 1, pick(['#aca5ff', '#fff1d9', '#a5d7ff', '#c9c6fe']));
    }
    ctx.globalAlpha = 1;
    const sparks = [[.095,.29],[.23,.185],[.31,.35],[.065,.524],[.164,.61],[.61,.098],
      [.706,.264],[.897,.202],[.927,.43],[.796,.516],[.429,.107],[.26,.67],[.835,.365]];
    for (const [xp,yp] of sparks) {
      if (tall && xp > .16 && xp < .82 && yp > .20) continue;
      const x = xp * W, y = yp * H;
      rect(x-1,y,3,1,'#b9b0fb');
      rect(x,y-1,1,3,'#b9b0fb');
      rect(x,y,1,1,'#fffde7');
      if (rand() < .45) {
        rect(x,y-2,1,1,'#827dd3');
        rect(x,y+2,1,1,'#827dd3');
      }
    }

    // Layers of backlit cloud at dusk.
    function cloud(x, y, w, height, shade, light) {
      let top = 0;
      for (let i = 0; i < w; i += 2) {
        const t = i/w;
        const billow = Math.sin(t * Math.PI) * (.72 + Math.sin(t*18)*.18 + Math.cos(t*36)*.08);
        top = round(height * billow + rand() * 1.5);
        rect(x+i,y-top,2,top+1,shade);
        if (rand() < .78) rect(x+i, y, 2, 1, light);
      }
      for (let i = 0; i < w/9; i++) {
        rect(x + rand()*w - 8, y+rand()*4, 4+rand()*13, 1, pick([shade,light]));
      }
    }
    cloud(-.04*W,H*.71,W*.20,H*.035,'#6350999c','#b474ba8a');
    cloud(.81*W,H*.73,W*.26,H*.039,'#6d519f9e','#b077bba6');
    cloud(.045*W,H*.779,W*.23,H*.026,'#83539f','#c576b3');
    cloud(.65*W,H*.79,W*.25,H*.022,'#8d57a4','#d77eb5');
    for (let i = 0; i < W/4; i++) {
      const y = (.724 + rand()*.137) * H, x = rand()*W;
      if (y < H*.80 && x > W*.23 && x < W*.77) continue;
      rect(x, y, 3+rand()*22, 1, pick(['#f499b54a','#e088c665','#d485c349']));
    }

    // Build uneven ridgelines, keeping the valley in the middle open.
    function ridge(points, rough) {
      const heights = [];
      let k = 1;
      const phases = [rand()*9,rand()*9,rand()*9];
      for (let x = 0; x < W; x++) {
        const t = x/W;
        if (t > points[k][0]) k++;
        const [x0,y0] = points[k-1], [x1,y1] = points[k];
        const base = y0 + (y1-y0)*(t-x0)/(x1-x0);
        const jitter = 1.35*Math.sin(x*.156+phases[0]) + Math.sin(x*.39+phases[1]) +
          .7*Math.sin(x*.82+phases[2]) + rand()*.94;
        heights.push(round(H*base + rough * jitter));
      }
      return heights;
    }
    function fillRidge(heights, shade, foot = H, light) {
      for (let x = 0; x < W; x++) {
        const y = heights[x];
        rect(x, y, 1, foot-y, shade);
        if (light && heights[x+3] > y) {
          rect(x, y, 1, (heights[x+3]-y)*1.46+rand()*1.5, light);
        }
      }
    }
    const far = ridge([[0,.78],[.16,.823],[.23,.762],[.33,.839],[.4,.807],[.49,.858],
      [.56,.83],[.596,.843],[.69,.788],[.74,.807],[.85,.76],[1,.75]],.96);
    const peaks = ridge([[0,.737],[.09,.703],[.198,.788],[.249,.826],[.311,.797],
      [.422,.866],[.49,.882],[.625,.854],[.72,.815],[.86,.742],[.90,.757],[1,.703]],.95);
    const lake = round(H*.886);
    fillRidge(far,'#754a96',lake,'#a25b9e');
    fillRidge(peaks,'#4b3880',lake,'#62448f');

    // The lake reflects the colours on the horizon.
    const water = ctx.createLinearGradient(0, lake, 0, H);
    water.addColorStop(0,'#e78caa');
    water.addColorStop(.3,'#76519b');
    water.addColorStop(1,'#282650');
    rect(0,lake,W,H-lake,water);
    for (let i=0; i<W*1.3; i++) {
      const x=rand()*W, y=rand()*(H-lake);
      const pink = Math.abs(x-W*.485) < rand()*(W*.134 + y);
      rect(x,lake+y,1+rand()*7,1,pink ? pick(['#ffb389a6','#ed8eae8c','#ffcda98a']) : '#47357780');
    }

    function pine(x, base, height, shade) {
      const h=round(height), y=base-h;
      rect(x,y,1,h,shade);
      for (let level=2; level<h*.95; level++) {
        const branch = (level/h)*h*.2 * (.55 + .48*((level-2)%5)/4);
        const left=round(branch*(.65+rand()*.55));
        const right=round(branch*(.65+rand()*.55));
        rect(x-left,y+level,left+right+1,1,shade);
        if (left>2 && rand()<.5) rect(x-left-1,y+level+1,2,1,shade);
        if (right>2 && rand()<.5) rect(x+right,y+level+1,2,1,shade);
      }
    }

    const shore = ridge([[0,.757],[.096,.797],[.16,.801],[.26,.867],[.34,.868],[.443,.896],
      [.54,.9],[.68,.87],[.812,.774],[.874,.771],[.93,.755],[1,.734]],.55);
    for (let x=0; x<W; x++) {
      if (shore[x] > lake) continue;
      rect(x,shore[x],1,lake+1-shore[x],'#312966');
      if (rand()<.67) pine(x,shore[x],rand()*5 + 2,'#312966');
    }
    const ground = ridge([[0,.805],[.09,.812],[.19,.857],[.29,.899],[.38,.916],
      [.44,.948],[.54,.961],[.66,.91],[.74,.879],[.84,.807],[.89,.808],[1,.779]],.53);
    const hill='#191a45', towerX = round(W*(tall ? .899 : .843)), towerY=ground[towerX];
    const size = round(Math.min(H*(tall ? .125 : .219),W*.15));
    const tip = towerY-size, leg=round(size*.117);
    const steel='#20183f';
    for (const side of [-1,1]) {
      line(towerX,tip+3,towerX+side*leg,towerY+5,steel);
      line(towerX+side*2,tip+size*.31,towerX+side*leg*3.9,towerY+5,'#2d2154a0');
    }
    line(towerX,tip,towerX,towerY,steel);
    for (let i=1; i<=6; i++) {
      const y=tip+round(size*(i/6)), w=round(leg*i/6);
      const a=round(leg*(i-1)/6), prev=tip+round(size*(i-1)/6);
      rect(towerX-w-1,y,2*w+3,1,steel);
      line(towerX-a,prev,towerX+w,y,steel);
      line(towerX+a,prev,towerX-w,y,steel);
    }
    for (const side of [-1,1]) {
      const y=tip+round(size*(side===1 ? .22 : .37));
      rect(towerX+side*4-1,y-3,2,6,steel);
      line(towerX,y,towerX+side*4,y,steel);
    }
    rect(towerX-1,tip,3,2,'#ff685f');
    rect(towerX,tip+size*.5,1,2,'#ff6866');
    beacon.style.left=((towerX+.5)/W*100)+'%';
    beacon.style.top=((tip+1)/H*100)+'%';

    for (let x=0; x<W; x++) {
      if (x>W*.405 && x<W*.635) continue;
      const bottom=lake + (x<W*.405 ? .405-(.405-x/W)*.29 : .249)*.1*H;
      const y = ground[x];
      if (y>=bottom) continue;
      rect(x,y,1,Math.ceil(bottom-y),hill);
      if (rand()<.46) pine(x,y,rand()*H*.044+3,hill);
    }

    // Near shore, tree silhouettes and the lights of a few distant cabins.
    const front = ridge([[0,.843],[.08,.861],[.155,.895],[.245,.94],[.32,.951],[.48,1.01],
      [.605,.978],[.744,.935],[.84,.876],[.917,.852],[1,.81]],.55);
    fillRidge(front,'#0e1232');
    for (let x=0;x<W;x+=2) {
      if (Math.abs(x/W-.5)<.182) continue;
      if (rand()>.45) pine(x,front[x],3+rand()*.067*H,'#0e1232');
    }
    const windows = ['#ff9d7a','#ffc678','#ffe8a6'];
    for (const [p, width] of [[.23,6],[.249,4],[.301,5],[.687,5],[.734,4],[.787,7]]) {
      const x=round(p*W), y=front[x];
      rect(x,y-4,width,6,'#0e1232');
      for (let i=0; i<width; i++) rect(x+i,y-5,1,-round(Math.min(i,width-i)*.85),'#0e1232');
      for (let i=1; i<width-1; i+=3) rect(x+i,y-3,1,2,pick(windows));
    }
    const near = ridge([[0,.879],[.108,.918],[.2,.966],[.327,.997],
      [.49,1.041],[.623,1.014],[.782,.964],[.92,.909],[1,.87]],.5);
    const ink = '#070b21';
    fillRidge(near,ink);
    for (let x=0; x<W; x+=1+Math.floor(rand()*4)) {
      const t=Math.abs(x/W-.5)*2;
      if (t<.36) continue;
      const h=(.06+rand()*.19)*(t-.32)*H;
      pine(x,near[x],h,ink);
    }
    for (const [x,h] of [[.007,.295],[.042,.194],[.077,.263],[.122,.166],[.148,.198],[.185,.118],
      [.924,.167],[.951,.256],[.995,.31],[.86,.145],[.828,.10]]) {
      pine(round(x*W),near[round(x*W)],Math.min(h*H,W*h*.95),ink);
    }
  }
  paint();
  new ResizeObserver(paint).observe(canvas);
})();
