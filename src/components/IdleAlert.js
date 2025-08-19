import React, { useEffect, useRef, useState } from 'react';

const IDLE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export default function IdleAlert() {
  const [isIdle, setIsIdle] = useState(false);
  const timerRef = useRef(null);

  const resetTimer = () => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsIdle(true);
      alert('System has been idle for 5 minutes!');
    }, IDLE_TIMEOUT);
  };

  const handleActivity = () => {
    if (isIdle) setIsIdle(false);
    resetTimer();
  };

  useEffect(() => {
    // List of events that indicate activity
    const events = ['mousemove', 'keydown', 'scroll', 'click'];

    events.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    resetTimer(); // Start timer on mount

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
      clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div>
      <h2>{isIdle ? 'Idle' : 'Active'}</h2>
      <p>Interact with the page to reset the idle timer.</p>
    </div>
  );
}
