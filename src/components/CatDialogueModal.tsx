import React, { useEffect, useRef, useState } from 'react';
import { Dices, MessageSquare, Send, SlidersHorizontal, X } from 'lucide-react';
import {
  pickFixedCatDialogue,
  type CatMemeSticker,
  type QuickTopic,
} from '../data/catDialogues';
import type { CatNode } from '../types/catmas';
import { PixelCatSprite } from './PixelCatSprite';

interface DialogueMessage {
  id: string;
  sender: 'user' | 'cat';
  text: string;
  sticker?: CatMemeSticker;
}

interface CatDialogueModalProps {
  cat: CatNode | null;
  onClose: () => void;
  onSwitchRandomCat: () => void;
  onOpenInspector: (cat: CatNode) => void;
  onPlayMeow: () => void;
}

const MemePropBadge: React.FC<{ sticker: CatMemeSticker }> = ({ sticker }) => {
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#1B3042] border-2 border-[#FFD166] text-[10px] font-pixel-display text-[#FFD166] leading-none">
      {sticker.propType === 'fish' && (
        <svg width="16" height="10" viewBox="0 0 8 5" shapeRendering="crispEdges">
          <rect x="0" y="1" width="1" height="3" fill="#76D7EA" />
          <rect x="1" y="2" width="1" height="1" fill="#76D7EA" />
          <rect x="2" y="1" width="4" height="3" fill="#76D7EA" />
          <rect x="6" y="1" width="2" height="2" fill="#FFF8E8" />
          <rect x="6" y="2" width="1" height="1" fill="#141414" />
        </svg>
      )}
      {sticker.propType === 'heart' && (
        <svg width="12" height="10" viewBox="0 0 6 5" shapeRendering="crispEdges">
          <rect x="1" y="0" width="1" height="1" fill="#EA5D4E" />
          <rect x="4" y="0" width="1" height="1" fill="#EA5D4E" />
          <rect x="0" y="1" width="6" height="2" fill="#EA5D4E" />
          <rect x="1" y="3" width="4" height="1" fill="#EA5D4E" />
          <rect x="2" y="4" width="2" height="1" fill="#EA5D4E" />
        </svg>
      )}
      {sticker.propType === 'thumbs' && (
        <svg width="12" height="12" viewBox="0 0 6 6" shapeRendering="crispEdges">
          <rect x="2" y="0" width="1" height="2" fill="#FFD166" />
          <rect x="0" y="2" width="1" height="4" fill="#FFF8E8" />
          <rect x="1" y="2" width="4" height="4" fill="#FFD166" />
        </svg>
      )}
      {(sticker.propType === 'star' || sticker.propType === 'hat') && (
        <span>★</span>
      )}
      {sticker.propType === 'zzz' && <span>zzZ</span>}
      {sticker.propType === 'shock' && <span>!!</span>}
      {sticker.propType === 'sweat' && <span>💢</span>}
      <span>{sticker.badgeText}</span>
    </div>
  );
};

export const CatDialogueModal: React.FC<CatDialogueModalProps> = ({
  cat,
  onClose,
  onSwitchRandomCat,
  onOpenInspector,
  onPlayMeow,
}) => {
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const usedIndicesRef = useRef<number[]>([]);

  const [messages, setMessages] = useState<DialogueMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');

  // Initialize fresh greeting whenever cat changes
  useEffect(() => {
    if (!cat) return;
    usedIndicesRef.current = [];
    const first = pickFixedCatDialogue('random');
    usedIndicesRef.current.push(first.index);
    setMessages([
      {
        id: `greet-${cat.id}-${Date.now()}`,
        sender: 'cat',
        text: first.text,
        sticker: first.sticker,
      },
    ]);
    setInputText('');
  }, [cat?.id]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!cat) return null;

  const pushCatReply = (topic: QuickTopic, userLabel?: string, rawQuery?: string) => {
    onPlayMeow();
    const reply = pickFixedCatDialogue(topic, rawQuery, usedIndicesRef.current);
    usedIndicesRef.current = [...usedIndicesRef.current.slice(-40), reply.index];

    const nextMsgs: DialogueMessage[] = [];
    if (userLabel) {
      nextMsgs.push({
        id: `u-${Date.now()}-${Math.random()}`,
        sender: 'user',
        text: userLabel,
      });
    }
    nextMsgs.push({
      id: `c-${Date.now()}-${Math.random()}`,
      sender: 'cat',
      text: reply.text,
      sticker: reply.sticker,
    });
    setMessages((prev) => [...prev, ...nextMsgs]);
  };

  const handleSendInput = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) {
      pushCatReply('random', '（悄悄戳了戳猫猫头）');
      return;
    }
    setInputText('');
    pushCatReply('random', trimmed, trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`和 ${cat.name} 对话`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D29]/75 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-[#1B3042] border-4 border-[#FFF8E8] pixel-box flex flex-col max-h-[88vh] text-[#FFF8E8]">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#4E8C6F] px-4 py-3 bg-[#142534]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-11 bg-[#1B3042] border-2 border-[#9BD1AC] flex items-center justify-center shrink-0">
              <PixelCatSprite
                cat={{ ...cat, scale: 1, offsetX: 0, offsetY: 0 }}
                size={40}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-[#FFD166] shrink-0" />
                <h2 className="font-pixel-display text-xs sm:text-sm text-[#FFD166] truncate">
                  {cat.name}
                </h2>
              </div>
              <p className="text-[11px] text-[#9BD1AC] mt-0.5 truncate">
                点击下方按钮或直接发送，猫猫会自动回复表情包与台词
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onSwitchRandomCat}
              title="随机换一只猫对话"
              className="pixel-btn inline-flex items-center gap-1 bg-[#4E8C6F] hover:bg-[#5CA080] text-[#FFF8E8] text-[10px] px-2.5 py-1.5 cursor-pointer whitespace-nowrap"
            >
              <Dices className="w-3.5 h-3.5" />
              换只猫
            </button>
            <button
              type="button"
              onClick={() => onOpenInspector(cat)}
              title="切换编辑造型"
              className="p-1.5 text-[#FFF8E8] hover:text-[#FFD166] border-2 border-[#4E8C6F] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭对话"
              className="p-1.5 text-[#FFF8E8] hover:text-[#E05A47] border-2 border-[#4E8C6F] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chat Log */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#162837]">
          {messages.map((msg) =>
            msg.sender === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[82%] bg-[#2E4F6B] border-2 border-[#9BD1AC] px-3 py-2 text-xs text-[#FFF8E8] leading-relaxed">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-2.5">
                <div className="max-w-[90%] bg-[#142534] border-2 border-[#FFF8E8] px-3.5 py-2.5 space-y-2.5">
                  <p className="text-xs sm:text-[13px] text-[#FFF8E8] leading-relaxed">
                    <span className="text-[#FFD166] mr-1.5">▶</span>
                    {msg.text}
                  </p>

                  {/* Built-in Pixel Cat Meme Sticker Reply */}
                  {msg.sticker && (
                    <div className="inline-flex items-center gap-2.5 bg-[#1B3042] border-2 border-[#4E8C6F] p-2">
                      <div className="pointer-events-none">
                        <PixelCatSprite
                          cat={{
                            ...cat,
                            expression:
                              cat.kind === 'preset'
                                ? msg.sticker.expression
                                : cat.expression,
                            scale: 1,
                            offsetX: 0,
                            offsetY: 0,
                          }}
                          size={42}
                        />
                      </div>
                      <div className="flex flex-col items-start gap-1 pr-1">
                        <MemePropBadge sticker={msg.sticker} />
                        <span className="text-[10px] text-[#9BD1AC]">
                          [{msg.sticker.caption}]
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          )}
          <div ref={scrollEndRef} />
        </div>

        {/* Self-contained 1-tap Interaction Buttons (Zero typing required) */}
        <div className="border-t-2 border-[#4E8C6F] bg-[#142534] px-3 pt-2.5 pb-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => pushCatReply('random', '再跟我说一句嘛～')}
            className="px-2.5 py-1.5 bg-[#1B3042] hover:bg-[#27445E] border border-[#FFD166] text-[#FFD166] text-[11px] cursor-pointer whitespace-nowrap"
          >
            随便聊聊
          </button>
          <button
            type="button"
            onClick={() => pushCatReply('pet', '摸摸你的圆脑袋！')}
            className="px-2.5 py-1.5 bg-[#1B3042] hover:bg-[#27445E] border border-[#9BD1AC] text-[#FFF8E8] text-[11px] cursor-pointer whitespace-nowrap"
          >
            摸摸头
          </button>
          <button
            type="button"
            onClick={() => pushCatReply('snack', '给你吃小鱼干！')}
            className="px-2.5 py-1.5 bg-[#1B3042] hover:bg-[#27445E] border border-[#9BD1AC] text-[#FFF8E8] text-[11px] cursor-pointer whitespace-nowrap"
          >
            喂小鱼干
          </button>
          <button
            type="button"
            onClick={() => pushCatReply('christmas', '你的圣诞愿望是什么？')}
            className="px-2.5 py-1.5 bg-[#1B3042] hover:bg-[#27445E] border border-[#9BD1AC] text-[#FFF8E8] text-[11px] cursor-pointer whitespace-nowrap"
          >
            聊圣诞节
          </button>
          <button
            type="button"
            onClick={() => pushCatReply('meme', '发个表情包看看！')}
            className="px-2.5 py-1.5 bg-[#1B3042] hover:bg-[#27445E] border border-[#9BD1AC] text-[#FFF8E8] text-[11px] cursor-pointer whitespace-nowrap"
          >
            发表情包
          </button>
        </div>

        {/* Optional Free Text Input */}
        <form
          onSubmit={handleSendInput}
          className="bg-[#142534] px-3 pb-3 flex items-center gap-2"
        >
          <input
            type="text"
            maxLength={40}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="也可输入想对猫猫说的话（直接点发送也行）"
            className="flex-1 bg-[#0F1D29] border-2 border-[#4E8C6F] focus:border-[#FFD166] px-3 py-2 text-xs font-pixel-body text-[#FFF8E8] outline-none placeholder:text-[#63849E]"
          />
          <button
            type="submit"
            className="pixel-btn inline-flex items-center gap-1.5 bg-[#E05A47] hover:bg-[#EE6E5B] text-[#FFF8E8] text-xs px-4 py-2 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            发送
          </button>
        </form>
      </div>
    </div>
  );
};
