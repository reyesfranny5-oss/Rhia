import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { AgentSetup } from '@/components/AgentSetup';
import { MissionFolder } from '@/components/MissionFolder';
import { ClearanceLadder } from '@/components/ClearanceLadder';
import { FieldRoster } from '@/components/FieldRoster';

export default function Home() {
  const [codename, setCodename] = useState(() => {
    return localStorage.getItem('sc_codename') || '';
  });

  const handleCodenameChange = (newCodename: string) => {
    setCodename(newCodename);
    localStorage.setItem('sc_codename', newCodename);
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center overflow-x-hidden pb-[70px]">
      <div className="w-full">
        <Header />
        <Hero />
        <AgentSetup codename={codename} onCodenameChange={handleCodenameChange} />
        <MissionFolder codename={codename} />
        <ClearanceLadder codename={codename} />
        <FieldRoster codename={codename} />
        <footer className="text-center mt-16 px-5 text-dim text-[10.5px] tracking-[.08em]">
          THE SECRET CHALLENGE — CONCEPT DEMO · missions are prompts for real life, not medical or safety advice
        </footer>
      </div>
    </div>
  );
}
