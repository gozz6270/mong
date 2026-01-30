'use client'

import { useEffect, useMemo, useRef, useState } from 'react';
import './globals.css';

export default function Home() {
  const INHALE_SEC = 4;
  const EXHALE_SEC = 5;
  const TOTAL_CYCLES = 6; // 총 6회

  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'done'
  const [phase, setPhase] = useState('inhale'); // 'inhale' | 'exhale'
  const [phaseLeft, setPhaseLeft] = useState(INHALE_SEC);
  const [cyclesLeft, setCyclesLeft] = useState(TOTAL_CYCLES);
  const [phaseKey, setPhaseKey] = useState(0); // phase 변경 때만 애니메이션 재시작

  const phaseEndAtRef = useRef(null); // 현재 phase 종료 시각(ms)
  const cyclesLeftRef = useRef(TOTAL_CYCLES);
  const tickRef = useRef(null);
  const audioRef = useRef(null);

  // Hydration 에러 방지: particles를 클라이언트에서만 생성
  const [particles, setParticles] = useState([]);
  
  useEffect(() => {
    const count = 18;
    setParticles(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 2 + Math.random() * 3,
        delay: Math.random() * 4,
        duration: 6 + Math.random() * 6,
        opacity: 0.35 + Math.random() * 0.55,
      }))
    );
  }, []);

  // 명상 음악 초기화 (HTML5 Audio)
  useEffect(() => {
    // public/music.mp3 재생
    const musicUrl = '/music.mp3';
    
    const audio = new Audio(musicUrl);
    audio.loop = true;
    audio.volume = 0.6; // 볼륨 더 크게 (60%)
    audioRef.current = audio;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const startMusicNow = () => {
    if (!audioRef.current) return;
    try {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } catch (err) {
      // ignore
    }
  };

  const stopMusicNow = () => {
    if (!audioRef.current) return;
    try {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    } catch (err) {
      // ignore
    }
  };

  const reset = () => {
    stopMusicNow();
    setStatus('idle');
    setPhase('inhale');
    setPhaseLeft(INHALE_SEC);
    setCyclesLeft(TOTAL_CYCLES);
    setPhaseKey((k) => k + 1);
    phaseEndAtRef.current = null;
    cyclesLeftRef.current = TOTAL_CYCLES;
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  const start = () => {
    // 사용자 클릭 이벤트 안에서 오디오를 시작해야 브라우저가 허용함
    startMusicNow();
    const now = Date.now();
    phaseEndAtRef.current = now + INHALE_SEC * 1000;
    setStatus('running');
    setPhase('inhale');
    setPhaseLeft(INHALE_SEC);
    setCyclesLeft(TOTAL_CYCLES);
    cyclesLeftRef.current = TOTAL_CYCLES;
    setPhaseKey((k) => k + 1);
  };

  // 타임스탬프 기반 tick: setInterval 드리프트 최소화 + UI는 텍스트만 변경
  useEffect(() => {
    if (status !== 'running') {
      if (tickRef.current) {
        clearInterval(tickRef.current);
        tickRef.current = null;
      }
      return;
    }

    tickRef.current = setInterval(() => {
      const now = Date.now();
      const phaseEndAt = phaseEndAtRef.current;
      if (!phaseEndAt) return;
      const phaseRemain = Math.max(0, Math.ceil((phaseEndAt - now) / 1000));

      setPhaseLeft(phaseRemain);

      if (phaseRemain <= 0) {
        // phase 전환(리렌더는 4~6초에 한 번)
        if (phase === 'inhale') {
          setPhase('exhale');
          phaseEndAtRef.current = now + EXHALE_SEC * 1000;
          setPhaseLeft(EXHALE_SEC);
        } else {
          const nextCycles = Math.max(0, cyclesLeftRef.current - 1);
          cyclesLeftRef.current = nextCycles;
          setCyclesLeft(nextCycles);

          if (nextCycles <= 0) {
            // 완료되어도 음악은 계속 재생
            setStatus('done');
            return;
          }
          setPhase('inhale');
          phaseEndAtRef.current = now + INHALE_SEC * 1000;
          setPhaseLeft(INHALE_SEC);
        }
        setPhaseKey((k) => k + 1);
      }
    }, 200);

    return () => {
      if (tickRef.current) {
        clearInterval(tickRef.current);
        tickRef.current = null;
      }
    };
  }, [status, phase, phaseLeft]);

  const phaseText = phase === 'inhale' ? '들숨' : '날숨';
  const guideText =
    status === 'idle'
      ? '시작을 눌러 호흡을 시작해요.'
      : status === 'done'
        ? '완료! 수고했어요.'
        : phase === 'inhale'
          ? '코로 천천히 숨을 들이쉬세요.'
          : '입으로 길게 숨을 내쉬세요.';

  const animationStateClass = status === 'running' ? 'is-running' : 'is-idle';

  return (
    <div className={`App v2 ${animationStateClass}`} data-phase={phase} data-status={status}>
      <div className="particles" aria-hidden="true">
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ))}
      </div>

      <main className="breathing-container">
        <h1 className="app-title">1분 호흡법</h1>
        <p className="app-subtitle">천천히 따라하며 마음을 진정해요.</p>

        <section className="breathing-section">
          <p className="instruction-text-top">{guideText}</p>

          <div className="breathing-circle-wrapper">
            {status === 'running' && (
              <div className={`progress-ring ${phase}`} aria-hidden="true">
                <svg className="progress-svg" viewBox="0 0 200 200">
                  <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#5EEAD4" />
                      <stop offset="100%" stopColor="#FDE047" />
                    </linearGradient>
                  </defs>
                  <circle className="progress-ring-background" cx="100" cy="100" r="90" />
                  <circle
                    key={phaseKey}
                    className={`progress-ring-fill ${phase}`}
                    cx="100"
                    cy="100"
                    r="90"
                  />
                </svg>
              </div>
            )}

            <div key={phaseKey} className={`breathing-circle ${phase}`}>
              <div className="circle-inner">
                {status === 'done' ? (
                  <>
                    <div className="phase-text">완료</div>
                    <div className="timer-text">✓</div>
                  </>
                ) : status === 'idle' ? (
                  <>
                    <div className="phase-text">준비</div>
                    <div className="seconds-text">시작을 눌러주세요</div>
                  </>
                ) : (
                  <>
                    <div className="phase-text">{phaseText}</div>
                    <div className="timer-text">{phaseLeft}</div>
                    <div className="seconds-text">초</div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {status === 'running' && (
          <div className="time-remaining">
            <div className="time-remaining-value">{cyclesLeft}회</div>
            <div className="time-remaining-label">남은 횟수 (총 {TOTAL_CYCLES}회)</div>
          </div>
        )}

        <div className="controls">
          {status === 'idle' && (
            <button className="btn btn-start" onClick={start}>
              시작
            </button>
          )}

          {status === 'running' && (
            <>
              <button className="btn btn-ghost" onClick={reset}>
                다시하기
              </button>
            </>
          )}

          {status === 'done' && (
            <button className="btn btn-start" onClick={reset}>
              다시하기
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

