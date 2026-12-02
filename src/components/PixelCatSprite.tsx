import React from 'react';
import { CAT_PIXEL_MATRICES, FUR_PALETTES } from '../data/catSprites';
import type { CatNode } from '../types/catmas';

interface PixelCatSpriteProps {
  cat: CatNode;
  size?: number;
  isJumping?: boolean;
  isShaking?: boolean;
  isSelected?: boolean;
  showNameTag?: boolean;
  spawnDelayMs?: number;
  onClick?: () => void;
}

export const PixelCatSprite: React.FC<PixelCatSpriteProps> = ({
  cat,
  size = 68,
  isJumping = false,
  isShaking = false,
  isSelected = false,
  showNameTag = false,
  spawnDelayMs = 0,
  onClick,
}) => {
  const palette = FUR_PALETTES[cat.furTheme] || FUR_PALETTES.calico;
  const matrix = CAT_PIXEL_MATRICES[cat.expression] || CAT_PIXEL_MATRICES.normal;

  const colorMap: Record<string, string> = {
    O: palette.outline,
    L: palette.leftCoat,
    R: palette.rightCoat,
    T: palette.stripe,
    M: palette.muzzle,
    I: palette.innerEar,
    E: palette.eyeColor,
    N: palette.noseColor,
    B: palette.blushColor,
    W: '#FFF8E8',
    Q: '#EA5D4E',
    G: '#FFD166',
    C: '#67D4F5',
  };

  // For Siamese mask, keep lower cheeks cream and center muzzle warm brown
  const resolveCellColor = (cell: string, x: number, y: number): string | undefined => {
    if (palette.isSiameseMask && cell === 'M') {
      const inCenterMask = x >= 7 && x <= 13 && y >= 7 && y <= 10;
      return inCenterMask ? palette.muzzle : palette.leftCoat;
    }
    return colorMap[cell];
  };

  const scaledW = Math.round(size * (cat.scale || 1));
  const scaledH = Math.round(((size * 16) / 21) * (cat.scale || 1));

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${cat.name} (${cat.expression})`}
      style={{
        transform: `translate(${cat.offsetX}px, ${cat.offsetY}px)`,
        animationDelay: `${spawnDelayMs}ms`,
      }}
      className="group relative inline-flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166] cursor-pointer select-none animate-cat-spawn"
    >
      {/* Selection indicator */}
      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[10px] font-pixel-display text-[#FFD166] animate-pixel-blink pointer-events-none"
        >
          ▼
        </span>
      )}

      {/* Emote badge for custom cats */}
      {cat.kind === 'custom' && cat.expression !== 'normal' && (
        <span
          aria-hidden="true"
          className="absolute -top-2 -right-2 z-20 bg-[#1B3042] border-2 border-[#FFD166] px-1 py-0.5 text-[8px] font-pixel-display text-[#FFD166] leading-none pointer-events-none"
        >
          {cat.expression === 'sleepy'
            ? 'Zzz'
            : cat.expression === 'happy'
              ? '^w^'
              : cat.expression === 'angry'
                ? '>:('
                : cat.expression === 'shy'
                  ? '//'
                  : cat.expression === 'crying'
                    ? 'T_T'
                    : cat.expression === 'glasses'
                      ? 'B-)'
                      : cat.expression === 'surprise'
                        ? '!?'
                        : '★'}
        </span>
      )}

      {/* Optional Santa hat for custom uploaded cats */}
      {cat.kind === 'custom' && cat.hasSantaHatOverlay && (
        <svg
          width={Math.round(scaledW * 0.65)}
          height={Math.round(scaledW * 0.36)}
          viewBox="0 0 12 7"
          shapeRendering="crispEdges"
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
        >
          <rect x="4" y="0" width="2" height="2" fill="#FFF8E8" />
          <rect x="3" y="2" width="5" height="1" fill="#EA5D4E" />
          <rect x="2" y="3" width="7" height="1" fill="#EA5D4E" />
          <rect x="2" y="4" width="8" height="1" fill="#EA5D4E" />
          <rect x="1" y="5" width="10" height="2" fill="#FFF8E8" />
        </svg>
      )}

      <div
        style={{
          width: scaledW,
          height: cat.kind === 'custom' ? scaledW : scaledH,
        }}
        className={`relative transition-transform duration-150 group-hover:-translate-y-1 ${
          isJumping ? 'animate-cat-jump' : ''
        } ${isShaking ? 'animate-tree-shake' : ''}`}
      >
        {cat.kind === 'custom' && cat.customImageUrl ? (
          <img
            src={cat.customImageUrl}
            alt={cat.name}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-contain pixelated drop-shadow-[0_3px_0_rgba(12,24,36,0.9)]"
          />
        ) : (
          <svg
            width={scaledW}
            height={scaledH}
            viewBox="0 0 21 16"
            shapeRendering="crispEdges"
            className="w-full h-full drop-shadow-[0_3px_0_rgba(12,24,36,0.85)]"
          >
            {matrix.map((row, y) =>
              row.split('').map((cell, x) => {
                const fill = resolveCellColor(cell, x, y);
                if (!fill) return null;
                return (
                  <rect
                    key={`${x}-${y}`}
                    x={x}
                    y={y}
                    width={1}
                    height={1}
                    fill={fill}
                  />
                );
              })
            )}
          </svg>
        )}
      </div>

      {/* Name banner */}
      <span
        className={`mt-1 px-1.5 py-0.5 text-[10px] font-pixel-body leading-none transition-opacity duration-150 ${
          showNameTag || isSelected
            ? 'opacity-100 bg-[#142534] text-[#FFF8E8] border border-[#FFD166]'
            : 'opacity-0 group-hover:opacity-100 bg-[#142534] text-[#FFF8E8] border border-[#9BD1AC]'
        }`}
      >
        {cat.name}
      </span>
    </button>
  );
};
