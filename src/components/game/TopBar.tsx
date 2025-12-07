
import { useGame } from '../../store/GameContext';
import { formatMoney, formatDate } from '../../utils/helpers';
import { STAGES } from '../../data/constants';

export function TopBar() {
  const { state, dispatch } = useGame();

  const handleSpeedChange = (speed: 1 | 2 | 3) => {
    dispatch({ type: 'SET_GAME_SPEED', payload: speed });
  };

  const handlePauseToggle = () => {
    if (state.isPaused) {
      dispatch({ type: 'RESUME_GAME' });
    } else {
      dispatch({ type: 'PAUSE_GAME' });
    }
  };

  const stageInfo = STAGES[state.stage];

  return (
    <header className="bg-white shadow-md px-4 py-3 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
        {/* 날짜 및 턴 정보 */}
        <div className="flex items-center gap-4">
          <div className="text-lg font-bold text-primary-600">
            {formatDate(state.currentDate)}
          </div>
          <div className="text-sm text-gray-500">
            Turn {state.turnNumber}
          </div>
        </div>

        {/* 핵심 지표 */}
        <div className="flex items-center gap-6">
          {/* 자금 */}
          <div className="flex items-center gap-2">
            <span className="text-xl">💰</span>
            <div>
              <div className={`font-bold ${state.money >= 0 ? 'text-gray-800' : 'text-red-600'}`}>
                {formatMoney(state.money)}
              </div>
              <div className="text-xs text-gray-500">자금</div>
            </div>
          </div>

          {/* 학생 수 */}
          <div className="flex items-center gap-2">
            <span className="text-xl">👨‍🎓</span>
            <div>
              <div className="font-bold text-gray-800">
                {state.students.length}/{state.maxStudents}
              </div>
              <div className="text-xs text-gray-500">학생</div>
            </div>
          </div>

          {/* 평판 */}
          <div className="flex items-center gap-2">
            <span className="text-xl">⭐</span>
            <div>
              <div className="font-bold text-gray-800">{state.reputation}</div>
              <div className="text-xs text-gray-500">평판</div>
            </div>
          </div>

          {/* 스트레스 */}
          <div className="flex items-center gap-2">
            <span className="text-xl">😰</span>
            <div>
              <div className={`font-bold ${state.stress >= 80 ? 'text-red-600' : state.stress >= 50 ? 'text-yellow-600' : 'text-gray-800'}`}>
                {state.stress}%
              </div>
              <div className="text-xs text-gray-500">스트레스</div>
            </div>
          </div>

          {/* 스테이지 */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-primary-50 rounded-lg">
            <span className="text-lg">🏫</span>
            <div className="text-sm font-medium text-primary-700">
              {stageInfo.name}
            </div>
          </div>
        </div>

        {/* 게임 컨트롤 */}
        <div className="flex items-center gap-2">
          {/* 일시정지/재생 */}
          <button
            onClick={handlePauseToggle}
            className={`p-2 rounded-lg transition-colors ${state.isPaused ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'} hover:bg-gray-200`}
          >
            {state.isPaused ? '▶️' : '⏸️'}
          </button>

          {/* 속도 조절 */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            {([1, 2, 3] as const).map((speed) => (
              <button
                key={speed}
                onClick={() => handleSpeedChange(speed)}
                className={`px-2 py-1 text-sm rounded transition-colors ${state.gameSpeed === speed ? 'bg-white shadow text-primary-600 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {speed}x
              </button>
            ))}
          </div>

          {/* 다음 주 진행 */}
          <button
            onClick={() => dispatch({ type: 'ADVANCE_WEEK' })}
            disabled={state.isPaused || !!state.currentEvent}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            다음 주 ➡️
          </button>
        </div>
      </div>
    </header>
  );
}
