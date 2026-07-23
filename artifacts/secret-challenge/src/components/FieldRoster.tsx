import React from 'react';
import { useGetAgent, useGetLeaderboard } from '@workspace/api-client-react';

export function FieldRoster({ codename }: { codename: string }) {
  const { data: leaderboard = [] } = useGetLeaderboard();
  const { data: agent } = useGetAgent(codename, { 
    query: { enabled: !!codename } 
  });

  const initials = (name: string) => {
    return name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  };

  let displayList = [...leaderboard];
  const agentInList = displayList.find(r => r.codename.toLowerCase() === codename?.toLowerCase());
  
  if (agent && codename && !agentInList) {
    displayList.push({
      codename: codename,
      points: agent.points,
      level: agent.level,
      rank: 0 
    });
  }

  displayList.sort((a, b) => b.points - a.points);
  
  return (
    <div className="max-w-[760px] mx-auto mt-[64px] px-[20px] pb-[70px] w-full">
      <div className="text-center mb-[24px]">
        <p className="text-[11.5px] tracking-[.3em] uppercase text-stamp m-0">field roster</p>
        <h2 className="font-display text-[clamp(22px,4vw,30px)] m-0 mt-[8px] text-paper">agents competing near you</h2>
      </div>
      
      <div className="border border-line rounded-[12px] overflow-hidden w-full">
        {displayList.map((r, i) => {
          const isYou = codename && r.codename.toLowerCase() === codename.toLowerCase();
          
          return (
            <div 
              key={r.codename + i}
              className={`flex items-center gap-[14px] p-[13px_16px] border-b border-line last:border-b-0 ${
                isYou ? 'bg-[linear-gradient(90deg,rgba(239,197,59,0.10),transparent)]' : 'bg-ink2'
              }`}
            >
              <div className={`font-display text-[15px] w-[26px] ${i === 0 ? 'text-tape' : 'text-dim'}`}>
                #{i + 1}
              </div>
              <div className="w-[34px] h-[34px] rounded-full bg-ink3 border border-line flex items-center justify-center text-[11px] font-bold text-paper shrink-0">
                {initials(isYou ? (codename || 'You') : r.codename)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] text-paper truncate">
                  {r.codename} {isYou && '(you)'}
                </div>
                <div className="text-[10px] text-dim mt-[2px]">
                  {r.level} clearance
                </div>
              </div>
              <div className="font-display text-[15px] text-tape whitespace-nowrap">
                {r.points}
              </div>
            </div>
          );
        })}
        {displayList.length === 0 && (
          <div className="p-[20px] text-center text-dim text-[13px]">
            No agents found. Be the first to break a seal.
          </div>
        )}
      </div>
    </div>
  );
}
