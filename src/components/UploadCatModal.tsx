import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, X, RotateCcw, Check, Sparkles } from 'lucide-react';
import type {
  CatNode,
  CustomFrameStyle,
  PixelResolution,
  PixelizeResult,
} from '../types/catmas';
import { loadImageFromDataUrl, loadImageFromFile, pixelizeCatImage } from '../utils/pixelizer';

interface UploadCatModalProps {
  isOpen: boolean;
  replacingCat?: CatNode | null;
  onClose: () => void;
  onConfirm: (payload: {
    name: string;
    customImageUrl: string;
    customSourceUrl: string;
    pixelResolution: PixelResolution;
    colorCount: number;
    frameStyle: CustomFrameStyle;
    monochromeMode: boolean;
  }) => void;
}

const RESOLUTIONS: PixelResolution[] = [16, 32, 64];
const FRAME_STYLES: Array<{ id: CustomFrameStyle; label: string }> = [
  { id: 'square', label: '方形' },
  { id: 'cat_ears', label: '猫耳' },
  { id: 'santa_hat', label: '圣诞帽' },
];

export const UploadCatModal: React.FC<UploadCatModalProps> = ({
  isOpen,
  replacingCat,
  onClose,
  onConfirm,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const draggingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [catName, setCatName] = useState<string>('');
  const [resolution, setResolution] = useState<PixelResolution>(32);
  const [colorCount, setColorCount] = useState<number>(16);
  const [zoom, setZoom] = useState<number>(1.2);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [frameStyle, setFrameStyle] = useState<CustomFrameStyle>('cat_ears');
  const [monochromeMode, setMonochromeMode] = useState<boolean>(false);
  const [result, setResult] = useState<PixelizeResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (replacingCat) {
      setCatName(replacingCat.name);
      setResolution(replacingCat.pixelResolution || 32);
      setColorCount(replacingCat.colorCount || 16);
      setFrameStyle(replacingCat.frameStyle || 'cat_ears');
      const mono = replacingCat.monochromeMode ?? false;
      setMonochromeMode(mono);
      if (replacingCat.customSourceUrl) {
        setSourceDataUrl(replacingCat.customSourceUrl);
        loadImageFromDataUrl(replacingCat.customSourceUrl)
          .then((img) => {
            loadedImageRef.current = img;
            setResult(
              pixelizeCatImage(img, {
                resolution: replacingCat.pixelResolution || 32,
                colorCount: replacingCat.colorCount || 16,
                zoom: 1.2,
                panX: 0,
                panY: 0,
                frameStyle: replacingCat.frameStyle || 'cat_ears',
                monochromeMode: mono,
              })
            );
          })
          .catch(() => {
            loadedImageRef.current = null;
          });
      } else {
        setSourceDataUrl(null);
        setResult(null);
        loadedImageRef.current = null;
      }
    } else {
      setCatName('');
      setZoom(1.15);
      setPanX(0);
      setPanY(0);
      setResolution(32);
      setColorCount(16);
      setFrameStyle('cat_ears');
      setMonochromeMode(false);
      setSourceDataUrl(null);
      setResult(null);
      loadedImageRef.current = null;
    }
  }, [isOpen, replacingCat]);

  const runPixelize = useCallback(() => {
    if (!loadedImageRef.current) return;
    const next = pixelizeCatImage(loadedImageRef.current, {
      resolution,
      colorCount,
      zoom,
      panX,
      panY,
      frameStyle,
      monochromeMode,
    });
    setResult(next);
  }, [resolution, colorCount, zoom, panX, panY, frameStyle, monochromeMode]);

  useEffect(() => {
    runPixelize();
  }, [runPixelize]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('请上传 JPG、PNG 或 WEBP 格式的猫咪照片。');
      return;
    }
    try {
      setErrorMsg(null);
      const img = await loadImageFromFile(file);
      loadedImageRef.current = img;
      setSourceDataUrl(img.src);
      setZoom(1.15);
      setPanX(0);
      setPanY(0);
      if (!catName) {
        setCatName('我的小猫');
      }
      const next = pixelizeCatImage(img, {
        resolution,
        colorCount,
        zoom: 1.15,
        panX: 0,
        panY: 0,
        frameStyle,
        monochromeMode,
      });
      setResult(next);
    } catch {
      setErrorMsg('无法读取该图片，请换一张 JPG、PNG 或 WEBP 照片重试。');
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceDataUrl) return;
    draggingRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.lastX;
    const dy = e.clientY - draggingRef.current.lastY;
    draggingRef.current.lastX = e.clientX;
    draggingRef.current.lastY = e.clientY;
    setPanX((prev) => Math.max(-1, Math.min(1, prev + dx / 85)));
    setPanY((prev) => Math.max(-1, Math.min(1, prev + dy / 85)));
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-cat-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1D29]/80 p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#1B3042] border-4 border-[#FFF8E8] pixel-box p-4 sm:p-6 my-auto text-[#FFF8E8]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#4E8C6F] pb-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-[#FFD166] shrink-0" />
            <h2
              id="upload-cat-title"
              className="font-pixel-display text-xs sm:text-sm text-[#FFD166] truncate"
            >
              {replacingCat ? '▶ 替换猫咪像素角色' : '▶ 上传猫咪像素工坊'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭窗口"
            className="p-2 text-[#FFF8E8] hover:text-[#E05A47] border-2 border-[#4E8C6F] hover:border-[#E05A47] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Upload Dropzone or Active Studio */}
        {!result ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              void handleFile(e.dataTransfer.files[0]);
            }}
            className={`border-2 border-dashed p-8 text-center transition-colors ${
              isDragOver
                ? 'border-[#FFD166] bg-[#26425A]'
                : 'border-[#9BD1AC]/70 bg-[#142534]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
            <div className="mx-auto mb-4 w-14 h-14 bg-[#4E8C6F]/35 border-2 border-[#9BD1AC] flex items-center justify-center">
              <Upload className="w-6 h-6 text-[#FFD166]" />
            </div>
            <p className="font-pixel-display text-xs text-[#FFF8E8] mb-2">
              选择或拖拽猫咪照片
            </p>
            <p className="text-xs text-[#9BD1AC] mb-5 max-w-md mx-auto leading-relaxed">
              支持 JPG、PNG、WEBP 格式。照片全程在浏览器本地像素化处理，保留原本毛色与花纹。
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="pixel-btn bg-[#E05A47] hover:bg-[#EE6E5B] text-[#FFF8E8] font-pixel-display text-xs px-5 py-3 cursor-pointer whitespace-nowrap"
            >
              选择照片
            </button>
            {errorMsg && (
              <p className="mt-4 text-xs text-[#FFD166]">{errorMsg}</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Before / After Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Before */}
              <div className="flex flex-col items-center bg-[#142534] border-2 border-[#4E8C6F] p-3">
                <div className="w-full flex items-center justify-between text-[11px] text-[#9BD1AC] mb-2">
                  <span>原图裁切（拖拽移动）</span>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1.15);
                      setPanX(0);
                      setPanY(0);
                    }}
                    className="inline-flex items-center gap-1 text-[#FFD166] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    重置
                  </button>
                </div>
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  title="拖拽调整裁切位置"
                  className="relative w-44 h-44 sm:w-48 sm:h-48 border-2 border-[#9BD1AC] overflow-hidden cursor-grab active:cursor-grabbing touch-none select-none bg-[#1B3042]"
                >
                  <img
                    src={result.beforeDataUrl}
                    alt="原图裁切预览"
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-3 border border-dashed border-[#FFF8E8]/50 pointer-events-none"
                  />
                </div>
                <div className="w-full mt-3 flex items-center gap-2">
                  <span className="text-[11px] text-[#9BD1AC] shrink-0">缩放</span>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    aria-label="裁切缩放"
                    className="w-full accent-[#FFD166] cursor-pointer"
                  />
                  <span className="text-[11px] text-[#FFF8E8] tabular-nums w-10 text-right">
                    {zoom.toFixed(1)}x
                  </span>
                </div>
              </div>

              {/* After */}
              <div className="flex flex-col items-center bg-[#142534] border-2 border-[#FFD166] p-3">
                <div className="w-full flex items-center justify-between text-[11px] text-[#FFD166] mb-2">
                  <span>像素效果（{resolution}×{resolution}）</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[#9BD1AC] hover:text-[#FFF8E8] underline cursor-pointer"
                  >
                    重选照片
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => void handleFile(e.target.files?.[0])}
                  />
                </div>
                <div className="w-44 h-44 sm:w-48 sm:h-48 border-2 border-[#4E8C6F] bg-[#1B3042] flex items-center justify-center p-2">
                  <img
                    src={result.afterDataUrl}
                    alt="像素化猫咪预览"
                    className="w-full h-full object-contain pixelated"
                  />
                </div>
                <div className="w-full mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#9BD1AC]">色板</span>
                  <div className="flex items-center gap-1">
                    {result.paletteHex.map((hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        style={{ backgroundColor: hex }}
                        title={hex}
                        className="w-3.5 h-3.5 border border-[#0F1D29]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Pixelation Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#142534] border-2 border-[#4E8C6F] p-3">
              <div>
                <label className="block text-[11px] text-[#9BD1AC] mb-1.5">
                  像素分辨率
                </label>
                <div className="flex items-center gap-1">
                  {RESOLUTIONS.map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => setResolution(res)}
                      className={`flex-1 py-1.5 text-[10px] font-pixel-body border-2 transition-colors cursor-pointer whitespace-nowrap ${
                        resolution === res
                          ? 'bg-[#FFD166] text-[#1B3042] border-[#FFF8E8] font-bold'
                          : 'bg-[#1B3042] text-[#FFF8E8] border-[#4E8C6F] hover:border-[#9BD1AC]'
                      }`}
                    >
                      {res}×{res}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#9BD1AC] mb-1.5">
                  色彩模式
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setMonochromeMode(false)}
                    className={`flex-1 py-1.5 text-[10px] font-pixel-body border-2 cursor-pointer whitespace-nowrap ${
                      !monochromeMode
                        ? 'bg-[#FFD166] text-[#1B3042] border-[#FFF8E8] font-bold'
                        : 'bg-[#1B3042] text-[#9BD1AC] border-[#4E8C6F]'
                    }`}
                  >
                    彩色原毛
                  </button>
                  <button
                    type="button"
                    onClick={() => setMonochromeMode(true)}
                    className={`flex-1 py-1.5 text-[10px] font-pixel-body border-2 cursor-pointer whitespace-nowrap ${
                      monochromeMode
                        ? 'bg-[#FFD166] text-[#1B3042] border-[#FFF8E8] font-bold'
                        : 'bg-[#1B3042] text-[#9BD1AC] border-[#4E8C6F]'
                    }`}
                  >
                    黑白复古
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] text-[#9BD1AC] mb-1.5">
                  <span>颜色数量</span>
                  <span className="text-[#FFD166] tabular-nums">{colorCount}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={32}
                  step={2}
                  value={colorCount}
                  onChange={(e) => setColorCount(parseInt(e.target.value, 10))}
                  aria-label="像素颜色数量"
                  className="w-full accent-[#E05A47] cursor-pointer mt-1"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#9BD1AC] mb-1.5">
                  轮廓样式
                </label>
                <div className="flex items-center gap-1">
                  {FRAME_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setFrameStyle(st.id)}
                      className={`flex-1 py-1.5 px-1 text-[10px] font-pixel-body border-2 transition-colors cursor-pointer whitespace-nowrap ${
                        frameStyle === st.id
                          ? 'bg-[#4E8C6F] text-[#FFF8E8] border-[#FFD166] font-bold'
                          : 'bg-[#1B3042] text-[#9BD1AC] border-[#4E8C6F] hover:border-[#FFF8E8]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Name + Confirm */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div className="flex-1">
                <label
                  htmlFor="cat-name-input"
                  className="block text-[11px] text-[#9BD1AC] mb-1.5"
                >
                  猫咪名字
                </label>
                <input
                  id="cat-name-input"
                  type="text"
                  maxLength={12}
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="例如：年糕"
                  className="w-full bg-[#142534] border-2 border-[#9BD1AC] focus:border-[#FFD166] px-3 py-2.5 text-sm font-pixel-body text-[#FFF8E8] outline-none placeholder:text-[#4E8C6F]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  onConfirm({
                    name: catName.trim() || '我的小猫',
                    customImageUrl: result.afterDataUrl,
                    customSourceUrl: sourceDataUrl || result.beforeDataUrl,
                    pixelResolution: resolution,
                    colorCount,
                    frameStyle,
                    monochromeMode,
                  });
                }}
                className="pixel-btn inline-flex items-center justify-center gap-2 bg-[#E05A47] hover:bg-[#EE6E5B] text-[#FFF8E8] font-pixel-display text-xs px-6 py-3 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                确认加入圣诞树
              </button>
            </div>
            {errorMsg && (
              <p className="text-xs text-[#FFD166]">{errorMsg}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
