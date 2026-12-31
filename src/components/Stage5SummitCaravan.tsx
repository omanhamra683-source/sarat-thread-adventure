import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, RotateCcw, Flag } from 'lucide-react';
import { StageResult } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { CaravanSvg } from './GameIcons';

interface Stage5Props {
  onHudUpdate: (score: number, timeLeft: number) => void;
  onComplete: (result: StageResult) => void;
}

const SOUQ_IMAGE = '/src/assets/images/stage_sarat_souq_1798704604971.jpg';
const TRIP_DURATION = 42; // seconds to reach summit market

type ObstacleType = 'rock' | 'slope';

interface RoadObstacle {
  id: number;
  lane: 0 | 1 | 2; // 0 = left, 1 = center, 2 = right
  y: number; // 0 (top) to 100 (bottom)
  type: ObstacleType;
  hit: boolean;
}

export function Stage5SummitCaravan({ onHudUpdate, onComplete }: Stage5Props) {
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [progress, setProgress] = useState(0); // 0..100
  const [integrity, setIntegrity] = useState(3);
  const [score, setScore] = useState(0);
  const [obstacles, setObstacles] = useState<RoadObstacle[]>([]);
  const [fogLevel, setFogLevel] = useState(0);
  const [roadOffset, setRoadOffset] = useState(0);
  const [hitFlash, setHitFlash] = useState(false);
  const [failed, setFailed] = useState(false);

  const simRef = useRef({
    lane: 1 as 0 | 1 | 2,
    elapsed: 0,
    integrity: 3,
    score: 0,
    spawnCd: 1.0,
    nextId: 1,
    obstacles: [] as RoadObstacle[],
    roadOffset: 0,
    fogTimer: 0,
    fogSounded: false,
    finished: false,
    invuln: 0,
    hits: 0,
  });

  const steer = (dir: 'left' | 'right') => {
    soundEngine.unlock();
    const s = simRef.current;
    if (s.finished) return;
    const next =
      dir === 'left'
        ? (Math.max(0, s.lane - 1) as 0 | 1 | 2)
        : (Math.min(2, s.lane + 1) as 0 | 1 | 2);
    if (next !== s.lane) {
      s.lane = next;
      setLane(next);
      soundEngine.playRockJump();
    }
  };

  const selectLane = (target: 0 | 1 | 2) => {
    soundEngine.unlock();
    const s = simRef.current;
    if (s.finished || s.lane === target) return;
    s.lane = target;
    setLane(target);
    soundEngine.playButtonClick();
  };

  const resetStage = () => {
    simRef.current = {
      lane: 1,
      elapsed: 0,
      integrity: 3,
      score: 0,
      spawnCd: 1.0,
      nextId: 1,
      obstacles: [],
      roadOffset: 0,
      fogTimer: 0,
      fogSounded: false,
      finished: false,
      invuln: 0,
      hits: 0,
    };
    setLane(1);
    setProgress(0);
    setIntegrity(3);
    setScore(0);
    setObstacles([]);
    setFogLevel(0);
    setHitFlash(false);
    setFailed(false);
    onHudUpdate(0, TRIP_DURATION);
  };

  useEffect(() => {
    onHudUpdate(0, TRIP_DURATION);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') steer('left');
      if (e.code === 'ArrowRight' || e.code === 'KeyD') steer('right');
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
        s.elapsed = Math.min(TRIP_DURATION, s.elapsed + dt);
        const pct = (s.elapsed / TRIP_DURATION) * 100;
        const speedFactor = 1 + (pct / 100) * 0.45;
        s.roadOffset = (s.roadOffset + dt * 210 * speedFactor) % 80;
        s.score += dt * 25;
        if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);

        // Dense mountain fog waves mid-journey
        const inFogWave = (s.elapsed > 11 && s.elapsed < 18) || (s.elapsed > 27 && s.elapsed < 34);
        const targetFog = inFogWave ? 0.68 : 0;
        s.fogTimer += (targetFog - s.fogTimer) * Math.min(1, dt * 1.8);
        if (inFogWave && !s.fogSounded) {
          s.fogSounded = true;
          soundEngine.playMountainWind(0.8);
        } else if (!inFogWave) {
          s.fogSounded = false;
        }

        // Spawn falling rocks & steep slopes
        s.spawnCd -= dt;
        if (s.spawnCd <= 0 && pct < 92) {
          const lanePick = Math.floor(Math.random() * 3) as 0 | 1 | 2;
          const type: ObstacleType = Math.random() < 0.65 ? 'rock' : 'slope';
          s.obstacles.push({
            id: s.nextId++,
            lane: lanePick,
            y: -14,
            type,
            hit: false,
          });
          // Occasionally spawn a second rock in another lane (always leaving at least 1 lane open!)
          if (pct > 38 && Math.random() < 0.35) {
            const other = ((lanePick + 1 + Math.floor(Math.random() * 2)) % 3) as 0 | 1 | 2;
            s.obstacles.push({
              id: s.nextId++,
              lane: other,
              y: -14,
              type: 'rock',
              hit: false,
            });
          }
          s.spawnCd = Math.max(0.9, 1.55 - (pct / 100) * 0.55);
        }

        // Advance obstacles & detect collision
        const kept: RoadObstacle[] = [];
        for (const obs of s.obstacles) {
          obs.y += dt * (44 * speedFactor);
          if (!obs.hit && obs.lane === s.lane && obs.y >= 68 && obs.y <= 90) {
            obs.hit = true;
            if (s.invuln <= 0) {
              s.integrity -= 1;
              s.hits += 1;
              s.invuln = 1.2;
              s.score = Math.max(0, s.score - 60);
              soundEngine.playRockHit();
              setIntegrity(s.integrity);
              setHitFlash(true);
              window.setTimeout(() => setHitFlash(false), 320);

              if (s.integrity <= 0) {
                s.finished = true;
                setFailed(true);
                return;
              }
            }
          }
          if (obs.y < 116) kept.push(obs);
        }
        s.obstacles = kept;

        // Reached the Summit Market!
        if (s.elapsed >= TRIP_DURATION) {
          s.finished = true;
          const cargoBonus = s.integrity * 150;
          const finalScore = Math.round(s.score) + cargoBonus;
          const stars: 1 | 2 | 3 = s.integrity === 3 ? 3 : s.integrity === 2 ? 2 : 1;
          onHudUpdate(finalScore, 0);
          onComplete({
            stageId: 5,
            score: finalScore,
            stars,
            statsLabel: `وصول القافلة · سلامة ${s.integrity}/3`,
          });
          return;
        }

        setProgress(pct);
        setObstacles([...s.obstacles]);
        setFogLevel(s.fogTimer);
        setRoadOffset(s.roadOffset);

        if (now - hudTick > 160) {
          hudTick = now;
          setScore(Math.round(s.score));
          onHudUpdate(Math.round(s.score), Math.max(0, Math.ceil(TRIP_DURATION - s.elapsed)));
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete, onHudUpdate]);

  const lanePercent = (l: number) => `${18 + l * 32}%`;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
      <div className="sarat-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#352014]">
            المرحلة 5 · قافلة القمة
          </h1>
          <p className="text-xs sm:text-sm text-[#6c5748]">
            تجنّب الصخور المتساقطة والمنحدرات وسط الضباب لتوصيل الصوف بسلام إلى سوق القمة
          </p>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1" aria-label={`سلامة البضاعة: ${integrity} من 3`}>
            {[1, 2, 3].map((n) => (
              <Heart
                key={n}
                className={`w-6 h-6 ${
                  n <= integrity ? 'text-[#b83227] fill-[#b83227]' : 'text-[#d8c8b0]'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#286949] tabular-nums">
            <Flag className="w-4 h-4" />
            <span>{Math.round(progress)}%</span>
          </div>
        </div>
      </div>

      {/* Summit Road Progress Bar */}
      <div className="h-3.5 rounded-full bg-[#e6d7c1] overflow-hidden border border-[#ccb697]">
        <div
          className="h-full bg-[#315c7a] transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Mountain Road Viewport (LTR lanes so Left/Right keys feel natural) */}
      <div
        dir="ltr"
        className={`relative w-full h-[400px] sm:h-[440px] rounded-3xl overflow-hidden border-[3px] border-[#4d3221] shadow-xl select-none touch-none ${
          hitFlash ? 'anim-shake' : ''
        }`}
        style={{
          backgroundImage: `url(${SOUQ_IMAGE})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Mountain cliffs flanking the winding road */}
        <div className="absolute inset-0 bg-[#3a2618]/55" />

        {/* Central 3-Lane Mountain Road */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[92%] max-w-[540px] bg-[#9c8260] border-x-[10px] border-[#664b33] shadow-2xl overflow-hidden">
          {/* Moving dashed stone lane markers */}
          <div
            className="absolute inset-y-0 left-1/3 w-1.5 -translate-x-1/2"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, #fff6e5 0px, #fff6e5 34px, transparent 34px, transparent 74px)',
              backgroundPositionY: `${roadOffset}px`,
              opacity: 0.72,
            }}
          />
          <div
            className="absolute inset-y-0 left-2/3 w-1.5 -translate-x-1/2"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, #fff6e5 0px, #fff6e5 34px, transparent 34px, transparent 74px)',
              backgroundPositionY: `${roadOffset}px`,
              opacity: 0.72,
            }}
          />

          {/* Interactive Lane Click Targets */}
          {[0, 1, 2].map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => selectLane(l as 0 | 1 | 2)}
              className="absolute inset-y-0 cursor-pointer bg-transparent hover:bg-white/5"
              style={{ left: `${l * 33.33}%`, width: '33.33%' }}
              aria-label={`الانتقال إلى المسار ${l + 1}`}
            />
          ))}

          {/* Falling Rocks & Steep Slopes */}
          {obstacles.map((obs) => (
            <div
              key={obs.id}
              className="absolute pointer-events-none"
              style={{
                left: lanePercent(obs.lane),
                top: `${obs.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {obs.type === 'rock' ? (
                <svg viewBox="0 0 80 70" className="w-16 h-14 drop-shadow-lg" aria-hidden="true">
                  <path
                    d="M10 56L18 18 42 6 66 20 72 54 46 66z"
                    fill="#6e6053"
                    stroke="#2b1d14"
                    strokeWidth="4.5"
                    strokeLinejoin="round"
                  />
                  <path d="M22 20L42 10 50 32 18 36z" fill="#9c8c7c" opacity="0.7" />
                </svg>
              ) : (
                <div className="w-24 h-12 rounded-xl bg-[#4d3221] border-[3px] border-[#ffcf54] flex items-center justify-center shadow-lg">
                  <span className="text-[11px] font-extrabold text-[#ffcf54]">منحدر!</span>
                </div>
              )}
            </div>
          ))}

          {/* Caravan Player */}
          <div
            className="absolute pointer-events-none transition-[left] duration-150 ease-out"
            style={{
              left: lanePercent(lane),
              top: '79%',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <CaravanSvg className="w-20 h-24 drop-shadow-xl" />
          </div>
        </div>

        {/* Dense Mountain Fog Bank */}
        {fogLevel > 0.02 && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300 flex items-center justify-center"
            style={{
              background: `linear-gradient(180deg, rgba(242,238,228,${fogLevel}) 0%, rgba(242,238,228,${fogLevel * 0.55}) 55%, rgba(242,238,228,0.08) 100%)`,
            }}
          >
            {fogLevel > 0.35 && (
              <span
                dir="rtl"
                className="bg-[#352014]/75 text-[#fffdf8] text-xs font-bold px-3.5 py-1.5 rounded-full"
              >
                ضباب كثيف على المنحدر!
              </span>
            )}
          </div>
        )}

        {failed && (
          <div
            dir="rtl"
            className="absolute inset-0 z-30 bg-[#2a190f]/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div className="sarat-card rounded-2xl p-6 text-center max-w-sm flex flex-col items-center gap-4">
              <h2 className="font-display text-2xl font-extrabold text-[#b83227]">
                تضررت حمولة القافلة!
              </h2>
              <p className="text-sm text-[#5c4636]">
                وصلت إلى {Math.round(progress)}% من الطريق نحو سوق القمة. أعد المحاولة وتفادَ الصخور والمنحدرات.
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
      </div>

      {/* Steering Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-semibold text-[#6c5748]">
          الأسهم يمين/يسار أو النقر على المسار · النقاط: <strong className="text-[#9d6608] tabular-nums">{score}</strong>
        </span>

        <div className="flex items-center gap-2.5" dir="ltr">
          <button
            type="button"
            onClick={() => steer('left')}
            className="sarat-btn-secondary px-5 h-12 rounded-xl inline-flex items-center gap-1.5 font-extrabold cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>يسار</span>
          </button>
          <button
            type="button"
            onClick={() => steer('right')}
            className="sarat-btn-secondary px-5 h-12 rounded-xl inline-flex items-center gap-1.5 font-extrabold cursor-pointer"
          >
            <span>يمين</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </main>
  );
}
