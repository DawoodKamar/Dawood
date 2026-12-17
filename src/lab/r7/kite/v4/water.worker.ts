import { drawWater, type Update, type Textures } from './waves';

let canvas: OffscreenCanvas;
let ctx: OffscreenCanvasRenderingContext2D;
let textures: Textures;
let image: ImageData;
let pixels: Uint32Array;
self.onmessage = ({data}: MessageEvent<Update>) => {
  if ('canvas' in data) {
    canvas=data.canvas;
    ctx=canvas.getContext('2d',{alpha:false})!;
  } else if ('size' in data) {
    textures=data.size;
    canvas.width=textures.width;
    canvas.height=textures.height;
    image=ctx.createImageData(canvas.width,canvas.height);
    pixels=new Uint32Array(image.data.buffer);
  } else if ('day' in data) textures.day=data.day;
  else if ('night' in data) textures.night=data.night;
  else {
    drawWater(pixels,textures,data.tick);
    ctx.putImageData(image,0,0);
    self.postMessage('painted');
  }
};
