import { useEffect, useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage';
import Wheel from './components/Wheel'
import History from './components/History'
import './styles/App.scss';

function App() {
  const [history, setHistory] = useLocalStorage('wheelHistory', []);

  const [stats, setStats] = useLocalStorage('wheelStats', {
    totalAttempts: 0,
    wins: 0,
    loses: 0, 
    todayAttempts: 0,
    lastResetDate: new Date().toDateString()
  });

  const [isSpinning, setIsSpinning] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(10);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const today = new Date().toDateString();
    if (stats.lastResetDate !== today) {
        setStats(prev => ({
            ...prev,
            todayAttempts: 0,
            lastResetDate: today
        }));
        setAttemptsLeft(5);
    } else {
        setAttemptsLeft(5 - stats.todayAttempts);
    }
  }, []);

  //показ уведомлений
  const showNotification = (message, type = 'error') => {
    setNotification({ message, type });
  };

  const handleSpinComplete = (prize, index) => {
    const newHistoryItem = {
        prize: prize.text,
        isWin: prize.isWin,
        timestamp: new Date().toISOString(),
        index: index
    };

    setHistory(prev => [newHistoryItem, ...prev.slice(0, 15)]);

    setStats(prev => ({
        ...prev,
        totalAttempts: prev.totalAttempts +1,
        todayAttempts: prev.todayAttempts +1,
        wins: prize.isWin ? prev.wins + 1 : prev.wins,
        loses: !prize.isWin ? prev.loses + 1 : prev.loses,
    }));
    
    setAttemptsLeft(prev => prev - 1);
  };

  const handleClearHistory = () => {
    if (window.confirm('Вы уверены, что хотите очистить историю?')) {
        setHistory([]);
        setStats({
            totalAttempts: 0,
            wins: 0,
            loses: 0,
            todayAttempts: stats.todayAttempts,
            lastResetDate: stats.lastResetDate
        });
    }
  };

  return (
    <div className="app">
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
      
      <div className="wheel-container">
        

        <Wheel
          onSpinComplete={handleSpinComplete}
          attemptsLeft={attemptsLeft}
          isSpinning={isSpinning}
          setIsSpinning={setIsSpinning}
        />
      </div>
      <History
        history={history}
        stats={stats}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}

export default App;