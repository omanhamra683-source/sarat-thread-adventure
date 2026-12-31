import React, { useEffect, useRef } from 'react';
import { Map, RotateCcw, Star } from 'lucide-react';
import {
  ProgressData,
  TOTAL_POSSIBLE_STARS,
  getTotalBestScore,
  getTotalStars,
} from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { CreativeEngineerMedalSvg, RoyalTextileSvg } from './GameIcons';

interface Stage7VictoryProps {
  progress: ProgressData;
  onGoMap: () => void;
  onReplayStage7: () => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export function Stage7VictoryScreen({
  progress,
  onGoMap,
  onReplayStage7,
}: Stage7VictoryProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playedRef = useRef(false);
  const totalStars = getTotalStars(progress);
  const totalScore = getTotalBestScore(progress);

  useEffect(() => {
    if (!playedRef.current) {
      playedRef.current = true;
      soundEngine.playGrandLegendFanfare();
    }
  }, []);

  // Celebratory Fireworks Canvas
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

    const colors = ['#ffcf54', '#e04f43', '#f7f1e3', '#4eb87d', '#e5a920'];
    let sparks: Spark[] = [];
    let tick = 0;

    const burst = () => {
      const cx = canvas.width * (0.15 + Math.random() * 0.7);
      const cy = canvas.height * (0.12 + Math.random() * 0.45);
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 38; i++) {
        const ang = (Math.PI * 2 * i) / 38 + Math.random() * 0.1;
        const spd = 1.5 + Math.random() * 3.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          maxLife: 58 + Math.random() * 36,
          color,
        });
      }
    };

    burst();
    let rafId = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tick += 1;
      if (tick % 44 === 0) burst();

      const next: Spark[] = [];
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.04;
        s.life -= 1 / s.maxLife;
        if (s.life > 0) {
          ctx.globalAlpha = Math.max(0, s.life);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 3.2 * s.life + 1, 0, Math.PI * 2);
          ctx.fill();
          next.push(s);
        }
      }
      ctx.globalAlpha = 1;
      sparks = next;
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <section className="relative rounded-3xl overflow-hidden border-[3px] border-[#d99216] bg-[#161a26] text-[#fffdf8] shadow-2xl">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-10 flex flex-col items-center text-center gap-6">
          <p className="text-sm font-extrabold text-[#ffcf54]">
            اكتمال المرحلة الخاصة والسرية بنجاح باهر
          </p>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
            وسام المهندس المبدع لتراث جبل السراة
          </h1>

          {/* Medal + Royal Woven Textile showcase */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-2">
            <div className="flex flex-col items-center gap-2">
              <CreativeEngineerMedalSvg className="w-32 h-36 drop-shadow-[0_6px_22px_rgba(242,190,62,0.55)] anim-float" />
              <span className="text-xs font-extrabold text-[#ffdf85]">الوسام الذهبي الملكي</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <RoyalTextileSvg progressPct={100} className="w-72 h-48 drop-shadow-2xl" />
              <span className="text-xs font-extrabold text-[#f7f1e3]">القطعة الملكية المنسوجة</span>
            </div>
          </div>

          {/* Ornate Heritage Quote Frame (exact requested message) */}
          <div className="w-full max-w-3xl rounded-2xl bg-[#fffaf0] text-[#2b1d14] border-[4px] border-[#d99216] p-6 sm:p-8 shadow-[0_12px_36px_rgba(0,0,0,0.4)]">
            <div className="border-2 border-dashed border-[#b83227]/60 rounded-xl p-5 sm:p-7">
              <p className="font-display text-lg sm:text-2xl font-bold leading-loose text-[#352014]">
                &laquo;من قمم جبل السراة الشامخة، نغزل من خيوط الصوف حكاية أصالة لا تنتهي. كل خيطٍ يُبرم بأنامل حرفيينا هو نبضٌ يحيي تراث الأجداد، ويبني مستقبلاً مشرقاً يجمع بين عراقة الماضي وابتكار الحاضر. ادعموا أصحاب الحِرف.. فبهم يبقى التراث حياً!&raquo;
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-base font-extrabold tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-[#ffcf54]">
              <Star className="w-5 h-5 fill-[#ffcf54]" />
              {totalStars} / {TOTAL_POSSIBLE_STARS} نجمة
            </span>
            <span>المجموع الكلي: {totalScore} نقطة</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoMap}
              className="sarat-btn-gold h-12 px-8 rounded-xl inline-flex items-center gap-2 text-base font-extrabold cursor-pointer"
            >
              <Map className="w-5 h-5" />
              <span>العودة إلى خريطة المراحل</span>
            </button>
            <button
              type="button"
              onClick={onReplayStage7}
              className="h-12 px-6 rounded-xl bg-[#2a3040] border-2 border-[#5c6680] text-[#fffdf8] inline-flex items-center gap-2 text-sm font-bold cursor-pointer hover:bg-[#363e52]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة المرحلة السابعة</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
