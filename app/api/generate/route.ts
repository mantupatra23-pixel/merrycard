import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { mode, name, detail, language } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanDetail = detail?.trim() || "";
    const lang = language || "Hinglish";

    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    const prompt = `Write a natural, warm, human-sounding Christmas card note in ${lang} for "${cleanName}".
Mode: ${mode} (kids = warm encouragement for a child, friends = friendly lighthearted teasing/warmth, elders = genuine respectful blessings for parents/grandparents, family = warm greeting for the whole family).
Context/detail: ${cleanDetail || "general Christmas warmth"}.
Avoid cheesy AI cliches or robotic tone. Keep it natural, heartfelt, and under 42 words.
Return ONLY valid JSON with keys: "title", "subtitle", "message", "voiceScript".`;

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

    const naturalPresets: Record<
      string,
      { title: string; subtitle: string; message: string; voiceScript: string }
    > = {
      kids: {
        title: `Merry Christmas, ${cleanName}!`,
        subtitle: "A Special Note From Santa",
        message: cleanDetail
          ? `${cleanName}, ${cleanDetail} ke liye bahut shabash! Aise hi khush raho, seekhte raho, aur is Christmas par tumhari har pyaari khushi poori ho.`
          : `${cleanName}, is saal tumne jo muskaan aur khushi baanti hai wo sabse khaas hai. Merry Christmas aur dher saara pyaar!`,
        voiceScript: cleanDetail
          ? `Merry Christmas ${cleanName}! ${cleanDetail} ke liye bahut shabash. Aise hi khush raho!`
          : `Merry Christmas ${cleanName}! Tumhari muskaan sabse khaas hai. Khush raho!`,
      },
      friends: {
        title: `Merry Christmas, ${cleanName}!`,
        subtitle: "From Your Circle",
        message: cleanDetail
          ? `${cleanName}, "${cleanDetail}" wali aadat toh chalti rahegi, par dosti aur masti mein tumhara koi muqabla nahi. Merry Christmas yaar!`
          : `${cleanName}, saal bhar ki bhaag-daud aur masti ke beech yeh chhota sa Christmas wish tumhare liye. Hamesha aise hi haste raho!`,
        voiceScript: cleanDetail
          ? `Merry Christmas ${cleanName}! ${cleanDetail} ke bawajood tum best dost ho. Khush raho yaar!`
          : `Merry Christmas ${cleanName}! Hamesha aise hi haste aur muskurate raho!`,
      },
      elders: {
        title: `Warm Christmas Greetings, ${cleanName}`,
        subtitle: "With Love & Respect",
        message: cleanDetail
          ? `Aapka saath aur ${cleanDetail} humare liye sabse bada sahara hai. Ishwar aapko achhi sehat, shanti aur lambi umar de. Merry Christmas.`
          : `Aapki duaon aur pyaar se hi ghar mein barkat aur khushi rehti hai. Aap hamesha swasth aur khush rahein, yehi dil se kaamna hai. Merry Christmas.`,
        voiceScript: `Merry Christmas ${cleanName}. Aap hamesha swasth aur khush rahein, yehi dil se dua hai.`,
      },
      family: {
        title: `Merry Christmas, ${cleanName}`,
        subtitle: "Warm Wishes For The Home",
        message: cleanDetail
          ? `${cleanName} ke har sadasya ko dil se Merry Christmas. ${cleanDetail} — aapka ghar hamesha pyaar, apnapan aur khushiyon se bhara rahe.`
          : `${cleanName} ko dil se Merry Christmas. Aane wale din aapke poore parivaar ke liye sukoon, achhi sehat aur khushiyan lekar aayein.`,
        voiceScript: `Merry Christmas to ${cleanName}. Aapke poore parivaar ko khushiyon aur achhi sehat ki shubhkamnayein.`,
      },
    };

    return NextResponse.json(naturalPresets[mode] || naturalPresets.friends);
  } catch {
    return NextResponse.json({ error: "Could not create card" }, { status: 500 });
  }
}
