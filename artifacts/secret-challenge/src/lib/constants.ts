export const LEVELS = [
  { name: "Rookie", min: 0 },
  { name: "Operative", min: 50 },
  { name: "Specialist", min: 150 },
  { name: "Ghost", min: 350 },
  { name: "Legend", min: 700 },
];

export const MISSION_POOL = [
  { tier: 1, cat: "SOCIAL", pts: 15, base: "Compliment three strangers today, genuinely." },
  { tier: 1, cat: "MENTAL", pts: 10, base: "Read five pages of a book you keep meaning to start." },
  { tier: 1, cat: "PHYSICAL", pts: 15, base: "Walk 10,000 steps before the day ends." },
  { tier: 1, cat: "COURAGE", pts: 15, base: "Eat something you've never tried before." },
  { tier: 2, cat: "SOCIAL", pts: 25, base: "Call someone you haven't spoken to in over a year." },
  { tier: 2, cat: "MENTAL", pts: 25, base: "Learn one magic trick well enough to perform it tonight." },
  { tier: 2, cat: "COURAGE", pts: 30, base: "Ask a stranger a question you'd normally keep to yourself." },
  { tier: 2, cat: "PHYSICAL", pts: 25, base: "Take a cold shower, full length, no shortcuts." },
  { tier: 3, cat: "COURAGE", pts: 45, base: "Do something today that scares you a little, on purpose." },
  { tier: 3, cat: "SOCIAL", pts: 50, base: "Have a real conversation with someone you disagree with." },
  { tier: 3, cat: "MENTAL", pts: 45, base: "Spend an hour with no phone, no screens, no music." },
  { tier: 3, cat: "PHYSICAL", pts: 55, base: "Push your body further today than you have all month." },
];

export function getUnlockedTier(levelName: string) {
  const idx = LEVELS.findIndex(l => l.name === levelName);
  if (idx <= 1) return 1;
  if (idx <= 2) return 2;
  return 3;
}

export function pickMission(levelName: string) {
  const tier = getUnlockedTier(levelName);
  const pool = MISSION_POOL.filter(m => m.tier <= tier);
  return pool[Math.floor(Math.random() * pool.length)];
}
