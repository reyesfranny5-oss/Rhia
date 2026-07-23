import React, { useEffect, useState } from 'react';

export function Header() {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    tick();
    const interval = setInterval(tick, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-line px-[20px] py-[18px] flex items-center justify-between flex-wrap gap-[10px] w-full">
      <div className="flex items-center gap-[10px]">
        <div className="w-[12px] h-[12px] bg-stamp"></div>
        <span className="text-[12px] tracking-[.22em] uppercase text-dim">
          Bureau of Small Dares
        </span>
      </div>
      <span className="text-[11px] text-dim tracking-[.1em]">
        FILE STATUS: ACTIVE {timeStr ? `· ${timeStr}` : ''}
      </span>
    </header>
  );
}
