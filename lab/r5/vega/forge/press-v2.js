// One instanced draw for all the sheets. A small depth pass lets one leaf
// shadow the next, with no screen-space textures or per-frame DOM changes.
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 center;
layout(location=2) in vec3 vx;
layout(location=3) in vec3 vy;
layout(location=4) in vec3 vz;
layout(location=5) in vec4 tint;
uniform float zoom;
uniform bool shadowPass;
uniform vec3 light;
out vec3 local;
out vec3 p;
out vec3 keyspace;
flat out vec3 extent;
flat out vec4 shade;
flat out mat3 normals;
void main(){
  p=center+vx*point.x+vy*point.y+vz*point.z;
  vec3 hor=normalize(cross(vec3(0.,1.,0.),light));
  vec3 ver=cross(light,hor);
  vec3 lp=vec3(dot(hor,p),-dot(ver,p),-dot(light,p))/1.62;
  gl_Position=vec4(shadowPass?lp:vec3(p.x*zoom,-p.y*zoom,-p.z*.66),1.);
  local=point;
  extent=vec3(length(vx),length(vy),length(vz));
  normals=mat3(vx/extent.x,vy/extent.y,vz/extent.z);
  shade=tint;
  keyspace=lp*.5+.5;
}`;
const pixel=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow depths;
uniform vec3 light;
uniform float texel;
uniform bool indexed;
in vec3 p;
in vec3 local;
in vec3 keyspace;
flat in vec3 extent;
flat in vec4 shade;
flat in mat3 normals;
out vec4 color;
float softbox(vec3 r){
  float key=pow(max(dot(r,normalize(vec3(-.45,-.75,.47))),0.),9.);
  float fill=pow(max(dot(r,normalize(vec3(.82,.38,.25))),0.),10.);
  float strip=exp(-abs(r.x-.35*r.y-.68)*14.)*smoothstep(-.2,.8,r.z);
  return .46*key+.21*fill+.44*strip;
}
float occlusion(vec3 uv,float d){
  float bias=.00075+texel*(1.-d)*1.4;
  vec3 q=uv-vec3(0.,0.,bias);
  float s=texture(depths,q);
  vec2 e=vec2(1.05*texel,0.);
  s+=texture(depths,q+e.xyy);
  s+=texture(depths,q-e.xyy);
  s+=texture(depths,q+e.yxy);
  s+=texture(depths,q-e.yxy);
  return s*.2;
}
void main(){
  vec3 gap=(1.-abs(local))*extent;
  float bevel=min(.0055,min(extent.x,min(extent.y,extent.z))*.75);
  vec3 rounded=max(vec3(0.),vec3(bevel)-gap);
  vec3 n=normalize(normals*(sign(local)*rounded));
  float l=max(0.,dot(n,light));
  float ao=occlusion(keyspace,l);
  float bounce=smoothstep(-.74,.93,n.x*.4+n.y*.55+n.z*.44);
  float facing=abs(n.z);
  float fres=pow(1.-facing,4.);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float env=softbox(r);
  float rim=max(0.,dot(n,normalize(vec3(1.,-.12,.26))));
  float lightness=.25+.62*l*(.36+.64*ao)+.26*bounce+.18*rim;
  float reflection=1.-abs(dot(n,normalize(vec3(-.2,-.7,.792))));
  float slope=1.-length(p.xy);
  float horizon=local.x*.18+local.y*.08;
  lightness+=.28*max(0.,.51-horizon)-.24*slope;
  float depth=clamp(.8+.26*p.z+.14*length(p.xy),.55,1.18);
  float blue=clamp(shade.x,0.,1.);
  float edge=smoothstep(.56,.98,abs(local.z))*smoothstep(.57,.99,max(abs(local.x),abs(local.y)));
  vec3 paper=vec3(.933,.933,.918);
  vec3 ink=vec3(.013,.142,.928);
  vec3 albedo=mix(paper,ink,blue);
  if(shade.x<0.)albedo=vec3(.99,.27,.035);
  vec3 tint=mix(vec3(.27),vec3(.02,.14,.99),blue);
  vec3 lit=(albedo*lightness+tint*(.13+.041*ao))*depth;
  vec3 gloss=(.36*env+.063*edge+.14*fres)*vec3(.76,.9,1.)*(.32+ao*.68);
  float cut=1.-smoothstep(.0,.12,1.-abs(local.z));
  float front=step(.999,abs(local.z));
  float occlude=.86+.14*ao;
  vec3 rgb=(lit+gloss+vec3(.006,.025,.034)*cut)*occlude;
  rgb+=vec3(.04,.055,.082)*smoothstep(.979,.998,max(abs(local.x),abs(local.y)))*front;
  // Three indented form fields, set into the surface of each page.
  vec2 uv=(local.xy+1.)*.5;
  float lines=1.-smoothstep(.004,.008,abs(fract(uv.y*7.)-.5)*.143);
  lines*=step(.1,uv.x)*step(uv.x,.86)*step(.36,uv.y)*step(uv.y,.75);
  float button=step(.1,uv.x)*step(uv.x,.44)*step(.79,uv.y)*step(uv.y,.87);
  float mark=step(.10,uv.x)*step(uv.x,.27)*step(.11,uv.y)*step(uv.y,.14);
  float paperLight=.12*pow(max(0.,1.-abs(slope)),3.)+.12*(1.-reflection);
  vec3 coating=vec3(.22,.61,.96)*(.33+.67*ao);
  rgb+=coating*blue*paperLight;
  rgb+=vec3(.81,.89,1.)*(blue-.58)*(.32*lines+.49*button+.7*mark)*front;
  rgb=mix(rgb,vec3(.99,.99,1.),(.03+.22*env)*ao);
  rgb=mix(rgb,rgb*clamp(.985-0.24*(rgb.r-.56),.84,1.12),1.-blue);
  float dust=fract(sin(dot(gl_FragCoord.xy,vec2(14.34,81.872)))*491.74139);
  rgb+=(dust-.5)*.012;
  color=indexed?vec4(shade.y,0.,0.,1.):vec4(rgb,1.);
}`;
const shadowPixel=`#version 300 es
precision highp float;
void main(){}`;
function solid(){
  const pts=[];
  for(let axis=0;axis<3;axis++){
    for(const side of [-1,1]){
      for(const n of [0,1,2,2,1,3]){
        const p=[];
        p[axis]=side;p[(axis+1)%3]=n&1?1:-1;p[(axis+2)%3]=n&2?1:-1;
        pts.push(...p);
      }
    }
  }
  return new Float32Array(pts);
}

export function press(canvas,{resolution=768,retain=false}={}){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,stencil:false,preserveDrawingBuffer:retain,powerPreference:'low-power'});
  if(!gl)return null;
  function compile(type,src){
    const s=gl.createShader(type);
    gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const v=compile(gl.VERTEX_SHADER,vertex);
  function pipe(source){
    const f=compile(gl.FRAGMENT_SHADER,source);
    const prog=gl.createProgram();
    gl.attachShader(prog,v);gl.attachShader(prog,f);gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.deleteShader(f);
    const get=n=>gl.getUniformLocation(prog,n);
    gl.useProgram(prog);
    gl.uniform3f(get('light'),-.446,-.697,.562);
    gl.uniform1f(get('texel'),1/resolution);
    gl.uniform1i(get('depths'),0);
    gl.uniform1i(get('shadowPass'),Number(source===shadowPixel));
    return {prog,zoom:get('zoom')};
  }
  const depth=pipe(shadowPixel),screen=pipe(pixel);
  gl.deleteShader(v);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const model=gl.createBuffer(),pages=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,model);gl.bufferData(gl.ARRAY_BUFFER,solid(),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,pages);
  gl.bufferData(gl.ARRAY_BUFFER,64*64,gl.DYNAMIC_DRAW);
  for(let i=1;i<=5;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i===5?4:3,gl.FLOAT,false,64,12*(i-1));
    gl.vertexAttribDivisor(i,1);
  }
  const shadow=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,shadow);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,resolution,resolution);
  const param=(p,v)=>gl.texParameteri(gl.TEXTURE_2D,p,v);
  param(gl.TEXTURE_MAG_FILTER,gl.LINEAR);param(gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  param(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);param(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  param(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  param(gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  const lightBuffer=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,lightBuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No depth target');
  gl.enable(gl.DEPTH_TEST);
  function draw(data,zoom=.85,one=-1,indexed=false,offset=null){
    if(gl.isContextLost())return;
    const count=data.length/16;
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
    gl.bindFramebuffer(gl.FRAMEBUFFER,lightBuffer);
    gl.viewport(0,0,resolution,resolution);
    gl.useProgram(depth.prog);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES,0,36,count);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(offset){
      const [x,y,s]=offset;
      gl.viewport(-x,y+canvas.height-s,s,s);
    }else gl.viewport(0,0,canvas.width,canvas.height);
    if(one>=0)gl.bufferSubData(gl.ARRAY_BUFFER,0,data.subarray(one*16,one*16+16));
    gl.useProgram(screen.prog);
    gl.uniform1i(gl.getUniformLocation(screen.prog,'indexed'),Number(indexed));
    gl.uniform1f(screen.zoom,zoom);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES,0,36,one>=0?1:count);
  }
  function dispose(){
    gl.deleteFramebuffer(lightBuffer);gl.deleteTexture(shadow);gl.deleteBuffer(pages);gl.deleteBuffer(model);
    gl.deleteVertexArray(vao);gl.deleteProgram(depth.prog);gl.deleteProgram(screen.prog);
  }
  return {draw,dispose};
}
