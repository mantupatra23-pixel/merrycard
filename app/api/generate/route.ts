import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { mode, name, sender, detail, language } = await req.json();

    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const cleanName = String(name).trim();
    const cleanSender = String(sender || "").trim();
    const cleanDetail = String(detail || "").trim();
    const lang = String(language || "Hinglish");

    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    const prompt = `Write a natural, heartfelt, human-sounding Christmas greeting card in ${lang} for "${cleanName}".
Category/Mode: ${mode} (kids = warm encouragement for a child, friends = friendly lighthearted banter/warmth, elders = genuine respectful blessings for parents/grandparents, family = warm greeting for the whole family).
Sender (optional): ${cleanSender || "someone who cares"}.
Note/detail (optional): ${cleanDetail || "festive warmth and happiness"}.
Important: Write strictly in ${lang}. Avoid robotic AI words. Keep message concise (around 30-45 words).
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

    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

    if (lang === "English") {
      const enMap: Record<string, { title: string; subtitle: string; messages: string[] }> = {
        kids: {
          title: `Merry Christmas, ${cleanName}!`,
          subtitle: "A Special Christmas Note",
          messages: [
            cleanDetail
              ? `${cleanName}, doing so well with ${cleanDetail} makes this Christmas even brighter. Keep smiling, learning, and enjoying the holidays!`
              : `${cleanName}, your smile brings so much joy around you. Wishing you a fun, cheerful Christmas filled with little surprises!`,
            cleanDetail
              ? `Big cheers to ${cleanName} for ${cleanDetail}! May Santa bring extra joy to your days ahead. Merry Christmas!`
              : `Merry Christmas, ${cleanName}! Keep shining bright and spreading happiness everywhere you go.`,
          ],
        },
        friends: {
          title: `Merry Christmas, ${cleanName}!`,
          subtitle: "Christmas Greetings",
          messages: [
            cleanDetail
              ? `${cleanName}, even with ${cleanDetail}, you remain one of the best parts of the crew. Have a great Christmas, buddy!`
              : `${cleanName}, through busy days and endless plans, good friends make every season better. Merry Christmas!`,
            cleanDetail
              ? `Here is to ${cleanName} and ${cleanDetail}—wishing you good vibes, laughter, and a solid Christmas celebration.`
              : `Merry Christmas, ${cleanName}! Wishing you peace, good laughs, and great times ahead.`,
          ],
        },
        elders: {
          title: `Warm Christmas Wishes, ${cleanName}`,
          subtitle: "With Love & Respect",
          messages: [
            cleanDetail
              ? `Your guidance and ${cleanDetail} mean the world to us. Wishing you good health, peace, and joy this Christmas.`
              : `Your warmth and blessings keep our home grounded every single day. Wishing you sound health and happiness this Christmas.`,
          ],
        },
        family: {
          title: `Merry Christmas, ${cleanName}`,
          subtitle: "Holiday Greetings For The Home",
          messages: [
            cleanDetail
              ? `Warmest Christmas wishes to ${cleanName}. May ${cleanDetail} bring even more closeness and joy to everyone at home.`
              : `Wishing ${cleanName} a peaceful, joyful Christmas filled with good health, warmth, and togetherness.`,
          ],
        },
      };
      const chosen = enMap[mode] || enMap.friends;
      const msg = pick(chosen.messages);
      return NextResponse.json({
        title: chosen.title,
        subtitle: chosen.subtitle,
        message: msg,
        voiceScript: `${chosen.title} ${msg}`,
      });
    }

    if (lang === "Hindi") {
      const hiMap: Record<string, { title: string; subtitle: string; messages: string[] }> = {
        kids: {
          title: `मेरी क्रिसमस, ${cleanName}!`,
          subtitle: "क्रिसमस की प्यार भरी शुभकामना",
          messages: [
            cleanDetail
              ? `${cleanName}, ${cleanDetail} के लिए बहुत शाबाश। ऐसे ही खुश रहो, आगे बढ़ो और क्रिसमस की ढेर सारी खुशियां पाओ।`
              : `${cleanName}, तुम्हारी मुस्कान सबको बहुत प्यारी लगती है। क्रिसमस पर तुम्हारे लिए ढेर सारी खुशियां और प्यार।`,
          ],
        },
        friends: {
          title: `मेरी क्रिसमस, ${cleanName}!`,
          subtitle: "दोस्ती की ओर से शुभकामना",
          messages: [
            cleanDetail
              ? `${cleanName}, "${cleanDetail}" वाली बात अपनी जगह है, लेकिन तुम्हारी दोस्ती हमेशा खास रहती है। मेरी क्रिसमस!`
              : `${cleanName}, व्यस्त दिनों के बीच भी अच्छी दोस्ती हर मौसम को खास बना देती है। मेरी क्रिसमस दोस्त!`,
          ],
        },
        elders: {
          title: `सादर क्रिसमस शुभकामनाएं, ${cleanName}`,
          subtitle: "स्नेह और सम्मान सहित",
          messages: [
            cleanDetail
              ? `आपका स्नेह और ${cleanDetail} हमारे लिए सबसे बड़ी शक्ति है। ईश्वर आपको उत्तम स्वास्थ्य, शांति और दीर्घायु दें। मेरी क्रिसमस।`
              : `आपके आशीर्वाद और स्नेह से परिवार में सदा सुख-शांति बनी रहती है। आपके उत्तम स्वास्थ्य और खुशियों की कामना। मेरी क्रिसमस।`,
          ],
        },
        family: {
          title: `मेरी क्रिसमस, ${cleanName}`,
          subtitle: "पूरे परिवार को शुभकामनाएं",
          messages: [
            cleanDetail
              ? `${cleanName} के सभी सदस्यों को क्रिसमस की हार्दिक शुभकामनाएं। ${cleanDetail} से घर में सदा खुशियां बनी रहें।`
              : `${cleanName} को क्रिसमस की हार्दिक शुभकामनाएं। यह पर्व आपके परिवार में सुख, शांति और उत्तम स्वास्थ्य लेकर आए।`,
          ],
        },
      };
      const chosen = hiMap[mode] || hiMap.friends;
      const msg = pick(chosen.messages);
      return NextResponse.json({
        title: chosen.title,
        subtitle: chosen.subtitle,
        message: msg,
        voiceScript: `${chosen.title} ${msg}`,
      });
    }

    // Hinglish
    const hinglishMap: Record<string, { title: string; subtitle: string; messages: string[] }> = {
      kids: {
        title: `Merry Christmas, ${cleanName}!`,
        subtitle: "Pyara Christmas Sandesh",
        messages: [
          cleanDetail
            ? `${cleanName}, ${cleanDetail} ke liye bahut shabash! Aise hi khush raho, seekhte raho, aur is Christmas par tumhari har pyaari wish poori ho.`
            : `${cleanName}, tumhari muskaan sabse khaas hai. Is Christmas par tumhare liye dher saara pyaar aur khushiyan!`,
        ],
      },
      friends: {
        title: `Merry Christmas, ${cleanName}!`,
        subtitle: "Doston Ki Taraf Se",
        messages: [
          cleanDetail
            ? `${cleanName}, "${cleanDetail}" wali aadat toh chalti rahegi, par dosti aur masti mein tum best ho. Merry Christmas yaar!`
            : `${cleanName}, bhaag-daud bhare dinon ke beech achhe dost har pal ko khaas bana dete hain. Merry Christmas!`,
        ],
      },
      elders: {
        title: `Warm Christmas Wishes, ${cleanName}`,
        subtitle: "Dil Se Samman Aur Dua",
        messages: [
          cleanDetail
            ? `Aapka saath aur ${cleanDetail} humare liye sabse bada sahara hai. Aap hamesha swasth, shant aur khush rahein. Merry Christmas.`
            : `Aapki duaon aur pyaar se ghar mein hamesha barkat aur sukoon rehta hai. Aapki achhi sehat aur khushiyon ke liye dil se dua. Merry Christmas.`,
        ],
      },
      family: {
        title: `Merry Christmas, ${cleanName}`,
        subtitle: "Poore Parivaar Ke Liye",
        messages: [
          cleanDetail
            ? `${cleanName} ko dil se Merry Christmas. ${cleanDetail} — aapka ghar hamesha pyaar, apnapan aur khushiyon se bhara rahe.`
            : `${cleanName} ke har member ko dil se Merry Christmas. Aane wale din aapke poore parivaar ke liye sukoon aur achhi sehat layein.`,
        ],
      },
    };

    const chosen = hinglishMap[mode] || hinglishMap.friends;
    const msg = pick(chosen.messages);
    return NextResponse.json({
      title: chosen.title,
      subtitle: chosen.subtitle,
      message: msg,
      voiceScript: `${chosen.title} ${msg}`,
    });
  } catch {
    return NextResponse.json({ error: "Could not create card" }, { status: 500 });
  }
}
