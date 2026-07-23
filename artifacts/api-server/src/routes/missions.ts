import { Router, type IRouter } from "express";
import Anthropic from "@anthropic-ai/sdk";
import { BriefMissionBody } from "@workspace/api-zod";

const router: IRouter = Router();

const anthropic = new Anthropic({
  apiKey: process.env["ANTHROPIC_API_KEY"],
});

router.post("/missions/brief", async (req, res) => {
  const parsed = BriefMissionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { codename, category, missionText, tier, pts } = parsed.data;

  const system = `You write short, punchy "field briefing" text for a playful daily-challenge app styled like a classified mission dossier. Given a plain mission description, rewrite it as a dramatic but brief field briefing (2 sentences max, second person, present tense) plus a one-line dry "handler's note" quip that undercuts the drama a bit. Keep it fun and safe — no real danger, no medical claims. Return ONLY strict JSON, no markdown fences, matching exactly: {"briefing": "2 sentences max", "note": "one short dry quip, under 16 words"}`;

  const user = `Agent codename: ${codename}. Mission category: ${category}. Tier: ${tier}. Points: ${pts}. Plain mission: "${missionText}"`;

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 300,
      system,
      messages: [{ role: "user", content: user }],
    });

    const text = message.content
      .filter((b) => b.type === "text")
      .map((b) => (b as { type: "text"; text: string }).text)
      .join("");

    const clean = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const result = JSON.parse(clean) as { briefing: string; note: string };

    res.json({ briefing: result.briefing, note: result.note });
  } catch (err) {
    req.log.error({ err }, "AI briefing failed");
    res.status(500).json({ error: "Uplink failed — mission delivered in plain text" });
  }
});

export default router;
