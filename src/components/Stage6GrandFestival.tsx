import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, RotateCcw, Flame, Moon } from 'lucide-react';
import { StageResult } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import {
  AtamIcon,
  CaravanSvg,
  GoldenWoolBallIcon,
  HandSpindleSvg,
  JuniperIcon,
  PomegranateIcon,
  SnowstormIcon,
} from './GameIcons';

interface Stage6Props {
  onHudUpdate: (score: number, timeLeft: number) => void;
  onComplete: (result: StageResult) => void;
}

type SubPhase = 'GATHER' | 'SPINDLE' | 'NIGHT_RACE';

const GATHER_SECONDS = 25;
const GATHER_TARGET = 15;
const SPINDLE_TARGET = 25;
const RACE_SECONDS = 28;
const BG_IMAGE = '/src/assets/images/hero_sarat_mountain_1798704603893.jpg';
const SOUQ_IMAGE = '/src/assets/images/stage_sarat_souq_1798704604971.jpg';

type MovingItemKind = 'gold_wool' | 'juniper' | 'atam' | 'pomegranate' | 'snow' | 'rock';

interface MovingItem {
  id: number;
  kind: MovingItemKind;
  x: number; // %
  y: number; // %
  vx: number;
  vy: number;
}

interface NightObstacle {
  id: number;
  lane: 0 | 1 | 2;
  y: number;
  hit: boolean;
}

export function Stage6GrandFestival({ onHudUpdate, onComplete }: Stage6Props) {
  const [subPhase, setSubPhase] = useState<SubPhase>('GATHER');
  const [totalScore, setTotalScore] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);

  // --- Sub-phase 1: Fast Gather State ---
  const [gatherCount, setGatherCount] = useState(0);
  const [gatherTime, setGatherTime] = useState(GATHER_SECONDS);
  const [gatherItems, setGatherItems] = useState<MovingItem[]>([]);
  const [gatherShake, setGatherShake] = useState(false);

  // --- Sub-phase 2: Hyper Spindle State ---
  const [spindleSpeed, setSpindleSpeed] = useState(45);
  const [greenStart, setGreenStart] = useState(34);
  const [spindleElapsed, setSpindleElapsed] = useState(0);
  const [spindleLives, setSpindleLives] = useState(3);
  const [spindleTension, setSpindleTension] = useState(0);
  const [spindleRot, setSpindleRot] = useState(0);
  const [spindleNotice, setSpindleNotice] = useState('');

  // --- Sub-phase 3: Night Delivery Race State ---
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [raceElapsed, setRaceElapsed] = useState(0);
  const [raceLives, setRaceLives] = useState(3);
  const [nightObs, setNightObs] = useState<NightObstacle[]>([]);
  const [roadOffset, setRoadOffset] = useState(0);
  const [raceFlash, setRaceFlash] = useState(false);

  const scoreRef = useRef(0);
  const nextIdRef = useRef(1);

  const gatherRef = useRef({
    count: 0,
    timeLeft: GATHER_SECONDS,
    items: [] as MovingItem[],
    spawnCd: 0.1,
    active: true,
  });

  const spindleRef = useRef({
    speed: 45,
    greenStart: 34,
    greenDir: 1,
    greenWidth: 28,
    elapsed: 0,
    lives: 3,
    tension: 0,
    rot: 0,
    started: false,
    active: false,
  });

  const raceRef = useRef({
    lane: 1 as 0 | 1 | 2,
    elapsed: 0,
    lives: 3,
    obs: [] as NightObstacle[],
    spawnCd: 0.9,
    roadOffset: 0,
    invuln: 0,
    active: false,
  });

  const spawnGatherBatch = useCallback((initial = false) => {
    const g = gatherRef.current;
    const goods: MovingItemKind[] = ['gold_wool', 'gold_wool', 'juniper', 'atam', 'pomegranate'];
    const hazards: MovingItemKind[] = ['snow', 'rock'];
    const countToAdd = initial ? 9 : 1;

    for (let i = 0; i < countToAdd; i++) {
      const isHazard = initial ? i >= 6 : Math.random() < 0.34;
      const kind = isHazard
        ? hazards[Math.floor(Math.random() * hazards.length)]
        : goods[Math.floor(Math.random() * goods.length)];
      const isFallingRock = kind === 'rock';

      g.items.push({
        id: nextIdRef.current++,
        kind,
        x: 10 + Math.random() * 80,
        y: isFallingRock ? -8 : 14 + Math.random() * 72,
        vx: isFallingRock ? (Math.random() * 14 - 7) : (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 20),
        vy: isFallingRock ? 34 + Math.random() * 20 : (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 16),
      });
    }
  }, []);

  const resetAll = () => {
    scoreRef.current = 0;
    setTotalScore(0);
    setFailed(null);
    setSubPhase('GATHER');

    gatherRef.current = {
      count: 0,
      timeLeft: GATHER_SECONDS,
      items: [],
      spawnCd: 0.2,
      active: true,
    };
    spawnGatherBatch(true);
    setGatherCount(0);
    setGatherTime(GATHER_SECONDS);
    setGatherItems([...gatherRef.current.items]);

    spindleRef.current = {
      speed: 45,
      greenStart: 34,
      greenDir: 1,
      greenWidth: 28,
      elapsed: 0,
      lives: 3,
      tension: 0,
      rot: 0,
      started: false,
      active: false,
    };
    setSpindleSpeed(45);
    setGreenStart(34);
    setSpindleElapsed(0);
    setSpindleLives(3);
    setSpindleTension(0);
    setSpindleNotice('');

    raceRef.current = {
      lane: 1,
      elapsed: 0,
      lives: 3,
      obs: [],
      spawnCd: 0.9,
      roadOffset: 0,
      invuln: 0,
      active: false,
    };
    setLane(1);
    setRaceElapsed(0);
    setRaceLives(3);
    setNightObs([]);
    onHudUpdate(0, GATHER_SECONDS);
  };

  // Init Stage 6 gather items once
  useEffect(() => {
    spawnGatherBatch(true);
    setGatherItems([...gatherRef.current.items]);
    onHudUpdate(0, GATHER_SECONDS);
  }, [onHudUpdate, spawnGatherBatch]);

  // Sub-phase 1: Fast Gather Loop
  useEffect(() => {
    if (subPhase !== 'GATHER' || failed) return;
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const g = gatherRef.current;
      if (!g.active) return;

      g.timeLeft = Math.max(0, g.timeLeft - dt);
      g.spawnCd -= dt;
      if (g.spawnCd <= 0 && g.items.length < 13) {
        spawnGatherBatch(false);
        g.spawnCd = 0.55;
      }

      const next: MovingItem[] = [];
      for (const item of g.items) {
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        if (item.kind === 'rock') {
          if (item.y > 110) continue;
        } else {
          if (item.x < 7 || item.x > 93) item.vx *= -1;
          if (item.y < 10 || item.y > 90) item.vy *= -1;
        }
        next.push(item);
      }
      g.items = next;
      setGatherItems([...next]);

      if (g.timeLeft <= 0) {
        g.active = false;
        soundEngine.playMountainWind(0.95);
        setFailed('انتهى وقت الجمع السريع قبل الوصول إلى 15 وحدة! حاول مجدداً بسرعة أكبر.');
        return;
      }

      if (now - hudTick > 140) {
        hudTick = now;
        setGatherTime(g.timeLeft);
        onHudUpdate(scoreRef.current, g.timeLeft);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [failed, onHudUpdate, spawnGatherBatch, subPhase]);

  const handleGatherClick = (item: MovingItem) => {
    soundEngine.unlock();
    const g = gatherRef.current;
    if (!g.active || failed) return;

    g.items = g.items.filter((x) => x.id !== item.id);
    setGatherItems([...g.items]);

    if (item.kind === 'snow' || item.kind === 'rock') {
      // Deduct 2 points AND 2 seconds as requested
      scoreRef.current = Math.max(0, scoreRef.current - 2);
      g.timeLeft = Math.max(0, g.timeLeft - 2);
      setTotalScore(scoreRef.current);
      setGatherTime(g.timeLeft);
      setGatherShake(true);
      window.setTimeout(() => setGatherShake(false), 260);
      if (item.kind === 'snow') soundEngine.playSnowHit();
      else soundEngine.playRockHit();
      return;
    }

    g.count += 1;
    scoreRef.current += item.kind === 'gold_wool' ? 50 : 35;
    setGatherCount(g.count);
    setTotalScore(scoreRef.current);
    if (item.kind === 'gold_wool') soundEngine.playGoldPickup();
    else soundEngine.playHerbCollect();

    if (g.count >= GATHER_TARGET) {
      g.active = false;
      scoreRef.current += Math.round(g.timeLeft * 15);
      setTotalScore(scoreRef.current);
      soundEngine.playStageVictory();

      // Immediately enter Sub-phase 2: Hyper Spindle
      spindleRef.current.active = true;
      setSubPhase('SPINDLE');
    }
  };

  // Sub-phase 2: Hyper Spindle Controls
  const spinSpindle = useCallback(() => {
    soundEngine.unlock();
    const s = spindleRef.current;
    if (!s.active || failed) return;
    s.started = true;
    s.speed = Math.min(100, s.speed + 16);
    soundEngine.playSpindleSpin(s.speed / 100);
  }, [failed]);

  useEffect(() => {
    if (subPhase !== 'SPINDLE' || failed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        spinSpindle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [failed, spinSpindle, subPhase]);

  useEffect(() => {
    if (subPhase !== 'SPINDLE' || failed) return;
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = spindleRef.current;
      if (!s.active) return;

      // Oscillate the green zone left and right at high speed!
      s.greenStart += s.greenDir * 28 * dt;
      if (s.greenStart >= 100 - s.greenWidth - 6) {
        s.greenStart = 100 - s.greenWidth - 6;
        s.greenDir = -1;
      } else if (s.greenStart <= 6) {
        s.greenStart = 6;
        s.greenDir = 1;
      }

      const drag = s.started ? 25 : 0;
      s.speed = Math.max(0, s.speed - drag * dt);
      s.rot += (s.speed * 10 + 25) * dt;
      if (s.started && s.speed > 6) soundEngine.playSpindleSpin(s.speed / 100);

      const inGreen = s.speed >= s.greenStart && s.speed <= s.greenStart + s.greenWidth;
      if (inGreen) {
        s.elapsed = Math.min(SPINDLE_TARGET, s.elapsed + dt);
        s.tension = Math.max(0, s.tension - 24 * dt);
        scoreRef.current += Math.round(dt * 35);
      } else if (s.started) {
        // Outside moving green zone increases tension gently (faster if overspeeding)
        const rate = s.speed > s.greenStart + s.greenWidth ? 26 : 14;
        s.tension = Math.min(100, s.tension + rate * dt);
        if (s.tension >= 100) {
          s.tension = 0;
          s.lives -= 1;
          s.elapsed = Math.max(0, s.elapsed - 3);
          s.speed = s.greenStart + s.greenWidth / 2;
          soundEngine.playThreadSnap();
          setSpindleNotice('انقطع الخيط! تابع حركة المنطقة الخضراء.');
          window.setTimeout(() => setSpindleNotice(''), 1800);
          if (s.lives <= 0) {
            s.active = false;
            setFailed('انقطع خيط المغزل 3 مرات! حافظ على وتيرة نقرك مع حركة المنطقة الخضراء.');
            return;
          }
        }
      }

      if (s.elapsed >= SPINDLE_TARGET) {
        s.active = false;
        scoreRef.current += s.lives * 150;
        setTotalScore(scoreRef.current);
        soundEngine.playStageVictory();

        // Immediately enter Sub-phase 3: Night Delivery Race!
        raceRef.current.active = true;
        setSubPhase('NIGHT_RACE');
        return;
      }

      setSpindleSpeed(s.speed);
      setGreenStart(s.greenStart);
      setSpindleElapsed(s.elapsed);
      setSpindleLives(s.lives);
      setSpindleTension(s.tension);
      setSpindleRot(s.rot);

      if (now - hudTick > 150) {
        hudTick = now;
        setTotalScore(scoreRef.current);
        onHudUpdate(scoreRef.current, Math.max(0, Math.ceil(SPINDLE_TARGET - s.elapsed)));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [failed, onHudUpdate, subPhase]);

  // Sub-phase 3: Night Delivery Race
  const steerRace = useCallback((dir: 'left' | 'right') => {
    soundEngine.unlock();
    const r = raceRef.current;
    if (!r.active || failed) return;
    const next =
      dir === 'left'
        ? (Math.max(0, r.lane - 1) as 0 | 1 | 2)
        : (Math.min(2, r.lane + 1) as 0 | 1 | 2);
    if (next !== r.lane) {
      r.lane = next;
      setLane(next);
      soundEngine.playRockJump();
    }
  }, [failed]);

  useEffect(() => {
    if (subPhase !== 'NIGHT_RACE' || failed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') steerRace('left');
      if (e.code === 'ArrowRight' || e.code === 'KeyD') steerRace('right');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [failed, steerRace, subPhase]);

  useEffect(() => {
    if (subPhase !== 'NIGHT_RACE' || failed) return;
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const r = raceRef.current;
      if (!r.active) return;

      r.elapsed = Math.min(RACE_SECONDS, r.elapsed + dt);
      const pct = (r.elapsed / RACE_SECONDS) * 100;
      const speedFactor = 1.2 + (pct / 100) * 0.5;
      r.roadOffset = (r.roadOffset + dt * 250 * speedFactor) % 80;
      if (r.invuln > 0) r.invuln = Math.max(0, r.invuln - dt);

      r.spawnCd -= dt;
      if (r.spawnCd <= 0 && pct < 92) {
        const lanePick = Math.floor(Math.random() * 3) as 0 | 1 | 2;
        r.obs.push({ id: nextIdRef.current++, lane: lanePick, y: -12, hit: false });
        if (Math.random() < 0.42) {
          const second = ((lanePick + 1 + Math.floor(Math.random() * 2)) % 3) as 0 | 1 | 2;
          r.obs.push({ id: nextIdRef.current++, lane: second, y: -12, hit: false });
        }
        r.spawnCd = Math.max(0.75, 1.25 - (pct / 100) * 0.4);
      }

      const kept: NightObstacle[] = [];
      for (const o of r.obs) {
        o.y += dt * (46 * speedFactor);
        if (!o.hit && o.lane === r.lane && o.y >= 68 && o.y <= 90) {
          o.hit = true;
          if (r.invuln <= 0) {
            r.lives -= 1;
            r.invuln = 1.1;
            soundEngine.playRockHit();
            setRaceLives(r.lives);
            setRaceFlash(true);
            window.setTimeout(() => setRaceFlash(false), 280);
            if (r.lives <= 0) {
              r.active = false;
              setFailed('تحطمت عربتك في ظلام المنحدر! راقب ضوء الفانوس وتفادَ الصخور مبكراً.');
              return;
            }
          }
        }
        if (o.y < 115) kept.push(o);
      }
      r.obs = kept;

      if (r.elapsed >= RACE_SECONDS) {
        r.active = false;
        const finalScore = scoreRef.current + r.lives * 250 + 500;
        const stars: 1 | 2 | 3 =
          r.lives === 3 && spindleRef.current.lives >= 2 ? 3 : r.lives >= 2 ? 2 : 1;
        onHudUpdate(finalScore, 0);
        onComplete({
          stageId: 6,
          score: finalScore,
          stars,
          statsLabel: 'أسطورة المهرجان الكبير',
        });
        return;
      }

      setRaceElapsed(r.elapsed);
      setNightObs([...r.obs]);
      setRoadOffset(r.roadOffset);

      if (now - hudTick > 150) {
        hudTick = now;
        onHudUpdate(scoreRef.current, Math.max(0, Math.ceil(RACE_SECONDS - r.elapsed)));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [failed, onComplete, onHudUpdate, subPhase]);

  const lanePercent = (l: number) => `${18 + l * 32}%`;
  const caravanXPercent = 50 + (lane - 1) * 20;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
      {/* Phase Progress Header */}
      <div className="sarat-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 border-[#c78b18]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#d99216] text-white flex items-center justify-center shrink-0">
            {subPhase === 'NIGHT_RACE' ? <Moon className="w-6 h-6" /> : <Flame className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#352014]">
              المرحلة 6 · مهرجان السراة الكبير
            </h1>
            <p className="text-xs sm:text-sm text-[#6c5748] font-bold">
              {subPhase === 'GATHER' && 'التحدي 1 من 3: جمع مضاعف وسريع (15 كرة صوف ذهبية وأعشاب)'}
              {subPhase === 'SPINDLE' && 'التحدي 2 من 3: تحدي المغزل المضاعف (منطقة خضراء متحركة!)'}
              {subPhase === 'NIGHT_RACE' && 'التحدي 3 من 3: سباق التوصيل الليلي بإضاءة دائرية'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-extrabold">
          {(['GATHER', 'SPINDLE', 'NIGHT_RACE'] as SubPhase[]).map((p, i) => (
            <span
              key={p}
              className={`px-2.5 py-1 rounded-lg ${
                subPhase === p
                  ? 'bg-[#b83227] text-white'
                  : (['GATHER', 'SPINDLE', 'NIGHT_RACE'].indexOf(subPhase) > i)
                  ? 'bg-[#286949] text-white'
                  : 'bg-[#ede3d2] text-[#6c5748]'
              }`}
            >
              {i + 1}/3
            </span>
          ))}
        </div>
      </div>

      {/* === SUB-PHASE 1: FAST GATHER === */}
      {subPhase === 'GATHER' && (
        <section
          className={`relative w-full h-[400px] sm:h-[440px] rounded-3xl overflow-hidden border-[3px] border-[#b87a0c] shadow-xl select-none ${
            gatherShake ? 'anim-shake' : ''
          }`}
          style={{
            backgroundImage: `url(${BG_IMAGE})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-[#2a190f]/35" />

          {/* Top overlay stats */}
          <div className="relative z-20 flex items-center justify-between px-5 py-3 bg-[#2a190f]/70 text-[#fffdf8] text-sm font-extrabold tabular-nums">
            <span>المجموع: <strong className="text-[#ffcf54]">{gatherCount} / {GATHER_TARGET}</strong></span>
            <span className={gatherTime <= 7 ? 'text-[#ff7d70]' : 'text-[#fffdf8]'}>
              الوقت: {gatherTime.toFixed(1)} ث
            </span>
            <span>النقاط: {totalScore}</span>
          </div>

          {/* Moving items & hazards */}
          <div className="relative w-full h-[350px] sm:h-[390px]">
            {gatherItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGatherClick(item)}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute p-1 rounded-full cursor-pointer transition-transform active:scale-75 hover:scale-110"
                aria-label={item.kind}
              >
                {item.kind === 'gold_wool' && <GoldenWoolBallIcon className="w-12 h-12 sm:w-14 sm:h-14 drop-shadow-lg" />}
                {item.kind === 'juniper' && <JuniperIcon className="w-11 h-11 drop-shadow-lg" />}
                {item.kind === 'atam' && <AtamIcon className="w-11 h-11 drop-shadow-lg" />}
                {item.kind === 'pomegranate' && <PomegranateIcon className="w-11 h-11 drop-shadow-lg" />}
                {item.kind === 'snow' && <SnowstormIcon className="w-12 h-12 sm:w-14 sm:h-14 drop-shadow-lg" />}
                {item.kind === 'rock' && (
                  <svg viewBox="0 0 70 60" className="w-12 h-11 drop-shadow-lg" aria-hidden="true">
                    <path d="M8 52L16 14 38 4 60 18 64 50z" fill="#635549" stroke="#241811" strokeWidth="4" />
                  </svg>
                )}
              </button>
            ))}
          </div>

          <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
            <span className="text-xs font-extrabold text-[#fffdf8] bg-[#2a190f]/75 px-3 py-1 rounded-lg">
              احذر العواصف الثلجية والصخور: تخصم نقطتين و2 ثانية!
            </span>
          </div>
        </section>
      )}

      {/* === SUB-PHASE 2: HYPER MOVING SPINDLE === */}
      {subPhase === 'SPINDLE' && (
        <section className="relative rounded-3xl border-[3px] border-[#b87a0c] bg-[#f5e7ce] shadow-xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-around gap-8">
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={spinSpindle}
              className="rounded-3xl p-2 bg-[#fffdf8]/80 border-2 border-[#c78b18] cursor-pointer"
              aria-label="إدارة المغزل السريع"
            >
              <HandSpindleSvg
                rotationDeg={spindleRot}
                yarnFillRatio={0.15 + (spindleElapsed / SPINDLE_TARGET) * 0.85}
                inGreenZone={spindleSpeed >= greenStart && spindleSpeed <= greenStart + 28}
                className="w-44 h-60 sm:w-52 sm:h-68"
              />
            </button>
          </div>

          <div className="w-full max-w-md sarat-card rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((n) => (
                  <Heart
                    key={n}
                    className={`w-6 h-6 ${n <= spindleLives ? 'text-[#b83227] fill-[#b83227]' : 'text-[#d8c8b0]'}`}
                  />
                ))}
              </div>
              <span className="font-display text-2xl font-extrabold text-[#286949] tabular-nums">
                {spindleElapsed.toFixed(1)} / {SPINDLE_TARGET} ث
              </span>
            </div>

            <div className="h-3.5 rounded-full bg-[#e8d9c3] overflow-hidden border border-[#ccb494]">
              <div
                className="h-full bg-[#286949] transition-all duration-100"
                style={{ width: `${(spindleElapsed / SPINDLE_TARGET) * 100}%` }}
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-extrabold text-[#6c5748] mb-1">
                <span>بطيء</span>
                <span className="text-[#286949]">منطقة خضراء متحركة!</span>
                <span className="text-[#b83227]">خطر</span>
              </div>
              <div className="relative h-10 rounded-xl bg-[#e7d6be] border-2 border-[#352014] overflow-hidden">
                {/* Oscillating green target zone */}
                <div
                  className="absolute top-0 bottom-0 bg-[#359660] border-x-2 border-[#fffdf8]"
                  style={{ left: `${greenStart}%`, width: '28%' }}
                />
                {/* Moving needle */}
                <div
                  className="absolute top-0 bottom-0 w-3 bg-[#2b1d14] border-x border-[#ffcf54] shadow-md"
                  style={{ left: `calc(${spindleSpeed}% - 6px)` }}
                />
              </div>
            </div>

            {spindleTension > 3 && (
              <div className="h-2.5 rounded-full bg-[#f5e1de] overflow-hidden">
                <div className="h-full bg-[#b83227]" style={{ width: `${spindleTension}%` }} />
              </div>
            )}

            {spindleNotice && (
              <p className="text-xs font-extrabold text-[#b83227] text-center bg-[#fcebe9] rounded-lg py-1.5 px-3">
                {spindleNotice}
              </p>
            )}

            <button
              type="button"
              onClick={spinSpindle}
              className="sarat-btn-gold h-14 w-full rounded-xl text-xl font-extrabold cursor-pointer active:scale-95"
            >
              برم المغزل (انقر أو المسافة)
            </button>
          </div>
        </section>
      )}

      {/* === SUB-PHASE 3: NIGHT DELIVERY RACE === */}
      {subPhase === 'NIGHT_RACE' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between text-sm font-extrabold">
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((n) => (
                <Heart
                  key={n}
                  className={`w-6 h-6 ${n <= raceLives ? 'text-[#b83227] fill-[#b83227]' : 'text-[#d8c8b0]'}`}
                />
              ))}
            </div>
            <span className="text-[#315c7a] tabular-nums">
              الوصول للمهرجان: {Math.round((raceElapsed / RACE_SECONDS) * 100)}%
            </span>
          </div>

          <div
            dir="ltr"
            className={`relative w-full h-[400px] sm:h-[440px] rounded-3xl overflow-hidden border-[3px] border-[#352014] shadow-2xl select-none touch-none ${
              raceFlash ? 'anim-shake' : ''
            }`}
            style={{
              backgroundImage: `url(${SOUQ_IMAGE})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Dark Night Tint */}
            <div className="absolute inset-0 bg-[#0d1624]/82" />

            {/* Central 3-Lane Mountain Road */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[92%] max-w-[540px] bg-[#3f3730] border-x-[8px] border-[#261c15] overflow-hidden">
              <div
                className="absolute inset-y-0 left-1/3 w-1.5 -translate-x-1/2"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(180deg, #ffdf8c 0px, #ffdf8c 30px, transparent 30px, transparent 70px)',
                  backgroundPositionY: `${roadOffset}px`,
                  opacity: 0.55,
                }}
              />
              <div
                className="absolute inset-y-0 left-2/3 w-1.5 -translate-x-1/2"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(180deg, #ffdf8c 0px, #ffdf8c 30px, transparent 30px, transparent 70px)',
                  backgroundPositionY: `${roadOffset}px`,
                  opacity: 0.55,
                }}
              />

              {[0, 1, 2].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    raceRef.current.lane = l as 0 | 1 | 2;
                    setLane(l as 0 | 1 | 2);
                    soundEngine.playButtonClick();
                  }}
                  className="absolute inset-y-0 cursor-pointer"
                  style={{ left: `${l * 33.33}%`, width: '33.33%' }}
                  aria-label={`المسار ${l + 1}`}
                />
              ))}

              {nightObs.map((obs) => (
                <div
                  key={obs.id}
                  className="absolute pointer-events-none"
                  style={{
                    left: lanePercent(obs.lane),
                    top: `${obs.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <svg viewBox="0 0 80 70" className="w-16 h-14 drop-shadow-lg" aria-hidden="true">
                    <path d="M10 56L18 18 42 6 66 20 72 54 46 66z" fill="#706154" stroke="#1e140d" strokeWidth="4.5" />
                    <path d="M22 20L42 10 50 32 18 36z" fill="#a89582" opacity="0.7" />
                  </svg>
                </div>
              ))}

              <div
                className="absolute pointer-events-none transition-[left] duration-150"
                style={{
                  left: lanePercent(lane),
                  top: '79%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <CaravanSvg className="w-20 h-24 drop-shadow-[0_0_24px_rgba(255,215,110,0.65)]" />
              </div>
            </div>

            {/* DRAMATIC CIRCULAR LANTERN SPOTLIGHT AROUND CARAVAN ONLY */}
            <div
              className="absolute inset-0 pointer-events-none transition-[background] duration-150"
              style={{
                background: `radial-gradient(circle 145px at ${caravanXPercent}% 74%, rgba(255,220,130,0.06) 0%, rgba(12,18,30,0.45) 55%, rgba(8,12,22,0.96) 100%)`,
              }}
            />

            <div className="absolute top-3 inset-x-0 text-center pointer-events-none">
              <span dir="rtl" className="bg-[#1b2433]/85 text-[#ffd985] text-xs font-bold px-3.5 py-1 rounded-full">
                ضباب ليلي كثيف · اعتمد على إضاءة القافلة الدائرية
              </span>
            </div>
          </div>

          <div className="flex justify-center gap-3" dir="ltr">
            <button
              type="button"
              onClick={() => steerRace('left')}
              className="sarat-btn-secondary px-6 h-12 rounded-xl inline-flex items-center gap-1.5 font-extrabold cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>يسار</span>
            </button>
            <button
              type="button"
              onClick={() => steerRace('right')}
              className="sarat-btn-secondary px-6 h-12 rounded-xl inline-flex items-center gap-1.5 font-extrabold cursor-pointer"
            >
              <span>يمين</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Failure Retry Modal */}
      {failed && (
        <div className="fixed inset-0 z-50 bg-[#2a190f]/75 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="sarat-card rounded-2xl p-6 text-center max-w-sm flex flex-col items-center gap-4">
            <h2 className="font-display text-2xl font-extrabold text-[#b83227]">
              لم يكتمل التحدي الأسطوري!
            </h2>
            <p className="text-sm text-[#5c4636] leading-relaxed">{failed}</p>
            <button
              type="button"
              onClick={resetAll}
              className="sarat-btn-primary h-11 px-6 rounded-xl inline-flex items-center gap-2 font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة المرحلة السادسة</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
