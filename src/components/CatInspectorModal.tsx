import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ImagePlus,
  MessageSquare,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_EXPRESSIONS,
  ALL_FUR_THEMES,
  EXPRESSION_META,
  FUR_PALETTES,
} from '../data/catSprites';
import type { CatExpression, CatNode, FurThemeId } from '../types/catmas';
import { PixelCatSprite } from './PixelCatSprite';

interface CatInspectorModalProps {
  cat: CatNode | null;
  index: number;
  total: number;
  onClose: () => void;
  onStartChat: (cat: CatNode) => void;
  onUpdate: (id: string, patch: Partial<CatNode>) => void;
  onMoveOrder: (index: number, direction: -1 | 1) => void;
  onReplaceWithPhoto: (cat: CatNode) => void;
  onDelete: (id: string) => void;
}

export const CatInspectorModal: React.FC<CatInspectorModalProps> = ({
  cat,
  index,
  total,
  onClose,
  onStartChat,
  onUpdate,
  onMoveOrder,
  onReplaceWithPhoto,
  onDelete,
}) => {
  if (!cat) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`编辑 ${cat.name}`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D29]/75 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#1B3042] border-4 border-[#FFF8E8] pixel-box p-4 sm:p-5 text-[#FFF8E8]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#4E8C6F] pb-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 bg-[#142534] border-2 border-[#9BD1AC] flex items-center justify-center shrink-0">
              <PixelCatSprite cat={{ ...cat, scale: 1, offsetX: 0, offsetY: 0 }} size={38} />
            </div>
            <div className="min-w-0">
              <input
                type="text"
                maxLength={12}
                value={cat.name}
                onChange={(e) => onUpdate(cat.id, { name: e.target.value })}
                aria-label="猫咪名字"
                className="bg-transparent border-b border-[#4E8C6F] focus:border-[#FFD166] font-pixel-display text-xs sm:text-sm text-[#FFD166] outline-none w-full"
              />
              <p className="text-[11px] text-[#9BD1AC] mt-1">
                {cat.kind === 'custom'
                  ? `自定义像素猫 · ${cat.pixelResolution || 32}×${cat.pixelResolution || 32}`
                  : EXPRESSION_META[cat.expression].label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onStartChat(cat)}
              className="pixel-btn inline-flex items-center gap-1 bg-[#4E8C6F] hover:bg-[#5CA080] text-[#FFF8E8] text-[10px] px-2.5 py-2 cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              和它对话
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭角色面板"
              className="p-2 text-[#FFF8E8] hover:text-[#E05A47] border-2 border-[#4E8C6F] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-[11px] text-[#9BD1AC] mb-2">
              {cat.kind === 'custom' ? '气泡心情' : '切换表情'}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {ALL_EXPRESSIONS.map((exp: CatExpression) => (
                <button
                  key={exp}
                  type="button"
                  onClick={() => onUpdate(cat.id, { expression: exp })}
                  className={`px-2 py-1.5 text-[11px] font-pixel-body border-2 text-left truncate cursor-pointer transition-colors ${
                    cat.expression === exp
                      ? 'bg-[#FFD166] text-[#1B3042] border-[#FFF8E8] font-bold'
                      : 'bg-[#142534] text-[#FFF8E8] border-[#4E8C6F] hover:border-[#9BD1AC]'
                  }`}
                >
                  {EXPRESSION_META[exp].shortTag} {EXPRESSION_META[exp].label}
                </button>
              ))}
            </div>
          </div>

          {cat.kind === 'preset' ? (
            <div>
              <p className="text-[11px] text-[#9BD1AC] mb-2">猫咪毛色</p>
              <div className="flex flex-wrap gap-1.5">
                {ALL_FUR_THEMES.map((furId: FurThemeId) => {
                  const pal = FUR_PALETTES[furId];
                  return (
                    <button
                      key={furId}
                      type="button"
                      onClick={() => onUpdate(cat.id, { furTheme: furId })}
                      title={pal.label}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[10px] border-2 cursor-pointer ${
                        cat.furTheme === furId
                          ? 'border-[#FFD166] bg-[#4E8C6F] text-[#FFF8E8] font-bold'
                          : 'border-[#4E8C6F] bg-[#142534] text-[#9BD1AC]'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: pal.leftCoat }}
                        className="w-3 h-3 border border-[#0F1D29] inline-block"
                      />
                      {pal.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between bg-[#142534] border-2 border-[#4E8C6F] px-3 py-2">
              <span className="text-[11px] text-[#FFF8E8]">像素圣诞帽配饰</span>
              <button
                type="button"
                onClick={() =>
                  onUpdate(cat.id, { hasSantaHatOverlay: !cat.hasSantaHatOverlay })
                }
                className={`px-3 py-1 text-[11px] border-2 cursor-pointer ${
                  cat.hasSantaHatOverlay
                    ? 'bg-[#E05A47] border-[#FFF8E8] text-[#FFF8E8] font-bold'
                    : 'bg-[#1B3042] border-[#4E8C6F] text-[#9BD1AC]'
                }`}
              >
                {cat.hasSantaHatOverlay ? '开启' : '关闭'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#142534] border-2 border-[#4E8C6F] p-3">
            <div>
              <div className="flex items-center justify-between text-[11px] text-[#9BD1AC] mb-1">
                <span>角色大小</span>
                <span className="text-[#FFD166] tabular-nums">{cat.scale.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.35}
                step={0.05}
                value={cat.scale}
                onChange={(e) => onUpdate(cat.id, { scale: parseFloat(e.target.value) })}
                aria-label="猫咪大小"
                className="w-full accent-[#FFD166] cursor-pointer"
              />
            </div>

            <div>
              <p className="text-[11px] text-[#9BD1AC] mb-1">微调位置与树位排序</p>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdate(cat.id, { offsetX: Math.max(-14, cat.offsetX - 3) })}
                    aria-label="向左移动"
                    className="p-1.5 bg-[#1B3042] border border-[#4E8C6F] hover:border-[#FFD166] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate(cat.id, { offsetY: Math.max(-10, cat.offsetY - 3) })}
                    aria-label="向上移动"
                    className="p-1.5 bg-[#1B3042] border border-[#4E8C6F] hover:border-[#FFD166] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate(cat.id, { offsetY: Math.min(10, cat.offsetY + 3) })}
                    aria-label="向下移动"
                    className="p-1.5 bg-[#1B3042] border border-[#4E8C6F] hover:border-[#FFD166] cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate(cat.id, { offsetX: Math.min(14, cat.offsetX + 3) })}
                    aria-label="向右移动"
                    className="p-1.5 bg-[#1B3042] border border-[#4E8C6F] hover:border-[#FFD166] cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index <= 0}
                    onClick={() => onMoveOrder(index, -1)}
                    className="px-2 py-1 text-[10px] bg-[#1B3042] border border-[#4E8C6F] disabled:opacity-40 hover:border-[#FFD166] cursor-pointer"
                  >
                    前移
                  </button>
                  <button
                    type="button"
                    disabled={index >= total - 1}
                    onClick={() => onMoveOrder(index, 1)}
                    className="px-2 py-1 text-[10px] bg-[#1B3042] border border-[#4E8C6F] disabled:opacity-40 hover:border-[#FFD166] cursor-pointer"
                  >
                    后移
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onReplaceWithPhoto(cat)}
              className="pixel-btn inline-flex items-center gap-2 bg-[#4E8C6F] hover:bg-[#5CA080] text-[#FFF8E8] text-[11px] px-3 py-2 cursor-pointer whitespace-nowrap"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              替换猫咪照片
            </button>

            <button
              type="button"
              disabled={total <= 1}
              onClick={() => onDelete(cat.id)}
              className="pixel-btn inline-flex items-center gap-1.5 bg-[#E05A47] hover:bg-[#EE6E5B] disabled:opacity-40 text-[#FFF8E8] font-bold text-[11px] px-3 py-2 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              移除猫咪
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
