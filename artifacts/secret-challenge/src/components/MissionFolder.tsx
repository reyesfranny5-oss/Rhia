import React, { useState } from 'react';
import { useGetAgent, useBriefMission, useCompleteMission, getGetAgentQueryKey, getGetLeaderboardQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { pickMission } from '@/lib/constants';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export function MissionFolder({ codename }: { codename: string }) {
  const queryClient = useQueryClient();
  const { data: agent } = useGetAgent(codename, { 
    query: { enabled: !!codename } 
  });
  
  const briefMission = useBriefMission();
  const completeMission = useCompleteMission();

  const [localState, setLocalState] = useState<'idle' | 'loading' | 'briefed' | 'accepted' | 'completed'>('idle');
  const [mission, setMission] = useState<any>(null);
  const [brief, setBrief] = useState<{briefing: string, note: string} | null>(null);

  const isLocked = agent?.todayCompleted;

  const handleBreakSeal = () => {
    if (!codename) {
      toast("Set your agent codename first.");
      return;
    }
    
    setLocalState('loading');
    const selectedMission = pickMission(agent?.level || 'Rookie');
    setMission(selectedMission);

    briefMission.mutate(
      { 
        data: { 
          codename: codename || 'Agent',
          category: selectedMission.cat,
          missionText: selectedMission.base,
          tier: selectedMission.tier,
          pts: selectedMission.pts
        } 
      },
      {
        onSuccess: (data) => {
          setBrief(data);
          setLocalState('briefed');
        },
        onError: () => {
          setBrief({
            briefing: selectedMission.base,
            note: "Uplink was jammed — plain-text mission delivered instead."
          });
          setLocalState('briefed');
        }
      }
    );
  };

  const handleAccept = () => {
    setLocalState('accepted');
    toast("Mission accepted — go do the thing.");
  };

  const handleComplete = () => {
    if (!mission) return;
    
    completeMission.mutate(
      { codename, data: { missionPoints: mission.pts, missionTier: mission.tier } },
      {
        onSuccess: (data) => {
          setLocalState('completed');
          toast(data.leveledUp ? `Clearance upgraded to ${data.level} ✦ +${mission.pts} pts` : `+${mission.pts} points logged`);
          queryClient.invalidateQueries({ queryKey: getGetAgentQueryKey(codename) });
          queryClient.invalidateQueries({ queryKey: getGetLeaderboardQueryKey() });
        }
      }
    );
  };

  return (
    <div className="max-w-[520px] mx-auto mt-[34px] px-5 text-center w-full">
      <div className="bg-gradient-to-b from-paper2 to-paper rounded-[10px_10px_4px_4px] p-[34px_26px_30px] relative shadow-[0_30px_50px_-25px_rgba(0,0,0,0.7)] text-paper-text w-full flex flex-col items-center min-h-[220px]">
        
        <div className="absolute -top-[13px] left-[24px] bg-paper2 text-paper-text text-[9.5px] tracking-[.14em] px-[10px] py-[4px] rounded-[4px_4px_0_0]">
          CASE FILE — DAILY OPS
        </div>

        <div className="w-full relative flex items-center justify-center flex-1">
          <AnimatePresence mode="wait">
            {isLocked ? (
              <motion.div 
                key="locked" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="flex flex-col items-center w-full"
              >
                <div className="text-[14px] font-mono text-paper-text/60 mt-4 mb-2">[LOCKED]</div>
                <p className="text-[12px] text-[#5B5237] tracking-[.04em]">Mission already filed today. Return tomorrow.</p>
              </motion.div>
            ) : localState === 'idle' ? (
              <motion.div 
                key="seal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center w-full"
              >
                <button 
                  onClick={handleBreakSeal}
                  className="w-[88px] h-[88px] rounded-full border-none cursor-pointer bg-[radial-gradient(circle_at_35%_30%,#D6362B,var(--color-stamp)_60%,var(--color-stamp-dim)_100%)] text-paper font-display text-[12px] tracking-[.05em] shadow-[0_10px_0_var(--color-stamp-dim),_0_20px_30px_-10px_rgba(0,0,0,0.6)] active:translate-y-[6px] active:shadow-[0_4px_0_var(--color-stamp-dim)] transition-transform duration-75"
                >
                  BREAK<br/>SEAL
                </button>
                <p className="mt-[14px] text-[11.5px] text-[#5B5237] tracking-[.04em]">
                  tap the seal to open today's file
                </p>
              </motion.div>
            ) : localState === 'loading' ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center w-full"
              >
                <p className="mt-[20px] text-[11.5px] text-[#5B5237] tracking-[.04em]">decrypting file…</p>
              </motion.div>
            ) : (
              <motion.div
                key="mission"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="text-left w-full relative"
              >
                <div className="flex items-center justify-between mb-[14px] flex-wrap gap-[8px]">
                  <span className="font-display text-[11px] tracking-[.1em] text-paper bg-stamp px-[10px] py-[4px] rounded-[3px] -rotate-2 inline-block">
                    {mission?.cat} · TIER {mission?.tier}
                  </span>
                  <span className="text-[11.5px] text-[#5B5237] font-bold">+{mission?.pts} PTS</span>
                </div>
                
                <div className="text-[14.5px] leading-[1.6] mb-[10px]">
                  {brief?.briefing}
                </div>
                
                <div className="text-[12px] italic text-[#6B6142] border-l-2 border-stamp pl-[10px] mb-[18px]">
                  {brief?.note}
                </div>

                <div className="flex gap-[10px] flex-wrap w-full">
                  {localState === 'briefed' && (
                    <>
                      <button 
                        onClick={handleAccept}
                        className="font-mono text-[12px] tracking-[.05em] uppercase px-[16px] py-[11px] rounded-[7px] cursor-pointer border border-transparent bg-paper-text text-paper hover:opacity-85 transition-opacity flex-1"
                      >
                        Accept mission
                      </button>
                      <button 
                        onClick={handleBreakSeal}
                        className="font-mono text-[12px] tracking-[.05em] uppercase px-[16px] py-[11px] rounded-[7px] cursor-pointer border border-[#8B7F55] text-[#5B5237] hover:border-paper-text hover:text-paper-text bg-transparent transition-colors flex-1"
                      >
                        Request new file
                      </button>
                    </>
                  )}
                  {localState === 'accepted' && (
                    <button 
                      onClick={handleComplete}
                      className="font-mono text-[13px] tracking-[.05em] uppercase px-[13px] py-[13px] rounded-[7px] cursor-pointer border border-transparent bg-stamp text-paper w-full hover:brightness-110 transition-all"
                    >
                      Mark mission complete
                    </button>
                  )}
                  {localState === 'completed' && (
                    <button 
                      onClick={() => toast("New files unlock daily — come back tomorrow.")}
                      className="font-mono text-[12px] tracking-[.05em] uppercase px-[16px] py-[11px] rounded-[7px] cursor-pointer border border-transparent bg-paper-text text-paper hover:opacity-85 transition-opacity w-full"
                    >
                      Come back tomorrow for the next file
                    </button>
                  )}
                </div>

                {localState === 'completed' && (
                  <motion.div
                    initial={{ scale: 0, rotate: -14, x: "-50%", y: "-50%" }}
                    animate={{ scale: 1, rotate: -14, x: "-50%", y: "-50%" }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    onAnimationComplete={() => {
                      setTimeout(() => {
                        const stamp = document.getElementById("completed-stamp");
                        if(stamp) stamp.style.opacity = '0';
                      }, 1800);
                    }}
                    id="completed-stamp"
                    className="absolute top-[38%] left-[50%] font-display text-[34px] text-stamp border-[5px] border-stamp rounded-[10px] px-[22px] py-[6px] bg-[rgba(233,220,184,0.92)] pointer-events-none transition-opacity duration-300 whitespace-nowrap"
                  >
                    COMPLETE
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
