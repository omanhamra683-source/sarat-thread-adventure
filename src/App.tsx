/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useState } from 'react';
import { AppView, ProgressData, StageId, StageResult, getTotalStars } from './types/game';
import { loadProgress, resetProgress, saveStageResult } from './utils/storage';
import { soundEngine } from './utils/soundEngine';
import { HeaderHud } from './components/HeaderHud';
import { TitleScreen } from './components/TitleScreen';
import { MapScreen } from './components/MapScreen';
import { Stage1JanouzTrail } from './components/Stage1JanouzTrail';
import { Stage2RareHerbs } from './components/Stage2RareHerbs';
import { Stage3HandSpindle } from './components/Stage3HandSpindle';
import { Stage4Pastures } from './components/Stage4Pastures';
import { Stage5SummitCaravan } from './components/Stage5SummitCaravan';
import { Stage6GrandFestival } from './components/Stage6GrandFestival';
import { Stage7SmartMachine } from './components/Stage7SmartMachine';
import { StageCompleteModal } from './components/StageCompleteModal';
import { GrandVictoryScreen } from './components/GrandVictoryScreen';
import { Stage7VictoryScreen } from './components/Stage7VictoryScreen';
import { OfflineBanner } from './components/OfflineBanner';

export default function App() {
  const [view, setView] = useState<AppView>('TITLE');
  const [progress, setProgress] = useState<ProgressData>(() => loadProgress());
  const [judgeMode, setJudgeMode] = useState<boolean>(false);
  const [activeStageId, setActiveStageId] = useState<StageId>(1);
  const [stageRunKey, setStageRunKey] = useState(1);
  const [lastResult, setLastResult] = useState<StageResult | null>(null);
  const [hudScore, setHudScore] = useState<number>(0);
  const [hudTimeLeft, setHudTimeLeft] = useState<number | null>(null);
  const [muted, setMuted] = useState<boolean>(false);

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  };

  const handleHudUpdate = useCallback((score: number, timeLeft: number) => {
    setHudScore(score);
    setHudTimeLeft(timeLeft);
  }, []);

  const startStage = (stageId: StageId) => {
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setActiveStageId(stageId);
    setHudScore(0);
    setHudTimeLeft(null);
    setStageRunKey((k) => k + 1);
    setView('PLAYING');
  };

  const handleStageComplete = useCallback((result: StageResult) => {
    const updated = saveStageResult(result);
    setProgress(updated);
    setLastResult(result);
    if (result.stageId === 7) {
      setView('ROYAL_VICTORY');
      return;
    }
    setView('STAGE_COMPLETE');
  }, []);

  const handleNextStage = () => {
    if (!lastResult) {
      setView('MAP');
      return;
    }
    if (lastResult.stageId === 6) {
      setView('GRAND_VICTORY');
      return;
    }
    if (lastResult.stageId === 7) {
      setView('ROYAL_VICTORY');
      return;
    }
    startStage((lastResult.stageId + 1) as StageId);
  };

  const handleResetProgress = () => {
    soundEngine.playButtonClick();
    const fresh = resetProgress();
    setProgress(fresh);
    setJudgeMode(false);
  };

  const totalStars = getTotalStars(progress);
  const hasProgress = progress.unlockedStage > 1 || totalStars > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#f6efe2] text-[#2b1d14]">
      <HeaderHud
        view={view}
        activeStageId={activeStageId}
        totalStars={totalStars}
        hudScore={view === 'PLAYING' ? hudScore : undefined}
        hudTimeLeft={view === 'PLAYING' ? hudTimeLeft : null}
        muted={muted}
        onToggleMute={handleToggleMute}
        onGoMap={() => {
          soundEngine.playButtonClick();
          setView('MAP');
        }}
        onGoTitle={() => {
          soundEngine.playButtonClick();
          setView('TITLE');
        }}
      />

      <div className="flex-1">
        {view === 'TITLE' && (
          <TitleScreen
            totalStars={totalStars}
            hasProgress={hasProgress}
            onEnterMap={() => {
              soundEngine.unlock();
              soundEngine.playButtonClick();
              setView('MAP');
            }}
            onQuickPlay={() => startStage(progress.unlockedStage)}
          />
        )}

        {view === 'MAP' && (
          <MapScreen
            progress={progress}
            judgeMode={judgeMode}
            onToggleJudgeMode={() => {
              soundEngine.unlock();
              soundEngine.playButtonClick();
              setJudgeMode((v) => !v);
            }}
            onSelectStage={startStage}
            onResetProgress={handleResetProgress}
          />
        )}

        {view === 'PLAYING' && activeStageId === 1 && (
          <Stage1JanouzTrail
            key={stageRunKey}
            onHudUpdate={handleHudUpdate}
            onComplete={handleStageComplete}
          />
        )}

        {view === 'PLAYING' && activeStageId === 2 && (
          <Stage2RareHerbs
            key={stageRunKey}
            onHudUpdate={handleHudUpdate}
            onComplete={handleStageComplete}
          />
        )}

        {view === 'PLAYING' && activeStageId === 3 && (
          <Stage3HandSpindle
            key={stageRunKey}
            onHudUpdate={handleHudUpdate}
            onComplete={handleStageComplete}
          />
        )}

        {view === 'PLAYING' && activeStageId === 4 && (
          <Stage4Pastures
            key={stageRunKey}
            onHudUpdate={handleHudUpdate}
            onComplete={handleStageComplete}
          />
        )}

        {view === 'PLAYING' && activeStageId === 5 && (
          <Stage5SummitCaravan
            key={stageRunKey}
            onHudUpdate={handleHudUpdate}
            onComplete={handleStageComplete}
          />
        )}

        {view === 'PLAYING' && activeStageId === 6 && (
          <Stage6GrandFestival
            key={stageRunKey}
            onHudUpdate={handleHudUpdate}
            onComplete={handleStageComplete}
          />
        )}

        {view === 'PLAYING' && activeStageId === 7 && (
          <Stage7SmartMachine
            key={stageRunKey}
            onHudUpdate={handleHudUpdate}
            onComplete={handleStageComplete}
          />
        )}

        {view === 'STAGE_COMPLETE' && lastResult && (
          <StageCompleteModal
            result={lastResult}
            onNextStage={handleNextStage}
            onReplay={() => startStage(lastResult.stageId)}
            onBackToMap={() => {
              soundEngine.playButtonClick();
              setView('MAP');
            }}
          />
        )}

        {view === 'GRAND_VICTORY' && (
          <GrandVictoryScreen
            progress={progress}
            onGoMap={() => {
              soundEngine.playButtonClick();
              setView('MAP');
            }}
            onReplayFestival={() => startStage(6)}
            onEnterSecretStage={() => startStage(7)}
          />
        )}

        {view === 'ROYAL_VICTORY' && (
          <Stage7VictoryScreen
            progress={progress}
            onGoMap={() => {
              soundEngine.playButtonClick();
              setView('MAP');
            }}
            onReplayStage7={() => startStage(7)}
          />
        )}
      </div>

      <footer className="border-t border-[#e5d8c2] py-4 px-4 text-center text-xs font-semibold text-[#7d6755]">
        مغامرة خيط السراة · مستوحاة من الطبيعة الجبلية والتراث العُماني في جبل السراة
      </footer>
      <OfflineBanner />
    </div>
  );
}
