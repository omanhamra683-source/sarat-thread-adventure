import React, { useEffect, useRef, useState } from 'react';
import { Shield, RotateCcw } from 'lucide-react';
import { StageResult } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { ColdWindIcon, SheepSvg } from './GameIcons';

interface Stage4Props {
  onHudUpdate: (score: number, timeLeft: number) => void;
  onComplete: (result: StageResult) => void;
}

const STAGE_SECONDS = 40;
const PASTURE_NAMES = ['المرعى الشرقي', 'المرعى الأوسط', 'المرعى الغربي'];

interface ActiveWind {
  id: number;
  targetPasture: number;
  progress: number; // 0..1 until strike
}

export function Stage4Pastures({ onHudUpdate, onComplete }: Stage4Props) {
  const [grass, setGrass] = useState<[number, number, number]>([100, 100, 100]);
  const [flockAt, setFlockAt] = useState<number>(1);
  const [timeLeft, setTimeLeft] = useState(STAGE_SECONDS);
  const [score, setScore] = useState(0);
  const [wind, setWind] = useState<ActiveWind | null>(null);
  const [blockedCount, setBlockedCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [failed, setFailed] = useState(false);

  const simRef = useRef({
    grass: [100, 100, 100] as [number, number, number],
    flockAt: 1,
    timeLeft: STAGE_SECONDS,
    score: 0,
    wind: null as ActiveWind | null,
    nextWindIn: 4.5,
    windId: 1,
    blocked: 0,
    missed: 0,
    finished: false,
  });

  const moveFlock = (idx: number) => {
    soundEngine.unlock();
    const s = simRef.current;
    if (s.finished || s.flockAt === idx) return;
    s.flockAt = idx;
    setFlockAt(idx);
    soundEngine.playSheepBleat();
  };

  const deflectWind = () => {
    soundEngine.unlock();
    const s = simRef.current;
    if (s.finished || !s.wind) return;
    s.wind = null;
    s.blocked += 1;
    s.score += 80;
    s.nextWindIn = 4.2 + Math.random() * 2.2;
    setWind(null);
    setBlockedCount(s.blocked);
    setScore(s.score);
    soundEngine.playShieldBlock();
  };

  const resetStage = () => {
    simRef.current = {
      grass: [100, 100, 100],
      flockAt: 1,
      timeLeft: STAGE_SECONDS,
      score: 0,
      wind: null,
      nextWindIn: 4.5,
      windId: 1,
      blocked: 0,
      missed: 0,
      finished: false,
    };
    setGrass([100, 100, 100]);
    setFlockAt(1);
    setTimeLeft(STAGE_SECONDS);
    setScore(0);
    setWind(null);
    setBlockedCount(0);
    setMissedCount(0);
    setFailed(false);
    onHudUpdate(0, STAGE_SECONDS);
  };

  useEffect(() => {
    onHudUpdate(0, STAGE_SECONDS);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Digit1' || e.code === 'ArrowRight') moveFlock(0);
      if (e.code === 'Digit2' || e.code === 'ArrowUp' || e.code === 'ArrowDown') moveFlock(1);
      if (e.code === 'Digit3' || e.code === 'ArrowLeft') moveFlock(2);
      if (e.code === 'Space') {
        e.preventDefault();
        deflectWind();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onHudUpdate]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = simRef.current;

      if (!s.finished) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        s.score += dt * 16;

        // Grazing & regeneration sustainability loop
        const nextGrass: [number, number, number] = [...s.grass] as [number, number, number];
        for (let i = 0; i < 3; i++) {
          if (i === s.flockAt) {
            nextGrass[i] = Math.max(0, nextGrass[i] - 10.5 * dt);
          } else {
            nextGrass[i] = Math.min(100, nextGrass[i] + 6.8 * dt);
          }
        }
        s.grass = nextGrass;

        // Check pasture depletion failure
        if (s.grass.some((g) => g <= 0)) {
          s.finished = true;
          setGrass([...s.grass] as [number, number, number]);
          setFailed(true);
          soundEngine.playMountainWind(0.9);
          return;
        }

        // Cold wind spawning & advancing
        if (!s.wind) {
          s.nextWindIn -= dt;
          if (s.nextWindIn <= 0 && s.timeLeft > 4) {
            s.wind = {
              id: s.windId++,
              targetPasture: s.flockAt,
              progress: 0,
            };
            soundEngine.playMountainWind(0.75);
          }
        } else {
          s.wind = {
            ...s.wind,
            progress: s.wind.progress + dt * 0.3,
          };
          if (s.wind.progress >= 1) {
            // Gust hits!
            const target = s.wind.targetPasture;
            s.grass[target] = Math.max(0, s.grass[target] - 18);
            s.missed += 1;
            s.score = Math.max(0, s.score - 45);
            s.wind = null;
            s.nextWindIn = 4.6;
            setMissedCount(s.missed);
            soundEngine.playRockHit();
          }
        }

        // Victory after 40 seconds of sustainable herding!
        if (s.timeLeft <= 0) {
          s.finished = true;
          const minGrass = Math.min(...s.grass);
          const sustainabilityBonus = Math.round(minGrass * 4);
          const finalScore = Math.round(s.score) + sustainabilityBonus;
          const stars: 1 | 2 | 3 =
            minGrass >= 40 && s.missed === 0 ? 3 : minGrass >= 20 || s.missed <= 1 ? 2 : 1;
          onHudUpdate(finalScore, 0);
          onComplete({
            stageId: 4,
            score: finalScore,
            stars,
            statsLabel: `أقل عشب ${Math.round(minGrass)}% · صَدّ ${s.blocked} رياح`,
          });
          return;
        }

        setGrass([...s.grass] as [number, number, number]);
        setWind(s.wind);

        if (now - hudTick > 160) {
          hudTick = now;
          setTimeLeft(s.timeLeft);
          setScore(Math.round(s.score));
          onHudUpdate(Math.round(s.score), s.timeLeft);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete, onHudUpdate]);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
      <div className="sarat-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#352014]">
            المرحلة 4 · حماية المراعي
          </h1>
          <p className="text-xs sm:text-sm text-[#6c5748]">
            نقّل القطيع بين المراعي الثلاثة كي لا ينفد العشب، وصدّ الرياح الباردة لحماية الأغنام
          </p>
        </div>

        <div className="flex items-center gap-5 text-sm font-extrabold tabular-nums">
          <span className="text-[#286949]">صدّ الرياح: {blockedCount}</span>
          <span className={`${timeLeft <= 10 ? 'text-[#b83227]' : 'text-[#315c7a]'}`}>
            الوقت: {Math.ceil(timeLeft)} ث
          </span>
        </div>
      </div>

      {/* Incoming Cold Wind Alert Bar */}
      <div className="min-h-[84px] flex items-center justify-center">
        {wind ? (
          <button
            type="button"
            onClick={deflectWind}
            className="w-full rounded-2xl bg-[#dceaf3] border-[3px] border-[#315c7a] p-4 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-[#cde1ee] transition-colors anim-spawn shadow-md"
          >
            <div className="flex items-center gap-3">
              <ColdWindIcon className="w-12 h-12 anim-wind shrink-0" />
              <div className="text-right">
                <div className="font-display text-lg font-extrabold text-[#1f445c]">
                  رياح باردة قادمة نحو {PASTURE_NAMES[wind.targetPasture]}!
                </div>
                <div className="text-xs font-bold text-[#315c7a]">
                  انقر هنا أو اضغط المسافة لصدّها فوراً وحماية القطيع (+80)
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="w-28 h-3 rounded-full bg-[#b6d0e2] overflow-hidden">
                <div
                  className="h-full bg-[#b83227] transition-all duration-75"
                  style={{ width: `${Math.min(100, wind.progress * 100)}%` }}
                />
              </div>
              <span className="inline-flex items-center gap-1.5 bg-[#315c7a] text-white text-sm font-extrabold px-4 py-2 rounded-xl">
                <Shield className="w-4 h-4" />
                <span>صدّ الرياح</span>
              </span>
            </div>
          </button>
        ) : (
          <div className="w-full rounded-2xl border-2 border-dashed border-[#d8c8af] bg-[#f8f1e4] px-5 py-4 text-center text-sm font-bold text-[#6c5748]">
            الأجواء هادئة حالياً في مدرجات السراة… راقب كثافة العشب في المراعي الثلاثة.
          </div>
        )}
      </div>

      {/* 3 Terraced Green Pastures */}
      <section className="relative grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((idx) => {
          const level = grass[idx];
          const hasFlock = flockAt === idx;
          const isLow = level < 30;
          const isWindTarget = wind?.targetPasture === idx;

          // Interpolate grass appearance from rich lush green to dry straw earth
          const bgStyle =
            level >= 60
              ? 'linear-gradient(180deg, #8ac067 0%, #569147 100%)'
              : level >= 30
              ? 'linear-gradient(180deg, #b8bf5e 0%, #8b9640 100%)'
              : 'linear-gradient(180deg, #cfa56e 0%, #a87c49 100%)';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => moveFlock(idx)}
              className={`rounded-3xl p-5 border-[3px] flex flex-col justify-between min-h-[250px] text-right transition-transform cursor-pointer shadow-lg ${
                hasFlock
                  ? 'border-[#352014] scale-[1.01] ring-4 ring-[#d99216]/50'
                  : isWindTarget
                  ? 'border-[#315c7a]'
                  : 'border-[#4d3221]/70 hover:scale-[1.01]'
              }`}
              style={{ background: bgStyle }}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div>
                  <span className="font-display text-xl font-extrabold text-[#fffdf8] drop-shadow-sm">
                    {PASTURE_NAMES[idx]}
                  </span>
                  <div className="text-xs font-bold text-[#fffdf8]/90 mt-0.5">
                    {hasFlock ? 'القطيع يرعى هنا' : 'يتجدد العشب الآن…'}
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#2b1d14] bg-[#fffdf8]/90 px-2.5 py-1 rounded-lg tabular-nums">
                  {Math.round(level)}%
                </span>
              </div>

              {/* Sheep Flock */}
              <div className="flex items-center justify-center py-4 min-h-[110px]">
                {hasFlock ? (
                  <div className="flex items-end -space-x-4 space-x-reverse anim-float">
                    <SheepSvg className="w-16 h-14 drop-shadow-md" />
                    <SheepSvg className="w-20 h-16 drop-shadow-md" />
                    <SheepSvg className="w-14 h-12 drop-shadow-md" />
                  </div>
                ) : (
                  <span className="text-sm font-extrabold text-[#fffdf8]/85 bg-[#2a190f]/25 px-4 py-2 rounded-xl">
                    انقر لنقل القطيع هنا
                  </span>
                )}
              </div>

              {/* Grass Sustainability Meter */}
              <div className="w-full space-y-1">
                <div className="flex justify-between text-xs font-extrabold text-[#fffdf8]">
                  <span>كثافة العشب</span>
                  <span>{isLow ? 'تحذير! ينفد' : 'صحي'}</span>
                </div>
                <div className="h-3.5 rounded-full bg-[#2a190f]/40 overflow-hidden border border-[#fffdf8]/40">
                  <div
                    className={`h-full transition-all duration-150 ${
                      isLow ? 'bg-[#b83227]' : level < 60 ? 'bg-[#f1b94c]' : 'bg-[#fffdf8]'
                    }`}
                    style={{ width: `${level}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}

        {failed && (
          <div className="absolute inset-0 z-30 rounded-3xl bg-[#2a190f]/75 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="sarat-card rounded-2xl p-6 text-center max-w-sm flex flex-col items-center gap-4">
              <h2 className="font-display text-2xl font-extrabold text-[#b83227]">
                استُهلك العشب بالكامل!
              </h2>
              <p className="text-sm text-[#5c4636]">
                انقل القطيع مبكراً بين المراعي الثلاثة قبل انخفاض كثافة العشب إلى الصفر.
              </p>
              <button
                type="button"
                onClick={resetStage}
                className="sarat-btn-primary h-11 px-6 rounded-xl inline-flex items-center gap-2 font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between text-xs sm:text-sm font-semibold text-[#6c5748]">
        <span>الاختصارات: مفاتيح 1، 2، 3 لنقل القطيع · المسافة لصدّ الرياح</span>
        <span className="tabular-nums font-bold text-[#9d6608]">النقاط: {score} · أخطاء الرياح: {missedCount}</span>
      </div>
    </main>
  );
}
