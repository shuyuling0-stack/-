import React from 'react';
import { Volume2, VolumeX, Tv } from 'lucide-react';

interface SoundSettingsPopoverProps {
  isOpen: boolean;
  soundEnabled: boolean;
  volume: number;
  crtEnabled: boolean;
  showAllNames: boolean;
  onToggleSound: () => void;
  onChangeVolume: (v: number) => void;
  onToggleCrt: () => void;
  onToggleNames: () => void;
  onClose: () => void;
}

export const SoundSettingsPopover: React.FC<SoundSettingsPopoverProps> = ({
  isOpen,
  soundEnabled,
  volume,
  crtEnabled,
  showAllNames,
  onToggleSound,
  onChangeVolume,
  onToggleCrt,
  onToggleNames,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-label="音效与显示设置"
        className="absolute right-0 top-full mt-2 z-50 w-72 bg-[#1B3042] border-3 border-[#FFF8E8] pixel-box p-4 space-y-3.5 text-[#FFF8E8]"
      >
        <div className="flex items-center justify-between border-b border-[#4E8C6F] pb-2">
          <span className="font-pixel-display text-[10px] text-[#FFD166]">
            ▶ 音效与显示设置
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-[#9BD1AC] hover:text-[#FFF8E8] cursor-pointer"
          >
            [X]
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-[#FFF8E8] flex items-center gap-2">
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#FFD166]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#E05A47]" />
            )}
            8-BIT 音效
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            className={`px-2.5 py-1 text-[11px] border-2 cursor-pointer ${
              soundEnabled
                ? 'bg-[#4E8C6F] border-[#FFD166] text-[#FFF8E8] font-bold'
                : 'bg-[#142534] border-[#4E8C6F] text-[#9BD1AC]'
            }`}
          >
            {soundEnabled ? '开启' : '关闭'}
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] text-[#9BD1AC] mb-1">
            <span>音量大小</span>
            <span className="text-[#FFD166] tabular-nums">{Math.round(volume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
            aria-label="音量大小"
            className="w-full accent-[#FFD166] cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-[#FFF8E8] flex items-center gap-2">
            <Tv className="w-3.5 h-3.5 text-[#9BD1AC]" />
            CRT 扫描线
          </span>
          <button
            type="button"
            onClick={onToggleCrt}
            className={`px-2.5 py-1 text-[11px] border-2 cursor-pointer ${
              crtEnabled
                ? 'bg-[#4E8C6F] border-[#FFD166] text-[#FFF8E8] font-bold'
                : 'bg-[#142534] border-[#4E8C6F] text-[#9BD1AC]'
            }`}
          >
            {crtEnabled ? '开启' : '关闭'}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-[#FFF8E8]">猫咪名牌</span>
          <button
            type="button"
            onClick={onToggleNames}
            className={`px-2.5 py-1 text-[11px] border-2 cursor-pointer ${
              showAllNames
                ? 'bg-[#4E8C6F] border-[#FFD166] text-[#FFF8E8] font-bold'
                : 'bg-[#142534] border-[#4E8C6F] text-[#9BD1AC]'
            }`}
          >
            {showAllNames ? '常显' : '悬停'}
          </button>
        </div>
      </div>
    </>
  );
};
