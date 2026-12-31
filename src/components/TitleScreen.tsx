import React from 'react';
import { Play, Map, Star } from 'lucide-react';
import { WoolBallIcon, JuniperIcon, AtamIcon, PomegranateIcon } from './GameIcons';

interface TitleScreenProps {
  totalStars: number;
  hasProgress: boolean;
  onEnterMap: () => void;
  onQuickPlay: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_sarat_mountain_1798704603893.jpg';

export function TitleScreen({
  totalStars,
  hasProgress,
  onEnterMap,
  onQuickPlay,
}: TitleScreenProps) {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <section className="relative rounded-3xl overflow-hidden border-[3px] border-[#4d3221] shadow-[0_14px_36px_-12px_rgba(53,32,20,0.38)] bg-[#e6d3b3]">
        <img
          src={HERO_IMAGE}
          alt="مدرجات وجبال السراة في سلطنة عُمان وقت شروق الشمس"
          referrerPolicy="no-referrer"
          className="w-full h-[380px] sm:h-[470px] object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#2a190f]/92 via-[#2a190f]/45 to-transparent"
          aria-hidden="true"
        />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 flex flex-col items-start gap-4 text-[#fffdf8]">
          <p className="text-sm sm:text-base font-bold text-[#ffd985]">
            رحلة طبيعية وتراثية في أعالي جبل السراة · سلطنة عُمان
          </p>
          <h1
            className="font-display text-4xl sm:text-6xl font-extrabold leading-tight"
            style={{ textWrap: 'balance' }}
          >
            مغامرة خيط السراة
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-[#f7eedc] leading-relaxed">
            ست مراحل جبلية متدرجة تأخذك من مسارات جمع الصوف والأعشاب النادرة، مروراً بالمغزل
            اليدوي وحماية المراعي وقافلة القمة، وصولاً إلى مهرجان السراة الكبير لنيل الوسام الذهبي.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onQuickPlay}
              className="sarat-btn-primary h-13 px-8 rounded-xl inline-flex items-center gap-2.5 text-lg font-extrabold cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{hasProgress ? 'تابع المغامرة' : 'ابدأ المغامرة'}</span>
            </button>

            <button
              type="button"
              onClick={onEnterMap}
              className="h-13 px-6 rounded-xl inline-flex items-center gap-2 text-base font-bold cursor-pointer whitespace-nowrap bg-[#fffdf8]/95 text-[#352014] border-2 border-[#d9c19c] hover:bg-[#fff6e5] transition-colors"
            >
              <Map className="w-5 h-5 text-[#286949]" />
              <span>خريطة المراحل الست</span>
            </button>

            {totalStars > 0 && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ffd985] mr-2 tabular-nums">
                <Star className="w-4 h-4 fill-current" />
                <span>{totalStars} / 21 نجمة</span>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Mountain Nature Highlights */}
      <section className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: <WoolBallIcon className="w-12 h-12" />,
            title: 'رعي وجمع الصوف',
            desc: 'اقفز فوق صخور مسار الجنوز لجمع كرات الصوف الطبيعي النقي.',
          },
          {
            icon: <JuniperIcon className="w-12 h-12" />,
            title: 'نباتات الجبل النادرة',
            desc: 'استكشف العلعلان والعتم والرمان وسط الضباب المتقطع.',
          },
          {
            icon: <AtamIcon className="w-12 h-12" />,
            title: 'استدامة المراعي',
            desc: 'وجّه قطيع الأغنام بالتناوب وصدّ الرياح الباردة لحماية العشب.',
          },
          {
            icon: <PomegranateIcon className="w-12 h-12" />,
            title: 'المغزل اليدوي والقافلة',
            desc: 'ابرُم الخيط بالمغزل اليدوي وقد القافلة بأمان إلى سوق القمة.',
          },
        ].map((item) => (
          <div key={item.title} className="sarat-card rounded-2xl p-5 flex flex-col gap-2.5">
            {item.icon}
            <h2 className="font-display text-lg font-bold text-[#352014]">{item.title}</h2>
            <p className="text-sm text-[#6c5748] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
