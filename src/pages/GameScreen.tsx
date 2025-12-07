import { useEffect, useCallback } from 'react';
import { useGame } from '../store/GameContext';
import { TopBar } from '../components/game/TopBar';
import { StudentList } from '../components/game/StudentList';
import { FinancePanel } from '../components/game/FinancePanel';
import { MarketingPanel } from '../components/game/MarketingPanel';
import { StageProgress } from '../components/game/StageProgress';
import { EventModal } from '../components/game/EventModal';
import { selectRandomEvent } from '../data/events';
import { GAME_BALANCE } from '../data/constants';

export function GameScreen() {
  const { state, dispatch } = useGame();

  // 랜덤 이벤트 체크 (매 턴마다)
  const checkRandomEvent = useCallback(() => {
    if (state.currentEvent || state.isPaused) return;

    const event = selectRandomEvent(state.stage, state.eventHistory);
    if (event) {
      dispatch({ type: 'TRIGGER_EVENT', payload: event });
    }
  }, [state.stage, state.eventHistory, state.currentEvent, state.isPaused, dispatch]);

  // 게임 오버 체크
  const checkGameOver = useCallback(() => {
    // 파산 체크
    if (state.money <= GAME_BALANCE.BANKRUPTCY_THRESHOLD) {
      alert('💔 파산! 자금이 바닥났습니다...');
      return true;
    }

    // 번아웃 체크
    if (state.stress >= GAME_BALANCE.BURNOUT_THRESHOLD) {
      alert('😵 번아웃! 스트레스가 한계에 도달했습니다...');
      return true;
    }

    return false;
  }, [state.money, state.stress]);

  // 턴 변경 시 이벤트 체크
  useEffect(() => {
    if (state.turnNumber > 0) {
      checkGameOver();
      checkRandomEvent();
    }
  }, [state.turnNumber, checkRandomEvent, checkGameOver]);

  return (
    <div className="min-h-screen bg-gray-100">
      <TopBar />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 왼쪽: 학생 관리 */}
          <div className="lg:col-span-2 space-y-6">
            <StudentList />
          </div>

          {/* 오른쪽: 사이드바 */}
          <div className="space-y-6">
            <FinancePanel />
            <MarketingPanel />
            <StageProgress />
          </div>
        </div>
      </main>

      {/* 이벤트 모달 */}
      <EventModal />
    </div>
  );
}
