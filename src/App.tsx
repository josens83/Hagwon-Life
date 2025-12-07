import { useState, useEffect } from 'react';
import { GameProvider, useGame } from './store/GameContext';
import { AuthProvider, useAuth } from './store/AuthContext';
import { StartScreen } from './pages/StartScreen';
import { GameScreen } from './pages/GameScreen';
import { AuthScreen } from './pages/AuthScreen';
import { PaymentScreen } from './pages/PaymentScreen';

type AppScreen = 'auth' | 'start' | 'game';

function AppContent() {
  const { state, dispatch, getSaves, loadGame, deleteSave } = useGame();
  const { user } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('auth');
  const [showPayment, setShowPayment] = useState(false);

  const handleAuthComplete = () => {
    setCurrentScreen('start');
  };

  const handleNewGame = (playerName: string) => {
    dispatch({ type: 'START_NEW_GAME', payload: { playerName } });
    setCurrentScreen('game');
  };

  const handleLoadGame = (saveId: string) => {
    loadGame(saveId);
    setCurrentScreen('game');
  };

  // 비프리미엄 사용자에게 결제 유도 (10턴 후)
  useEffect(() => {
    if (currentScreen === 'game' && user && !user.isPremium && state.turnNumber === 10) {
      setShowPayment(true);
    }
  }, [currentScreen, user, state.turnNumber]);

  return (
    <>
      {currentScreen === 'auth' && (
        <AuthScreen onComplete={handleAuthComplete} />
      )}

      {currentScreen === 'start' && (
        <StartScreen
          onNewGame={handleNewGame}
          onLoadGame={handleLoadGame}
          getSaves={getSaves}
          deleteSave={deleteSave}
        />
      )}

      {currentScreen === 'game' && <GameScreen />}

      {showPayment && (
        <PaymentScreen onClose={() => setShowPayment(false)} />
      )}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <GameProvider>
        <AppContent />
      </GameProvider>
    </AuthProvider>
  );
}

export default App;
