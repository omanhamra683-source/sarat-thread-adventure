import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Cog, RotateCcw, Wrench, Zap } from 'lucide-react';
import { StageResult } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { RoyalTextileSvg } from './GameIcons';

interface Stage7Props {
  onHudUpdate: (score: number, timeLeft: number) => void;
  onComplete: (result: StageResult) => void;
}

type ActionType = 'merge' | 'tighten' | 'color';

interface ActionMeta {
  id: ActionType;
  label: string;
  keyHint: string;
  bg: string;
  border: string;
  text: string;
}

const ACTIONS: Record<ActionType, ActionMeta> = {
  merge: {
    id: 'merge',
    label: 'دمج الخيط',
    keyHint: '1 / Q',
    bg: '#b83227',
    border: '#7d1c14',
    text: '#fffdf8',
  },
  tighten: {
    id: 'tighten',
    label: 'شدّ الغرزة',
    keyHint: '2 / مسافة',
    bg: '#286949',
    border: '#17422d',
    text: '#fffdf8',
  },
  color: {
    id: 'color',
    label: 'تغيير اللون',
    keyHint: '3 / E',
    bg: '#d99216',
    border: '#946107',
    text: '#fffdf8',
  },
};

const SPOOLS = [
  { name: 'أحمر', hex: '#b83227', border: '#6e1912' },
  { name: 'أسود', hex: '#23201e', border: '#0f0d0c' },
  { name: 'أبيض', hex: '#f7f1e3', border: '#8c7e65' },
  { name: 'ذهبي', hex: '#e5a920', border: '#875c06' },
];

const STAGE_SECONDS = 30;
const GOLDEN_MIN = 38;
const GOLDEN_MAX = 64;
const REPAIR_TAPS_NEEDED = 4;

export function Stage7SmartMachine({ onHudUpdate, onComplete }: Stage7Props) {
  const [weavePct, setWeavePct] = useState(0);
  const [timeLeft, setTimeLeft] = useState(STAGE_SECONDS);
  const [speed, setSpeed] = useState(1.0); // 1.0 -> 2.4
  const [cursorPos, setCursorPos] = useState(0); // 0..100
  const [requiredAction, setRequiredAction] = useState<ActionType>('merge');
  const [spoolIndex, setSpoolIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [gearDeg, setGearDeg] = useState(0);
  const [conveyorOffset, setConveyorOffset] = useState(0);
  const [jammed, setJammed] = useState(false);
  const [repairTaps, setRepairTaps] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'good' | 'bad' } | null>(null);
  const [failed, setFailed] = useState(false);

  const simRef = useRef({
    weavePct: 0,
    timeLeft: STAGE_SECONDS,
    speed: 1.0,
    cursor: 5,
    dir: 1,
    action: 'merge' as ActionType,
    spoolIdx: 0,
    score: 0,
    combo: 0,
    gearDeg: 0,
    conveyor: 0,
    jammed: false,
    repairTaps: 0,
    misses: 0,
    finished: false,
  });

  const pickNextAction = () => {
    const options: ActionType[] = ['merge', 'tighten', 'color'];
    return options[Math.floor(Math.random() * options.length)];
  };

  const triggerFeedback = (text: string, tone: 'good' | 'bad') => {
    setFeedback({ text, tone });
    window.setTimeout(() => {
      setFeedback((cur) => (cur?.text === text ? null : cur));
    }, 650);
  };

  const resetStage = () => {
    const firstAction: ActionType = 'merge';
    simRef.current = {
      weavePct: 0,
      timeLeft: STAGE_SECONDS,
      speed: 1.0,
      cursor: 5,
      dir: 1,
      action: firstAction,
      spoolIdx: 0,
      score: 0,
      combo: 0,
      gearDeg: 0,
      conveyor: 0,
      jammed: false,
      repairTaps: 0,
      misses: 0,
      finished: false,
    };
    setWeavePct(0);
    setTimeLeft(STAGE_SECONDS);
    setSpeed(1.0);
    setCursorPos(5);
    setRequiredAction(firstAction);
    setSpoolIndex(0);
    setScore(0);
    setCombo(0);
    setJammed(false);
    setRepairTaps(0);
    setFeedback(null);
    setFailed(false);
    onHudUpdate(0, STAGE_SECONDS);
  };

  const handleAction = useCallback((chosen: ActionType) => {
    soundEngine.unlock();
    const s = simRef.current;
    if (s.finished || s.jammed) return;

    const inGoldZone = s.cursor >= GOLDEN_MIN - 3 && s.cursor <= GOLDEN_MAX + 3;
    const rightBtn = chosen === s.action;

    if (inGoldZone && rightBtn) {
      s.combo += 1;
      s.speed = Math.min(2.35, s.speed + 0.16);
      const gain = 10 + Math.min(4, Math.floor(s.combo / 2));
      s.weavePct = Math.min(100, s.weavePct + gain);
      s.score += 120 + s.combo * 20;
      const actionIdx = chosen === 'merge' ? 0 : chosen === 'tighten' ? 1 : 2;
      soundEngine.playMachineHit((s.speed - 1) / 1.35, actionIdx);

      // Advance production line & next cue
      s.spoolIdx = (s.spoolIdx + 1) % SPOOLS.length;
      s.action = pickNextAction();
      // Place cursor near edge so player has clear sightline for the next pass
      s.cursor = s.dir === 1 ? 8 : 92;

      setCombo(s.combo);
      setSpeed(s.speed);
      setWeavePct(s.weavePct);
      setScore(s.score);
      setSpoolIndex(s.spoolIdx);
      setRequiredAction(s.action);
      triggerFeedback(`دقيق! +${gain}%`, 'good');

      if (s.weavePct >= 100) {
        s.finished = true;
        const timeBonus = Math.round(s.timeLeft * 35);
        const finalScore = s.score + timeBonus;
        const stars: 1 | 2 | 3 = s.misses === 0 ? 3 : s.misses <= 2 ? 2 : 1;
        onHudUpdate(finalScore, s.timeLeft);
        onComplete({
          stageId: 7,
          score: finalScore,
          stars,
          statsLabel: `إتقان 100% · ${s.misses} عطل`,
        });
      }
    } else {
      // Wrong button or missed golden timing zone -> slow down & trigger quick repair!
      s.misses += 1;
      s.combo = 0;
      s.speed = Math.max(0.75, s.speed - 0.35);
      s.jammed = true;
      s.repairTaps = 0;
      soundEngine.playMachineJam();
      setCombo(0);
      setSpeed(s.speed);
      setJammed(true);
      setRepairTaps(0);
      triggerFeedback('عطل في الماكينة! أصلحها سريعاً', 'bad');
    }
  }, [onComplete, onHudUpdate]);

  const handleRepairTap = useCallback(() => {
    soundEngine.unlock();
    const s = simRef.current;
    if (s.finished || !s.jammed) return;

    s.repairTaps += 1;
    soundEngine.playRepairClick(s.repairTaps);
    setRepairTaps(s.repairTaps);

    if (s.repairTaps >= REPAIR_TAPS_NEEDED) {
      s.jammed = false;
      s.repairTaps = 0;
      s.speed = Math.max(1.0, s.speed);
      s.cursor = 6;
      s.dir = 1;
      s.action = pickNextAction();
      setJammed(false);
      setRepairTaps(0);
      setRequiredAction(s.action);
      triggerFeedback('عادت الماكينة للعمل!', 'good');
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    onHudUpdate(0, STAGE_SECONDS);
    const onKey = (e: KeyboardEvent) => {
      const s = simRef.current;
      if (s.finished) return;
      if (s.jammed) {
        if (['Space', 'Enter', 'KeyR'].includes(e.code)) {
          e.preventDefault();
          handleRepairTap();
        }
        return;
      }
      if (e.code === 'Digit1' || e.code === 'KeyQ' || e.code === 'KeyA') handleAction('merge');
      else if (e.code === 'Digit2' || e.code === 'Space' || e.code === 'KeyW') {
        e.preventDefault();
        handleAction('tighten');
      } else if (e.code === 'Digit3' || e.code === 'KeyE' || e.code === 'KeyD') handleAction('color');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAction, handleRepairTap, onHudUpdate]);

  // Real-time mechanical loop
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
        if (s.timeLeft <= 0) {
          s.finished = true;
          soundEngine.playMountainWind(0.85);
          setFailed(true);
          return;
        }

        if (!s.jammed) {
          // Sweep timing indicator smoothly across calibration rail
          s.cursor += s.dir * (58 * s.speed) * dt;
          if (s.cursor >= 98) {
            s.cursor = 98;
            s.dir = -1;
          } else if (s.cursor <= 2) {
            s.cursor = 2;
            s.dir = 1;
          }
          s.gearDeg = (s.gearDeg + dt * 110 * s.speed) % 360;
          s.conveyor = (s.conveyor + dt * 95 * s.speed) % 100;
        }

        setCursorPos(s.cursor);
        setGearDeg(s.gearDeg);
        setConveyorOffset(s.conveyor);

        if (now - hudTick > 130) {
          hudTick = now;
          setTimeLeft(s.timeLeft);
          onHudUpdate(s.score, s.timeLeft);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onHudUpdate]);

  const activeMeta = ACTIONS[requiredAction];
  const inGold = cursorPos >= GOLDEN_MIN - 3 && cursorPos <= GOLDEN_MAX + 3;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
      {/* Header strip */}
      <div className="sarat-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 border-[#c78b18] bg-[#fffaf0]">
        <div>
          <p className="text-xs font-extrabold text-[#9d6608]">مرحلة خاصة وسرية · إيقاع وهندسة</p>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#352014]">
            آلة نسيج السراة الذكية
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-extrabold tabular-nums">
          <span className="inline-flex items-center gap-1 text-[#b87a0c]">
            <Zap className="w-4 h-4 fill-current" />
            سرعة {speed.toFixed(1)}×
          </span>
          <span className="text-[#286949]">القطعة الملكية: {Math.round(weavePct)}%</span>
          <span className={timeLeft <= 8 ? 'text-[#b83227]' : 'text-[#315c7a]'}>
            الوقت: {timeLeft.toFixed(1)} ث
          </span>
        </div>
      </div>

      {/* Modern Mechanical Textile Machine Workspace */}
      <section className="rounded-3xl overflow-hidden border-[3px] border-[#352014] bg-[#1e222d] text-[#fffdf8] shadow-2xl p-5 sm:p-7 flex flex-col gap-6">
        {/* Top half: Gears + Live Royal Textile Output + Conveyor Line */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Spinning Engine Gears & Status */}
          <div className="md:col-span-4 flex flex-col items-center gap-3 bg-[#282e3d] border-2 border-[#464e63] rounded-2xl p-4">
            <div className="flex items-center justify-center gap-1">
              <Cog
                className={`w-16 h-16 ${jammed ? 'text-[#d65a4f]' : 'text-[#f0b630]'}`}
                style={{ transform: `rotate(${gearDeg}deg)` }}
              />
              <Cog
                className={`w-11 h-11 -mr-2 mt-6 ${jammed ? 'text-[#9e4038]' : 'text-[#c9982c]'}`}
                style={{ transform: `rotate(${-gearDeg * 1.35}deg)` }}
              />
            </div>
            <div className="text-center">
              <div className="text-xs text-[#c7cdd9]">حالة المحرك</div>
              <div className={`font-display text-lg font-extrabold ${jammed ? 'text-[#ff7b70]' : 'text-[#5cd692]'}`}>
                {jammed ? 'متوقف — يحتاج إصلاحاً!' : 'يعمل بكفاءة عالية'}
              </div>
              {combo > 1 && !jammed && (
                <div className="text-xs font-extrabold text-[#ffcf54] mt-0.5 tabular-nums">
                  سلسلة دقة: {combo}×
                </div>
              )}
            </div>
          </div>

          {/* Live Royal Heritage Textile Output Preview */}
          <div className="md:col-span-5 flex flex-col items-center gap-2">
            <RoyalTextileSvg progressPct={weavePct} className="w-64 sm:w-72 h-44 sm:h-48 drop-shadow-xl" />
            <div className="w-full max-w-xs h-3 rounded-full bg-[#333a4c] overflow-hidden border border-[#545e78]">
              <div
                className="h-full bg-[#e5a920] transition-all duration-150"
                style={{ width: `${weavePct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#ffdf85]">
              تقدم نسج القطعة الملكية: {Math.round(weavePct)}%
            </span>
          </div>

          {/* Moving Spools Inventory */}
          <div className="md:col-span-3 flex flex-col items-center gap-2.5 bg-[#282e3d] border-2 border-[#464e63] rounded-2xl p-4">
            <span className="text-xs font-bold text-[#d5dae6]">بكرة الخيط النشطة</span>
            <div className="grid grid-cols-2 gap-2.5">
              {SPOOLS.map((sp, idx) => (
                <div
                  key={sp.name}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-transform ${
                    idx === spoolIndex
                      ? 'border-[#ffcf54] scale-105 bg-[#363d52]'
                      : 'border-transparent opacity-65'
                  }`}
                >
                  <div
                    className="w-10 h-6 rounded-md border-2"
                    style={{ backgroundColor: sp.hex, borderColor: sp.border }}
                  />
                  <span className="text-[11px] font-bold">{sp.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Moving Conveyor Timing Rail & Golden Zone */}
        <div className="bg-[#151821] border-2 border-[#4c556e] rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold">
            <span className="text-[#f7f1e3]">
              الأمر المطلوب في المنطقة الذهبية:
              <span
                className="mr-2 px-3 py-1 rounded-lg text-white"
                style={{ backgroundColor: activeMeta.bg }}
              >
                {activeMeta.label}
              </span>
            </span>

            {feedback && (
              <span
                className={`text-sm font-extrabold ${
                  feedback.tone === 'good' ? 'text-[#5cd692]' : 'text-[#ff7b70]'
                }`}
              >
                {feedback.text}
              </span>
            )}
          </div>

          {/* Track with Golden Calibration Zone */}
          <div
            className="relative h-14 rounded-xl border-2 border-[#5b647d] overflow-hidden"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #252b3b 0px, #252b3b 24px, #1d2230 24px, #1d2230 48px)',
              backgroundPositionX: `${conveyorOffset}px`,
            }}
          >
            {/* Central Golden Zone */}
            <div
              className="absolute top-0 bottom-0 bg-[#e5a920]/40 border-x-4 border-[#ffdf75] flex items-center justify-center"
              style={{
                left: `${GOLDEN_MIN}%`,
                width: `${GOLDEN_MAX - GOLDEN_MIN}%`,
              }}
            >
              <span className="text-[11px] font-extrabold text-[#fff6c7]">المنطقة الذهبية</span>
            </div>

            {/* Moving Spool Indicator */}
            <div
              className="absolute top-1.5 bottom-1.5 w-10 rounded-lg border-[3px] flex items-center justify-center shadow-lg"
              style={{
                left: `calc(${cursorPos}% - 20px)`,
                backgroundColor: SPOOLS[spoolIndex].hex,
                borderColor: inGold ? '#fff6c7' : '#8590ab',
              }}
            >
              <div className="w-2 h-6 rounded-full bg-[#352014]/40" />
            </div>
          </div>

          {/* Control Buttons OR Rapid Repair Overlay */}
          {!jammed ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {(['merge', 'tighten', 'color'] as ActionType[]).map((key) => {
                const meta = ACTIONS[key];
                const isTarget = key === requiredAction;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleAction(key)}
                    style={{
                      backgroundColor: meta.bg,
                      borderBottomColor: meta.border,
                      color: meta.text,
                    }}
                    className={`h-14 rounded-xl border-b-4 font-display text-lg font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-transform active:translate-y-0.5 ${
                      isTarget ? 'ring-2 ring-[#ffcf54]' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <span>{meta.label}</span>
                    <span className="text-xs opacity-85 font-body">({meta.keyHint})</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleRepairTap}
              className="h-16 w-full rounded-xl bg-[#b83227] border-b-4 border-[#781b13] text-[#fffdf8] font-display text-xl font-extrabold flex items-center justify-center gap-3 cursor-pointer active:scale-95"
            >
              <Wrench className="w-6 h-6" />
              <span>
                إصلاح سريع بالنقر المتكرر! ({repairTaps} / {REPAIR_TAPS_NEEDED})
              </span>
            </button>
          )}
        </div>
      </section>

      {failed && (
        <div className="fixed inset-0 z-50 bg-[#1b1614]/80 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="sarat-card rounded-2xl p-6 text-center max-w-sm flex flex-col items-center gap-4">
            <h2 className="font-display text-2xl font-extrabold text-[#b83227]">
              انتهى الوقت قبل اكتمال النسج!
            </h2>
            <p className="text-sm text-[#5c4636]">
              أنجزت {Math.round(weavePct)}% من القطعة الملكية. اضغط الزر المطابق لحظة مرور المؤشر فوق المنطقة الذهبية.
            </p>
            <button
              type="button"
              onClick={resetStage}
              className="sarat-btn-primary h-11 px-6 rounded-xl inline-flex items-center gap-2 font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة المرحلة السابعة</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
