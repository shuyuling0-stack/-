import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  Download,
  Plus,
  RefreshCw,
  Snowflake,
  Sparkles,
  Volume2,
  VolumeX,
  Gift,
  SlidersHorizontal,
  Music,
  Square,
  MessageSquare,
} from 'lucide-react';
import { CatDialogueModal } from './components/CatDialogueModal';
import { CatInspectorModal } from './components/CatInspectorModal';
import { PixelCatSprite } from './components/PixelCatSprite';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { SoundSettingsPopover } from './components/SoundSettingsPopover';
import { UploadCatModal } from './components/UploadCatModal';
import {
  ALL_FUR_THEMES,
  CAT_NAMES_POOL,
  CHRISTMAS_WISHES,
  INITIAL_CATS,
  generateRandomTreeCats,
} from './data/catSprites';
import type { CatNode, CustomFrameStyle, PixelResolution } from './types/catmas';
import { soundEngine } from './utils/soundEngine';

function buildPyramidRows(cats: CatNode[]): CatNode[][] {
  const rows: CatNode[][] = [];
  let cursor = 0;
  let rowSize = 1;
  while (cursor < cats.length) {
    rows.push(cats.slice(cursor, cursor + rowSize));
    cursor += rowSize;
    rowSize += 1;
  }
  return rows;
}

export default function App() {
  const treeExportRef = useRef<HTMLDivElement | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const surpriseTimerRef = useRef<number | null>(null);

  const [cats, setCats] = useState<CatNode[]>(INITIAL_CATS);
  const [treeGenerationKey, setTreeGenerationKey] = useState<number>(1);

  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [jumpingCatId, setJumpingCatId] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [snowMode, setSnowMode] = useState<boolean>(true);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(true);
  const [showAllNames, setShowAllNames] = useState<boolean>(false);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.45);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [playingSongTitle, setPlayingSongTitle] = useState<string | null>(null);

  const [uploadOpen, setUploadOpen] = useState<boolean>(false);
  const [replacingCat, setReplacingCat] = useState<CatNode | null>(null);
  const [dialogueCatId, setDialogueCatId] = useState<string | null>(null);

  const [activeWish, setActiveWish] = useState<string | null>(null);
  const [starClicks, setStarClicks] = useState<number>(0);
  const [starBurstActive, setStarBurstActive] = useState<boolean>(false);
  const [customAddedCount, setCustomAddedCount] = useState<number>(0);
  const [interactionPoints, setInteractionPoints] = useState<number>(2);
  const [fallingSurpriseCat, setFallingSurpriseCat] = useState<CatNode | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const treeRows = useMemo(() => buildPyramidRows(cats), [cats]);
  const selectedCatIndex = useMemo(
    () => cats.findIndex((c) => c.id === selectedCatId),
    [cats, selectedCatId]
  );
  const selectedCat = selectedCatIndex >= 0 ? cats[selectedCatIndex] : null;
  const dialogueCat = useMemo(
    () => cats.find((c) => c.id === dialogueCatId) || null,
    [cats, dialogueCatId]
  );

  const catLevel = useMemo(() => {
    return cats.length + customAddedCount * 2 + Math.floor(interactionPoints / 2);
  }, [cats.length, customAddedCount, interactionPoints]);

  const showTempBanner = useCallback((msg: string) => {
    setStatusBanner(msg);
  }, []);

  useEffect(() => {
    if (!statusBanner) return;
    const id = window.setTimeout(() => setStatusBanner(null), 4200);
    return () => window.clearTimeout(id);
  }, [statusBanner]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (surpriseTimerRef.current) window.clearTimeout(surpriseTimerRef.current);
      soundEngine.stopMusic();
    };
  }, []);

  const ensureAudioReady = useCallback(() => {
    const active = soundEngine.autoEnableIfFirstInteraction();
    if (active !== soundEnabled) {
      setSoundEnabled(active);
    }
  }, [soundEnabled]);

  const handleToggleSound = () => {
    const next = soundEngine.toggle();
    setSoundEnabled(next);
    if (!next) {
      setPlayingSongTitle(null);
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    soundEngine.setVolume(nextVol);
    if (!soundEnabled && nextVol > 0) {
      const enabled = soundEngine.forceEnable();
      setSoundEnabled(enabled);
      soundEngine.playPop();
    }
  };

  const handlePlayRandomChristmasSong = () => {
    const title = soundEngine.playRandomChristmasSong(() => {
      setPlayingSongTitle(null);
    });
    setSoundEnabled(true);
    setPlayingSongTitle(title);
    setInteractionPoints((p) => p + 1);
    showTempBanner(`正在播放 8-bit 圣诞歌：《${title}》`);
  };

  const handleStopChristmasSong = () => {
    soundEngine.stopMusic();
    setPlayingSongTitle(null);
    showTempBanner('已停止播放圣诞音乐。');
  };

  useEffect(() => {
    if (!soundEnabled || playingSongTitle) return;
    const timers: number[] = [];
    const maxNotes = Math.min(cats.length, 10);
    for (let i = 0; i < maxNotes; i++) {
      const t = window.setTimeout(() => {
        soundEngine.playPop();
      }, i * 95);
      timers.push(t);
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [treeGenerationKey, soundEnabled, cats.length, playingSongTitle]);

  const triggerSurpriseDrop = useCallback(() => {
    if (surpriseTimerRef.current) window.clearTimeout(surpriseTimerRef.current);
    const randomFur =
      ALL_FUR_THEMES[Math.floor(Math.random() * ALL_FUR_THEMES.length)];
    const randomName =
      CAT_NAMES_POOL[Math.floor(Math.random() * CAT_NAMES_POOL.length)];
    const surprise: CatNode = {
      id: `surprise-${Date.now()}`,
      name: `圣诞${randomName}`,
      kind: 'preset',
      expression: 'christmas_hat',
      furTheme: randomFur,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      isSurpriseSpecial: true,
    };
    setFallingSurpriseCat(surprise);
    soundEngine.playSurprise();
    surpriseTimerRef.current = window.setTimeout(() => {
      setFallingSurpriseCat(null);
    }, 4500);
  }, []);

  const handleRandomTree = () => {
    ensureAudioReady();
    const nextCount = 10;
    const customCats = cats.filter((c) => c.kind === 'custom');
    const generated = generateRandomTreeCats(Math.max(1, nextCount - customCats.length));
    const combined = [...generated.slice(0, 1), ...customCats, ...generated.slice(1)].slice(
      0,
      15
    );
    setCats(combined);
    setSelectedCatId(null);
    setTreeGenerationKey((k) => k + 1);
    setInteractionPoints((p) => p + 1);
    showTempBanner('已生成新的彩色像素猫咪圣诞树！');
  };

  const handleShakeTree = () => {
    ensureAudioReady();
    setIsShaking(false);
    requestAnimationFrame(() => setIsShaking(true));
    soundEngine.playShake();
    setInteractionPoints((p) => p + 1);

    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => {
      setIsShaking(false);
    }, 600);

    if (Math.random() < 0.25 && !fallingSurpriseCat) {
      triggerSurpriseDrop();
    }
  };

  const handleMakeAWish = () => {
    ensureAudioReady();
    soundEngine.playStar();
    const nextStarClicks = starClicks + 1;
    setStarClicks(nextStarClicks);
    setInteractionPoints((p) => p + 1);

    const wish =
      CHRISTMAS_WISHES[Math.floor(Math.random() * CHRISTMAS_WISHES.length)];
    setActiveWish(wish);

    if (nextStarClicks >= 3 && nextStarClicks % 3 === 0) {
      setStarBurstActive(true);
      soundEngine.playVictory();
      showTempBanner('隐藏彩蛋解锁：超级金色星光降临！');
      window.setTimeout(() => setStarBurstActive(false), 4500);
    }
  };

  const handleCatClick = (cat: CatNode) => {
    ensureAudioReady();
    soundEngine.playCatClick();
    setJumpingCatId(cat.id);
    setSelectedCatId(cat.id);
    window.setTimeout(() => {
      setJumpingCatId((curr) => (curr === cat.id ? null : curr));
    }, 460);
  };

  const handleOpenRandomCatDialogue = () => {
    ensureAudioReady();
    if (cats.length === 0) return;
    const pool =
      cats.length > 1 ? cats.filter((c) => c.id !== dialogueCatId) : cats;
    const chosen = pool[Math.floor(Math.random() * pool.length)] || cats[0];
    soundEngine.playCatClick();
    setSelectedCatId(null);
    setJumpingCatId(chosen.id);
    setDialogueCatId(chosen.id);
    setInteractionPoints((p) => p + 1);
    window.setTimeout(() => {
      setJumpingCatId((curr) => (curr === chosen.id ? null : curr));
    }, 460);
  };

  const handleConfirmUpload = (payload: {
    name: string;
    customImageUrl: string;
    customSourceUrl: string;
    pixelResolution: PixelResolution;
    colorCount: number;
    frameStyle: CustomFrameStyle;
    monochromeMode: boolean;
  }) => {
    ensureAudioReady();
    soundEngine.playCoin();
    if (replacingCat) {
      setCats((prev) =>
        prev.map((c) =>
          c.id === replacingCat.id
            ? {
                ...c,
                kind: 'custom',
                name: payload.name,
                customImageUrl: payload.customImageUrl,
                customSourceUrl: payload.customSourceUrl,
                pixelResolution: payload.pixelResolution,
                colorCount: payload.colorCount,
                frameStyle: payload.frameStyle,
                monochromeMode: payload.monochromeMode,
              }
            : c
        )
      );
      showTempBanner(`「${payload.name}」的像素形象已更新！`);
    } else {
      const newCat: CatNode = {
        id: `custom-${Date.now()}`,
        name: payload.name,
        kind: 'custom',
        expression: 'normal',
        furTheme: 'ginger',
        customImageUrl: payload.customImageUrl,
        customSourceUrl: payload.customSourceUrl,
        pixelResolution: payload.pixelResolution,
        colorCount: payload.colorCount,
        frameStyle: payload.frameStyle,
        monochromeMode: payload.monochromeMode,
        scale: 1.05,
        offsetX: 0,
        offsetY: 0,
      };
      const nextCats = [...cats, newCat];
      setCats(nextCats);
      const nextCustomCount = customAddedCount + 1;
      setCustomAddedCount(nextCustomCount);
      setInteractionPoints((p) => p + 2);

      if (nextCustomCount >= 2) {
        soundEngine.playVictory();
        setActiveWish('特殊祝福触发：你已成为首席圣诞铲屎官，猫咪全家福圆满达成！');
      } else if (nextCats.length >= 10) {
        soundEngine.playVictory();
        showTempBanner('关卡达成！完整 10 只猫咪圣诞树已集齐！');
      } else {
        showTempBanner(`「${payload.name}」已加入你的圣诞树！`);
      }
    }
    setReplacingCat(null);
    setUploadOpen(false);
  };

  const handleAdoptSurpriseCat = () => {
    if (!fallingSurpriseCat) return;
    ensureAudioReady();
    soundEngine.playCoin();
    setCats((prev) => [...prev, fallingSurpriseCat]);
    showTempBanner(`收留成功！「${fallingSurpriseCat.name}」跳上了圣诞树！`);
    setFallingSurpriseCat(null);
    setInteractionPoints((p) => p + 2);
  };

  const handleUpdateCat = (id: string, patch: Partial<CatNode>) => {
    ensureAudioReady();
    if (
      patch.expression !== undefined ||
      patch.furTheme !== undefined ||
      patch.hasSantaHatOverlay !== undefined
    ) {
      soundEngine.playPop();
    }
    setCats((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleMoveCatOrder = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= cats.length) return;
    ensureAudioReady();
    soundEngine.playPop();
    setCats((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleDeleteCat = (id: string) => {
    if (cats.length <= 1) return;
    ensureAudioReady();
    soundEngine.playPop();
    setCats((prev) => prev.filter((c) => c.id !== id));
    setSelectedCatId(null);
    showTempBanner('已从圣诞树中移除该猫咪。');
  };

  const handleExportPng = async () => {
    if (!treeExportRef.current || isExporting) return;
    ensureAudioReady();
    setSelectedCatId(null);
    setIsExporting(true);

    await new Promise((r) => setTimeout(r, 80));

    try {
      let dataUrl: string;
      try {
        dataUrl = await toPng(treeExportRef.current, {
          cacheBust: true,
          pixelRatio: 2,
          backgroundColor: '#1B3042',
        });
      } catch {
        dataUrl = await toPng(treeExportRef.current, {
          cacheBust: true,
          pixelRatio: 2,
          backgroundColor: '#1B3042',
          skipFonts: true,
        });
      }
      const link = document.createElement('a');
      link.download = `catmas-tree-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      soundEngine.playVictory();
      showTempBanner('通关保存成功！彩色圣诞树 PNG 贺卡已下载。');
    } catch {
      showTempBanner('导出失败，请重试一次。');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#141414] flex flex-col justify-between relative overflow-x-hidden">
      {/* Hidden Falling Surprise Santa Kitten */}
      {fallingSurpriseCat && (
        <div className="fixed top-14 right-6 sm:right-16 z-50 animate-parachute">
          <button
            type="button"
            onClick={handleAdoptSurpriseCat}
            className="flex flex-col items-center bg-[#1B3042] border-2 border-[#FFD166] pixel-box p-2 cursor-pointer group"
          >
            <svg width="36" height="20" viewBox="0 0 12 7" shapeRendering="crispEdges">
              <rect x="2" y="0" width="8" height="1" fill="#E05A47" />
              <rect x="1" y="1" width="10" height="2" fill="#FFF8E8" />
              <rect x="0" y="3" width="12" height="1" fill="#E05A47" />
              <rect x="2" y="4" width="1" height="3" fill="#9BD1AC" />
              <rect x="9" y="4" width="1" height="3" fill="#9BD1AC" />
            </svg>
            <PixelCatSprite
              cat={fallingSurpriseCat}
              size={52}
              showNameTag={false}
            />
            <span className="mt-1 px-1.5 py-0.5 bg-[#E05A47] text-[#FFF8E8] font-pixel-display text-[9px] whitespace-nowrap">
              + 点击收留！
            </span>
          </button>
        </div>
      )}

      {/* TOP BAR (Monochrome B&W controls, z-50 so Settings popover is never occluded) */}
      <header className="relative z-50 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-4">
        <a
          href="#top"
          className="font-pixel-display text-xs sm:text-sm text-[#141414] tracking-wider whitespace-nowrap shrink-0 hover:underline"
        >
          CATMAS.exe
        </a>

        <div className="relative flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? '关闭 8-bit 音效' : '开启 8-bit 音效'}
            className={`retro-keycap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-pixel-body cursor-pointer whitespace-nowrap ${
              soundEnabled ? 'retro-keycap-active font-bold' : ''
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#141414]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#666666]" />
            )}
            <span>音效：{soundEnabled ? '开' : '关'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen((prev) => !prev)}
            className={`retro-keycap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-pixel-body cursor-pointer whitespace-nowrap ${
              settingsOpen ? 'retro-keycap-active font-bold' : ''
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#141414]" />
            <span>设置</span>
          </button>

          <SoundSettingsPopover
            isOpen={settingsOpen}
            soundEnabled={soundEnabled}
            volume={volume}
            crtEnabled={crtEnabled}
            showAllNames={showAllNames}
            onToggleSound={handleToggleSound}
            onChangeVolume={handleVolumeChange}
            onToggleCrt={() => setCrtEnabled((v) => !v)}
            onToggleNames={() => setShowAllNames((v) => !v)}
            onClose={() => setSettingsOpen(false)}
          />
        </div>
      </header>

      {/* MAIN RETRO COMPUTER DESKTOP UNIT ON WHITE BACKGROUND */}
      <main className="relative z-20 w-full max-w-[740px] mx-auto px-3 sm:px-6 py-3 flex-1 flex flex-col items-center justify-center">
        {/* TOP UNIT: MONOCHROME RETRO CRT MONITOR WITH COLORFUL SCREEN */}
        <section
          aria-label="像素猫咪圣诞树显示屏"
          className="w-full retro-chassis rounded-t-2xl rounded-b-lg p-3.5 sm:p-6 pb-4 sm:pb-5"
        >
          {/* Recessed Inner Bezel */}
          <div className="retro-bezel-recess rounded-xl p-2 sm:p-3">
            {/* Colorful Electronic CRT Screen (Export Target) */}
            <div
              ref={treeExportRef}
              className="relative w-full retro-crt-screen rounded-lg px-3 sm:px-6 pt-4 pb-5 flex flex-col items-center overflow-hidden text-[#FFF8E8]"
            >
              {/* Pixel Snowfall inside CRT Screen */}
              <SnowfallCanvas
                active={snowMode}
                starBurstActive={starBurstActive}
                contained={true}
              />

              {/* Subtle CRT Scanlines */}
              {crtEnabled && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 crt-scanlines pointer-events-none z-20 opacity-45"
                />
              )}

              {/* Screen Top Line */}
              <div
                aria-hidden="true"
                className="relative z-10 w-full flex items-center justify-between text-[#9BD1AC] text-[10px] sm:text-[11px] font-pixel-body mb-2 select-none"
              >
                <span>+ ❄ +</span>
                <span className="text-[#FFD166]">
                  {starBurstActive ? '★ 隐藏星光模式 ★' : 'CATMAS.exe // 1994'}
                </span>
                <span>+ ❄ +</span>
              </div>

              {/* TREE WRAPPER (Clean Pyramid of Whiskered Pixel Cats - NO boxes behind heads) */}
              <div
                key={treeGenerationKey}
                className={`relative z-10 flex flex-col items-center w-full py-1 ${
                  isShaking ? 'animate-tree-shake' : ''
                }`}
              >
                {/* Interactive Blinking Golden Pixel Star */}
                <button
                  type="button"
                  onClick={handleMakeAWish}
                  title="点击顶部星星许个圣诞愿望！"
                  aria-label="圣诞星星 - 许愿"
                  className="group relative mb-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166] p-1"
                >
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 12 12"
                    shapeRendering="crispEdges"
                    className={`animate-pixel-blink drop-shadow-[0_2px_0_#0F1D29] transition-transform group-hover:scale-110 ${
                      starBurstActive ? 'scale-125' : ''
                    }`}
                  >
                    <rect x="5" y="0" width="2" height="2" fill="#FFD166" />
                    <rect x="4" y="2" width="4" height="2" fill="#FFD166" />
                    <rect x="0" y="4" width="12" height="2" fill="#FFD166" />
                    <rect x="2" y="6" width="8" height="2" fill="#FFD166" />
                    <rect x="3" y="8" width="2" height="2" fill="#FFD166" />
                    <rect x="7" y="8" width="2" height="2" fill="#FFD166" />
                    <rect x="2" y="10" width="2" height="1" fill="#E05A47" />
                    <rect x="8" y="10" width="2" height="1" fill="#E05A47" />
                    <rect x="5" y="4" width="2" height="2" fill="#FFF8E8" />
                  </svg>
                </button>

                {/* Clean Pyramid Rows of Pixel Cats */}
                <div className="relative flex flex-col items-center gap-1.5 sm:gap-2.5 w-full">
                  {treeRows.map((rowCats, rowIdx) => (
                    <div
                      key={`tier-${rowIdx}`}
                      className="relative z-10 flex items-end justify-center gap-2.5 sm:gap-4 px-2 py-0.5"
                    >
                      {rowCats.map((cat, colIdx) => (
                        <PixelCatSprite
                          key={cat.id}
                          cat={cat}
                          size={cats.length > 10 ? 54 : 64}
                          isJumping={jumpingCatId === cat.id}
                          isShaking={isShaking}
                          isSelected={selectedCatId === cat.id}
                          showNameTag={showAllNames}
                          spawnDelayMs={rowIdx * 120 + colIdx * 55}
                          onClick={() => handleCatClick(cat)}
                        />
                      ))}
                    </div>
                  ))}

                  {/* Colorful Pixel Tree Trunk & Christmas Gifts */}
                  <div
                    aria-hidden="true"
                    className="flex items-end justify-center gap-4 mt-1 select-none"
                  >
                    <svg width="26" height="22" viewBox="0 0 7 6" shapeRendering="crispEdges">
                      <rect x="0" y="1" width="7" height="5" fill="#E05A47" />
                      <rect x="3" y="1" width="1" height="5" fill="#FFD166" />
                      <rect x="0" y="3" width="7" height="1" fill="#FFD166" />
                      <rect x="2" y="0" width="1" height="1" fill="#FFD166" />
                      <rect x="4" y="0" width="1" height="1" fill="#FFD166" />
                    </svg>

                    <svg width="36" height="28" viewBox="0 0 10 7" shapeRendering="crispEdges">
                      <rect x="2" y="0" width="6" height="3" fill="#8B5E3C" />
                      <rect x="1" y="3" width="8" height="1" fill="#FFD166" />
                      <rect x="2" y="4" width="6" height="3" fill="#E05A47" />
                    </svg>

                    <svg width="26" height="22" viewBox="0 0 7 6" shapeRendering="crispEdges">
                      <rect x="0" y="1" width="7" height="5" fill="#4E8C6F" />
                      <rect x="3" y="1" width="1" height="5" fill="#FFF8E8" />
                      <rect x="0" y="3" width="7" height="1" fill="#FFF8E8" />
                      <rect x="2" y="0" width="1" height="1" fill="#E05A47" />
                      <rect x="4" y="0" width="1" height="1" fill="#E05A47" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Main Title inside CRT */}
              <div className="relative z-10 mt-4 text-center space-y-1.5">
                <h1 className="font-pixel-display text-base sm:text-xl text-[#FFD166] tracking-wider leading-snug drop-shadow-[0_2px_0_#0F1D29]">
                  MERRY CATMAS!
                </h1>
                <p className="font-pixel-body text-[11px] sm:text-xs text-[#9BD1AC] tracking-[0.14em]">
                  喵喵圣诞快乐 · 小小圣诞派对
                </p>
              </div>

              {/* Status / Music / Wish Prompt Line inside CRT */}
              <div className="relative z-10 w-full mt-4 pt-3 border-t border-[#2E4F6B] flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2 text-[11px] font-pixel-body">
                <div className="text-[#FFF8E8] leading-relaxed flex-1">
                  {playingSongTitle ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[#FFD166]">♪ 正在播放：《{playingSongTitle}》</span>
                      <button
                        type="button"
                        onClick={handleStopChristmasSong}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#E05A47] text-[#FFF8E8] text-[10px] border border-[#FFF8E8] cursor-pointer"
                      >
                        <Square className="w-2.5 h-2.5 fill-current" />
                        停止
                      </button>
                    </div>
                  ) : activeWish || statusBanner ? (
                    <div className="flex items-start gap-2">
                      <span className="shrink-0 text-[#FFD166]">↳</span>
                      <span>{activeWish || statusBanner}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-[#9BD1AC]">
                      <span className="text-[#FFD166]">↳</span>
                      <span>点击猫咪换表情 · 点击星星许愿</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 text-[10px] text-[#9BD1AC] tabular-nums shrink-0">
                  <span>
                    猫咪数 <strong className="text-[#FFD166]">{String(cats.length).padStart(2, '0')}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    等级 <strong className="text-[#FFD166]">{String(catLevel).padStart(2, '0')}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Monitor Lower Chin Bezel (Monochrome B&W Hardware Styling) */}
          <div className="mt-3 sm:mt-4 px-2 flex items-center justify-between gap-3 select-none">
            <div className="flex items-center gap-1.5 text-xs text-[#70706B]" aria-hidden="true">
              <span>★</span>
              <span>❄</span>
            </div>

            <span className="font-pixel-display text-[11px] sm:text-xs text-[#7E7E78] tracking-[0.22em]">
              CATMAS.exe
            </span>

            <button
              type="button"
              onClick={() => {
                ensureAudioReady();
                soundEngine.playPop();
                setCrtEnabled((v) => !v);
              }}
              title="切换 CRT 扫描线"
              aria-label="切换 CRT 扫描线"
              className="w-6 h-3.5 rounded-sm bg-[#BDBDB7] border border-[#7E7E78] shadow-inner hover:bg-[#CFCFC9] cursor-pointer"
            />
          </div>
        </section>

        {/* Hinge Seam */}
        <div
          aria-hidden="true"
          className="w-[96%] h-1.5 bg-[#969690] border-x border-[#757570]"
        />

        {/* LOWER UNIT: STRICT MONOCHROME BLACK & WHITE MECHANICAL KEYBOARD CONSOLE */}
        <section
          aria-label="机械键盘操作区"
          className="w-full retro-chassis rounded-t-lg rounded-b-2xl p-3.5 sm:p-5 pt-3"
        >
          {/* Upper Deck: Two Square B&W Hardware Keys + Monochrome Ornaments */}
          <div className="flex items-center justify-between px-1 mb-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSound}
                title={soundEnabled ? '关闭音效' : '开启音效'}
                aria-label="快捷键：切换音效"
                className={`retro-keycap w-8 h-7 rounded flex items-center justify-center text-[11px] cursor-pointer ${
                  soundEnabled ? 'retro-keycap-active font-bold' : ''
                }`}
              >
                {soundEnabled ? '♪' : '✕'}
              </button>
              <button
                type="button"
                onClick={() => {
                  ensureAudioReady();
                  soundEngine.playPop();
                  setSnowMode((s) => !s);
                }}
                title="切换飘雪模式"
                aria-label="快捷键：切换飘雪"
                className={`retro-keycap w-8 h-7 rounded flex items-center justify-center text-[11px] cursor-pointer ${
                  snowMode ? 'retro-keycap-active font-bold' : ''
                }`}
              >
                ❄
              </button>
            </div>

            <div
              aria-hidden="true"
              className="flex items-center gap-2 text-xs text-[#70706B] select-none"
            >
              <span>✦</span>
              <span>✿</span>
              <span>★</span>
            </div>
          </div>

          {/* Recessed Keycap Well (All Keys Monochrome Black & White) */}
          <div className="retro-keyboard-well rounded-xl p-2 sm:p-3 space-y-2.5">
            {/* Keycap Row 1: Primary Game Actions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  ensureAudioReady();
                  setReplacingCat(null);
                  setUploadOpen(true);
                }}
                className="retro-keycap-black col-span-2 sm:col-span-1 rounded-md px-3 py-3 inline-flex items-center justify-center gap-1.5 font-pixel-display text-[10px] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                上传我的猫
              </button>

              <button
                type="button"
                onClick={handleRandomTree}
                className="retro-keycap rounded-md px-2.5 py-2.5 inline-flex items-center justify-center gap-1.5 font-pixel-body text-xs cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                随机猫咪树
              </button>

              <button
                type="button"
                onClick={handleShakeTree}
                className="retro-keycap rounded-md px-2.5 py-2.5 inline-flex items-center justify-center gap-1.5 font-pixel-body text-xs cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                摇一摇！
              </button>

              <button
                type="button"
                onClick={handleMakeAWish}
                className="retro-keycap col-span-2 sm:col-span-1 rounded-md px-2.5 py-2.5 inline-flex items-center justify-center gap-1.5 font-pixel-body text-xs cursor-pointer whitespace-nowrap"
              >
                ★ 许个愿望
              </button>
            </div>

            {/* Keycap Row 2: Chat + Music + Snow + Surprise + Export PNG */}
            <div className="grid grid-cols-2 sm:grid-cols-12 gap-2">
              <button
                type="button"
                onClick={handleOpenRandomCatDialogue}
                className={`retro-keycap col-span-1 sm:col-span-2 rounded-md px-2 py-2.5 inline-flex items-center justify-center gap-1 font-pixel-body text-[11px] cursor-pointer whitespace-nowrap ${
                  dialogueCatId ? 'retro-keycap-active font-bold' : ''
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                随机喵聊
              </button>

              <button
                type="button"
                onClick={handlePlayRandomChristmasSong}
                className={`retro-keycap col-span-1 sm:col-span-3 rounded-md px-2 py-2.5 inline-flex items-center justify-center gap-1.5 font-pixel-body text-[11px] cursor-pointer whitespace-nowrap ${
                  playingSongTitle ? 'retro-keycap-active font-bold' : ''
                }`}
              >
                <Music className="w-3.5 h-3.5 shrink-0" />
                {playingSongTitle ? '换首圣诞歌' : '随机圣诞歌'}
              </button>

              <button
                type="button"
                onClick={() => {
                  ensureAudioReady();
                  soundEngine.playPop();
                  setSnowMode((s) => !s);
                }}
                className={`retro-keycap col-span-1 sm:col-span-2 rounded-md px-2 py-2.5 inline-flex items-center justify-center gap-1 font-pixel-body text-[11px] cursor-pointer whitespace-nowrap ${
                  snowMode ? 'retro-keycap-active font-bold' : ''
                }`}
              >
                <Snowflake className="w-3.5 h-3.5 shrink-0" />
                飘雪:{snowMode ? '开' : '关'}
              </button>

              <button
                type="button"
                onClick={() => {
                  ensureAudioReady();
                  triggerSurpriseDrop();
                }}
                className="retro-keycap col-span-1 sm:col-span-2 rounded-md px-2 py-2.5 inline-flex items-center justify-center gap-1 font-pixel-body text-[11px] cursor-pointer whitespace-nowrap"
              >
                <Gift className="w-3.5 h-3.5 shrink-0" />
                惊喜猫
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => void handleExportPng()}
                className="retro-keycap col-span-2 sm:col-span-3 rounded-md px-2.5 py-2.5 inline-flex items-center justify-center gap-1.5 font-pixel-body font-bold text-[11px] cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                {isExporting ? '保存中...' : '保存圣诞树'}
              </button>
            </div>
          </div>

          {/* Engraved Keyboard Lip Footer */}
          <div className="mt-3 text-center text-[10px] font-pixel-body text-[#7E7E78] tracking-widest select-none">
            用猫爪与爱制作 · CATMAS.exe
          </div>
        </section>
      </main>

      {/* Modals */}
      <UploadCatModal
        isOpen={uploadOpen}
        replacingCat={replacingCat}
        onClose={() => {
          setUploadOpen(false);
          setReplacingCat(null);
        }}
        onConfirm={handleConfirmUpload}
      />

      <CatInspectorModal
        cat={selectedCat}
        index={selectedCatIndex}
        total={cats.length}
        onClose={() => setSelectedCatId(null)}
        onStartChat={(cat) => {
          setSelectedCatId(null);
          setDialogueCatId(cat.id);
        }}
        onUpdate={handleUpdateCat}
        onMoveOrder={handleMoveCatOrder}
        onReplaceWithPhoto={(cat) => {
          setReplacingCat(cat);
          setSelectedCatId(null);
          setUploadOpen(true);
        }}
        onDelete={handleDeleteCat}
      />

      <CatDialogueModal
        cat={dialogueCat}
        onClose={() => setDialogueCatId(null)}
        onSwitchRandomCat={handleOpenRandomCatDialogue}
        onOpenInspector={(cat) => {
          setDialogueCatId(null);
          setSelectedCatId(cat.id);
        }}
        onPlayMeow={() => {
          ensureAudioReady();
          soundEngine.playCatClick();
        }}
      />
    </div>
  );
}
