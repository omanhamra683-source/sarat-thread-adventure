import React, { useEffect, useRef } from 'react';
import { Star, ArrowLeft, RotateCcw, Map, BookOpen } from 'lucide-react';
import { STAGES, StageResult } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface StageCompleteModalProps {
  result: StageResult;
  onNextStage: () => void;
  onReplay: () => void;
  onBackToMap: () => void;
}

export function StageCompleteModal({
  result,
  onNextStage,
  onReplay,
  onBackToMap,
}: StageCompleteModalProps) {
  const stageMeta = STAGES.find((s) => s.id === result.stageId)!;
  const playedSound = useRef(false);

  useEffect(() => {
    if (!playedSound.current) {
      playedSound.current = true;
      soundEngine.playStageVictory();
    }
  }, []);

  const isLastStage = result.stageId === 6;

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <section className="sarat-card rounded-3xl p-7 sm:p-9 text-center flex flex-col items-center gap-5 anim-spawn">
        <p className="text-sm font-extrabold text-[#286949]">
          أتممت المرحلة {result.stageId} · {stageMeta.title}
        </p>

        {/* Stars Earned (1 to 3) */}
        <div className="flex items-center justify-center gap-3 py-1">
          {[1, 2, 3].map((n) => {
            const filled = n <= result.stars;
            return (
              <div
                key={n}
                className={`transition-transform duration-300 ${
                  filled ? 'scale-110' : 'opacity-40'
                }`}
              >
                <Star
                  className={`w-12 h-12 sm:w-14 sm:h-14 ${
                    filled
                      ? 'text-[#d99216] fill-[#f6c445] drop-shadow-sm'
                      : 'text-[#cbb699]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <h2 className="font-display text-3xl font-extrabold text-[#352014]">
          {result.stars === 3
            ? 'أداء أسطوري متقن!'
            : result.stars === 2
            ? 'عمل رائع ومميز!'
            : 'أحسنت في إتمام المرحلة!'}
        </h2>

        {/* Score & summary stats */}
        <div className="w-full max-w-md border-y border-[#e6d8c3] py-4 flex items-center justify-around">
          <div>
            <div className="text-xs font-semibold text-[#6c5748]">نقاط المرحلة</div>
            <div className="font-display text-3xl font-extrabold text-[#b83227] tabular-nums">
              {result.score}
            </div>
          </div>
          <div className="border-r border-[#e6d8c3] pr-6">
            <div className="text-xs font-semibold text-[#6c5748]">الإنجاز</div>
            <div className="text-base font-extrabold text-[#352014]">
              {result.statsLabel}
            </div>
          </div>
        </div>

        {/* Short Cultural Fact about Jabal al-Sarat & spinning craft */}
        <div className="w-full bg-[#f8f1e4] border border-[#e0cfaf] rounded-2xl p-4 sm:p-5 text-right">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#9d6608] mb-1.5">
            <BookOpen className="w-4 h-4" />
            <span>حقيقة من تراث جبل السراة</span>
          </div>
          <p className="text-sm text-[#4a3525] leading-relaxed">
            {stageMeta.culturalFact}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
          <button
            type="button"
            onClick={onNextStage}
            className="sarat-btn-primary h-12 px-7 rounded-xl inline-flex items-center gap-2 text-base font-extrabold cursor-pointer"
          >
            <span>{isLastStage ? 'عرض الوسام الذهبي والشهادة' : 'المرحلة التالية'}</span>
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="sarat-btn-secondary h-12 px-5 rounded-xl inline-flex items-center gap-1.5 text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>

          <button
            type="button"
            onClick={onBackToMap}
            className="sarat-btn-secondary h-12 px-5 rounded-xl inline-flex items-center gap-1.5 text-sm font-bold cursor-pointer"
          >
            <Map className="w-4 h-4" />
            <span>الخريطة</span>
          </button>
        </div>
      </section>
    </main>
  );
}
