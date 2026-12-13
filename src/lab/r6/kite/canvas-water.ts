// A context can be lost when a phone reclaims GPU memory. Keep both the
// distortion and the ripple control available using the original text mask.
export function canvasWater(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  let mask: Uint8ClampedArray;
  let frame: ImageData;
  let ratio: number;
  return {
    setLettering(source: HTMLCanvasElement, bounds: DOMRect) {
      const { width, height } = source;
      ratio = width / bounds.width;
      mask = source.getContext('2d')!.getImageData(0, 0, width, height).data;
      frame = new ImageData(width, height);
      frame.data.fill(255);
    },
    draw(seconds: number, drops: Float32Array) {
      const { width, height, data } = frame;
      const head = Math.ceil(height * .7);
      const step = Math.max(1, Math.floor(14 * ratio));
      // Interpolate the slope between strips. The inner loop just reads alpha.
      for (let y = 0; y < head; y++) {
        const depth = y / height;
        const v = Math.log(1 + depth * 5) * height / ratio;
        const skew = Math.sin(v * .13 + seconds) + .47 * Math.sin(v * .43 - seconds * 2);
        const opacity = Math.max(0, (.74 - depth * 1.05) * (.87 + .16 * skew));
        const spread = Math.min(33 * ratio, y * .14 + 3 * ratio);
        let previous = skew;
        for (let x = 0; x < width; x += step) {
          const u = x / ratio;
          const next = .42 * skew + .47 * Math.sin(v * .07 + u * .022 + seconds * 1.3) +
            .33 * Math.sin(v * .29 - u * .045 - seconds * 1.75);
          const end = Math.min(width, x + step);
          const dx = Math.round(next * spread * .32);
          let from = y + previous * spread;
          const slope = (next - previous) * spread / step;
          for (let k = x; k < end; k++, from += slope) {
            const index = ((Math.floor(from) * width + k + dx) * 4) + 3;
            data[(y * width + k) * 4 + 3] = mask[index] * opacity;
          }
          previous = next;
        }
      }
      context.clearRect(0, 0, width, height);
      context.putImageData(frame, 0, 0, 0, 0, width, head);
      for (let i = 0; i < drops.length; i += 3) {
        const age = seconds - drops[i + 2];
        if (age >= 2.8) continue;
        context.lineWidth = 2 * ratio;
        for (let k = 0; k < 4; k++) {
          const radius = ratio * (age * 165 - k * 18);
          if (radius < 0) continue;
          context.strokeStyle = `rgba(240,249,255,${(.35 - .06 * k) * (1 - age / 2.8)})`;
          context.beginPath();
          context.ellipse(drops[i] * ratio, drops[i + 1] * ratio, radius, radius / 2.55, 0, 0, 2 * Math.PI);
          context.stroke();
        }
      }
    },
  };
}
