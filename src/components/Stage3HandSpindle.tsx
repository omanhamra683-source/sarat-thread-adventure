import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Heart } from 'lucide-react';
import { StageResult } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { HandSpindleSvg } from './GameIcons';

interface Stage3Props {
  onHudUpdate: (score: number, timeLeft: number) => void;
  onComplete: (result: StageResult) => void;
}

const BG_IMAGE = '/src/assets/images/stage_dye_workshop_1798704604865.jpg';
const TARGET_BALANCED_SECONDS = 20;
const GREEN_MIN = 38;
const GREEN_MAX = 72;

export function Stage3HandSpindle({ onHudUpdate, onComplete }: Stage3Props) {
  const [speed, setSpeed] = useState(25);
  const [balancedTime, setBalancedTime] = useState(0);
  const [lives, setLives] = useState(3);
  const [tension, setTension] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [score, setScore] = useState(0);
  const [snappedMsg, setSnappedMsg] = useState('');
  const [failed, setFailed] = useState(false);

  const simRef = useRef({
    speed: 25,
    balancedTime: 0,
    lives: 3,
    tension: 0,
    rotation: 0,
    score: 0,
    snaps: 0,
    finished: false,
    started: false,
  });

  const spinImpulse = useCallback(() => {
    soundEngine.unlock();
    const s = simRef.current;
    if (s.finished) return;
    s.started = true;
    s.speed = Math.min(100, s.speed + 15.5);
    soundEngine.playSpindleSpin(s.speed / 100);
  }, []);

  const resetStage = () => {
    simRef.current = {
      speed: 25,
      balancedTime: 0,
      lives: 3,
      tension: 0,
      rotation: 0,
      score: 0,
      snaps: 0,
      finished: false,
      started: false,
    };
    setSpeed(25);
    setBalancedTime(0);
    setLives(3);
    setTension(0);
    setRotation(0);
    setScore(0);
    setSnappedMsg('');
    setFailed(false);
    onHudUpdate(0, TARGET_BALANCED_SECONDS);
  };

  useEffect(() => {
    onHudUpdate(0, TARGET_BALANCED_SECONDS);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        spinImpulse();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onHudUpdate, spinImpulse]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = simRef.current;

      if (!s.finished) {
        // Friction slows the wooden spindle naturally once started
        const drag = s.started ? 26 : 0;
        s.speed = Math.max(0, s.speed - drag * dt);
        s.rotation += (s.speed * 7 + 15) * dt;

        if (s.started && s.speed > 5) {
          soundEngine.playSpindleSpin(s.speed / 100);
        }

        const inGreen = s.speed >= GREEN_MIN && s.speed <= GREEN_MAX;
        const tooFast = s.speed > GREEN_MAX;

        if (inGreen) {
          s.balancedTime = Math.min(TARGET_BALANCED_SECONDS, s.balancedTime + dt);
          s.tension = Math.max(0, s.tension - 28 * dt);
          s.score = Math.round(s.balancedTime * 50);

          if (s.balancedTime >= TARGET_BALANCED_SECONDS) {
            s.finished = true;
            const bonus = s.lives * 100;
            const finalScore = s.score + bonus;
            const stars: 1 | 2 | 3 = s.lives === 3 ? 3 : s.lives === 2 ? 2 : 1;
            onHudUpdate(finalScore, 0);
            onComplete({
              stageId: 3,
              score: finalScore,
              stars,
              statsLabel: `خيط متين 20 ث · ${s.lives}/3 متانة`,
            });
            return;
          }
        } else if (tooFast) {
          const excess = (s.speed - GREEN_MAX) / (100 - GREEN_MAX);
          s.tension = Math.min(100, s.tension + (35 + excess * 60) * dt);

          if (s.tension >= 100) {
            s.snaps += 1;
            s.lives -= 1;
            s.tension = 0;
            s.speed = 32;
            s.balancedTime = Math.max(0, s.balancedTime - 2.5);
            soundEngine.playThreadSnap();
            setSnappedMsg('انقطع الخيط بسبب السرعة الزائدة! خفّف النقر.');
            window.setTimeout(() => setSnappedMsg(''), 2000);

            if (s.lives <= 0) {
              s.finished = true;
              setFailed(true);
            }
          }
        } else {
          // Too slow cools tension gently
          s.tension = Math.max(0, s.tension - 22 * dt);
        }

        setSpeed(s.speed);
        setBalancedTime(s.balancedTime);
        setLives(s.lives);
        setTension(s.tension);
        setRotation(s.rotation);
        setScore(s.score);

        if (now - hudTick > 160) {
          hudTick = now;
          onHudUpdate(s.score, Math.max(0, Math.ceil(TARGET_BALANCED_SECONDS - s.balancedTime)));
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete, onHudUpdate]);

  const inGreen = speed >= GREEN_MIN && speed <= GREEN_MAX;
  const tooFast = speed > GREEN_MAX;
  const progressPct = (balancedTime / TARGET_BALANCED_SECONDS) * 100;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
      <div className="sarat-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#352014]">
            المرحلة 3 · تحدي المغزل اليدوي
          </h1>
          <p className="text-xs sm:text-sm text-[#6c5748]">
            أبقِ مؤشر دوران المغزل داخل المنطقة الخضراء لمدة 20 ثانية لبرم خيط طويل ومتين
          </p>
        </div>

        {/* Remaining durability hearts */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1" aria-label={`متانة الخيط: ${lives} من 3`}>
            {[1, 2, 3].map((n) => (
              <Heart
                key={n}
                className={`w-6 h-6 ${
                  n <= lives ? 'text-[#b83227] fill-[#b83227]' : 'text-[#d8c8b0]'
                }`}
              />
            ))}
          </div>
          <span className="font-display text-xl font-extrabold text-[#286949] tabular-nums">
            {balancedTime.toFixed(1)} / {TARGET_BALANCED_SECONDS} ث
          </span>
        </div>
      </div>

      {/* Main Spindle Courtyard Stage */}
      <section className="relative rounded-3xl overflow-hidden border-[3px] border-[#4d3221] shadow-xl bg-[#f3e6cf]">
        <img
          src={BG_IMAGE}
          alt="ساحة جبلية مشمسة لتحدي برم الخيط بالمغزل اليدوي"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-around gap-8">
          {/* Interactive Spinning Drop Spindle */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={spinImpulse}
              className="rounded-3xl p-2 bg-[#fffdf8]/70 border-2 border-[#dfc9a4] hover:border-[#b83227] transition-colors cursor-pointer"
              aria-label="انقر لإدارة المغزل اليدوي"
            >
              <HandSpindleSvg
                rotationDeg={rotation}
                yarnFillRatio={0.12 + (progressPct / 100) * 0.88}
                inGreenZone={inGreen}
                className="w-48 h-64 sm:w-56 sm:h-72"
              />
            </button>
            <span className="text-xs font-extrabold text-[#4d3221]">
              {inGreen
                ? 'ممتاز! دوران متوازن ومثالي'
                : tooFast
                ? 'انتبه! السرعة مرتفعة وقد ينقطع الخيط'
                : 'انقر بسرعة خفيفة لإبقاء المغزل في المنطقة الخضراء'}
            </span>
          </div>

          {/* Speed Balance Gauge & Controls */}
          <div className="w-full max-w-md sarat-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
            {/* Progress of spun thread */}
            <div>
              <div className="flex justify-between text-xs font-extrabold text-[#4d3221] mb-1.5">
                <span>طول الخيط المبروم</span>
                <span className="tabular-nums text-[#286949]">{Math.round(progressPct)}%</span>
              </div>
              <div className="h-4 rounded-full bg-[#e8d9c3] overflow-hidden border border-[#ccb494]">
                <div
                  className="h-full bg-[#286949] transition-all duration-100"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Balance Speed Bar */}
            <div>
              <div className="flex justify-between text-xs font-bold text-[#6c5748] mb-1.5">
                <span>بطيء</span>
                <span className="text-[#286949] font-extrabold">المنطقة الخضراء</span>
                <span className="text-[#b83227]">سريع جداً!</span>
              </div>
              <div className="relative h-9 rounded-xl overflow-hidden border-2 border-[#4d3221] flex">
                <div className="h-full bg-[#e8decb]" style={{ width: `${GREEN_MIN}%` }} />
                <div className="h-full bg-[#4ca372]" style={{ width: `${GREEN_MAX - GREEN_MIN}%` }} />
                <div className="h-full bg-[#dc6b5f]" style={{ width: `${100 - GREEN_MAX}%` }} />

                {/* Moving Spindle Speed Indicator Needle */}
                <div
                  className="absolute top-0 bottom-0 w-2.5 bg-[#2b1d14] border-x border-[#fffdf8] rounded-sm shadow-md"
                  style={{ left: `calc(${speed}% - 5px)` }}
                />
              </div>
            </div>

            {/* Tension Bar (shows danger when spinning too fast) */}
            {tension > 2 && (
              <div>
                <div className="flex justify-between text-xs font-extrabold text-[#b83227] mb-1">
                  <span>شدّ الخيط</span>
                  <span className="tabular-nums">{Math.round(tension)}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#f5e1de] overflow-hidden">
                  <div
                    className="h-full bg-[#b83227] transition-all duration-75"
                    style={{ width: `${tension}%` }}
                  />
                </div>
              </div>
            )}

            {snappedMsg && (
              <p className="text-xs font-extrabold text-[#b83227] bg-[#fcebe9] border border-[#e3b0aa] rounded-lg px-3 py-2 text-center">
                {snappedMsg}
              </p>
            )}

            {/* Big Tactile Spin Button */}
            <button
              type="button"
              onClick={spinImpulse}
              className="sarat-btn-gold h-14 w-full rounded-xl text-xl font-extrabold cursor-pointer active:scale-95 transition-transform"
            >
              برم المغزل (انقر أو المسافة)
            </button>

            <div className="flex justify-between text-xs font-bold text-[#6c5748]">
              <span>النقاط: <strong className="text-[#9d6608] tabular-nums">{score}</strong></span>
              <span>التوازن: {inGreen ? 'مثالي' : tooFast ? 'عالٍ' : 'منخفض'}</span>
            </div>
          </div>
        </div>

        {failed && (
          <div className="absolute inset-0 z-30 bg-[#2a190f]/75 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="sarat-card rounded-2xl p-6 text-center max-w-sm flex flex-col items-center gap-4">
              <h2 className="font-display text-2xl font-extrabold text-[#b83227]">
                انقطع الخيط!
              </h2>
              <p className="text-sm text-[#5c4636]">
                استهلكت جميع محاولات متانة الخيط. حافظ على وتيرة نقر هادئة لإبقاء المؤشر في الوسط.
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
    </main>
  );
}
