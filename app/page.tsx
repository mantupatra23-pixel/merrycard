"use client";

import { useState, useRef } from "react";
import { Sparkles, Volume2, Share2, Download, Gift, Users, Heart, Baby, CheckCircle2 } from "lucide-react";

type Mode = "kids" | "friends" | "elders" | "family";

interface CardResult {
  badge: string;
  headline: string;
  message: string;
  voiceScript: string;
}

const MODES: { id: Mode; label: string; sub: string; placeholderName: string; placeholderDetail: string; icon: React.ReactNode; theme: string }[] = [
  {
    id: "kids",
    label: "Kids",
    sub: "North Pole Certificate",
    placeholderName: "Bacche ka naam (e.g. Aarav)",
    placeholderDetail: "Achhi aadat / wish (e.g. Exams mein mehnat ki)",
    icon: <Baby className="w-5 h-5" />,
    theme: "from-red-600 via-rose-600 to-amber-500",
  },
  {
    id: "friends",
    label: "Friends",
    sub: "Naughty / Nice Roast",
    placeholderName: "Dost ka naam (e.g. Rahul)",
    placeholderDetail: "Funny habit (e.g. Gym join karke kabhi nahi gaya)",
    icon: <Gift className="w-5 h-5" />,
    theme: "from-purple-700 via-fuchsia-600 to-red-500",
  },
  {
    id: "elders",
    label: "Parents & Elders",
    sub: "Blessing & Gratitude",
    placeholderName: "Naam / Rishta (e.g. Mummy-Papa / Dadi)",
    placeholderDetail: "Special line (e.g. Hamesha saath dene ke liye thank you)",
    icon: <Heart className="w-5 h-5" />,
    theme: "from-emerald-800 via-teal-700 to-amber-600",
  },
  {
    id: "family",
    label: "Whole Family",
    sub: "Group Greeting Poster",
    placeholderName: "Family Name (e.g. The Patra Family)",
    placeholderDetail: "Family note (e.g. Khushiyan aur sehat bani rahe)",
    icon: <Users className="w-5 h-5" />,
    theme: "from-red-800 via-red-600 to-emerald-700",
  },
];

export default function MerryCardHome() {
  const [mode, setMode] = useState<Mode>("friends");
  const [name, setName] = useState("");
  const [detail, setDetail] = useState("");
  const [language, setLanguage] = useState("Hinglish");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CardResult | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const activeMode = MODES.find((m) => m.id === mode)!;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, name: name.trim(), detail: detail.trim(), language }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const playSantaVoice = () => {
    if (!result || typeof window === "undefined") return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(result.voiceScript);
    utterance.pitch = 0.75;
    utterance.rate = 0.92;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const shareWhatsApp = () => {
    if (!result) return;
    const text = `🎅 *${result.badge}*\n\n*${result.headline}*\n${result.message}\n\nApna Christmas Card banayein 👉 ${window.location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const downloadCardImage = () => {
    if (!result) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, "#7f1d1d");
    grad.addColorStop(0.5, "#991b1b");
    grad.addColorStop(1, "#064e3b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = "rgba(253, 224, 71, 0.5)";
    ctx.lineWidth = 8;
    ctx.strokeRect(60, 80, 960, 1760);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 36px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`🎅 ${result.badge}`, 540, 240);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 68px sans-serif";
    wrapText(ctx, result.headline, 540, 440, 880, 85);

    ctx.fillStyle = "#f3f4f6";
    ctx.font = "46px sans-serif";
    wrapText(ctx, result.message, 540, 760, 860, 68);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText("Created with MerryCard • Merry Christmas 2026", 540, 1740);

    const link = document.createElement("a");
    link.download = `MerryCard-${name.replace(/\s+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
    const words = text.split(" ");
    let line = "";
    let currentY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n] + " ";
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <header className="border-b border-white/10 px-4 py-4 flex items-center justify-between max-w-4xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎅</span>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-red-400 to-amber-300 bg-clip-text text-transparent">
            MerryCard
          </span>
        </div>
        <span className="text-xs bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30">
          Free 2026 Edition
        </span>
      </header>

      <div className="max-w-xl mx-auto w-full px-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            10 Second Mein Banayein <span className="text-amber-300">Christmas Card & Santa Voice</span>
          </h1>
          <p className="text-slate-400 text-sm">
            Kids, Friends, Parents & Family ke liye instant WhatsApp Status card
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode(item.id);
                setResult(null);
              }}
              className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 ${
                mode === item.id
                  ? "bg-white/15 border-amber-400 shadow-lg shadow-amber-500/10"
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <div className="p-2 rounded-lg bg-red-500/20 text-amber-300 shrink-0">{item.icon}</div>
              <div>
                <div className="font-bold text-sm">{item.label}</div>
                <div className="text-[11px] text-slate-400">{item.sub}</div>
              </div>
            </button>
          ))}
        </div>

        <form onSubmit={handleGenerate} className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kiske liye banana hai? *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={activeMode.placeholderName}
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Special Baat / Habit (Optional)</label>
            <input
              type="text"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={activeMode.placeholderDetail}
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Language</label>
            <div className="flex gap-2">
              {["Hinglish", "English", "Hindi"].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    language === lang ? "bg-amber-400 text-slate-950 border-amber-400" : "bg-slate-900 border-white/15 text-slate-300"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-red-600 to-amber-500 hover:opacity-95 transition flex items-center justify-center gap-2 shadow-lg"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Santa Card Bana Raha Hai..." : "Generate Instant Card & Voice"}
          </button>
        </form>

        {result && (
          <div className="space-y-3">
            <div
              ref={cardRef}
              className={`rounded-3xl p-6 bg-gradient-to-br ${activeMode.theme} border-2 border-amber-300/50 shadow-2xl space-y-4 text-center`}
            >
              <div className="inline-flex items-center gap-1.5 bg-black/30 px-3 py-1 rounded-full text-xs font-bold text-amber-200">
                <CheckCircle2 className="w-3.5 h-3.5" /> {result.badge}
              </div>
              <h2 className="text-2xl font-extrabold text-white">{result.headline}</h2>
              <p className="text-white/95 text-sm leading-relaxed">{result.message}</p>
              <div className="pt-2 border-t border-white/20 text-[11px] text-amber-200 font-semibold">
                🎅 MerryCard • Official Christmas 2026 Edition
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={playSantaVoice}
                className="py-2.5 px-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                {speaking ? "Speaking..." : "Santa Voice"}
              </button>
              <button
                type="button"
                onClick={downloadCardImage}
                className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                Save Status
              </button>
              <button
                type="button"
                onClick={shareWhatsApp}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-4 h-4" />
                WhatsApp
              </button>
            </div>
          </div>
        )}
      </div>

      <footer className="border-t border-white/10 py-6 px-4 text-center text-xs text-slate-400 space-y-2">
        <div className="flex justify-center gap-4">
          <a href="/privacy" className="hover:text-white">Privacy Policy</a>
          <a href="/terms" className="hover:text-white">Terms & Conditions</a>
          <a href="/contact" className="hover:text-white">Contact Us</a>
        </div>
        <p>© 2026 MerryCard. All rights reserved.</p>
      </footer>
    </main>
  );
}
