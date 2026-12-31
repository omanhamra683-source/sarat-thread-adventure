import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { StageResult } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { ShepherdSvg, WoolBallIcon } from './GameIcons';

interface Stage1Props {
  onHudUpdate: (score: number, timeLeft: number) => void;
  onComplete: (result: StageResult) => void;
}

const BG_IMAGE = '/src/assets/images/hero_sarat_mountain_1798704603893.jpg';
const WORLD_WIDTH = 2200;
const GROUND_Y = 0; // height above ground in px
const TARGET_WOOL = 10;
const STAGE_SECONDS = 55;
const SHEPHERD_HALF_W = 24;

interface RockObstacle {
  id: number;
  x: number;
  w: number;
  h: number;
}

interface WoolPickup {
  id: number;
  x: number;
  y: number; // height above ground
  collected: boolean;
}

function createLevelData(): { rocks: RockObstacle[]; wools: WoolPickup[] } {
  const rocks: RockObstacle[] = [
    { id: 1, x: 360, w: 54, h: 42 },
    { id: 2, x: 640, w: 62, h: 48 },
    { id: 3, x: 920, w: 56, h: 44 },
    { id: 4, x: 1180, w: 68, h: 52 },
    { id: 5, x: 1470, w: 58, h: 46 },
    { id: 6, x: 1750, w: 64, h: 50 },
    { id: 7, x: 1990, w: 58, h: 44 },
  ];
  const wools: WoolPickup[] = [
    { id: 1, x: 240, y: 12, collected: false },
    { id: 2, x: 360, y: 86, collected: false },
    { id: 3, x: 510, y: 14, collected: false },
    { id: 4, x: 640, y: 94, collected: false },
    { id: 5, x: 800, y: 16, collected: false },
    { id: 6, x: 920, y: 90, collected: false },
    { id: 7, x: 1180, y: 100, collected: false },
    { id: 8, x: 1350, y: 18, collected: false },
    { id: 9, x: 1620, y: 20, collected: false },
    { id: 10, x: 1880, y: 92, collected: false },
  ];
  return { rocks, wools };
}

export function Stage1JanouzTrail({ onHudUpdate, onComplete }: Stage1Props) {
  const [woolsCollected, setWoolsCollected] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(STAGE_SECONDS);
  const [hits, setHits] = useState(0);
  const [failed, setFailed] = useState(false);

  const [renderState, setRenderState] = useState<{
    px: number;
    py: number;
    facingRight: boolean;
    camX: number;
    stunned: boolean;
    wools: WoolPickup[];
    rocks: RockObstacle[];
  }>(() => {
    const initial = createLevelData();
    return {
      px: 90,
      py: 0,
      facingRight: true,
      camX: 0,
      stunned: false,
      wools: initial.wools,
      rocks: initial.rocks,
    };
  });

  const keysRef = useRef({ left: false, right: false, jump: false });
  const simRef = useRef({
    px: 90,
    py: 0,
    vx: 0,
    vy: 0,
    onGround: true,
    facingRight: true,
    stunTimer: 0,
    invulnTimer: 0,
    score: 0,
    collected: 0,
    hits: 0,
    timeLeft: STAGE_SECONDS,
    finished: false,
    wools: createLevelData().wools,
    rocks: createLevelData().rocks,
  });

  const hudThrottleRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const resetStage = () => {
    const data = createLevelData();
    simRef.current = {
      px: 90,
      py: 0,
      vx: 0,
      vy: 0,
      onGround: true,
      facingRight: true,
      stunTimer: 0,
      invulnTimer: 0,
      score: 0,
      collected: 0,
      hits: 0,
      timeLeft: STAGE_SECONDS,
      finished: false,
      wools: data.wools,
      rocks: data.rocks,
    };
    setWoolsCollected(0);
    setScore(0);
    setTimeLeft(STAGE_SECONDS);
    setHits(0);
    setFailed(false);
    onHudUpdate(0, STAGE_SECONDS);
    setRenderState({
      px: 90,
      py: 0,
      facingRight: true,
      camX: 0,
      stunned: false,
      wools: data.wools,
      rocks: data.rocks,
    });
  };

  useEffect(() => {
    onHudUpdate(0, STAGE_SECONDS);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysRef.current.right = true;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysRef.current.left = true;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        keysRef.current.jump = true;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysRef.current.right = false;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysRef.current.left = false;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        keysRef.current.jump = false;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onHudUpdate]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = simRef.current;

      if (!s.finished) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        if (s.stunTimer > 0) s.stunTimer = Math.max(0, s.stunTimer - dt);
        if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);

        // Movement input (left moves left along screen X, right moves right along screen X)
        const moveSpeed = 290;
        if (s.stunTimer <= 0) {
          if (keysRef.current.right) {
            s.vx = moveSpeed;
            s.facingRight = true;
          } else if (keysRef.current.left) {
            s.vx = -moveSpeed;
            s.facingRight = false;
          } else {
            s.vx *= 0.8;
          }
        } else {
          s.vx *= 0.9;
        }

        // Jump
        if (keysRef.current.jump && s.onGround && s.stunTimer <= 0) {
          s.vy = 560;
          s.onGround = false;
          soundEngine.playRockJump();
        }

        // Gravity & vertical position
        s.py += s.vy * dt;
        s.vy -= 1420 * dt;
        if (s.py <= GROUND_Y) {
          if (!s.onGround && s.vy < -200) {
            soundEngine.playRockLand();
          }
          s.py = GROUND_Y;
          s.vy = 0;
          s.onGround = true;
        }

        // Horizontal movement & clamp
        s.px = Math.max(40, Math.min(WORLD_WIDTH - 60, s.px + s.vx * dt));

        // Rock collisions (player can jump cleanly over rocks!)
        if (s.invulnTimer <= 0) {
          for (const rock of s.rocks) {
            const dx = Math.abs(s.px - rock.x);
            if (dx < rock.w * 0.42 + SHEPHERD_HALF_W * 0.65 && s.py < rock.h - 8) {
              // Gentle bump back
              s.hits += 1;
              s.stunTimer = 0.42;
              s.invulnTimer = 1.1;
              s.vx = s.px < rock.x ? -220 : 220;
              s.vy = 260;
              s.onGround = false;
              s.score = Math.max(0, s.score - 20);
              setHits(s.hits);
              setScore(s.score);
              soundEngine.playRockHit();
              break;
            }
          }
        }

        // Wool pickups
        for (const wool of s.wools) {
          if (wool.collected) continue;
          const dx = Math.abs(s.px - wool.x);
          const dy = Math.abs(s.py + 36 - (wool.y + 18));
          if (dx < 46 && dy < 48) {
            wool.collected = true;
            s.collected += 1;
            s.score += 100;
            soundEngine.playSheepBleat();
            setWoolsCollected(s.collected);
            setScore(s.score);

            if (s.collected >= TARGET_WOOL) {
              s.finished = true;
              const timeBonus = Math.round(s.timeLeft * 10);
              const finalScore = s.score + timeBonus;
              const stars: 1 | 2 | 3 =
                s.timeLeft >= 18 && s.hits <= 1 ? 3 : s.timeLeft >= 8 || s.hits <= 2 ? 2 : 1;
              onHudUpdate(finalScore, s.timeLeft);
              onComplete({
                stageId: 1,
                score: finalScore,
                stars,
                statsLabel: `${s.collected}/10 صوف · ${s.hits} تعثر`,
              });
              return;
            }
          }
        }

        if (s.timeLeft <= 0 && !s.finished) {
          s.finished = true;
          setFailed(true);
          soundEngine.playMountainWind(0.9);
        }

        const viewWidth = containerRef.current?.clientWidth || 900;
        const targetCam = Math.max(
          0,
          Math.min(WORLD_WIDTH - viewWidth, s.px - viewWidth * 0.42)
        );

        setRenderState({
          px: s.px,
          py: s.py,
          facingRight: s.facingRight,
          camX: targetCam,
          stunned: s.invulnTimer > 0 && Math.floor(now / 90) % 2 === 0,
          wools: s.wools,
          rocks: s.rocks,
        });

        if (now - hudThrottleRef.current > 180) {
          hudThrottleRef.current = now;
          setTimeLeft(s.timeLeft);
          onHudUpdate(s.score, s.timeLeft);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete, onHudUpdate]);

  const setDir = (dir: 'left' | 'right', active: boolean) => {
    keysRef.current[dir] = active;
  };

  const triggerJump = () => {
    soundEngine.unlock();
    keysRef.current.jump = true;
    window.setTimeout(() => {
      keysRef.current.jump = false;
    }, 120);
  };

  const progressPct = (woolsCollected / TARGET_WOOL) * 100;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
      {/* Top Info Strip */}
      <div className="sarat-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <WoolBallIcon className="w-11 h-11 shrink-0" />
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#352014]">
              المرحلة 1 · مسار الجنوز
            </h1>
            <p className="text-xs sm:text-sm text-[#6c5748]">
              اجمع 10 كرات صوف أبيض واقفز فوق صخور الجبل قبل نفاد الوقت
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5 text-sm font-extrabold tabular-nums">
          <div className="flex flex-col items-end">
            <span className="text-[11px] text-[#6c5748]">الصوف المجموع</span>
            <span className="text-lg text-[#286949]">{woolsCollected} / {TARGET_WOOL}</span>
          </div>
          <div className="w-28 sm:w-36 h-3 rounded-full bg-[#e6d7c1] overflow-hidden border border-[#ccb697]">
            <div
              className="h-full bg-[#286949] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[11px] text-[#6c5748]">الوقت المتبقي</span>
            <span className={`text-lg ${timeLeft <= 10 ? 'text-[#b83227]' : 'text-[#315c7a]'}`}>
              {Math.ceil(timeLeft)} ث
            </span>
          </div>
        </div>
      </div>

      {/* 2D Side-Scrolling Mountain Game Viewport (forced LTR internally for physics coordinates) */}
      <div
        ref={containerRef}
        dir="ltr"
        className="relative w-full h-[340px] sm:h-[400px] rounded-3xl overflow-hidden border-[3px] border-[#4d3221] shadow-xl bg-[#dce6ea] select-none touch-none"
      >
        {/* Parallax Mountain Background */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${BG_IMAGE})`,
            transform: `translateX(${-(renderState.camX * 0.25) % 400}px) scale(1.25)`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#2b1a0f]/25" />

        {/* World Layer */}
        <div
          className="absolute inset-y-0 left-0"
          style={{
            width: `${WORLD_WIDTH}px`,
            transform: `translateX(${-renderState.camX}px)`,
          }}
        >
          {/* Stone terraced ground path */}
          <div
            className="absolute inset-x-0 bottom-0 h-[76px] border-t-4 border-[#4d3221]"
            style={{
              background:
                'repeating-linear-gradient(90deg, #b8986b 0px, #b8986b 58px, #a38255 58px, #a38255 62px), linear-gradient(180deg, #5d8d4a 0px, #477037 14px, #b8986b 14px)',
            }}
          >
            {/* Top grass ribbon */}
            <div className="absolute inset-x-0 top-0 h-4 bg-[#4e8a43] border-b-2 border-[#36662d]" />
          </div>

          {/* Direction Signposts along trail */}
          {[140, 1060, 1920].map((sx) => (
            <div
              key={sx}
              className="absolute bottom-[76px] flex flex-col items-center"
              style={{ left: `${sx}px` }}
            >
              <div className="w-2.5 h-14 bg-[#633c23] border border-[#352014] rounded-t-sm" />
              <div className="w-8 h-3 -mt-12 bg-[#d99216] border border-[#352014] rounded-sm" />
            </div>
          ))}

          {/* Rock Obstacles */}
          {renderState.rocks.map((rock) => (
            <svg
              key={rock.id}
              viewBox="0 0 80 60"
              className="absolute bottom-[72px]"
              style={{
                left: `${rock.x - rock.w / 2}px`,
                width: `${rock.w}px`,
                height: `${rock.h}px`,
              }}
              aria-hidden="true"
            >
              <path
                d="M6 56L16 20 38 6 62 16 74 56z"
                fill="#8c7d6e"
                stroke="#352014"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path d="M18 22L38 10 46 32 16 40z" fill="#b3a492" opacity="0.65" />
            </svg>
          ))}

          {/* White Wool Ball Pickups */}
          {renderState.wools.map((wool) =>
            wool.collected ? null : (
              <div
                key={wool.id}
                className="absolute anim-float"
                style={{
                  left: `${wool.x - 24}px`,
                  bottom: `${78 + wool.y}px`,
                }}
              >
                <WoolBallIcon className="w-12 h-12 drop-shadow-md" />
              </div>
            )
          )}

          {/* Shepherd Player */}
          <div
            className="absolute"
            style={{
              left: `${renderState.px - 32}px`,
              bottom: `${72 + renderState.py}px`,
              opacity: renderState.stunned ? 0.5 : 1,
            }}
          >
            <ShepherdSvg
              className="w-16 h-20 drop-shadow-md"
              facingRight={renderState.facingRight}
            />
          </div>
        </div>

        {/* Time Out Retry Overlay */}
        {failed && (
          <div
            dir="rtl"
            className="absolute inset-0 bg-[#2a190f]/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div className="sarat-card rounded-2xl p-6 text-center max-w-sm flex flex-col items-center gap-4">
              <h2 className="font-display text-2xl font-extrabold text-[#b83227]">
                انتهى الوقت!
              </h2>
              <p className="text-sm text-[#5c4636]">
                جمعت {woolsCollected} من {TARGET_WOOL} كرات صوف. حاول مرة أخرى مع القفز السريع فوق الصخور.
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

      {/* Touch & Desktop On-Screen Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm font-semibold text-[#6c5748]">
          التحكم: الأسهم أو A/D للحركة · المسافة أو W للقفز · النقاط: <strong className="text-[#9d6608] tabular-nums">{score}</strong>
          {hits > 0 && <span className="text-[#b83227] mr-2">· التعثر: {hits}</span>}
        </p>

        <div className="flex items-center gap-2.5" dir="ltr">
          <button
            type="button"
            onPointerDown={() => setDir('left', true)}
            onPointerUp={() => setDir('left', false)}
            onPointerLeave={() => setDir('left', false)}
            className="sarat-btn-secondary w-14 h-12 rounded-xl inline-flex items-center justify-center cursor-pointer"
            aria-label="تحرك يساراً"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onPointerDown={triggerJump}
            className="sarat-btn-primary px-6 h-12 rounded-xl inline-flex items-center gap-2 font-extrabold cursor-pointer"
            aria-label="اقفز"
          >
            <ArrowUp className="w-5 h-5" />
            <span>اقفز</span>
          </button>
          <button
            type="button"
            onPointerDown={() => setDir('right', true)}
            onPointerUp={() => setDir('right', false)}
            onPointerLeave={() => setDir('right', false)}
            className="sarat-btn-secondary w-14 h-12 rounded-xl inline-flex items-center justify-center cursor-pointer"
            aria-label="تحرك يميناً"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </main>
  );
}
