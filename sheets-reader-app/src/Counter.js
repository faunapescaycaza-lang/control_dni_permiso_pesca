import React, { useState, useEffect } from 'react';

const Counter = ({ title, endValue, prefix = '' }) => {
  const [count, setCount] = useState(0);
  const animationDuration = 1500; // in milliseconds

  useEffect(() => {
    if (endValue === null || endValue === undefined) {
        // Reset count when data is being re-fetched
        setCount(0);
        return;
    };

    let start = 0;
    const end = parseInt(endValue, 10);
    if (start === end) {
        setCount(end);
        return;
    };

    const range = end - start;
    const startTime = new Date().getTime();
    const endTime = startTime + animationDuration;

    const run = () => {
        const now = new Date().getTime();
        const remaining = Math.max((endTime - now) / animationDuration, 0);
        const value = Math.round(end - (remaining * range));
        setCount(value);
        if (value !== end) {
            requestAnimationFrame(run);
        }
    }

    requestAnimationFrame(run);

  }, [endValue]);

  if (endValue === null || endValue === undefined) {
      return (
        <div className="counter-widget">
            <div className="counter-title">{title}</div>
            <div className="loading-text">Cargando...</div>
        </div>
      )
  }

  return (
    <div className="counter-widget">
      <div className="counter-title">{title}</div>
      <div className="counter-value">{prefix}{count.toLocaleString()}</div>
    </div>
  );
};

export default Counter;
