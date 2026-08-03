"use client";
import React, { useState, useRef, useCallback } from "react";
import { Loader2, Send, Download, Share2, Copy, CheckCircle, ChevronLeft, ImagePlus, Sparkles, Wand2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getApiUrl } from "@/lib/apiConfig";

interface Props {
  onBack: () => void;
}

export default function CustomUploadEditor({ onBack }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [topText, setTopText] = useState("");
  const [bottomText, setBottomText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<{ top: string; bottom: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const ALLOWED = ["image/jpeg", "image/png", "image/gif", "image/webp"];

  const handleFile = (f: File) => {
    if (!ALLOWED.includes(f.type)) { setError("Only JPG, PNG, GIF or WebP allowed."); return; }
    if (f.size > 5 * 1024 * 1024) { setError("File too large. Max 5MB."); return; }
    setError(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const handleAISuggest = async () => {
    setAiLoading(true);
    setSuggestions([]);
    try {
      const name = file?.name.replace(/\.[^.]+$/, "") || "custom image";
      const res = await fetch(getApiUrl("api/ai/suggest"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template_name: name, category: "general" }),
      });
      if (res.ok) setSuggestions(await res.json());
    } catch (e) {
      console.error("AI Suggest failed:", e);
    } finally {
      setAiLoading(false);
    }
  };

  const applySuggestion = (s: { top: string; bottom: string }) => {
    setTopText(s.top);
    setBottomText(s.bottom);
    setSuggestions([]);
  };

  const handleGenerate = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("top_text", topText);
      form.append("bottom_text", bottomText);
      const res = await fetch(getApiUrl("api/memes/upload"), { method: "POST", body: form });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error || "Generation failed"); }
      const data = await res.json();
      setResult(data.image_url);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = (platform: string) => {
    if (!result) return;
    if (platform === "twitter") {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent("Check out my meme!")}&url=${encodeURIComponent(result)}`, "_blank");
    } else {
      navigator.clipboard.writeText(result);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-background relative overflow-hidden">
      <button onClick={onBack}
        className="absolute top-8 left-8 z-20 flex items-center gap-2 font-mono text-[11px] text-gray-500 hover:text-white transition-colors uppercase tracking-widest bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-cyber-border cursor-pointer"
      >
        <ChevronLeft size={14} /> [RET_TO_DB]
      </button>

      {/* Preview Pane */}
      <div className="flex-1 flex items-center justify-center p-12 lg:p-24 bg-[#080808] border-b lg:border-b-0 lg:border-r border-cyber-border relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        {preview ? (
          <div className="relative w-full max-w-xl aspect-square bg-black rounded-2xl overflow-hidden border-4 border-cyber-border shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Preview" className="w-full h-full object-contain" />
            <div className="absolute top-4 left-0 right-0 text-center px-6 text-white font-sans font-black text-base md:text-lg uppercase tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,1)] break-words leading-tight" style={{ WebkitTextStroke: "0.5px black" }}>
              {topText}
            </div>
            <div className="absolute bottom-4 left-0 right-0 text-center px-6 text-white font-sans font-black text-base md:text-lg uppercase tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,1)] break-words leading-tight" style={{ WebkitTextStroke: "0.5px black" }}>
              {bottomText}
            </div>
          </div>
        ) : (
          <div
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onClick={() => inputRef.current?.click()}
            className={`w-full max-w-xl aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${dragging ? "border-cyber-green bg-cyber-green/5" : "border-cyber-border hover:border-cyber-green/50 hover:bg-white/5"}`}
          >
            <ImagePlus size={48} className="text-gray-600 mb-4" />
            <p className="font-mono text-sm text-gray-500 uppercase tracking-widest">Drop image here</p>
            <p className="font-mono text-xs text-gray-600 mt-2">or click to browse</p>
            <p className="font-mono text-[10px] text-gray-700 mt-4">JPG, PNG, GIF, WebP · Max 5MB</p>
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
      </div>

      {/* Editor Pane */}
      <div className="w-full lg:w-[480px] p-8 lg:p-12 overflow-y-auto bg-background/50 backdrop-blur-sm relative z-10 flex flex-col justify-center">
        <div className="space-y-8">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-4xl font-black text-white tracking-tighter leading-none mb-3">
                CUSTOM<span className="text-cyber-green">.upload</span>
              </h2>
              <p className="font-mono text-[10px] text-gray-500 uppercase tracking-widest">Upload any image and add your own text</p>
            </div>
            {/* AI Suggest button — only show when file is uploaded and not yet generated */}
            {file && !result && (
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={handleAISuggest} disabled={aiLoading}
                className="p-3 rounded-xl bg-gradient-to-br from-cyber-green/20 to-cyber-cyan/20 border border-cyber-green/30 text-cyber-green hover:shadow-neon-green transition-all cursor-pointer"
                title="AI Suggest Captions"
              >
                {aiLoading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
              </motion.button>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div key="editor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                {preview && (
                  <button onClick={() => { setPreview(null); setFile(null); setError(null); setSuggestions([]); }}
                    className="text-[10px] font-mono text-gray-500 hover:text-cyber-green transition-colors uppercase tracking-widest cursor-pointer"
                  >
                    [CHANGE_IMAGE]
                  </button>
                )}

                {error && (
                  <div className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 font-mono text-xs">{error}</div>
                )}

                {/* AI Suggestions */}
                <AnimatePresence>
                  {suggestions.length > 0 && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="bg-black/60 border border-cyber-green/30 rounded-2xl overflow-hidden divide-y divide-cyber-border"
                    >
                      <div className="px-4 py-2 bg-cyber-green/10 flex items-center gap-2">
                        <Wand2 size={12} className="text-cyber-green" />
                        <span className="text-[9px] font-mono font-bold text-cyber-green uppercase tracking-widest">AI_SUGGESTIONS_READY</span>
                      </div>
                      {suggestions.map((s, i) => (
                        <button key={i} onClick={() => applySuggestion(s)}
                          className="w-full text-left px-4 py-3 hover:bg-cyber-green/5 transition-colors group flex items-start gap-3 cursor-pointer"
                        >
                          <span className="text-[10px] font-mono text-gray-600 mt-1">{i + 1}.</span>
                          <div>
                            <p className="text-[11px] font-sans font-bold text-white group-hover:text-cyber-green transition-colors leading-tight mb-1">{s.top}</p>
                            <p className="text-[11px] font-sans font-medium text-gray-400 leading-tight">{s.bottom}</p>
                          </div>
                        </button>
                      ))}
                      <button onClick={() => setSuggestions([])}
                        className="w-full text-center py-2 text-[9px] font-mono text-gray-500 hover:text-white transition-colors cursor-pointer"
                      >
                        [DISMISS_SUGGESTIONS]
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2">
                  <label className="font-mono text-[10px] text-gray-500 uppercase tracking-widest block ml-1">[INPUT_01: UPPER_FIELD]</label>
                  <textarea placeholder="TOP TEXT" value={topText} onChange={(e) => setTopText(e.target.value)}
                    className="w-full bg-cyber-muted/50 border border-cyber-border rounded-xl px-4 py-4 text-white font-sans font-bold text-lg focus:outline-none focus:border-cyber-green transition-colors resize-none h-24 cursor-text"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-mono text-[10px] text-gray-500 uppercase tracking-widest block ml-1">[INPUT_02: LOWER_FIELD]</label>
                  <textarea placeholder="BOTTOM TEXT" value={bottomText} onChange={(e) => setBottomText(e.target.value)}
                    className="w-full bg-cyber-muted/50 border border-cyber-border rounded-xl px-4 py-4 text-white font-sans font-bold text-lg focus:outline-none focus:border-cyber-cyan transition-colors resize-none h-24 cursor-text"
                  />
                </div>

                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={handleGenerate} disabled={loading || !file}
                  className="w-full bg-cyber-green text-black font-black py-5 rounded-2xl text-xl shadow-neon-green hover:brightness-110 transition-all flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
                  {loading ? "PROCESSING..." : file ? "EXECUTE_GENERATE" : "UPLOAD_IMAGE_FIRST"}
                </motion.button>
              </motion.div>
            ) : (
              <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="p-6 bg-cyber-green/5 border border-cyber-green/30 rounded-2xl space-y-6">
                  <div className="flex items-center gap-4 text-cyber-green">
                    <CheckCircle size={32} />
                    <h3 className="text-xl font-black">IMAGE_COMPILED_READY</h3>
                  </div>
                  <a href={result} download target="_blank" rel="noopener noreferrer"
                    className="w-full bg-white text-black font-black py-4 rounded-xl text-center flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors uppercase cursor-pointer"
                  >
                    <Download size={20} /> [DOWNLOAD_PNG]
                  </a>
                  <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => handleShare("twitter")}
                      className="flex items-center justify-center gap-2 bg-[#1DA1F2] text-white font-bold py-3 rounded-xl hover:brightness-110 transition-all uppercase text-xs cursor-pointer"
                    >
                      <Share2 size={16} /> SHARE_X
                    </button>
                    <button onClick={() => handleShare("copy")}
                      className="flex items-center justify-center gap-2 bg-cyber-muted text-white border border-cyber-border font-bold py-3 rounded-xl hover:bg-cyber-border transition-all uppercase text-xs cursor-pointer"
                    >
                      <Copy size={16} /> COPY_LINK
                    </button>
                  </div>
                  <button onClick={() => { setResult(null); setPreview(null); setFile(null); setTopText(""); setBottomText(""); }}
                    className="w-full text-center py-3 font-mono text-[10px] text-gray-500 hover:text-white transition-colors uppercase tracking-[0.2em] cursor-pointer"
                  >
                    [UPLOAD_ANOTHER]
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
