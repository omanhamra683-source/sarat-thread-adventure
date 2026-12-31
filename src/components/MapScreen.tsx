import React, { useState } from 'react';
import { Lock, Star, Play, RotateCcw, Trophy, Crown, Eye } from 'lucide-react';
import {
  ProgressData,
  STAGES,
  StageId,
  TOTAL_POSSIBLE_STARS,
  getTotalBestScore,
  getTotalStars,
} from '../types/game';

interface MapScreenProps {
  progress: ProgressData;
  judgeMode: boolean;
  onToggleJudgeMode: () => void;
  onSelectStage: (stageId: StageId) => void;
  onResetProgress: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_sarat_mountain_1798704603893.jpg';

export function MapScreen({
  progress,
  judgeMode,
  onToggleJudgeMode,
  onSelectStage,
  onResetProgress,
}: MapScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const totalStars = getTotalStars(progress);
  const totalScore = getTotalBestScore(progress);
  const stage7Unlocked = judgeMode || progress.records[6].completed || progress.unlockedStage >= 7;

  // Stage 7 stays secret until unlocked (by winning Stage 6 or enabling Judge/Demo mode)
  const visibleStages = STAGES.filter((s) => !s.isSecret || stage7Unlocked);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#352014]">
            خريطة جبل السراة
          </h1>
          <p className="text-sm sm:text-base text-[#6c5748] mt-1">
            {stage7Unlocked
              ? 'تهانينا! ظهرت المرحلة السابعة الخاصة والسرية (آلة نسيج السراة الذكية) بأيقونة التاج الذهبي المتوهج.'
              : 'تُفتح المراحل بالتتابع، وبعد الفوز بالمرحلة السادسة تظهر المرحلة السابعة السرية.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-[#4d3221] tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-[#9d6608]">
            <Star className="w-4 h-4 fill-current text-[#d99216]" />
            {totalStars} / {TOTAL_POSSIBLE_STARS} نجمة
          </span>
          <span aria-hidden="true" className="text-[#cbb699]">·</span>
          <span>المجموع: {totalScore}</span>

          <button
            type="button"
            onClick={onToggleJudgeMode}
            className={`h-9 px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-extrabold cursor-pointer border-2 transition-colors ${
              judgeMode
                ? 'bg-[#d99216] border-[#946107] text-[#fffdf8]'
                : 'bg-[#f4e8d4] border-[#d4be9b] text-[#3d281a] hover:bg-[#ebd9bb]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{judgeMode ? 'إيقاف العرض التحكيمي' : 'تجربة المراحل للعرض التحكيمي'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Mountain Trail Map */}
      <section className="relative rounded-3xl overflow-hidden border-[3px] border-[#4d3221] shadow-[0_14px_34px_-12px_rgba(53,32,20,0.3)] bg-[#e8d5b5] h-[390px] sm:h-[470px]">
        <img
          src={HERO_IMAGE}
          alt="خريطة مسار المراحل على جبل السراة"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-90"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#2a190f]/45 via-[#f6efe2]/15 to-[#2a190f]/25"
          aria-hidden="true"
        />

        {/* Winding Trail */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <path
            d={
              stage7Unlocked
                ? 'M87 82 Q79 75 72 69 T57 54 T43 40 T31 28 T20 19 T10 11'
                : 'M87 82 Q79 75 72 69 T57 54 T43 40 T31 28 T20 19'
            }
            fill="none"
            stroke="#352014"
            strokeWidth="2.4"
            strokeDasharray="3 2.2"
            opacity="0.7"
          />
          <path
            d={
              stage7Unlocked
                ? 'M87 82 Q79 75 72 69 T57 54 T43 40 T31 28 T20 19 T10 11'
                : 'M87 82 Q79 75 72 69 T57 54 T43 40 T31 28 T20 19'
            }
            fill="none"
            stroke="#fff7e6"
            strokeWidth="1.2"
            strokeDasharray="3 2.2"
          />
        </svg>

        {visibleStages.map((stage) => {
          const isUnlocked = judgeMode || stage.id <= progress.unlockedStage;
          const record = progress.records[stage.id];
          const isCurrent = isUnlocked && !record.completed;

          return (
            <button
              key={stage.id}
              type="button"
              disabled={!isUnlocked}
              onClick={() => isUnlocked && onSelectStage(stage.id)}
              style={{
                left: `${stage.mapX}%`,
                top: `${stage.mapY}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute flex flex-col items-center gap-1 transition-transform ${
                isUnlocked ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed opacity-85'
              }`}
              aria-label={`المرحلة ${stage.id}: ${stage.title}${isUnlocked ? '' : ' (مغلقة)'}`}
            >
              {record.completed && (
                <div className="flex items-center gap-0.5 bg-[#352014]/85 px-1.5 py-0.5 rounded-full">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`w-3 h-3 ${
                        n <= record.stars ? 'text-[#ffcf54] fill-current' : 'text-[#8c735a]'
                      }`}
                    />
                  ))}
                </div>
              )}

              <div
                className={`w-11 h-11 sm:w-14 sm:h-14 rounded-full border-[3px] flex items-center justify-center shadow-lg font-display text-lg sm:text-xl font-extrabold transition-all ${
                  !isUnlocked
                    ? 'bg-[#b5a38d] border-[#5c4836] text-[#4d3a2a]'
                    : stage.isSecret
                    ? 'bg-[#e5a920] border-[#fff9d6] text-[#352014] ring-4 ring-[#ffcf54]/70 shadow-[0_0_26px_rgba(255,207,84,0.95)]'
                    : stage.isLegendary
                    ? 'bg-[#d99216] border-[#fff6c7] text-[#fffdf8] ring-4 ring-[#f6c445]/50'
                    : record.completed
                    ? 'bg-[#286949] border-[#fffdf8] text-[#fffdf8]'
                    : isCurrent
                    ? 'bg-[#b83227] border-[#ffdf85] text-[#fffdf8]'
                    : 'bg-[#d99216] border-[#fffdf8] text-[#fffdf8]'
                }`}
              >
                {!isUnlocked ? (
                  <Lock className="w-5 h-5" />
                ) : stage.isSecret || stage.isLegendary ? (
                  <Crown className={stage.isSecret ? 'w-7 h-7 fill-[#fff9d6]' : 'w-6 h-6'} />
                ) : (
                  stage.id
                )}
              </div>

              <span
                className={`border text-[10px] sm:text-xs font-extrabold px-2 py-0.5 rounded-md shadow-sm whitespace-nowrap ${
                  stage.isSecret
                    ? 'bg-[#1e222d] border-[#ffcf54] text-[#ffcf54]'
                    : stage.isLegendary
                    ? 'bg-[#fff6d6] border-[#b87a0c] text-[#784904]'
                    : 'bg-[#fffdf8]/95 border-[#4d3221]/50 text-[#2b1d14]'
                }`}
              >
                {stage.isSecret ? 'خاصة: آلة السراة' : stage.title}
              </span>
            </button>
          );
        })}
      </section>

      {/* Stage Details Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleStages.map((stage) => {
          const isUnlocked = judgeMode || stage.id <= progress.unlockedStage;
          const record = progress.records[stage.id];
          return (
            <div
              key={stage.id}
              className={`sarat-card rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                stage.isSecret
                  ? 'border-[3px] border-[#d99216] bg-[#1e222d] text-[#fffdf8]'
                  : !isUnlocked
                  ? 'opacity-65 bg-[#f2eadc]'
                  : stage.isLegendary
                  ? 'border-[#c78b18] bg-[#fffaf0]'
                  : ''
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-extrabold inline-flex items-center gap-1"
                    style={{
                      color: stage.isSecret
                        ? '#ffcf54'
                        : isUnlocked
                        ? stage.accentHex
                        : '#6c5748',
                    }}
                  >
                    {(stage.isLegendary || stage.isSecret) && <Crown className="w-3.5 h-3.5" />}
                    <span>
                      المرحلة {stage.id}
                      {stage.isSecret ? ' · خاصة وسرية' : stage.isLegendary ? ' · أسطورية' : ''}
                    </span>
                  </span>
                  {record.completed && (
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= record.stars ? 'text-[#d99216] fill-current' : 'text-[#d8c7af]'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <h2
                  className={`font-display text-lg font-bold ${
                    stage.isSecret ? 'text-[#fffdf8]' : 'text-[#352014]'
                  }`}
                >
                  {stage.title}
                </h2>
                <p
                  className={`text-xs leading-relaxed ${
                    stage.isSecret ? 'text-[#d5dae6]' : 'text-[#6c5748]'
                  }`}
                >
                  {stage.shortDesc}
                </p>
              </div>

              <div className={`pt-2 border-t ${stage.isSecret ? 'border-[#3e465c]' : 'border-[#ece0cc]'}`}>
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => onSelectStage(stage.id)}
                  className={`w-full h-10 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed ${
                    !isUnlocked
                      ? 'bg-[#d8cbb8] text-[#6c5748]'
                      : stage.isSecret || stage.isLegendary
                      ? 'sarat-btn-gold'
                      : 'sarat-btn-primary'
                  }`}
                >
                  {isUnlocked ? (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>
                        {record.completed
                          ? 'العب مجدداً'
                          : stage.isSecret
                          ? 'تشغيل آلة نسيج السراة'
                          : stage.isLegendary
                          ? 'ادخل المهرجان الأسطوري'
                          : 'ابدأ المرحلة'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>مغلقة — أتمم المرحلة {stage.id - 1}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {!stage7Unlocked && (
          <div className="rounded-2xl p-4 border-2 border-dashed border-[#c78b18]/60 bg-[#fff8e6]/60 flex flex-col items-center justify-center text-center gap-2">
            <Trophy className="w-7 h-7 text-[#b87a0c]" />
            <span className="font-display text-base font-bold text-[#6e4706]">
              مرحلة خاصة وسرية مخفية
            </span>
            <p className="text-xs text-[#7d623b]">
              فز بالمرحلة السادسة أو فعّل «تجربة المراحل للعرض التحكيمي» في الأعلى لإظهارها.
            </p>
          </div>
        )}
      </section>

      <div className="flex justify-end pt-2">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="text-xs font-bold text-[#6c5748] hover:text-[#b83227] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط التقدم المحفوظ</span>
          </button>
        ) : (
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="text-[#b83227]">هل تريد مسح جميع النجوم وإعادة القفل؟</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#b83227] text-white cursor-pointer"
            >
              نعم، إعادة الضبط
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg bg-[#e8dcc8] text-[#4d3221] cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
