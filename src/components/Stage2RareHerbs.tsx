import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { HERB_LIST, HerbKind, StageResult } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { AtamIcon, JuniperIcon, PomegranateIcon, SandstormIcon, ShepherdSvg } from './GameIcons';

interface Stage2Props {
  onHudUpdate: (score: number, timeLeft: number) => void;
  onComplete: (result: StageResult) => void;
}

const ARENA_W = 860;
const ARENA_H = 440;
const STAGE_SECONDS = 60;
const TARGET_PER_HERB = 3;
const TOTAL_TARGET = TARGET_PER_HERB * 3;

interface HerbEntity {
  id: number;
  kind: HerbKind;
  x: number;
  y: number;
  collected: boolean;
}

interface StormEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

interface FogPatch {
  id: number;
  x: number;
  y: number;
  r: number;
  vx: number;
}

function createHerbs(): HerbEntity[] {
  const kinds: HerbKind[] = [
    'juniper', 'juniper', 'juniper',
    'atam', 'atam', 'atam',
    'pomegranate', 'pomegranate', 'pomegranate',
  ];
  // Carefully spread across the mountain valley
  const spots = [
    [130, 100], [420, 88], [720, 120],
    [175, 250], [440, 225], [700, 255],
    [140, 365], [430, 370], [725, 360],
  ];
  return kinds.map((kind, i) => ({
    id: i + 1,
    kind,
    x: spots[i][0] + (Math.random() * 44 - 22),
    y: spots[i][1] + (Math.random() * 34 - 17),
    collected: false,
  }));
}

function createStorms(): StormEntity[] {
  return [
    { id: 1, x: 260, y: 150, vx: 98, vy: 58, radius: 42 },
    { id: 2, x: 600, y: 310, vx: -110, vy: -64, radius: 44 },
    { id: 3, x: 420, y: 110, vx: -85, vy: 82, radius: 38 },
  ];
}

function createFog(): FogPatch[] {
  return [
    { id: 1, x: 180, y: 140, r: 135, vx: 18 },
    { id: 2, x: 520, y: 190, r: 150, vx: -14 },
    { id: 3, x: 350, y: 330, r: 145, vx: 22 },
    { id: 4, x: 700, y: 290, r: 135, vx: -20 },
  ];
}

export function Stage2RareHerbs({ onHudUpdate, onComplete }: Stage2Props) {
  const [counts, setCounts] = useState<Record<HerbKind, number>>({
    juniper: 0,
    atam: 0,
    pomegranate: 0,
  });
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(STAGE_SECONDS);
  const [slowed, setSlowed] = useState(false);
  const [failed, setFailed] = useState(false);

  const [viewState, setViewState] = useState(() => ({
    px: ARENA_W / 2,
    py: ARENA_H / 2,
    facingRight: true,
    herbs: createHerbs(),
    storms: createStorms(),
    fog: createFog(),
  }));

  const keysRef = useRef({ up: false, down: false, left: false, right: false });
  const pointerTargetRef = useRef<{ x: number; y: number } | null>(null);
  const arenaRef = useRef<HTMLDivElement>(null);

  const simRef = useRef({
    px: ARENA_W / 2,
    py: ARENA_H / 2,
    facingRight: true,
    slowTimer: 0,
    stormHits: 0,
    windSoundCd: 0,
    score: 0,
    timeLeft: STAGE_SECONDS,
    finished: false,
    counts: { juniper: 0, atam: 0, pomegranate: 0 } as Record<HerbKind, number>,
    herbs: createHerbs(),
    storms: createStorms(),
    fog: createFog(),
  });

  const resetStage = () => {
    const herbs = createHerbs();
    const storms = createStorms();
    const fog = createFog();
    simRef.current = {
      px: ARENA_W / 2,
      py: ARENA_H / 2,
      facingRight: true,
      slowTimer: 0,
      stormHits: 0,
      windSoundCd: 0,
      score: 0,
      timeLeft: STAGE_SECONDS,
      finished: false,
      counts: { juniper: 0, atam: 0, pomegranate: 0 },
      herbs,
      storms,
      fog,
    };
    pointerTargetRef.current = null;
    setCounts({ juniper: 0, atam: 0, pomegranate: 0 });
    setScore(0);
    setTimeLeft(STAGE_SECONDS);
    setSlowed(false);
    setFailed(false);
    onHudUpdate(0, STAGE_SECONDS);
    setViewState({
      px: ARENA_W / 2,
      py: ARENA_H / 2,
      facingRight: true,
      herbs,
      storms,
      fog,
    });
  };

  useEffect(() => {
    onHudUpdate(0, STAGE_SECONDS);
    const down = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keysRef.current.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keysRef.current.down = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysRef.current.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysRef.current.right = true;
      pointerTargetRef.current = null;
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keysRef.current.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keysRef.current.down = false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [onHudUpdate]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = simRef.current;

      if (!s.finished) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        if (s.slowTimer > 0) s.slowTimer = Math.max(0, s.slowTimer - dt);
        if (s.windSoundCd > 0) s.windSoundCd = Math.max(0, s.windSoundCd - dt);

        const speed = s.slowTimer > 0 ? 115 : 255;
        let dx = 0;
        let dy = 0;

        if (keysRef.current.left) dx -= 1;
        if (keysRef.current.right) dx += 1;
        if (keysRef.current.up) dy -= 1;
        if (keysRef.current.down) dy += 1;

        if (dx === 0 && dy === 0 && pointerTargetRef.current) {
          const tx = pointerTargetRef.current.x - s.px;
          const ty = pointerTargetRef.current.y - s.py;
          const dist = Math.hypot(tx, ty);
          if (dist > 10) {
            dx = tx / dist;
            dy = ty / dist;
          } else {
            pointerTargetRef.current = null;
          }
        } else if (dx !== 0 || dy !== 0) {
          const mag = Math.hypot(dx, dy);
          dx /= mag;
          dy /= mag;
        }

        if (dx > 0.1) s.facingRight = true;
        if (dx < -0.1) s.facingRight = false;

        s.px = Math.max(36, Math.min(ARENA_W - 36, s.px + dx * speed * dt));
        s.py = Math.max(40, Math.min(ARENA_H - 40, s.py + dy * speed * dt));

        // Update drifting sandstorms
        for (const st of s.storms) {
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          if (st.x < 50 || st.x > ARENA_W - 50) st.vx *= -1;
          if (st.y < 50 || st.y > ARENA_H - 50) st.vy *= -1;

          const hitDist = Math.hypot(s.px - st.x, s.py - st.y);
          if (hitDist < st.radius + 20) {
            if (s.slowTimer <= 0.2) {
              s.stormHits += 1;
              s.score = Math.max(0, s.score - 25);
              setScore(s.score);
            }
            s.slowTimer = 2.4;
            if (s.windSoundCd <= 0) {
              s.windSoundCd = 1.4;
              soundEngine.playMountainWind(0.85);
            }
          }
        }

        // Intermittent drifting fog
        for (const f of s.fog) {
          f.x += f.vx * dt;
          if (f.x < -80) f.x = ARENA_W + 80;
          if (f.x > ARENA_W + 80) f.x = -80;
        }

        // Collect herbs
        for (const h of s.herbs) {
          if (h.collected) continue;
          if (Math.hypot(s.px - h.x, s.py - h.y) < 44) {
            h.collected = true;
            s.counts[h.kind] += 1;
            s.score += 110;
            soundEngine.playHerbCollect();
            setCounts({ ...s.counts });
            setScore(s.score);

            const total = s.counts.juniper + s.counts.atam + s.counts.pomegranate;
            if (total >= TOTAL_TARGET) {
              s.finished = true;
              const finalScore = s.score + Math.round(s.timeLeft * 8);
              const stars: 1 | 2 | 3 =
                s.stormHits <= 1 && s.timeLeft >= 18 ? 3 : s.stormHits <= 3 ? 2 : 1;
              onHudUpdate(finalScore, s.timeLeft);
              onComplete({
                stageId: 2,
                score: finalScore,
                stars,
                statsLabel: `${total}/9 أعشاب · ${s.stormHits} عاصفة`,
              });
              return;
            }
          }
        }

        if (s.timeLeft <= 0) {
          s.finished = true;
          setFailed(true);
          soundEngine.playMountainWind(0.95);
        }

        setSlowed(s.slowTimer > 0);
        setViewState({
          px: s.px,
          py: s.py,
          facingRight: s.facingRight,
          herbs: s.herbs,
          storms: s.storms,
          fog: s.fog,
        });

        if (now - hudTick > 180) {
          hudTick = now;
          setTimeLeft(s.timeLeft);
          onHudUpdate(s.score, s.timeLeft);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete, onHudUpdate]);

  const handleArenaPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    soundEngine.unlock();
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * ARENA_W;
    const y = ((e.clientY - rect.top) / rect.height) * ARENA_H;
    pointerTargetRef.current = { x, y };
  };

  const renderHerbIcon = (kind: HerbKind) => {
    if (kind === 'juniper') return <JuniperIcon className="w-11 h-11 drop-shadow-md" />;
    if (kind === 'atam') return <AtamIcon className="w-11 h-11 drop-shadow-md" />;
    return <PomegranateIcon className="w-11 h-11 drop-shadow-md" />;
  };

  const totalCollected = counts.juniper + counts.atam + counts.pomegranate;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
      <div className="sarat-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#352014]">
            المرحلة 2 · وادي الأعشاب النادرة
          </h1>
          <p className="text-xs sm:text-sm text-[#6c5748]">
            ابحث وسط الضباب عن العلعلان والعتم والرمان، وتجنّب العواصف الرملية المبطئة
          </p>
        </div>

        {/* Clean herb counters */}
        <div className="flex flex-wrap items-center gap-4 text-sm font-extrabold tabular-nums">
          {(['juniper', 'atam', 'pomegranate'] as HerbKind[]).map((k) => (
            <div key={k} className="flex items-center gap-1.5" style={{ color: HERB_LIST[k].color }}>
              {k === 'juniper' && <JuniperIcon className="w-7 h-7" />}
              {k === 'atam' && <AtamIcon className="w-7 h-7" />}
              {k === 'pomegranate' && <PomegranateIcon className="w-7 h-7" />}
              <span>{HERB_LIST[k].name}: {counts[k]}/{TARGET_PER_HERB}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scenic Foggy Valley Map */}
      <div
        ref={arenaRef}
        onPointerDown={handleArenaPointer}
        onPointerMove={(e) => {
          if (e.buttons === 1) handleArenaPointer(e);
        }}
        dir="ltr"
        className="relative w-full aspect-[860/440] rounded-3xl overflow-hidden border-[3px] border-[#4d3221] shadow-xl cursor-crosshair select-none touch-none"
        style={{
          background:
            'radial-gradient(circle at 22% 28%, #8bb067 0%, #5e8748 45%, #4a6c39 100%)',
        }}
      >
        {/* Subtle stone terrace contour rings */}
        <svg viewBox={`0 0 ${ARENA_W} ${ARENA_H}`} className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" aria-hidden="true">
          <path d="M0 130 Q220 90 450 140 T860 110" fill="none" stroke="#e8dec7" strokeWidth="6" />
          <path d="M0 265 Q260 220 510 280 T860 240" fill="none" stroke="#e8dec7" strokeWidth="6" />
          <path d="M0 375 Q240 340 520 390 T860 365" fill="none" stroke="#e8dec7" strokeWidth="6" />
          <circle cx="95" cy="60" r="18" fill="#8f8375" />
          <circle cx="780" cy="70" r="22" fill="#8f8375" />
          <circle cx="290" cy="400" r="16" fill="#8f8375" />
        </svg>

        {/* Rare Herbs */}
        {viewState.herbs.map((h) =>
          h.collected ? null : (
            <div
              key={h.id}
              className="absolute anim-float pointer-events-none"
              style={{
                left: `${(h.x / ARENA_W) * 100}%`,
                top: `${(h.y / ARENA_H) * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {renderHerbIcon(h.kind)}
            </div>
          )
        )}

        {/* Shepherd Player */}
        <div
          className="absolute pointer-events-none z-10"
          style={{
            left: `${(viewState.px / ARENA_W) * 100}%`,
            top: `${(viewState.py / ARENA_H) * 100}%`,
            transform: 'translate(-50%, -55%)',
          }}
        >
          <ShepherdSvg
            className="w-12 h-16 sm:w-14 sm:h-18 drop-shadow-lg"
            facingRight={viewState.facingRight}
          />
          {slowed && (
            <div className="text-[11px] font-extrabold text-[#fffdf8] bg-[#8f5d24] px-2 py-0.5 rounded-md text-center whitespace-nowrap -mt-1">
              بطء!
            </div>
          )}
        </div>

        {/* Sandstorms */}
        {viewState.storms.map((st) => (
          <div
            key={st.id}
            className="absolute pointer-events-none z-20 anim-wind"
            style={{
              left: `${(st.x / ARENA_W) * 100}%`,
              top: `${(st.y / ARENA_H) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <SandstormIcon className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md" />
          </div>
        ))}

        {/* Drifting Intermittent Fog Patches */}
        <div className="absolute inset-0 pointer-events-none z-30">
          {viewState.fog.map((f) => (
            <div
              key={f.id}
              className="absolute rounded-full"
              style={{
                left: `${(f.x / ARENA_W) * 100}%`,
                top: `${(f.y / ARENA_H) * 100}%`,
                width: `${(f.r * 2.1 / ARENA_W) * 100}%`,
                height: `${(f.r * 2.1 / ARENA_H) * 100}%`,
                transform: 'translate(-50%, -50%)',
                background: 'radial-gradient(circle, rgba(246,242,232,0.82) 0%, rgba(246,242,232,0.45) 55%, rgba(246,242,232,0) 80%)',
              }}
            />
          ))}
        </div>

        {/* Subtle visibility halo around player so fog stays fair & readable */}
        <div
          className="absolute inset-0 pointer-events-none z-30"
          style={{
            background: `radial-gradient(circle 125px at ${(viewState.px / ARENA_W) * 100}% ${(viewState.py / ARENA_H) * 100}%, rgba(246,242,232,0) 0%, rgba(235,230,218,0.28) 100%)`,
          }}
        />

        {failed && (
          <div
            dir="rtl"
            className="absolute inset-0 z-40 bg-[#2a190f]/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div className="sarat-card rounded-2xl p-6 text-center max-w-sm flex flex-col items-center gap-4">
              <h2 className="font-display text-2xl font-extrabold text-[#b83227]">
                تلاشى ضوء الوادي!
              </h2>
              <p className="text-sm text-[#5c4636]">
                جمعت {totalCollected} من {TOTAL_TARGET} أعشاب نادرة. أعد المحاولة وتفادَ العواصف الرملية.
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

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-[#6c5748]">
        <span>تحرك بالأسهم / WASD أو بالنقر والسحب داخل الوادي</span>
        <span className="tabular-nums font-bold text-[#315c7a]">
          الوقت: {Math.ceil(timeLeft)} ث · النقاط: {score}
        </span>
      </div>
    </main>
  );
}
