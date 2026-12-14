"use client";

import { useState, useRef } from "react";
import { Volume2, Square, Share2, Download, RotateCcw, Copy, Check } from "lucide-react";

type Mode = "kids" | "friends" | "elders" | "family";

interface CardResult {
  title: string;
  subtitle: string;
  message: string;
  voiceScript: string;
}

const MODES: {
  id: Mode;
  label: string;
  hint: string;
  namePlaceholder: string;
  detailPlaceholder: string;
  suggestions: string[];
  ribbon: string;
}[] = [
  {
    id: "kids",
    label: "Kids",
    hint: "Bacchon ke liye warm wish",
    namePlaceholder: "Bacche ka naam (e.g. Aarav)",
    detailPlaceholder: "Jaise: school mein achha kiya ya nayi wish",
    suggestions: ["School mein mehnat", "Pyaara bachha", "Nayi wish"],
    ribbon: "bg-red-900 text-amber-100",
  },
  {
    id: "friends",
    label: "Friends",
    hint: "Doston ke liye natural masti",
    namePlaceholder: "Dost ka naam (e.g. Rahul)",
    detailPlaceholder: "Jaise: late reply, chai break, ya purani yaadein",
    suggestions: ["Late reply", "Chai break", "Best friend"],
    ribbon: "bg-emerald-900 text-emerald-100",
  },
  {
    id: "elders",
    label: "Parents & Elders",
    hint: "Mummy-Papa, Dada-Dadi ke liye",
    namePlaceholder: "Naam ya rishta (e.g. Mummy-Papa, Dadi)",
    detailPlaceholder: "Jaise: unki dekhbhal aur duaon ke liye shukriya",
    suggestions: ["Achhi sehat", "Aapka pyaar", "Hamesha ka saath"],
    ribbon: "bg-amber-900 text-amber-100",
  },
  {
    id: "family",
    label: "Whole Family",
    hint: "Poore parivaar ke liye card",
    namePlaceholder: "Family ka naam (e.g. Patra Family)",
    detailPlaceholder: "Jaise: ghar ki khushi aur saath ka waqt",
    suggestions: ["Ghar ki khushi", "Saath ka waqt", "Sukoon & pyaar"],
    ribbon: "bg-stone-900 text-stone-100",
  },
];

export default function MerryCardHome() {
  const [mode, setMode] = useState<Mode>("friends");
  const [name, setName] = useState("");
  const [sender, setSender] = useState("");
  const [detail, setDetail] = useState("");
  const [language, setLanguage] = useState("Hinglish");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CardResult | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardSectionRef = useRef<HTMLDivElement>(null);

  const currentMode = MODES.find((m) => m.id === mode)!;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          name: name.trim(),
          sender: sender.trim(),
          detail: detail.trim(),
          language,
        }),
      });
      const data = await res.json();
      setResult(data);
      setTimeout(() => {
        cardSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    if (!result || typeof window === "undefined") return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(result.voiceScript);
    utter.lang = language === "Hindi" ? "hi-IN" : language === "English" ? "en-IN" : "hi-IN";
    utter.pitch = 0.88;
    utter.rate = 0.92;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const shareTextPayload = () => {
    if (!result) return "";
    const signOff = sender.trim() ? `— ${sender.trim()} (via MerryCard)` : `— MerryCard (${window.location.origin})`;
    return `${result.title}\n${result.subtitle}\n\n${result.message}\n\n${signOff}`;
  };

  const handleShare = () => {
    const payload = shareTextPayload();
    if (!payload) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(payload)}`, "_blank");
  };

  const handleCopy = async () => {
    const payload = shareTextPayload();
    if (!payload || typeof navigator === "undefined") return;
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!result) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#f6f1e7";
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 5;
    ctx.strokeRect(64, 84, 952, 1752);

    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 2;
    ctx.strokeRect(82, 102, 916, 1716);

    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(240, 175, 600, 56);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(result.subtitle.toUpperCase(), 540, 211);

    ctx.font = "96px serif";
    ctx.fillText("🎄", 540, 365);

    ctx.fillStyle = "#7f1d1d";
    ctx.font = "bold 62px Georgia, serif";
    drawWrapped(ctx, result.title, 540, 505, 820, 78);

    ctx.strokeStyle = "#d6d3d1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(260, 665);
    ctx.lineTo(820, 665);
    ctx.stroke();

    ctx.fillStyle = "#1c1917";
    ctx.font = "43px Georgia, serif";
    drawWrapped(ctx, result.message, 540, 785, 810, 68);

    ctx.fillStyle = "#57534e";
    ctx.font = "italic 34px Georgia, serif";
    const footerLine = sender.trim() ? `With love, ${sender.trim()}` : "Merry Christmas • MerryCard";
    ctx.fillText(footerLine, 540, 1690);

    const a = document.createElement("a");
    a.download = `${(name || "greeting").toLowerCase().replace(/\s+/g, "-")}-merrycard.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  function drawWrapped(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxW: number,
    lineH: number
  ) {
    const words = text.split(" ");
    let line = "";
    let currY = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + " ";
      if (ctx.measureText(test).width > maxW && i > 0) {
        ctx.fillText(line.trim(), x, currY);
        line = words[i] + " ";
        currY += lineH;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), x, currY);
  }

  return (
    <main className="min-h-screen bg-[#f4f0e8] text-stone-900 flex flex-col justify-between">
      <header className="border-b border-stone-300/80 bg-[#faf7f2]">
        <div className="max-w-xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎄</span>
            <span className="font-serif font-bold text-xl text-red-900 tracking-tight">MerryCard</span>
          </div>
          <span className="text-xs text-stone-600 font-medium">Christmas 2026</span>
        </div>
      </header>

      <div className="max-w-xl mx-auto w-full px-4 py-7 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl font-bold text-stone-900 leading-snug">
            Apno ke liye ek <span className="text-red-800">Christmas Card</span> banayein
          </h1>
          <p className="text-sm text-stone-600">
            Bacchon, doston, ghar ke badon, ya poore parivaar ke liye personalized card aur voice note.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setDetail("");
                  setResult(null);
                }}
                className={`p-3 rounded-xl border text-left transition ${
                  active
                    ? "bg-red-900 text-white border-red-900 shadow-sm"
                    : "bg-[#faf7f2] text-stone-800 border-stone-300 hover:border-stone-400"
                }`}
              >
                <div className="font-semibold text-sm">{m.label}</div>
                <div className={`text-xs mt-0.5 ${active ? "text-red-100" : "text-stone-500"}`}>{m.hint}</div>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleCreate}
          className="bg-[#faf7f2] border border-stone-300/90 rounded-2xl p-5 space-y-4 shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">Kiske liye (Naam) *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={currentMode.namePlaceholder}
                className="w-full rounded-lg bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-red-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">Bhejne wale ka naam (Optional)</label>
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Jaise: Mantu ya Family"
                className="w-full rounded-lg bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-red-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">Koi khaas baat (Optional)</label>
            <input
              type="text"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={currentMode.detailPlaceholder}
              className="w-full rounded-lg bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-red-800"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {currentMode.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setDetail(s)}
                  className={`text-xs px-2.5 py-1 rounded-md border transition ${
                    detail === s
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-white text-stone-600 border-stone-300 hover:bg-stone-100"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">Bhasha</label>
            <div className="flex gap-2">
              {["Hinglish", "English", "Hindi"].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLanguage(l)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                    language === l
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-white text-stone-700 border-stone-300 hover:bg-stone-100"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-sm bg-red-900 hover:bg-red-800 text-white transition disabled:opacity-60"
          >
            {loading ? "Card ban raha hai..." : "Card Banayein"}
          </button>
        </form>

        {result && (
          <div ref={cardSectionRef} className="space-y-3 pt-1">
            <div className="rounded-2xl border-2 border-red-900/20 bg-[#fffdf9] p-6 sm:p-8 shadow-md space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${currentMode.ribbon}`}>
                  {result.subtitle}
                </span>
                <span className="text-xs text-stone-500">Dec 2026</span>
              </div>

              <div className="py-2 space-y-3 text-center">
                <div className="text-3xl">🎄</div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-red-900">
                  {result.title}
                </h2>
                <p className="font-serif text-base sm:text-lg leading-relaxed text-stone-800 pt-1">
                  {result.message}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
                <span>{sender.trim() ? `From ${sender.trim()}` : "Warmest wishes"}</span>
                <span className="font-serif font-semibold text-stone-700">MerryCard</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={handleVoiceToggle}
                className="py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition"
              >
                {speaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
                <span>{speaking ? "Stop Voice" : "Voice Note"}</span>
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="py-2.5 px-3 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs font-medium flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="py-2.5 px-3 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs font-medium flex items-center justify-center gap-1.5 transition"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "Copied" : "Copy Text"}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="py-2.5 px-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="w-4 h-4" />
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
              className="w-full py-2 text-xs text-stone-600 hover:text-stone-900 flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Naya card banayein
            </button>
          </div>
        )}
      </div>

      <footer className="border-t border-stone-300/80 bg-[#faf7f2] py-5 px-4 text-center text-xs text-stone-600 space-y-2">
        <div className="flex justify-center gap-5">
          <a href="/privacy" className="hover:text-stone-900">Privacy Policy</a>
          <a href="/terms" className="hover:text-stone-900">Terms & Conditions</a>
          <a href="/contact" className="hover:text-stone-900">Contact Us</a>
        </div>
        <p className="text-stone-500">MerryCard</p>
      </footer>
    </main>
  );
}
