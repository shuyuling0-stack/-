import type { CustomFrameStyle, PixelizeOptions, PixelizeResult } from '../types/catmas';

interface RGB {
  r: number;
  g: number;
  b: number;
}

/**
 * Median-Cut color quantization for authentic retro sprite palettes
 * while faithfully preserving cat markings and contours.
 */
function medianCutPalette(pixels: RGB[], targetColors: number): RGB[] {
  if (pixels.length === 0) {
    return [{ r: 244, g: 244, b: 240 }];
  }

  const maxBuckets = Math.max(2, Math.min(64, targetColors));
  let buckets: RGB[][] = [pixels];

  while (buckets.length < maxBuckets) {
    let splitIdx = -1;
    let bestRange = -1;
    let bestChannel: 'r' | 'g' | 'b' = 'r';

    for (let i = 0; i < buckets.length; i++) {
      const bucket = buckets[i];
      if (bucket.length <= 1) continue;

      let minR = 255, maxR = 0;
      let minG = 255, maxG = 0;
      let minB = 255, maxB = 0;

      for (const p of bucket) {
        if (p.r < minR) minR = p.r;
        if (p.r > maxR) maxR = p.r;
        if (p.g < minG) minG = p.g;
        if (p.g > maxG) maxG = p.g;
        if (p.b < minB) minB = p.b;
        if (p.b > maxB) maxB = p.b;
      }

      const rangeR = maxR - minR;
      const rangeG = maxG - minG;
      const rangeB = maxB - minB;
      const maxRange = Math.max(rangeR, rangeG, rangeB);

      if (maxRange > bestRange) {
        bestRange = maxRange;
        splitIdx = i;
        bestChannel =
          rangeR >= rangeG && rangeR >= rangeB
            ? 'r'
            : rangeG >= rangeB
              ? 'g'
              : 'b';
      }
    }

    if (splitIdx === -1 || bestRange <= 2) {
      break;
    }

    const target = buckets[splitIdx];
    target.sort((a, b) => a[bestChannel] - b[bestChannel]);
    const mid = Math.floor(target.length / 2);
    buckets.splice(splitIdx, 1, target.slice(0, mid), target.slice(mid));
  }

  return buckets.map((bucket) => {
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    for (const p of bucket) {
      sumR += p.r;
      sumG += p.g;
      sumB += p.b;
    }
    const len = bucket.length || 1;
    return {
      r: Math.round(sumR / len),
      g: Math.round(sumG / len),
      b: Math.round(sumB / len),
    };
  });
}

function findNearestColor(r: number, g: number, b: number, palette: RGB[]): RGB {
  let best = palette[0];
  let bestDist = Infinity;

  for (let i = 0; i < palette.length; i++) {
    const c = palette[i];
    const dr = r - c.r;
    const dg = g - c.g;
    const db = b - c.b;
    const dist = dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114;
    if (dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return best;
}

function rgbToHex(c: RGB): string {
  const toHex = (v: number) => v.toString(16).padStart(2, '0');
  return `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`;
}

function applyPixelFrameMask(
  ctx: CanvasRenderingContext2D,
  res: number,
  frameStyle: CustomFrameStyle,
  monochromeMode: boolean
): void {
  if (frameStyle === 'square') {
    ctx.strokeStyle = monochromeMode ? '#F4F4F0' : '#0B0B0B';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, res - 1, res - 1);
    return;
  }

  if (frameStyle === 'cat_ears') {
    const img = ctx.getImageData(0, 0, res, res);
    const d = img.data;
    const earRows = Math.max(3, Math.round(res * 0.22));
    const earWidth = Math.max(3, Math.round(res * 0.28));

    for (let y = 0; y < res; y++) {
      for (let x = 0; x < res; x++) {
        const idx = (y * res + x) * 4;
        let inside = true;

        if (y < earRows) {
          const progress = (y + 1) / earRows;
          const curW = Math.max(1, Math.round(earWidth * progress));
          const leftEar = x >= 1 && x < 1 + curW;
          const rightEar = x >= res - 1 - curW && x < res - 1;
          inside = leftEar || rightEar;
        } else {
          const isCorner =
            (y === res - 1 && (x === 0 || x === res - 1)) ||
            (y === earRows && (x === 0 || x === res - 1));
          inside = !isCorner;
        }

        if (!inside) {
          d[idx + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return;
  }

  if (frameStyle === 'santa_hat') {
    const brimY = Math.max(2, Math.round(res * 0.2));
    const brimH = Math.max(2, Math.round(res * 0.1));
    const hatLeft = Math.round(res * 0.15);
    const hatRight = Math.round(res * 0.85);

    ctx.fillStyle = monochromeMode ? '#7A7A7A' : '#D47765';
    for (let y = 1; y < brimY; y++) {
      const t = y / brimY;
      const left = Math.round(res * 0.45 - t * (res * 0.28));
      const right = Math.round(res * 0.55 + t * (res * 0.26));
      ctx.fillRect(left, y, Math.max(1, right - left), 1);
    }

    ctx.fillStyle = '#F4F4F0';
    const pomSize = Math.max(2, Math.round(res * 0.12));
    ctx.fillRect(Math.round(res * 0.44), 0, pomSize, pomSize);

    ctx.fillStyle = '#F4F4F0';
    ctx.fillRect(hatLeft, brimY, hatRight - hatLeft, brimH);
  }
}

export async function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('无法解码该图片文件'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('无法读取该文件'));
    reader.readAsDataURL(file);
  });
}

export function loadImageFromDataUrl(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法加载图片数据'));
    img.src = dataUrl;
  });
}

export function pixelizeCatImage(
  img: HTMLImageElement,
  options: PixelizeOptions
): PixelizeResult {
  const { resolution, colorCount, zoom, panX, panY, frameStyle, monochromeMode } =
    options;

  const previewSize = 256;
  const beforeCanvas = document.createElement('canvas');
  beforeCanvas.width = previewSize;
  beforeCanvas.height = previewSize;
  const bCtx = beforeCanvas.getContext('2d')!;

  const minSide = Math.min(img.naturalWidth, img.naturalHeight);
  const cropSize = minSide / Math.max(1, zoom);
  const maxOffsetX = Math.max(0, (img.naturalWidth - cropSize) / 2);
  const maxOffsetY = Math.max(0, (img.naturalHeight - cropSize) / 2);

  const sx = img.naturalWidth / 2 - cropSize / 2 - panX * maxOffsetX;
  const sy = img.naturalHeight / 2 - cropSize / 2 - panY * maxOffsetY;

  bCtx.fillStyle = '#0B0B0B';
  bCtx.fillRect(0, 0, previewSize, previewSize);
  bCtx.drawImage(
    img,
    Math.max(0, Math.min(img.naturalWidth - cropSize, sx)),
    Math.max(0, Math.min(img.naturalHeight - cropSize, sy)),
    cropSize,
    cropSize,
    0,
    0,
    previewSize,
    previewSize
  );

  const tinyCanvas = document.createElement('canvas');
  tinyCanvas.width = resolution;
  tinyCanvas.height = resolution;
  const tCtx = tinyCanvas.getContext('2d', { willReadFrequently: true })!;
  tCtx.imageSmoothingEnabled = true;
  tCtx.imageSmoothingQuality = 'medium';
  tCtx.drawImage(beforeCanvas, 0, 0, resolution, resolution);

  const imgData = tCtx.getImageData(0, 0, resolution, resolution);
  const data = imgData.data;

  // Convert to crisp luminance grayscale first if monochromeMode is enabled
  if (monochromeMode) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] <= 20) continue;
      const lum = Math.round(
        0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
      );
      data[i] = lum;
      data[i + 1] = lum;
      data[i + 2] = lum;
    }
  }

  const samplePixels: RGB[] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 20) {
      samplePixels.push({ r: data[i], g: data[i + 1], b: data[i + 2] });
    }
  }

  let palette: RGB[];
  if (monochromeMode) {
    // Generate evenly spaced retro grayscale ramp up to colorCount levels (min 2 = 1-bit B&W, max 16)
    const levels = Math.max(2, Math.min(16, Math.round(colorCount / 2) + 1));
    palette = Array.from({ length: levels }, (_, idx) => {
      const v = Math.round((idx / (levels - 1)) * 234 + 12);
      return { r: v, g: v, b: v };
    });
  } else {
    palette = medianCutPalette(samplePixels, colorCount);
  }

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] <= 20) {
      data[i + 3] = 0;
      continue;
    }
    const nearest = findNearestColor(data[i], data[i + 1], data[i + 2], palette);
    data[i] = nearest.r;
    data[i + 1] = nearest.g;
    data[i + 2] = nearest.b;
    data[i + 3] = 255;
  }

  tCtx.putImageData(imgData, 0, 0);
  applyPixelFrameMask(tCtx, resolution, frameStyle, monochromeMode);

  const afterCanvas = document.createElement('canvas');
  afterCanvas.width = previewSize;
  afterCanvas.height = previewSize;
  const aCtx = afterCanvas.getContext('2d')!;
  aCtx.imageSmoothingEnabled = false;
  aCtx.clearRect(0, 0, previewSize, previewSize);
  aCtx.drawImage(tinyCanvas, 0, 0, previewSize, previewSize);

  return {
    beforeDataUrl: beforeCanvas.toDataURL('image/png'),
    afterDataUrl: afterCanvas.toDataURL('image/png'),
    paletteHex: palette.slice(0, 8).map(rgbToHex),
  };
}
