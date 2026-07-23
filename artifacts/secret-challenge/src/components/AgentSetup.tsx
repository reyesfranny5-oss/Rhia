import React, { useEffect, useRef, useState } from 'react';
import { useGetAgent, useUpsertAgent, getGetAgentQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

interface AgentSetupProps {
  codename: string;
  onCodenameChange: (name: string) => void;
}

export function AgentSetup({ codename, onCodenameChange }: AgentSetupProps) {
  const queryClient = useQueryClient();
  const [localName, setLocalName] = useState(codename);
  const { data: agent } = useGetAgent(codename, { 
    query: { enabled: !!codename && codename.length > 0 } 
  });
  const upsertAgent = useUpsertAgent();
  
  useEffect(() => {
    setLocalName(codename);
  }, [codename]);

  const initRef = useRef(false);
  const mutateRef = useRef(upsertAgent.mutate);
  mutateRef.current = upsertAgent.mutate;

  useEffect(() => {
    if (codename && !initRef.current) {
      initRef.current = true;
      mutateRef.current({ data: { codename } }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetAgentQueryKey(codename) })
      });
    }
  }, [codename, queryClient]);

  const handleBlurOrEnter = () => {
    const newName = localName.trim();
    if (newName && newName !== codename) {
      onCodenameChange(newName);
      upsertAgent.mutate({ data: { codename: newName } }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetAgentQueryKey(newName) })
      });
    }
  };

  const points = agent?.points ?? 0;
  const streak = agent?.streak ?? 0;
  const level = agent?.level ?? 'Rookie';

  return (
    <div className="max-w-[520px] mx-auto mt-[30px] px-5 flex gap-[10px] items-end flex-wrap justify-center">
      <div className="flex-1 min-w-[220px]">
        <label className="block text-[10.5px] tracking-[.16em] uppercase text-dim mb-[7px]">
          Agent codename
        </label>
        <input 
          type="text"
          value={localName}
          onChange={(e) => setLocalName(e.target.value)}
          onBlur={handleBlurOrEnter}
          onKeyDown={(e) => { if (e.key === 'Enter') handleBlurOrEnter() }}
          placeholder="e.g. Sparrow"
          className="w-full bg-ink2 border border-line text-paper font-mono text-[14px] px-[12px] py-[10px] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-stamp focus:ring-offset-1 focus:ring-offset-ink2"
        />
      </div>
      
      <div className="flex gap-[8px] justify-center flex-wrap mt-[22px] w-full">
        <div className="bg-ink2 border border-line rounded-[8px] px-[14px] py-[9px] text-[11px] tracking-[.05em] text-center min-w-[96px] flex-1">
          <b className="block font-display text-[17px] text-tape mb-[2px]">{points}</b>
          points
        </div>
        <div className="bg-ink2 border border-line rounded-[8px] px-[14px] py-[9px] text-[11px] tracking-[.05em] text-center min-w-[96px] flex-1">
          <b className="block font-display text-[17px] text-tape mb-[2px]">{streak}</b>
          day streak
        </div>
        <div className="bg-ink2 border border-line rounded-[8px] px-[14px] py-[9px] text-[11px] tracking-[.05em] text-center min-w-[96px] flex-1">
          <b className="block font-display text-[17px] text-tape mb-[2px]">{level}</b>
          clearance
        </div>
      </div>
    </div>
  );
}
