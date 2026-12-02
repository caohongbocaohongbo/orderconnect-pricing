(() => {
  'use strict';
  const scene = document.querySelector('#hero-route-scene');
  if (!scene) return;
// 只在初始化时读取透明轮廓，生成有厚度的实体投影；播放仍完全由 SVG 驱动。
  async function landmark([name,cx,cy,x,y,w,h,d]) {
    const img = new Image(); img.src = new URL(`assets/hero-animation/pin-${name}.webp`, document.baseURI).href; await img.decode();
    const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = Math.round(64*h/w);
    const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    const k = Math.max(W/img.width,H/img.height);
    ctx.drawImage(img,(W-img.width*k)/2,(H-img.height*k)/2,img.width*k,img.height*k);
    const pixels = ctx.getImageData(0,0,W,H).data, alpha = (a,b) => pixels[(b*W+a)*4+3];
    const outline = [], hole = [];
    for (let row=0;row<H;row++) {
      let l=0,r=W-1;
      while(l<W && alpha(l,row)<170) l++;
      while(r>l && alpha(r,row)<170) r--;
      if(l>=r) continue;
      const point = (a,b) => [x+a/W*w,x+(b+1)/W*w,y+row/H*h];
      outline.push(point(l,r));
      let a=Math.round((l+r)/2),b=a;
      if(alpha(a,row)<170) {
        while(a>l && alpha(a-1,row)<170) a--;
        while(b<r && alpha(b+1,row)<170) b++;
        hole.push(point(a,b));
      }
    }
    const sample = (rows,n) => Array.from({length:n},(_,i)=>rows[Math.round(i*(rows.length-1)/(n-1))]);
    const outer = sample(outline,24), inner = sample(hole,14), depth = w*.26;
    const shape = angle => {
      const c=Math.cos(angle),s=Math.abs(Math.sin(angle));
      const contour = (rows,cutout) => {
        const edges=rows.map(([l,r,yy],i)=>{
          const a=Math.min(l*c,r*c),b=Math.max(l*c,r*c),mid=(a+b)/2;
          const bevel=Math.min(1,(i+1)/2,(rows.length-i)/2);
          const e=depth/2*s*(cutout?-1:bevel);
          return [Math.min(mid,a-e),Math.max(mid,b+e),yy];
        });
        return 'M'+edges.map(([l,,yy])=>`${l.toFixed(2)} ${yy.toFixed(2)}`).join('L')+'L'+
          edges.reverse().map(([,r,yy])=>`${r.toFixed(2)} ${yy.toFixed(2)}`).join('L')+'Z';
      };
      return contour(outer,false)+contour(inner,true);
    };
    const frames = Array.from({length:17},(_,i)=>shape(i*Math.PI/8));
    const easeIn='.333 0 .667 .4764',easeOut='.333 .5236 .667 1';
    const face = side => `<g class="pin-face" opacity="${side===1?1:0}">
      <image href="${img.src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>
      <animateTransform attributeName="transform" type="translate" values="0;${side*depth/2};0;${-side*depth/2};0" dur="${d}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.25;.5;.75;1" keySplines="${easeOut};${easeIn};${easeOut};${easeIn}"/>
      <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;0 1;-1 1;0 1;1 1" dur="${d}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.25;.5;.75;1" keySplines="${easeIn};${easeOut};${easeIn};${easeOut}"/>
      <animate attributeName="opacity" values="${side===1?'1;0;1;1':'0;.9;0;0'}" keyTimes="0;.25;.75;1" calcMode="discrete" dur="${d}s" repeatCount="indefinite"/>
    </g>`;
    return `<g id="pin-${name}" transform="translate(${cx} ${cy})">
      <path class="pin-body" fill="url(#pin-depth-${name==='upper'?'violet':'teal'})" fill-rule="evenodd" stroke="#173d35" stroke-opacity=".16" stroke-width=".3" d="${frames[0]}">
        <animate attributeName="d" values="${frames.join(';')}" dur="${d}s" repeatCount="indefinite"/>
      </path>${face(-1)}${face(1)}
    </g>`;
  }
  Promise.all([
    ['upper',183.5,89,-10.5,-25,21,25,7],
    ['front',145.5,264,-16.125,-39.576,31.875,39.375,8],
    ['right',637.5,187,-12.65625,-31.48125,25.3125,31.40625,9]
  ].map(landmark)).then(pins=>{ scene.querySelector('#landmarks').innerHTML=pins.join(''); scene.closest('.hero-art').classList.add('is-animated'); sync(); }).catch(error=>console.warn('Banner 动画素材加载失败，已保留静态图。',error));
  // 柱体分别锚定底面，从左到右增长；复用原图，无 Canvas 逐帧重绘。
  scene.querySelector('#chart-bars').innerHTML = [
    [0,163,30,30,.05],[31,148,58,55,.08],[89,130,61,85,.11],[150,98,67,129,.14],[217,51,73,187,.17]
  ].map(([x,y,w,h,start],i) => `<g class="chart-bar" id="bar-${i}" transform="translate(0 ${y+h})" opacity="0">
    <svg x="${x}" y="${-h}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><use href="#chart-source" clip-path="url(#chart-bars-cut)"/></svg>
    <animateTransform attributeName="transform" type="scale" additive="sum" values="1 0;1 0;1 1;1 1;1 0;1 0" keyTimes="0;${start};${(start+.2).toFixed(2)};.78;.86;1" dur="8s" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;.2 .7 .2 1;0 0 1 1;.4 0 .6 1;0 0 1 1"/>
    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${start};${(start+.2).toFixed(2)};.78;.86;1" dur="8s" repeatCount="indefinite"/>
  </g>`).join('');
  // 系统减少动态、页面不可见或动画移出视口时暂停 SVG 时间轴。
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  function sync() {
    const run = visible && !document.hidden && !reduced.matches;
    if (reduced.matches) scene.setCurrentTime(0);
    scene[run ? 'unpauseAnimations' : 'pauseAnimations']();
  }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(scene);
  }
  sync();
})();
