import React from 'react';

export function Hero() {
  return (
    <div className="max-w-[760px] mx-auto text-center px-[20px] pt-[50px] pb-[10px]">
      <p className="text-[11.5px] tracking-[.3em] uppercase text-stamp m-0 mb-[16px]">
        classified · daily ops
      </p>
      <h1 className="font-display text-[clamp(32px,7vw,58px)] leading-[1.05] m-0 text-paper tracking-[.01em]">
        THE SECRET<br/>
        <span className="bg-redact text-redact rounded-[2px] px-[6px] shadow-[inset_0_0_0_1px_rgba(233,220,184,0.08)]">CHALLENGE</span>
      </h1>
      <p className="text-dim text-[14px] max-w-[480px] mx-auto mt-[18px] leading-[1.6]">
        One mission a day. Simple on paper, uncomfortable in practice. Complete it, earn clearance, unlock the harder file.
      </p>
    </div>
  );
}
