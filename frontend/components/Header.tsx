"use client";
import { Terminal } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-8 py-6 backdrop-blur-xl bg-background/80 border-b border-cyber-border">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyber-green shadow-neon-green">
          <Terminal size={24} className="text-black" strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-xl font-black text-white leading-tight">
            TECH_MEME_ENGINE<span className="text-cyber-green">.exe</span>
          </h1>
          <p className="font-mono text-[10px] text-gray-500 uppercase tracking-widest">
            v1.0.4-stable
          </p>
        </div>
      </div>

      <nav className="flex items-center gap-8">
        <a href="/" className="text-xs font-mono font-bold text-gray-400 hover:text-cyber-green transition-colors tracking-widest">
          [01_HOME]
        </a>
        <a href="/memes" className="text-xs font-mono font-bold text-gray-400 hover:text-cyber-green transition-colors tracking-widest">
          [02_FEED]
        </a>
        <div className="hidden md:flex items-center gap-4 ml-4 pl-8 border-l border-cyber-border">
          <div className="flex flex-col items-end">
            <span className="text-[9px] font-mono text-cyber-green animate-pulse tracking-[0.2em]">SYSTEM_STABLE</span>
            <span className="text-[9px] font-mono text-gray-600 tracking-widest">LATENCY: 24MS</span>
          </div>
          <button 
            onClick={() => window.location.href = "/#generator"}
            className="px-4 py-2 bg-cyber-green/10 text-cyber-green border border-cyber-green/30 text-[10px] font-mono font-black rounded hover:bg-cyber-green hover:text-black transition-all"
          >
            EXEC_GENERATE
          </button>
        </div>
      </nav>
    </header>
  );
}
