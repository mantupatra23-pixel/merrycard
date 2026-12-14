"use client";

import { useState, useRef } from "react";
import { Sparkles, Volume2, Share2, Download, Gift, Users, Heart, Baby, CheckCircle2, RotateCcw } from "lucide-react";

type Mode = "kids" | "friends" | "elders" | "family";

interface CardResult {
  badge: string;
  headline: string;
  message: string;
  voiceScript: string;
}

const MODES: {
  id: Mode;
  label: string;
  sub: string;
  placeholderName: string;
  placeholderDetail: string;
  quickChips: string[];
  icon: React.ReactNode;
  theme: string;
  accent: string;
}[] = [
  {
    id: "kids",
    label: "Kids",
    sub: "North Pole Certificate",
    placeholderName: "Bacche ka naam (e.g. Aarav)",
    placeholderDetail: "Achhi aadat ya gift wish",
    quickChips: ["Good Student", "Helpful Kid", "New Toy Wish", "Drawing Star"],
    icon: <Baby className="w-5 h-5" />,
    theme: "from-rose-950 via-red-900 to-amber-900",
    accent: "text-amber-300 border-amber-400/40",
  },
  {
    id: "friends",
    label: "Friends",
    sub: "Naughty / Nice Roast",
    placeholderName: "Dost ka naam (e.g. Rahul)",
    placeholderDetail: "Funny habit ya dosti ka mazaak",
    quickChips: ["Late Reply", "Gym Skip", "Udhaar Bhool gaya", "Night Owl"],
    icon: <Gift className="w-5 h-5" />,
    theme: "from-purple-950 via-fuchsia-950 to-rose-900",
    accent: "text-pink-300 border-pink-400/40",
  },
  {
    id: "elders",
    label: "Parents & Elders",
    sub: "Blessing & Gratitude",
    placeholderName: "Naam / Rishta (e.g. Mummy-Papa / Dadi)",
    placeholderDetail: "Dil se koi pyaari line",
    quickChips: ["Best Parents", "Good Health", "Endless Love", "Guiding Light"],
    icon: <Heart className="w-5 h-5" />,
    theme: "from-emerald-950 via-teal-900 to-slate-900",
    accent: "text-emerald-300 border-emerald-400/40",
  },
  {
    id: "family",
    label: "Whole Family",
    sub: "Group Greeting Poster",
    placeholderName: "Family Name (e.g. The Patra Family)",
    placeholderDetail: "Poore parivaar ke liye wish",
    quickChips: ["Togetherness", "Joy & Peace", "Prosperity", "Happy Holidays"],
    icon: <Users className="w-5 h-5" />,
    theme: "from-red-950 via-amber-950 to-emerald-950",
    accent: "text-yellow-300 border-yellow-400/40",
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
      setTimeout(() => {
        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    } finally {
      setLoading(false);
    }
  };

  const playSantaVoice = () => {
    if (!result || typeof window === "undefined") return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(result.voiceScript);
    utterance.pitch = 0.72;
    utterance.rate = 0.9;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const shareWhatsApp = () => {
    if (!result) return;
    const text = `🎄 *${result.badge}* 🎄\n\n*${result.headline}*\n"${result.message}"\n\nApna Christmas Card banayein 👉 ${window.location.origin}`;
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
    grad.addColorStop(0, "#450a0a");
    grad.addColorStop(0.55, "#7f1d1d");
    grad.addColorStop(1, "#022c22");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Decorative gold border
    ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
    ctx.lineWidth = 6;
    ctx.strokeRect(54, 70, 972, 1780);

    ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(74, 90, 932, 1740);

    // Top Festive Header
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦ MERRY CHRISTMAS 2026 ✦", 540, 190);

    // Badge Pill
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(150, 250, 780, 76);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 250, 780, 76);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(result.badge.toUpperCase(), 540, 299);

    // Santa Emblem
    ctx.font = "130px sans-serif";
    ctx.fillText("🎅", 540, 485);

    // Headline
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 64px sans-serif";
    wrapText(ctx, result.headline, 540, 620, 860, 80);

    // Divider
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 820);
    ctx.lineTo(860, 820);
    ctx.stroke();

    // Message
    ctx.fillStyle = "#f8fafc";
    ctx.font = "44px sans-serif";
    wrapText(ctx, `"${result.message}"`, 540, 920, 840, 66);

    // Footer Branding
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText("MERRYCARD • CREATE YOURS FREE", 540, 1745);

    const link = document.createElement("a");
    link.download = `MerryCard-${(name || "christmas").replace(/\s+/g, "-")}.png`;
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
    <main className="min-h-screen bg-[#070913] text-white flex flex-col justify-between selection:bg-amber-400 selection:text-slate-950">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#070913]/85 border-b border-white/10">
        <div className="max-w-xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center text-xl shadow-md shadow-red-600/20">
              🎅
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-amber-200 via-yellow-300 to-red-400 bg-clip-text text-transparent block leading-none">
                MerryCard
              </span>
              <span className="text-[10px] text-slate-400 tracking-wider uppercase">Christmas 2026</span>
            </div>
          </div>

          <span className="text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 px-3 py-1 rounded-full border border-emerald-400/25">
            Instant Status Card
          </span>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-xl mx-auto w-full px-4 py-7 space-y-6">
        {/* Hero */}
        <div className="text-center space-y-2">
          <div className="inline-block text-xs font-medium px-3 py-1 rounded-full bg-red-500/15 border border-red-400/25 text-amber-200">
            ✨ Kids • Friends • Parents & Elders • Family
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.15]">
            Personal Christmas Card &{" "}
            <span className="bg-gradient-to-r from-amber-300 to-red-400 bg-clip-text text-transparent">
              Santa Voice
            </span>
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm max-w-md mx-auto">
            Naam aur ek chhoti si baat daalein — turant WhatsApp Status card aur Santa voice tayar.
          </p>
        </div>

        {/* 4 Mode Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          {MODES.map((item) => {
            const isSelected = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  setDetail("");
                  setResult(null);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                  isSelected
                    ? "bg-gradient-to-br from-white/15 to-white/5 border-amber-400 shadow-lg shadow-amber-500/10 scale-[1.01]"
                    : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07]"
                }`}
              >
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isSelected ? "bg-amber-400 text-slate-950" : "bg-white/10 text-amber-300"
                  }`}
                >
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-white truncate">{item.label}</div>
                  <div className="text-[11px] text-slate-400 leading-snug">{item.sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Builder Form */}
        <form
          onSubmit={handleGenerate}
          className="bg-white/[0.04] border border-white/10 rounded-3xl p-5 space-y-4 shadow-xl"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Kiske liye banana hai? <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={activeMode.placeholderName}
              className="w-full rounded-xl bg-[#0c1021] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Special Baat / Habit <span className="text-slate-500 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={activeMode.placeholderDetail}
              className="w-full rounded-xl bg-[#0c1021] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition"
            />
            {/* Quick Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {activeMode.quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setDetail(chip)}
                  className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                    detail === chip
                      ? "bg-amber-400/20 border-amber-400 text-amber-200"
                      : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">Language</label>
            <div className="grid grid-cols-3 gap-2">
              {["Hinglish", "English", "Hindi"].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition ${
                    language === lang
                      ? "bg-amber-400 text-slate-950 border-amber-400"
                      : "bg-[#0c1021] border-white/15 text-slate-300 hover:border-white/30"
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
            className="w-full py-3.5 rounded-2xl font-extrabold text-sm bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white hover:brightness-110 active:scale-[0.99] transition flex items-center justify-center gap-2 shadow-lg shadow-red-600/25 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Santa Card Taiyar Kar Raha Hai..." : "Generate Card & Santa Voice"}
          </button>
        </form>

        {/* Generated Card Preview & Actions */}
        {result && (
          <div ref={cardRef} className="space-y-3.5 pt-1">
            <div
              className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 bg-gradient-to-br ${activeMode.theme} border border-amber-300/40 shadow-2xl text-center space-y-4`}
            >
              <div className="flex justify-center">
                <span
                  className={`inline-flex items-center gap-1.5 bg-black/40 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wide border ${activeMode.accent}`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> {result.badge}
                </span>
              </div>

              <div className="text-5xl select-none">🎅</div>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">{result.headline}</h2>

              <p className="text-white/95 text-sm sm:text-base leading-relaxed bg-black/25 rounded-2xl p-4 border border-white/10">
                “{result.message}”
              </p>

              <div className="pt-1 flex items-center justify-between text-[11px] text-amber-200/90 font-semibold border-t border-white/15">
                <span>🎄 Merry Christmas 2026</span>
                <span>MerryCard</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={playSantaVoice}
                className="py-3 px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>{speaking ? "Playing..." : "Santa Voice"}</span>
              </button>

              <button
                type="button"
                onClick={downloadCardImage}
                className="py-3 px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Save PNG</span>
              </button>

              <button
                type="button"
                onClick={shareWhatsApp}
                className="py-3 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setResult(null);
                setName("");
                setDetail("");
              }}
              className="w-full py-2.5 rounded-xl text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Ek Aur Card Banayein
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 px-4 text-center text-xs text-slate-400 space-y-2">
        <div className="flex justify-center gap-5">
          <a href="/privacy" className="hover:text-white transition">Privacy Policy</a>
          <a href="/terms" className="hover:text-white transition">Terms & Conditions</a>
          <a href="/contact" className="hover:text-white transition">Contact Us</a>
        </div>
        <p className="text-slate-500">© 2026 MerryCard. All rights reserved.</p>
      </footer>
    </main>
  );
}
