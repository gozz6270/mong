import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState('ready'); // 'ready', 'inhale', 'hold', 'exhale'
  const [timeLeft, setTimeLeft] = useState(4);
  const [cycleCount, setCycleCount] = useState(0);
  const intervalRef = useRef(null);

  const phases = {
    inhale: { duration: 4, text: '들숨', instruction: '코로 천천히 숨을 들이쉽니다' },
    hold: { duration: 4, text: '참기', instruction: '숨을 잠시 참습니다' },
    exhale: { duration: 4, text: '날숨', instruction: '입으로 천천히 숨을 내쉽니다' },
  };

  useEffect(() => {
    if (isRunning && phase !== 'ready') {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // 다음 단계로 이동
            if (phase === 'inhale') {
              setPhase('hold');
              return phases.hold.duration;
            } else if (phase === 'hold') {
              setPhase('exhale');
              return phases.exhale.duration;
            } else if (phase === 'exhale') {
              setCycleCount((prev) => prev + 1);
              setPhase('inhale');
              return phases.inhale.duration;
            }
            return prev;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, phase]);

  const handleStart = () => {
    setIsRunning(true);
    setPhase('inhale');
    setTimeLeft(phases.inhale.duration);
    setCycleCount(0);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setPhase('ready');
    setTimeLeft(4);
    setCycleCount(0);
  };

  const getCircleSize = () => {
    if (phase === 'ready') return 50;
    if (phase === 'inhale') {
      const progress = (phases.inhale.duration - timeLeft) / phases.inhale.duration;
      return 50 + progress * 100; // 50% -> 150%
    }
    if (phase === 'hold') return 150;
    if (phase === 'exhale') {
      const progress = (phases.exhale.duration - timeLeft) / phases.exhale.duration;
      return 150 - progress * 100; // 150% -> 50%
    }
    return 50;
  };

  return (
    <div className="App">
      <div className="breathing-container">
        <h1 className="app-title">1분 호흡법</h1>
        <p className="app-subtitle">천천히 따라하며 마음을 진정시켜보세요</p>

        <div className="breathing-circle-wrapper">
          <div
            className={`breathing-circle ${phase}`}
            style={{ width: `${getCircleSize()}%`, height: `${getCircleSize()}%` }}
          >
            <div className="circle-inner">
              {phase !== 'ready' && (
                <>
                  <div className="phase-text">{phases[phase]?.text}</div>
                  <div className="timer-text">{timeLeft}</div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="instruction-text">
          {phase === 'ready' ? (
            <p>시작 버튼을 눌러 호흡을 시작하세요</p>
          ) : (
            <p>{phases[phase]?.instruction}</p>
          )}
        </div>

        <div className="controls">
          {!isRunning && phase === 'ready' && (
            <button className="btn btn-start" onClick={handleStart}>
              시작하기
            </button>
          )}
          {isRunning && (
            <button className="btn btn-pause" onClick={handlePause}>
              일시정지
            </button>
          )}
          {!isRunning && phase !== 'ready' && (
            <>
              <button className="btn btn-resume" onClick={handleStart}>
                계속하기
              </button>
              <button className="btn btn-reset" onClick={handleReset}>
                다시시작
              </button>
            </>
          )}
        </div>

        {cycleCount > 0 && (
          <div className="cycle-info">
            <p>완료한 호흡 사이클: {cycleCount}회</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
