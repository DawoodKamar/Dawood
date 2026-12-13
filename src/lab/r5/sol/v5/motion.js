// Short marks and longer paper movements share these clocks everywhere.
export const mark = 280;
export const turn = 820;
export const idle = 340;
export const glide = 'cubic-bezier(.19,.95,.2,1)';
export const clamp = (x, max=1)=>Math.max(0,Math.min(max,x));
export const smooth = x=>x*x*(3-2*x);
export const phase = x=>smooth(clamp(x));
