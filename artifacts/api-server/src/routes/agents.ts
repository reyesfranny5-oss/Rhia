import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, agentsTable } from "@workspace/db";
import {
  GetAgentParams,
  UpsertAgentBody,
  CompleteMissionParams,
  CompleteMissionBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const LEVELS = [
  { name: "Rookie", min: 0 },
  { name: "Operative", min: 50 },
  { name: "Specialist", min: 150 },
  { name: "Ghost", min: 350 },
  { name: "Legend", min: 700 },
];

function levelForPoints(pts: number): string {
  let cur = LEVELS[0].name;
  for (const l of LEVELS) {
    if (pts >= l.min) cur = l.name;
  }
  return cur;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

router.get("/agents/:codename", async (req, res) => {
  const parsed = GetAgentParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid codename" });
    return;
  }

  const { codename } = parsed.data;
  const rows = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.codename, codename.toLowerCase()))
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }

  const agent = rows[0];
  const today = todayStr();

  // Reset todayCompleted if last completion was not today
  let todayCompleted = agent.todayCompleted;
  if (agent.lastCompletedDate !== today) {
    todayCompleted = false;
  }

  res.json({
    codename: agent.codename,
    points: agent.points,
    streak: agent.streak,
    level: agent.level,
    todayCompleted,
    lastCompletedDate: agent.lastCompletedDate,
  });
});

router.post("/agents", async (req, res) => {
  const parsed = UpsertAgentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { codename } = parsed.data;
  const normalizedCodename = codename.toLowerCase();

  const existing = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.codename, normalizedCodename))
    .limit(1);

  if (existing.length > 0) {
    const agent = existing[0];
    const today = todayStr();
    const todayCompleted = agent.lastCompletedDate === today ? agent.todayCompleted : false;

    res.json({
      codename: agent.codename,
      points: agent.points,
      streak: agent.streak,
      level: agent.level,
      todayCompleted,
      lastCompletedDate: agent.lastCompletedDate,
    });
    return;
  }

  const inserted = await db
    .insert(agentsTable)
    .values({
      codename: normalizedCodename,
      points: 0,
      streak: 0,
      level: "Rookie",
      todayCompleted: false,
      lastCompletedDate: null,
    })
    .returning();

  const agent = inserted[0];
  res.json({
    codename: agent.codename,
    points: agent.points,
    streak: agent.streak,
    level: agent.level,
    todayCompleted: agent.todayCompleted,
    lastCompletedDate: agent.lastCompletedDate,
  });
});

router.post("/agents/:codename/complete", async (req, res) => {
  const paramsParsed = CompleteMissionParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid codename" });
    return;
  }

  const bodyParsed = CompleteMissionBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { codename } = paramsParsed.data;
  const { missionPoints } = bodyParsed.data;
  const normalizedCodename = codename.toLowerCase();

  const rows = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.codename, normalizedCodename))
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }

  const agent = rows[0];
  const today = todayStr();

  const newPoints = agent.points + missionPoints;
  const newLevel = levelForPoints(newPoints);
  const leveledUp = newLevel !== agent.level;
  const previousLevel = agent.level;

  // Streak: if last completion was yesterday, increment; otherwise reset to 1
  let newStreak = 1;
  if (agent.lastCompletedDate) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);
    if (agent.lastCompletedDate === yesterdayStr) {
      newStreak = agent.streak + 1;
    } else if (agent.lastCompletedDate === today) {
      // Already completed today — don't double count
      newStreak = agent.streak;
    }
  }

  await db
    .update(agentsTable)
    .set({
      points: newPoints,
      streak: newStreak,
      level: newLevel,
      todayCompleted: true,
      lastCompletedDate: today,
    })
    .where(eq(agentsTable.codename, normalizedCodename));

  res.json({
    points: newPoints,
    streak: newStreak,
    level: newLevel,
    leveledUp,
    previousLevel,
  });
});

router.get("/leaderboard", async (_req, res) => {
  const rows = await db
    .select()
    .from(agentsTable)
    .orderBy(desc(agentsTable.points))
    .limit(20);

  const entries = rows.map((agent, i) => ({
    codename: agent.codename,
    points: agent.points,
    level: agent.level,
    rank: i + 1,
  }));

  res.json(entries);
});

export default router;
