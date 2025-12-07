import { useState, useEffect } from 'react';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import type { SaveData } from '../types/game';

interface StartScreenProps {
  onNewGame: (playerName: string) => void;
  onLoadGame: (saveId: string) => void;
  getSaves: () => SaveData[];
  deleteSave: (saveId: string) => void;
}

export function StartScreen({
  onNewGame,
  onLoadGame,
  getSaves,
  deleteSave,
}: StartScreenProps) {
  const [showNewGame, setShowNewGame] = useState(false);
  const [showLoadGame, setShowLoadGame] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [saves, setSaves] = useState<SaveData[]>([]);

  useEffect(() => {
    setSaves(getSaves());
  }, [getSaves]);

  const handleNewGame = () => {
    if (playerName.trim()) {
      onNewGame(playerName.trim());
    }
  };

  const handleDeleteSave = (saveId: string) => {
    if (confirm('정말 이 저장 데이터를 삭제하시겠습니까?')) {
      deleteSave(saveId);
      setSaves(getSaves());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
      {/* 배경 효과 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-lg w-full">
        {/* 로고 및 타이틀 */}
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">🎓</div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            학원 강사 시뮬레이터
          </h1>
          <p className="text-lg text-blue-200">
            1인 과외 강사에서 대형 학원 원장까지
          </p>
          <p className="text-sm text-blue-300/60 mt-2">
            Academy Instructor Simulator
          </p>
        </div>

        {/* 메인 메뉴 */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 space-y-4">
          <Button
            onClick={() => setShowNewGame(true)}
            className="w-full py-4 text-lg"
            size="lg"
          >
            🎮 새 게임 시작
          </Button>

          <Button
            onClick={() => setShowLoadGame(true)}
            variant="secondary"
            className="w-full py-4 text-lg bg-white/20 hover:bg-white/30 text-white"
            size="lg"
            disabled={saves.length === 0}
          >
            📂 이어하기 {saves.length > 0 && `(${saves.length})`}
          </Button>

          <div className="pt-4 border-t border-white/20 flex gap-2">
            <Button
              variant="ghost"
              className="flex-1 text-white/70 hover:text-white hover:bg-white/10"
            >
              ⚙️ 설정
            </Button>
            <Button
              variant="ghost"
              className="flex-1 text-white/70 hover:text-white hover:bg-white/10"
            >
              📖 도움말
            </Button>
          </div>
        </div>

        {/* 버전 정보 */}
        <div className="text-center mt-8 text-blue-300/50 text-sm">
          Version 1.0.0
        </div>
      </div>

      {/* 새 게임 모달 */}
      <Modal
        isOpen={showNewGame}
        onClose={() => setShowNewGame(false)}
        title="🎮 새 게임 시작"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              캐릭터 이름
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="이름을 입력하세요"
              className="input-field"
              maxLength={10}
            />
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-medium text-blue-800 mb-2">📚 게임 소개</h4>
            <p className="text-sm text-blue-700">
              당신은 이제 막 사회에 첫 발을 내딛은 과외 선생입니다.
              열정과 노력으로 자신만의 학원 제국을 세워보세요!
            </p>
          </div>

          <div className="bg-yellow-50 rounded-lg p-4">
            <h4 className="font-medium text-yellow-800 mb-2">⚡ 시작 조건</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• 초기 자금: 50만원</li>
              <li>• 최대 학생: 5명</li>
              <li>• 목표: 1,000만원 모아 공부방 개설!</li>
            </ul>
          </div>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowNewGame(false)}
              className="flex-1"
            >
              취소
            </Button>
            <Button
              onClick={handleNewGame}
              disabled={!playerName.trim()}
              className="flex-1"
            >
              시작하기
            </Button>
          </div>
        </div>
      </Modal>

      {/* 불러오기 모달 */}
      <Modal
        isOpen={showLoadGame}
        onClose={() => setShowLoadGame(false)}
        title="📂 저장된 게임"
        size="lg"
      >
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {saves.map((save) => (
            <div
              key={save.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div
                className="flex-1 cursor-pointer"
                onClick={() => onLoadGame(save.id)}
              >
                <div className="font-medium text-gray-800">{save.name}</div>
                <div className="text-sm text-gray-500">
                  {new Date(save.savedAt).toLocaleString()} · Turn {save.playTime}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => onLoadGame(save.id)}
                >
                  불러오기
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDeleteSave(save.id)}
                >
                  삭제
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
