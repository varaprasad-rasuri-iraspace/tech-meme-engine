"use client";
import React, { useState } from "react";
import TemplateList, { Template } from "@/components/TemplateList";
import MemeEditor from "@/components/MemeEditor";
import CustomUploadEditor from "@/components/CustomUploadEditor";
import { motion, AnimatePresence } from "framer-motion";
import { Rocket, Flame, Clock } from "lucide-react";
import MemeCard, { Meme } from "@/components/MemeCard";
import { getApiUrl } from "@/lib/apiConfig";

type View = "home" | "editor" | "upload";

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [trending, setTrending] = useState<Meme[]>([]);
  const [latest, setLatest] = useState<Meme[]>([]);

  React.useEffect(() => {
    const fetchDiscovery = async () => {
      try {
        const [tRes, lRes] = await Promise.all([
          fetch(getApiUrl("api/discovery/trending")),
          fetch(getApiUrl("api/discovery/latest")),
        ]);
        if (tRes.ok) setTrending(await tRes.json());
        if (lRes.ok) setLatest(await lRes.json());
      } catch (e) {
        console.error("Discovery fetch failed", e);
      }
    };
    fetchDiscovery();
  }, []);

  return (
    <div className="min-h-screen bg-background pb-20">
      <AnimatePresence mode="wait">
        {view === "upload" ? (
          <motion.div key="upload" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <CustomUploadEditor onBack={() => setView("home")} />
          </motion.div>
        ) : view === "editor" && selectedTemplate ? (
          <motion.div key="editor" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <MemeEditor template={selectedTemplate} onBack={() => setView("home")} />
          </motion.div>
        ) : (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* Hero */}
            <section className="relative pt-20 pb-20 overflow-hidden border-b border-cyber-border/30">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,157,0.05),transparent)] pointer-events-none" />
              <div className="max-w-7xl mx-auto px-6 relative z-10">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyber-green/10 border border-cyber-green/20 text-cyber-green text-[10px] font-mono mb-6 tracking-widest">
                    <Rocket size={12} /> SYSTEM_STABLE: v1.0.4
                  </div>
                  <h1 className="text-6xl md:text-8xl font-sans font-black text-white mb-6 uppercase tracking-tight">
                    Tech <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-green to-cyber-cyan">Meme</span> Engine
                  </h1>
                  <p className="text-xl text-gray-400 font-mono max-w-2xl mx-auto mb-10 leading-relaxed">
                    The ultimate developer meme discovery and generation platform. Built by devs, for devs.
                  </p>
                  <div className="flex flex-wrap justify-center gap-4">
                    <button
                      onClick={() => document.getElementById("generator")?.scrollIntoView({ behavior: "smooth" })}
                      className="px-8 py-4 bg-cyber-green text-black font-sans font-bold rounded-lg hover:bg-cyber-cyan transition-all transform hover:-translate-y-1 shadow-lg shadow-cyber-green/20"
                    >
                      GENERATE_MEME
                    </button>
                    <a href="/memes" className="px-8 py-4 bg-white/5 text-white font-sans font-bold rounded-lg border border-white/10 hover:bg-white/10 transition-all">
                      EXPLORE_FEED
                    </a>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Trending */}
            {trending.length > 0 && (
              <section className="max-w-7xl mx-auto px-6 pt-20 mb-20">
                <div className="flex items-center gap-3 mb-10">
                  <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500 border border-rose-500/20"><Flame size={20} /></div>
                  <h2 className="text-2xl font-bold font-sans uppercase tracking-tight text-white">Trending_Now</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {trending.map((meme) => <MemeCard key={meme.id} meme={meme} />)}
                </div>
              </section>
            )}

            {/* Generator */}
            <section id="generator" className="max-w-7xl mx-auto px-6 mb-20">
              <div className="bg-cyber-darker/40 border-2 border-dashed border-cyber-border rounded-2xl overflow-hidden">
                <TemplateList
                  onSelect={(t) => { setSelectedTemplate(t); setView("editor"); }}
                  onCustomUpload={() => setView("upload")}
                />
              </div>
            </section>

            {/* Latest */}
            {latest.length > 0 && (
              <section className="max-w-7xl mx-auto px-6">
                <div className="flex items-center gap-3 mb-10">
                  <div className="p-2 bg-cyber-cyan/10 rounded-lg text-cyber-cyan border border-cyber-cyan/20"><Clock size={20} /></div>
                  <h2 className="text-2xl font-bold font-sans uppercase tracking-tight text-white">Latest_Commits</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                  {latest.map((meme) => <MemeCard key={meme.id} meme={meme} />)}
                </div>
              </section>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
