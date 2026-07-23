import React from 'react';
import { useGetAgent } from '@workspace/api-client-react';
import { LEVELS } from '@/lib/constants';

export function ClearanceLadder({ codename }: { codename: string }) {
  const { data: agent } = useGetAgent(codename, { 
    query: { enabled: !!codename } 
  });
  
  const currentLevel = agent?.level || 'Rookie';
  const curIdx = LEVELS.findIndex(l => l.name === currentLevel);

  return (
    <div className="max-w-[760px] mx-auto mt-[64px] px-[20px] w-full">
      <div className="text-center mb-[24px]">
        <p className="text-[11.5px] tracking-[.3em] uppercase text-stamp m-0">clearance ladder</p>
        <h2 className="font-display text-[clamp(22px,4vw,30px)] m-0 mt-[8px] text-paper">how far can you go</h2>
      </div>
      
      <div className="flex gap-0 border border-line rounded-[12px] overflow-hidden w-full">
        {LEVELS.map((l, i) => {
          const isActive = i === curIdx;
          const isLocked = i > curIdx;
          
          return (
            <div 
              key={l.name}
              className={`flex-1 p-[16px_10px] text-center border-r border-line last:border-r-0 relative ${
                isActive ? 'bg-[linear-gradient(180deg,rgba(239,197,59,0.14),transparent)]' : 'bg-ink2'
              } ${isLocked ? 'opacity-45' : ''}`}
            >
              <div className="font-display text-[14px] text-paper">{l.name}</div>
              <div className="text-[10px] text-dim mt-[4px]">{l.min}+ pts</div>
              {isLocked && <div className="text-[10px] mt-[6px] tracking-wider text-dim">[LOCKED]</div>}
              
              {isActive && (
                <div className="absolute -top-[9px] left-[50%] -translate-x-[50%] bg-tape text-ink text-[9px] font-bold tracking-[.1em] px-[7px] py-[2px] rounded-[4px]">
                  YOU
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
