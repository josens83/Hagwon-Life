import { createContext, useContext, useReducer, useCallback, useEffect, type ReactNode, type Dispatch } from 'react';
import type { GameState, SaveData } from '../types/game';
import { gameReducer, createInitialState, type GameAction } from './gameReducer';

interface GameContextType {
  state: GameState;
  dispatch: Dispatch<GameAction>;
  saveGame: (name: string) => void;
  loadGame: (saveId: string) => void;
  getSaves: () => SaveData[];
  deleteSave: (saveId: string) => void;
}

const GameContext = createContext<GameContextType | null>(null);

const STORAGE_KEY = 'hagwon_life_saves';
const AUTO_SAVE_KEY = 'hagwon_life_autosave';

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, createInitialState(''));

  // 저장 기능
  const saveGame = useCallback((name: string) => {
    const saves = getSavesFromStorage();
    const newSave: SaveData = {
      id: `save_${Date.now()}`,
      name,
      savedAt: new Date(),
      playTime: state.turnNumber,
      gameState: state,
    };
    saves.push(newSave);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
  }, [state]);

  // 불러오기 기능
  const loadGame = useCallback((saveId: string) => {
    const saves = getSavesFromStorage();
    const save = saves.find(s => s.id === saveId);
    if (save) {
      dispatch({ type: 'LOAD_GAME', payload: save.gameState });
    }
  }, []);

  // 저장 목록 조회
  const getSaves = useCallback((): SaveData[] => {
    return getSavesFromStorage();
  }, []);

  // 저장 삭제
  const deleteSave = useCallback((saveId: string) => {
    const saves = getSavesFromStorage().filter(s => s.id !== saveId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
  }, []);

  // 자동 저장
  useEffect(() => {
    if (state.isPlaying && state.settings.autoSave && state.turnNumber > 0) {
      const autoSave: SaveData = {
        id: 'autosave',
        name: '자동 저장',
        savedAt: new Date(),
        playTime: state.turnNumber,
        gameState: state,
      };
      localStorage.setItem(AUTO_SAVE_KEY, JSON.stringify(autoSave));
    }
  }, [state.turnNumber, state.isPlaying, state.settings.autoSave, state]);

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        saveGame,
        loadGame,
        getSaves,
        deleteSave,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

function getSavesFromStorage(): SaveData[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}
