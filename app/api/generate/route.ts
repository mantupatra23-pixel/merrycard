import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { mode, name, detail, language } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    const prompt = `You are Santa Claus. Create a short, punchy, viral Christmas card message in ${language || "Hinglish"} (under 45 words) for mode: "${mode}".
Recipient Name: ${name}
Extra Detail/Habit: ${detail || "spreading joy"}
Rules:
- If mode is "kids": magical, warm, praising their good habit.
- If mode is "friends": funny, witty Naughty/Nice roast.
- If mode is "elders": deeply respectful, warm blessings for health and happiness.
- If mode is "family": festive, joyful greeting for the whole household.
Return ONLY valid JSON with keys: "badge", "headline", "message", "voiceScript".`;

    if (groqKey) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const parsed = JSON.parse(data.choices[0].message.content);
        return NextResponse.json(parsed);
      }
    }

    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return NextResponse.json(JSON.parse(text));
      }
    }

    const naughtyScore = Math.floor(Math.random() * 35) + 60;
    const presets: Record<string, { badge: string; headline: string; message: string; voiceScript: string }> = {
      kids: {
        badge: "OFFICIAL NORTH POLE NICE LIST",
        headline: `Ho Ho Ho! Merry Christmas, ${name}!`,
        message: `Santa ne North Pole se dekha ki ${name} ne is saal "${detail || "bahut achhe kaam"}" mein kamaal kiya hai! Tumhara naam Nice List mein sabse upar hai. Khush raho aur muskurate raho!`,
        voiceScript: `Ho Ho Ho! Merry Christmas ${name}! Santa ne dekha tumne is saal ${detail || "bahut achha kaam"} kiya hai. Keep shining!`,
      },
      friends: {
        badge: `${naughtyScore}% NAUGHTY LIST VERDICT`,
        headline: `Santa's Report: ${name}`,
        message: `Santa ke CCTV mein sab record hua hai! "${detail || "Late reply aur fake gym plans"}" ke baad bhi tumhe gift chahiye? Chalo dosti ke naate ek chocolate maaf!`,
        voiceScript: `Ho Ho Ho ${name}! Santa ne sab dekha hai. ${detail || "Bahut masti ki hai is saal"}, phir bhi Merry Christmas mere dost!`,
      },
      elders: {
        badge: "WARM CHRISTMAS BLESSINGS",
        headline: `With Love & Respect, ${name}`,
        message: `Aapka aashirwad aur pyaar hi humari sabse badi Christmas gift hai. "${detail || "Hamesha khush aur swasth rahein"}" — yehi humari dua hai. Merry Christmas!`,
        voiceScript: `Merry Christmas ${name}! Aap hamesha swasth aur khush rahein, yehi humari dil se dua hai.`,
      },
      family: {
        badge: "FAMILY CHRISTMAS EDITION 2026",
        headline: `Merry Christmas, ${name}!`,
        message: `Is Christmas par ${name} ke har ghar-aangan mein khushiyan, sehat aur pyaar barkarar rahe. Saath milkar har pal ko yaadgar banayein!`,
        voiceScript: `Ho Ho Ho! Merry Christmas to ${name}! Wishing your entire family joy, peace, and happiness!`,
      },
    };

    return NextResponse.json(presets[mode] || presets.friends);
  } catch {
    return NextResponse.json({ error: "Failed to generate card" }, { status: 500 });
  }
}
