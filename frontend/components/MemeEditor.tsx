"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Loader2, Download, Send, CheckCircle, ChevronLeft, Share2, Copy, Sparkles, Wand2 } from "lucide-react";
import { Template } from "./TemplateList";
import { motion, AnimatePresence } from "framer-motion";
import { getApiUrl } from "@/lib/apiConfig";

interface MemeEditorProps {
  template: Template;
  onBack: () => void;
}

export default function MemeEditor({ template, onBack }: MemeEditorProps) {
  const [topText, setTopText] = useState("");
  const [bottomText, setBottomText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  
  const [aiLoading, setAiLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<{top: string, bottom: string}[]>([]);

  const handleAISuggest = async () => {
    setAiLoading(true);
    setSuggestions([]);
    try {
      const res = await fetch(getApiUrl("api/ai/suggest"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template_name: template.name,
          category: template.category
        })
      });
      if (res.ok) {
        setSuggestions(await res.json());
      }
    } catch (e) {
      console.error("AI Suggest failed:", e);
    } finally {
      setAiLoading(false);
    }
  };

  const applySuggestion = (s: {top: string, bottom: string}) => {
    setTopText(s.top);
    setBottomText(s.bottom);
    setSuggestions([]);
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch(getApiUrl("api/memes/generate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template_id: template.id,
          top_text: topText,
          bottom_text: bottomText,
        }),
      });
      const data = await response.json();
      setResult(data.image_url);
    } catch (err) {
      console.error("Meme generation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = (platform: string) => {
    if (!result) return;
    const url = encodeURIComponent(result);
    const text = encodeURIComponent("Check out this meme I made with Tech Meme Engine!");
    
    if (platform === "twitter") {
      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
    } else if (platform === "copy") {
      navigator.clipboard.writeText(result);
      alert("LINK_COPIED_TO_CLIPBOARD");
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-background relative overflow-hidden">
      {/* Back Button Overlay */}
      <button
        onClick={onBack}
        className="absolute top-8 left-8 z-20 flex items-center gap-2 font-mono text-[11px] text-gray-500 hover:text-white transition-colors uppercase tracking-widest bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-cyber-border"
      >
        <ChevronLeft size={14} /> [RET_TO_DB]
      </button>

      {/* Preview Pane */}
      <div className="flex-1 flex items-center justify-center p-12 lg:p-24 bg-[#080808] border-b lg:border-b-0 lg:border-r border-cyber-border relative overflow-hidden">
        {/* Subtle grid background */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        
        <div className="relative w-full max-w-xl aspect-square bg-black rounded-2xl overflow-hidden border-4 border-cyber-border shadow-2xl">
          <Image
            src={getApiUrl(template.image_url)}
            alt="Preview"
            fill
            className="object-contain"
          />
          
          {/* Dynamic Text Overlays - sized to match backend output */}
          <div className="absolute top-4 left-0 right-0 text-center px-6 text-white font-sans font-black text-base md:text-lg uppercase tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,1)] break-words leading-tight whitespace-pre-wrap" style={{ WebkitTextStroke: "0.5px black" }}>
            {topText || "ENTER_TEXT_HERE"}
          </div>
          
          <div className="absolute bottom-4 left-0 right-0 text-center px-6 text-white font-sans font-black text-base md:text-lg uppercase tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,1)] break-words leading-tight whitespace-pre-wrap" style={{ WebkitTextStroke: "0.5px black" }}>
            {bottomText || "BOTTOM_TEXT_NULL"}
          </div>
        </div>
      </div>

      {/* Editor Side Pane */}
      <div className="w-full lg:w-[480px] p-8 lg:p-12 overflow-y-auto bg-background/50 backdrop-blur-sm relative z-10 flex flex-col justify-center">
        <div className="space-y-8">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-4xl font-black text-white tracking-tighter leading-none mb-3">
                GENERATE<span className="text-cyber-green">.exe</span>
              </h2>
              <div className="flex items-center gap-2 font-mono text-[10px] text-cyber-cyan uppercase tracking-widest bg-cyber-cyan/5 px-2 py-1 rounded inline-block border border-cyber-cyan/20">
                <span className="animate-pulse">●</span> SESSION ACTIVE :: {template.name}
              </div>
            </div>
            {!result && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleAISuggest}
                disabled={aiLoading}
                className="p-3 rounded-xl bg-gradient-to-br from-cyber-green/20 to-cyber-cyan/20 border border-cyber-green/30 text-cyber-green hover:shadow-neon-green transition-all relative overflow-hidden group"
                title="AI Suggest Captions"
              >
                {aiLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
                )}
                {/* Sparkle background objects */}
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full blur-[2px] opacity-0 group-hover:opacity-100 group-hover:translate-x-1 animate-ping" />
              </motion.button>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="editor"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* AI Suggestions Dropdown */}
                <AnimatePresence>
                  {suggestions.length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="bg-black/60 border border-cyber-green/30 rounded-2xl overflow-hidden divide-y divide-cyber-border"
                    >
                      <div className="px-4 py-2 bg-cyber-green/10 flex items-center gap-2">
                        <Wand2 size={12} className="text-cyber-green" />
                        <span className="text-[9px] font-mono font-bold text-cyber-green uppercase tracking-widest">AI_SUGGESTIONS_READY</span>
                      </div>
                      {suggestions.map((s, i) => (
                        <button
                          key={i}
                          onClick={() => applySuggestion(s)}
                          className="w-full text-left px-4 py-3 hover:bg-cyber-green/5 transition-colors group flex items-start gap-3"
                        >
                          <span className="text-[10px] font-mono text-gray-600 mt-1">{i+1}.</span>
                          <div>
                            <p className="text-[11px] font-sans font-bold text-white group-hover:text-cyber-green transition-colors leading-tight mb-1">{s.top}</p>
                            <p className="text-[11px] font-sans font-medium text-gray-400 leading-tight">{s.bottom}</p>
                          </div>
                        </button>
                      ))}
                      <button 
                        onClick={() => setSuggestions([])}
                        className="w-full text-center py-2 text-[9px] font-mono text-gray-500 hover:text-white transition-colors"
                      >
                        [DISMISS_SUGGESTIONS]
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="font-mono text-[10px] text-gray-500 uppercase tracking-widest block ml-1">
                      [INPUT_01: UPPER_FIELD]
                    </label>
                    <textarea
                      placeholder="TOP TEXT"
                      value={topText}
                      onChange={(e) => setTopText(e.target.value)}
                      className="w-full bg-cyber-muted/50 border border-cyber-border rounded-xl px-4 py-4 text-white font-sans font-bold text-lg focus:outline-none focus:border-cyber-green transition-colors resize-none h-24"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="font-mono text-[10px] text-gray-500 uppercase tracking-widest block ml-1">
                      [INPUT_02: LOWER_FIELD]
                    </label>
                    <textarea
                      placeholder="BOTTOM TEXT"
                      value={bottomText}
                      onChange={(e) => setBottomText(e.target.value)}
                      className="w-full bg-cyber-muted/50 border border-cyber-border rounded-xl px-4 py-4 text-white font-sans font-bold text-lg focus:outline-none focus:border-cyber-cyan transition-colors resize-none h-24"
                    />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGenerate}
                  disabled={loading}
                  className="w-full bg-cyber-green text-black font-black py-5 rounded-2xl text-xl shadow-neon-green hover:brightness-110 active:brightness-90 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={24} />
                  ) : (
                    <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  )}
                  {loading ? "PROCESSING..." : "EXECUTE_GENERATE"}
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                <div className="p-6 bg-cyber-green/5 border border-cyber-green/30 rounded-2xl space-y-6">
                  <div className="flex items-center gap-4 text-cyber-green">
                    <CheckCircle size={32} />
                    <h3 className="text-xl font-black">IMAGE_COMPILED_READY</h3>
                  </div>

                  <div className="space-y-4">
                    <a
                      href={result}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-white text-black font-black py-4 rounded-xl text-center flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors uppercase"
                    >
                      <Download size={20} /> [DOWNLOAD_PNG]
                    </a>

                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => handleShare("twitter")}
                        className="flex items-center justify-center gap-2 bg-[#1DA1F2] text-white font-bold py-3 rounded-xl hover:brightness-110 transition-all uppercase text-[10px] sm:text-xs"
                      >
                        <Share2 size={16} /> SHARE_X
                      </button>
                      <button
                        onClick={() => handleShare("copy")}
                        className="flex items-center justify-center gap-2 bg-cyber-muted text-white border border-cyber-border font-bold py-3 rounded-xl hover:bg-cyber-border transition-all uppercase text-[10px] sm:text-xs"
                      >
                        <Copy size={16} /> COPY_LINK
                      </button>
                    </div>

                    <button
                      onClick={() => setResult(null)}
                      className="w-full text-center py-4 font-mono text-[10px] text-gray-500 hover:text-white transition-colors uppercase tracking-[0.2em]"
                    >
                      [RE_INITIATE_EDITOR]
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
