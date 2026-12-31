import React, { useEffect, useRef, useState } from 'react';
import { Star, Map, RotateCcw, Printer, Crown } from 'lucide-react';
import {
  ProgressData,
  STAGES,
  TOTAL_POSSIBLE_STARS,
  getTotalBestScore,
  getTotalStars,
} from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { GoldenLegendMedalSvg } from './GameIcons';

interface GrandVictoryScreenProps {
  progress: ProgressData;
  onGoMap: () => void;
  onReplayFestival: () => void;
  onEnterSecretStage?: () => void;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export function GrandVictoryScreen({
  progress,
  onGoMap,
  onReplayFestival,
  onEnterSecretStage,
}: GrandVictoryScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playedRef = useRef(false);
  const [playerName, setPlayerName] = useState('بطل جبل السراة');
  const totalStars = getTotalStars(progress);
  const totalScore = getTotalBestScore(progress);
  const todayLabel = new Intl.DateTimeFormat('ar-OM', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  // Sound celebration: victory music + applause + fireworks
  useEffect(() => {
    if (!playedRef.current) {
      playedRef.current = true;
      soundEngine.playGrandLegendFanfare();
    }
  }, []);

  // Animated Canvas Fireworks backdrop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#ffcf54', '#e85d4f', '#52b87e', '#fff6d6', '#72b6e6'];
    let particles: FireworkParticle[] = [];
    let spawnTimer = 0;

    const launchBurst = () => {
      const cx = canvas.width * (0.16 + Math.random() * 0.68);
      const cy = canvas.height * (0.14 + Math.random() * 0.42);
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.1;
        const speed = 1.4 + Math.random() * 3.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          maxLife: 55 + Math.random() * 35,
          color,
        });
      }
    };

    launchBurst();
    let rafId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      spawnTimer += 1;
      if (spawnTimer % 46 === 0) launchBurst();

      const alive: FireworkParticle[] = [];
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045; // gravity
        p.life -= 1 / p.maxLife;
        if (p.life > 0) {
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.2 * p.life + 1, 0, Math.PI * 2);
          ctx.fill();
          alive.push(p);
        }
      }
      ctx.globalAlpha = 1;
      particles = alive;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="relative max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Night Festival Fireworks Stage */}
      <section className="relative rounded-3xl overflow-hidden border-[3px] border-[#d99216] bg-[#161c2e] text-[#fffdf8] shadow-2xl mb-8">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 p-8 sm:p-12 flex flex-col items-center text-center gap-4">
          <GoldenLegendMedalSvg className="w-32 h-36 drop-shadow-[0_6px_22px_rgba(242,190,62,0.55)] anim-float" />

          <p className="text-sm font-extrabold text-[#ffd985]">
            احتفال مهرجان السراة الكبير
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
            وسام أسطورة جبل السراة الذهبي
          </h1>
          <p className="max-w-xl text-sm sm:text-base text-[#f0e7d5] leading-relaxed">
            لقد اجتزت المراحل الست كافة بما فيها التحدي الأسطوري؛ من الجمع المضاعف والمغزل الفائق
            حتى سباق التوصيل الليلي نحو المهرجان الكبير!
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-lg font-extrabold tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-[#ffcf54]">
              <Star className="w-6 h-6 fill-[#ffcf54]" />
              {totalStars} / {TOTAL_POSSIBLE_STARS} نجمة
            </span>
            <span className="text-[#fffdf8]">المجموع الكلي: {totalScore} نقطة</span>
          </div>
        </div>
      </section>

      {/* Printable On-Screen Achievement Certificate */}
      <section className="sarat-card rounded-3xl p-6 sm:p-10 border-[4px] border-[#c78b18] bg-[#fffaf0] text-center flex flex-col items-center gap-5 shadow-xl">
        <div className="w-full border-2 border-dashed border-[#c78b18] rounded-2xl p-6 sm:p-10 flex flex-col items-center gap-4">
          <p className="text-xs font-extrabold text-[#9d6608]">
            سلطنة عُمان · جبل السراة
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#352014]">
            شهادة إنجاز أسطورية
          </h2>
          <p className="text-sm sm:text-base text-[#5c4636]">
            يشهد مهرجان السراة الكبير بأن المغامر / المغامِرة:
          </p>

          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={32}
            className="font-display text-2xl sm:text-3xl font-extrabold text-[#b83227] bg-transparent border-b-2 border-[#d99216] text-center px-4 py-1 w-full max-w-sm focus:outline-none"
            aria-label="اسم صاحب الشهادة"
          />

          <p className="max-w-lg text-sm sm:text-base text-[#4a3525] leading-relaxed">
            قد أتمّ بنجاح جميع مراحل <strong>مغامرة خيط السراة</strong> الست واستحق بجدارة{' '}
            <strong>وسام أسطورة جبل السراة الذهبي</strong> بتقدير{' '}
            <strong className="tabular-nums">{totalStars} من {TOTAL_POSSIBLE_STARS} نجمة</strong>{' '}
            ومجموع <strong className="tabular-nums">{totalScore} نقطة</strong>.
          </p>

          <div className="w-full max-w-xl grid grid-cols-2 sm:grid-cols-6 gap-2 pt-3">
            {STAGES.map((stage) => {
              const rec = progress.records[stage.id];
              return (
                <div
                  key={stage.id}
                  className="bg-[#f6efe2] border border-[#dfc9a4] rounded-xl p-2 flex flex-col items-center gap-0.5"
                >
                  <span className="text-[11px] font-bold text-[#4d3221] truncate max-w-full">
                    {stage.id}. {stage.title.split(' ')[0]}
                  </span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-3 h-3 ${
                          n <= rec.stars ? 'text-[#d99216] fill-[#f6c445]' : 'text-[#d4c2a8]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="w-full max-w-md flex items-center justify-between pt-4 mt-2 border-t border-[#e5d5bc] text-xs font-bold text-[#6c5748]">
            <span>التاريخ: {todayLabel}</span>
            <span>الختم: حراس تراث السراة</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
          {onEnterSecretStage && (
            <button
              type="button"
              onClick={onEnterSecretStage}
              className="sarat-btn-gold h-12 px-7 rounded-xl inline-flex items-center gap-2 text-sm font-extrabold cursor-pointer shadow-[0_0_18px_rgba(242,190,62,0.5)]"
            >
              <Crown className="w-5 h-5 fill-[#fff9d6]" />
              <span>دخول المرحلة السابعة السرية!</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="sarat-btn-secondary h-12 px-6 rounded-xl inline-flex items-center gap-2 text-sm font-extrabold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الشهادة</span>
          </button>

          <button
            type="button"
            onClick={onReplayFestival}
            className="sarat-btn-secondary h-12 px-6 rounded-xl inline-flex items-center gap-2 text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة التحدي الأسطوري</span>
          </button>

          <button
            type="button"
            onClick={onGoMap}
            className="sarat-btn-primary h-12 px-7 rounded-xl inline-flex items-center gap-2 text-sm font-extrabold cursor-pointer"
          >
            <Map className="w-4 h-4" />
            <span>خريطة المراحل</span>
          </button>
        </div>
      </section>
    </main>
  );
}
