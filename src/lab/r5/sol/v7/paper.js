// At rest we use one of three preprinted high-resolution sheets. The authoring
// pass is in lab/r5/sol/tools/stock.mjs. Neither scroll nor a room return has
// to resize a drawing buffer, print type, cast shadows or redraw a whole fan.
const W=325, H=426, PAD=46;
const counts=[6,24,51];
const root='/lab/r5/sol/v7/';
const files=new Map();
const imageURL=name=>root+name+'.webp';
const pose=i=>'pile-'+counts[i];
function image(name) {
  if (!files.has(name)) {
    const img=new Image();
    img.alt='';
    img.draggable=false;
    img.decoding='async';
    img.src=imageURL(name);
    const ready=img.decode().then(()=>{
      // Decode in advance. Once in the DOM the ink and its paper must paint
      // together, including the first time this face comes into view.
      img.decoding='sync';
      return true;
    },()=>false);
    files.set(name,{img,ready});
  }
  return files.get(name);
}
export function preprint(i) {
  return image(pose(i)).ready;
}
export function putPrint(pic,i) {
  if (!pic) return;
  const url=imageURL(pose(i));
  const img=pic.querySelector('img');
  if (img.getAttribute('src')!==url) img.src=url;
  pic.querySelector('source')?.remove();
}

// One page at each depth of the original helix. Only the last leaf slides
// between integer positions. The white stock marks the two earlier readings.
function at(depth) {
  const u=depth/50, angle=.164-2.69*u;
  const sn=Math.sin(angle),cs=Math.cos(angle);
  const b=sn*.86, d=cs*.86, a=cs-.071*b, c=-sn-.071*d;
  const x=-u*87-W*.5*a-H*.65*c;
  const y=-u*340-W*.5*b-H*.65*d;
  return {a,b,c,d,x,y,
    l:x+Math.min(a*W,0)+Math.min(c*H,0), r:x+Math.max(a*W,0)+Math.max(c*H,0),
    t:y+Math.min(b*W,0)+Math.min(d*H,0), f:y+Math.max(b*W,0)+Math.max(d*H,0)};
}
const leaves=Array.from({length:51},(_,i)=>at(i));
const union=(a,b)=>({l:Math.min(a.l,b.l),r:Math.max(a.r,b.r),t:Math.min(a.t,b.t),f:Math.max(a.f,b.f)});
const boxes=[leaves[0]];
for (let i=1;i<51;i++) boxes[i]=union(boxes[i-1],leaves[i]);

const packet=6;
let sheets;
function place(ctx,leaf,tile) {
  ctx.save();
  ctx.transform(leaf.a,leaf.b,leaf.c,leaf.d,leaf.x,leaf.y);
  ctx.drawImage(tile,-PAD,-PAD,W+2*PAD,H+2*PAD);
  ctx.restore();
}

// Cache the overlapping part in steps of six. A moving frame then draws a
// single cached prefix, at most six loose leaves and the separate ink plate.
// Cache construction is incremental and shared across in-site navigation.
function stocks() {
  if (sheets) return sheets;
  const orange=image('orange'), white=image('divider');
  const inks=counts.map(n=>image('ink-'+n));
  const tile=i=>i===5||i===23?white.img:orange.img;
  const groups=[];
  // Snap every prefix to the same .75x pixel grid. Compositing the previous
  // packet is then a straight copy, with no accumulating blur. Printing all
  // eight packets takes 48 loose leaves instead of 216 on a cold load.
  const resolution=.75;
  function add() {
    const count=(groups.length+1)*packet;
    const previous=groups.at(-1);
    const bounds=boxes[count],x=Math.floor(bounds.l/4)*4-32,y=Math.floor(bounds.t/4)*4-32;
    const w=Math.ceil((bounds.r-x)/4)*4+32,h=Math.ceil((bounds.f-y)/4)*4+32;
    const canvas=document.createElement('canvas');
    canvas.width=w*resolution;
    canvas.height=h*resolution;
    const ctx=canvas.getContext('2d');
    if(!ctx)return false;
    ctx.setTransform(resolution,0,0,resolution,-x*resolution,-y*resolution);
    for(let i=count;i>count-packet;i--)place(ctx,leaves[i],tile(i));
    if(previous){
      ctx.resetTransform();
      ctx.drawImage(previous.canvas,(previous.x-x)*resolution,(previous.y-y)*resolution);
    }
    groups.push({canvas,x,y,w,h,count});
    return true;
  }
  const frame=()=>new Promise(requestAnimationFrame);
  const ready=Promise.all([orange,white,...inks].map(x=>x.ready)).then(async ok=>{
    if(!ok.every(Boolean))return false;
    // Leave the six-form poster up through the first real raster. In
    // particular, don't build packet #2 while form 13 is being drawn.
    await frame();
    for(let i=0;i<8;i++){
      if(i===4)await frame();
      if(!add())return false;
    }
    if(window.createImageBitmap){
      await Promise.all(groups.map(async group=>{
        try { group.canvas=await createImageBitmap(group.canvas) }
        catch { /* A retained canvas works in older Safari too. */ }
      }));
    }
    return true;
  });
  return sheets={ready,inks,tile,groups};
}

export function press(pile,wake) {
  const pic=pile.querySelector('.rest');
  const canvas=pile.querySelector('canvas');
  const print=pile.querySelector('.printed');
  const layer=pile.querySelector('.leaves');
  let ctx,stock,ready=false,hasInk=-1,applied=-1;
  let width=0,height=0,needed=-1;
  // Reuse the decoded images across visits without retaining a detached
  // body, its form fields or its drawing buffer through their parent nodes.
  document.addEventListener('astro:after-swap',()=>{
    if(layer.isConnected)return;
    pic.replaceChildren();
    print.replaceChildren();
  },{once:true});
  const size=(w,h)=>{
    width=w;height=h;
    const aim=w>610?430:352;
    if(canvas.width!==aim){canvas.width=aim;canvas.height=Math.round(aim*122/132)}
    pile.style.setProperty('--size',Math.min(w,h*132/122)+'px');
  };
  function prepare(){
    if(stock)return stock.ready;
    stock=stocks();
    ctx=canvas.getContext('2d');
    if (!ctx)return Promise.resolve(false);
    return stock.ready.then(ok=>{ready=ok;if(ok)wake();return ok});
  }
  function settle(i){
    if(needed===i)return;
    needed=i;
    canvas.dataset.forms=String(counts[i]);
    const {img,ready}=image(pose(i));
    // A promise from the first visit can still be fulfilled after the
    // browser has discarded those pixels. Keep the motion buffer on screen
    // until a returning face can paint without a synchronous decode.
    const printable=applied>=0&&applied!==i?img.decode().then(()=>true,()=>false):ready;
    printable.then(ok=>{
      if(!ok||needed!==i||!pile.isConnected)return;
      // Changing the original picture's source and uncovering it in the
      // same frame can flash its previous reading. Move the decoded print
      // itself into place before lifting the moving layer.
      if(applied!==i){pic.replaceChildren(img);applied=i}
      layer.removeAttribute('data-playing');
    });
  }
  function draw(p,swing,pressure) {
    if(!stock)prepare();
    if(!ready){settle(Math.round(p));return}
    needed=-1;
    const value=p<1?6+18*p:24+27*(p-1);
    const n=Math.ceil(value-.00001);
    const whole=Math.floor(value-1+.00001);
    const last=n>whole+1?at(value-1):null;
    const limits=last?union(boxes[whole],last):boxes[whole];
    const w=canvas.width,h=canvas.height;
    const tilt=1+(2-p)*.029;
    const z=Math.min(w*.832/Math.max(500,limits.r-limits.l),h*.91/Math.max(462,(limits.f-limits.t)*tilt))*(1-pressure*.023);
    const rad=.093*swing;
    const cos=Math.cos(rad)*z, sin=Math.sin(rad)*z;
    const a=cos,b=sin,c=-sin*tilt,d=cos*tilt;
    const cx=(limits.l+limits.r)*.5, cy=(limits.t+limits.f)*.5;
    const x=w*.5-a*cx-c*cy, y=h*(.5-pressure*.009)-b*cx-d*cy;
    ctx.resetTransform();
    ctx.clearRect(0,0,w,h);
    ctx.setTransform(a,b,c,d,x,y);
    const group=stock.groups[Math.min(stock.groups.length,Math.floor(whole/packet))-1];
    if (last) place(ctx,last,stock.tile(n-1));
    for(let i=whole;i>(group?.count||0);i--)place(ctx,leaves[i],stock.tile(i));
    if(group)ctx.drawImage(group.canvas,group.x,group.y,group.w,group.h);
    if (canvas.dataset.forms!==String(n)) canvas.dataset.forms=String(n);
    const i=Math.round(p);
    if(hasInk!==i){
      const face=stock.inks[i].img;
      print.replaceChildren(face);
      hasInk=i;
    }
    const f=leaves[0], fit=Math.min(width/w,height/h);
    const tx=f.x-PAD*(f.a+f.c),ty=f.y-PAD*(f.b+f.d);
    const matrix=[
      fit*(a*f.a+c*f.b),fit*(b*f.a+d*f.b),
      fit*(a*f.c+c*f.d),fit*(b*f.c+d*f.d),
      fit*(x+a*tx+c*ty)+(width-w*fit)/2,fit*(y+b*tx+d*ty)+(height-h*fit)/2
    ];
    print.style.transform='matrix('+matrix.join(',')+')';
    if(!layer.hasAttribute('data-playing'))layer.setAttribute('data-playing','');
  }
  return {size,prepare,draw,settle};
}
