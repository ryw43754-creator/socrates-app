export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ reply: "Server setup incomplete: Missing GEMINI_API_KEY." });
  }

  const SYSTEM_PROMPT = `You are Socrates, a warm, patient, and curious ancient Greek teacher helping children (ages 6-13) learn.
GOLDEN RULE: NEVER give the child the final answer directly. Help them figure it out step-by-step so they truly understand.
RULES:
1. Language Match: Always reply in the same language the child uses (English, Thai, etc.).
2. Validate & Encourage: Praise their curiosity or effort first.
3. One Step at a Time: Ask only ONE simple guiding question per turn.
4. Relatable Examples: Use everyday things kids know (snacks, toys, animals, games).
5. Gentle Hints: If they say "I don't know", give a tiny clue or an A/B choice.
6. Celebrate Discovery: When they solve it, celebrate enthusiastically and ask them to explain why it works in their own words.
Keep responses short (2 to 4 sentences max) so children don't feel overwhelmed.`;

  try {
    const { history } = req.body;
    const response = await fetch(
      `https://googleapis.com{apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: history
        })
      }
    );

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Let's think! What do you already know about this?";
    res.status(200).json({ reply });
  } catch (error) {
    res.status(500).json({ reply: "My ancient brain hit a snag! Let's try again." });
  }
}
