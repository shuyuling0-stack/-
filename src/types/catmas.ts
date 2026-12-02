export type CatExpression =
  | 'normal'
  | 'sleepy'
  | 'happy'
  | 'angry'
  | 'surprise'
  | 'shy'
  | 'crying'
  | 'glasses'
  | 'christmas_hat';

export type FurThemeId =
  | 'ginger'
  | 'tuxedo'
  | 'cream'
  | 'charcoal'
  | 'calico'
  | 'sage'
  | 'siamese';

export type PixelResolution = 16 | 32 | 64;

export type CustomFrameStyle = 'square' | 'cat_ears' | 'santa_hat';

export interface CatNode {
  id: string;
  name: string;
  kind: 'preset' | 'custom';
  expression: CatExpression;
  furTheme: FurThemeId;
  // Custom pixelated photo sprite data URL (crisp square PNG)
  customImageUrl?: string;
  customSourceUrl?: string;
  pixelResolution?: PixelResolution;
  colorCount?: number;
  frameStyle?: CustomFrameStyle;
  monochromeMode?: boolean;
  // Per-cat visual adjustments
  scale: number; // 0.8 to 1.35
  offsetX: number; // -12 to +12 px subtle organic shift
  offsetY: number; // -8 to +8 px subtle organic shift
  hasSantaHatOverlay?: boolean;
  isSurpriseSpecial?: boolean;
}

export interface PixelizeOptions {
  resolution: PixelResolution;
  colorCount: number;
  zoom: number;
  panX: number; // -1 to 1 normalized
  panY: number; // -1 to 1 normalized
  frameStyle: CustomFrameStyle;
  monochromeMode: boolean;
}

export interface PixelizeResult {
  beforeDataUrl: string;
  afterDataUrl: string;
  paletteHex: string[];
}
