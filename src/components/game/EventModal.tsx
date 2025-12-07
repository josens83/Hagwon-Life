import { useGame } from '../../store/GameContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { formatMoney } from '../../utils/helpers';

export function EventModal() {
  const { state, dispatch } = useGame();

  if (!state.currentEvent) return null;

  const event = state.currentEvent;

  const handleChoice = (choiceIndex: number) => {
    if (event.choices && event.choices[choiceIndex]) {
      dispatch({ type: 'RESOLVE_EVENT', payload: event.choices[choiceIndex] });
    }
  };

  const handleDismiss = () => {
    if (event.type !== 'choice') {
      dispatch({ type: 'RESOLVE_EVENT', payload: null });
    }
  };

  const getEventTypeIcon = () => {
    switch (event.type) {
      case 'positive':
        return '🎉';
      case 'negative':
        return '⚠️';
      case 'choice':
        return '🤔';
      default:
        return '📢';
    }
  };

  const getEventTypeBg = () => {
    switch (event.type) {
      case 'positive':
        return 'from-green-50 to-emerald-50';
      case 'negative':
        return 'from-red-50 to-orange-50';
      case 'choice':
        return 'from-blue-50 to-indigo-50';
      default:
        return 'from-gray-50 to-slate-50';
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={() => {}}
      title={`${getEventTypeIcon()} ${event.title}`}
      size="md"
    >
      <div className={`p-4 rounded-xl bg-gradient-to-br ${getEventTypeBg()} mb-4`}>
        <p className="text-gray-700 leading-relaxed">
          {event.description}
        </p>
      </div>

      {/* 효과 표시 (선택형이 아닌 경우) */}
      {event.type !== 'choice' && event.effects && (
        <div className="mb-6 p-4 bg-gray-100 rounded-lg">
          <h4 className="text-sm font-semibold text-gray-600 mb-2">결과</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {event.effects.money !== 0 && (
              <div className={event.effects.money > 0 ? 'text-green-600' : 'text-red-600'}>
                💰 {event.effects.money > 0 ? '+' : ''}{formatMoney(event.effects.money)}
              </div>
            )}
            {event.effects.reputation !== 0 && (
              <div className={event.effects.reputation > 0 ? 'text-green-600' : 'text-red-600'}>
                ⭐ 평판 {event.effects.reputation > 0 ? '+' : ''}{event.effects.reputation}
              </div>
            )}
            {event.effects.stress !== 0 && (
              <div className={event.effects.stress < 0 ? 'text-green-600' : 'text-red-600'}>
                😰 스트레스 {event.effects.stress > 0 ? '+' : ''}{event.effects.stress}
              </div>
            )}
            {event.effects.studentChange !== 0 && (
              <div className={event.effects.studentChange > 0 ? 'text-green-600' : 'text-red-600'}>
                👨‍🎓 학생 {event.effects.studentChange > 0 ? '+' : ''}{event.effects.studentChange}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 선택지 (선택형 이벤트) */}
      {event.type === 'choice' && event.choices && (
        <div className="space-y-3">
          {event.choices.map((choice, index) => (
            <button
              key={choice.id}
              onClick={() => handleChoice(index)}
              className="w-full p-4 text-left bg-white border-2 border-gray-200 rounded-xl hover:border-primary-400 hover:bg-primary-50 transition-all group"
            >
              <div className="font-medium text-gray-800 group-hover:text-primary-700 mb-2">
                {index + 1}. {choice.text}
              </div>
              {choice.effects && (
                <div className="flex flex-wrap gap-2 text-xs">
                  {choice.effects.money != null && choice.effects.money !== 0 && (
                    <span className={`px-2 py-1 rounded ${choice.effects.money > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      💰 {choice.effects.money > 0 ? '+' : ''}{formatMoney(choice.effects.money)}
                    </span>
                  )}
                  {choice.effects.reputation != null && choice.effects.reputation !== 0 && (
                    <span className={`px-2 py-1 rounded ${choice.effects.reputation > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      ⭐ {choice.effects.reputation > 0 ? '+' : ''}{choice.effects.reputation}
                    </span>
                  )}
                  {choice.effects.stress != null && choice.effects.stress !== 0 && (
                    <span className={`px-2 py-1 rounded ${choice.effects.stress < 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      😰 {choice.effects.stress > 0 ? '+' : ''}{choice.effects.stress}
                    </span>
                  )}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* 확인 버튼 (선택형이 아닌 경우) */}
      {event.type !== 'choice' && (
        <Button onClick={handleDismiss} className="w-full mt-4">
          확인
        </Button>
      )}
    </Modal>
  );
}
