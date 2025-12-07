
import { useGame } from '../../store/GameContext';
import { Card, CardHeader, CardBody } from '../common/Card';
import { Button } from '../common/Button';
import { ProgressBar } from '../common/ProgressBar';
import { formatMoney } from '../../utils/helpers';
import { STAGES } from '../../data/constants';
import type { GameStage } from '../../types/game';

export function StageProgress() {
  const { state, dispatch } = useGame();

  const stageOrder: GameStage[] = ['privateTutor', 'studyRoom', 'academy', 'expansion'];
  const currentIndex = stageOrder.indexOf(state.stage);
  const nextStage = currentIndex < stageOrder.length - 1 ? stageOrder[currentIndex + 1] : null;
  const nextStageInfo = nextStage ? STAGES[nextStage] : null;

  const progress = nextStageInfo
    ? Math.min(100, (state.money / nextStageInfo.requiredMoney) * 100)
    : 100;

  const canUpgrade = nextStageInfo && state.money >= nextStageInfo.requiredMoney;

  const handleUpgrade = () => {
    if (canUpgrade) {
      dispatch({ type: 'UPGRADE_STAGE' });
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <h2 className="text-lg font-bold text-gray-800">🚀 성장 단계</h2>
      </CardHeader>

      <CardBody>
        {/* 현재 스테이지 */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-2xl">
              {currentIndex === 0 ? '📚' : currentIndex === 1 ? '🏠' : currentIndex === 2 ? '🏫' : '🏢'}
            </div>
            <div>
              <div className="font-bold text-lg text-gray-800">
                {STAGES[state.stage].name}
              </div>
              <div className="text-sm text-gray-500">
                {STAGES[state.stage].description}
              </div>
            </div>
          </div>
        </div>

        {/* 스테이지 진행도 */}
        <div className="space-y-4">
          {stageOrder.map((stage, index) => {
            const stageInfo = STAGES[stage];
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isLocked = index > currentIndex;

            return (
              <div
                key={stage}
                className={`p-3 rounded-lg border-2 transition-all ${
                  isCurrent
                    ? 'border-primary-400 bg-primary-50'
                    : isCompleted
                    ? 'border-green-300 bg-green-50'
                    : 'border-gray-200 bg-gray-50 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">
                      {isCompleted ? '✅' : isCurrent ? '🔵' : '🔒'}
                    </span>
                    <span className={`font-medium ${isLocked ? 'text-gray-400' : 'text-gray-700'}`}>
                      {stageInfo.name}
                    </span>
                  </div>
                  {isLocked && (
                    <span className="text-sm text-gray-400">
                      {formatMoney(stageInfo.requiredMoney)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 다음 단계 진행 */}
        {nextStageInfo && (
          <div className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium text-gray-700">다음 단계까지</span>
              <span className="text-sm text-gray-500">
                {formatMoney(state.money)} / {formatMoney(nextStageInfo.requiredMoney)}
              </span>
            </div>
            <ProgressBar value={progress} color="bg-yellow-500" size="lg" />

            {canUpgrade && (
              <Button onClick={handleUpgrade} className="w-full mt-4">
                🚀 {nextStageInfo.name}로 성장하기
              </Button>
            )}
          </div>
        )}

        {!nextStageInfo && (
          <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 text-center">
            <div className="text-3xl mb-2">🏆</div>
            <div className="font-bold text-green-700">최고 단계 달성!</div>
            <div className="text-sm text-green-600">
              학원 제국을 완성했습니다!
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
