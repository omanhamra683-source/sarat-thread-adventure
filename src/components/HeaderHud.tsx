import React from 'react';
import { Volume2, VolumeX, Map } from 'lucide-react';
import { AppView, StageId, STAGES, formatTime } from '../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderHudProps {
  view: AppView;
  activeStageId: StageId;
  totalStars: number;
  hudScore?: number;
  hudTimeLeft?: number | null;
  muted: boolean;
  onToggleMute: () => void;
  onGoMap: () => void;
  onGoTitle: () => void;
}

export function HeaderHud({
  view,
  activeStageId,
  totalStars,
  hudScore,
  hudTimeLeft,
  muted,
  onToggleMute,
  onGoMap,
  onGoTitle,
}: HeaderHudProps) {
  const stageMeta = STAGES.find((s) => s.id === activeStageId);
  const showBackToMap = view === 'PLAYING' || view === 'STAGE_COMPLETE';
  const isLowTime = hudTimeLeft !== undefined && hudTimeLeft !== null && hudTimeLeft <= 10 && hudTimeLeft > 0;

  return (
    <header className="w-full sticky top-0 z-40 bg-[#fffdf8]/95 backdrop-blur-sm border-b-2 border-[#dfd0b8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoTitle}
          className="font-display text-xl sm:text-2xl font-extrabold text-[#4d3221] hover:text-[#b83227] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          مغامرة خيط السراة
        </button>

        {/* Quiet unboxed status line */}
        <div className="hidden md:flex items-center gap-4 text-sm font-semibold text-[#5c4636] whitespace-nowrap">
          {view === 'PLAYING' && stageMeta ? (
            <>
              <span>المرحلة {stageMeta.id} · {stageMeta.title}</span>
              {hudTimeLeft !== undefined && hudTimeLeft !== null && (
                <>
                  <span aria-hidden="true" className="text-[#cbb699]">·</span>
                  <span className={`tabular-nums font-bold ${isLowTime ? 'text-[#b83227]' : 'text-[#315c7a]'}`}>
                    الوقت: {formatTime(hudTimeLeft)}
                  </span>
                </>
              )}
              {hudScore !== undefined && (
                <>
                  <span aria-hidden="true" className="text-[#cbb699]">·</span>
                  <span className="tabular-nums font-bold text-[#9d6608]">النقاط: {hudScore}</span>
                </>
              )}
            </>
          ) : (
            <span className="tabular-nums">
              النجوم المجموعة: <strong className="text-[#9d6608]">{totalStars} / 21</strong>
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          {showBackToMap && (
            <button
              type="button"
              onClick={onGoMap}
              className="sarat-btn-secondary h-10 px-3 rounded-lg inline-flex items-center gap-1.5 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Map className="w-4 h-4" />
              <span className="hidden sm:inline">الخريطة</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            className={`h-10 px-3.5 rounded-lg inline-flex items-center gap-2 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer border-2 transition-colors ${
              muted
                ? 'bg-[#efe6d7] border-[#cbb699] text-[#6c5748]'
                : 'bg-[#286949] border-[#194530] text-[#fffdf8]'
            }`}
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? 'مكتوم' : 'الصوت'}</span>
          </button>
        </div>
      </div>

      {/* Mobile compact counters */}
      {view === 'PLAYING' && stageMeta && (
        <div className="md:hidden border-t border-[#ece0cc] bg-[#f8f2e7] px-4 py-1.5 flex items-center justify-between text-xs font-bold text-[#5c4636]">
          <span className="truncate">{stageMeta.title}</span>
          <div className="flex items-center gap-3 shrink-0 tabular-nums">
            {hudTimeLeft !== undefined && hudTimeLeft !== null && (
              <span className={isLowTime ? 'text-[#b83227]' : 'text-[#315c7a]'}>
                {formatTime(hudTimeLeft)}
              </span>
            )}
            {hudScore !== undefined && <span className="text-[#9d6608]">{hudScore} نقطة</span>}
          </div>
        </div>
      )}
    </header>
  );
}
