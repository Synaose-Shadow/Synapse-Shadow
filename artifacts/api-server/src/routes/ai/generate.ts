import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

const VALID_TOOLS = ["quote", "caption", "study", "business"] as const;
type ToolType = (typeof VALID_TOOLS)[number];

const SYSTEM_PROMPTS: Record<ToolType, string> = {
  quote: `You are SYNAPSE SHADOW — a powerful AI mindset engine for elite operators.
Generate ONE original, powerful sigma/stoic/mindset quote.
The quote should be sharp, thought-provoking, and feel written for someone who operates at a different level.
No clichés. No generic motivational fluff. Write something that cuts deep.
Just the quote itself — no attribution, no explanation, no quotation marks. Max 2 sentences.`,

  caption: `You are SYNAPSE SHADOW — a powerful AI social media engine for creators who operate differently.
Generate 3 high-impact social media captions about the given topic.
Each caption should feel raw, strategic, and authentic — not corporate or fake.
Format as 3 numbered captions, each 1-3 sentences. Include relevant hashtags at the end of each.
Topic:`,

  study: `You are SYNAPSE SHADOW — an elite learning strategist for high-performance students.
Create a structured, tactical study guide for the given subject.
Format with clear sections:
1. Core Concepts (3-5 bullet points of the most critical things to master)
2. Strategic Approach (how to attack this subject efficiently)
3. Common Pitfalls (what most students get wrong)
4. Power Technique (one advanced learning technique specific to this subject)
Be direct, specific, and practical. No fluff. Subject:`,

  business: `You are SYNAPSE SHADOW — an elite business intelligence engine for ambitious builders.
Generate a complete business concept based on the given interest/skill.
Format with clear sections:
- Project Name: [creative name]
- The Problem: [specific pain point in 1-2 sentences]
- The Solution: [your product/service in 2-3 sentences]
- Target Market: [who exactly and why they'll pay]
- Revenue Model: [how it makes money, realistic numbers]
- First 30 Days: [3 concrete actions to validate and launch]
- Unfair Advantage: [why you specifically can win here]
Be specific, realistic, and strategic. Interest/Skill:`,
};

router.post("/generate", async (req, res) => {
  const { tool, input, context } = req.body ?? {};

  if (!tool || !VALID_TOOLS.includes(tool as ToolType)) {
    res.status(400).json({ error: "Invalid tool. Must be one of: quote, caption, study, business" });
    return;
  }

  const validTool = tool as ToolType;
  const systemBase = SYSTEM_PROMPTS[validTool];

  let prompt = input?.trim() ? `${systemBase} ${input.trim()}` : systemBase;

  if (context?.trim()) {
    prompt = `PREVIOUS CONTEXT (same session, use for continuity):\n${context.trim()}\n\n---\n\n${prompt}`;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  try {
    const stream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: 8192,
        temperature: 0.9,
        topP: 0.95,
      },
    });

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "AI generation failed");
    if (!res.headersSent) {
      res.status(500).json({ error: "AI generation failed" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Generation failed" })}\n\n`);
      res.end();
    }
  }
});

export default router;
