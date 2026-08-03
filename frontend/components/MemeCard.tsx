"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Heart, Download, MessageSquare, Bookmark, X, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getApiUrl } from "@/lib/apiConfig";
import { addBookmark, removeBookmark, isBookmarked } from "@/lib/bookmarks";

export interface Meme {
  id: string;
  image_url: string;
  top_text?: string;
  bottom_text?: string;
  category?: string;
  likes: number;
  views: number;
  created_at: string;
}

interface Comment {
  id: string;
  author: string;
  text: string;
  created_at: string;
}

const LIKED_KEY = "tme_liked_memes";

function getLikedSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try { return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || "[]")); }
  catch { return new Set(); }
}

function saveLiked(set: Set<string>) {
  localStorage.setItem(LIKED_KEY, JSON.stringify([...set]));
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleString(undefined, {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch { return dateStr; }
}

export default function MemeCard({ meme }: { meme: Meme }) {
  const [likes, setLikes] = useState(meme.likes);
  const [isLiked, setIsLiked] = useState(() => getLikedSet().has(meme.id));
  const [bookmarked, setBookmarked] = useState(isBookmarked(meme.id));
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentsLoaded, setCommentsLoaded] = useState(false);

  const memeUrl = typeof window !== "undefined" ? `${window.location.origin}/memes/${meme.id}` : "";

  const handleLike = async () => {
    if (isLiked) return;
    try {
      const res = await fetch(getApiUrl(`api/discovery/memes/${meme.id}/like`), { method: "POST" });
      if (res.ok) {
        const liked = getLikedSet();
        liked.add(meme.id);
        saveLiked(liked);
        setLikes((p) => p + 1);
        setIsLiked(true);
      }
    } catch { /* silent */ }
  };

  const toggleBookmark = () => {
    if (bookmarked) { removeBookmark(meme.id); setBookmarked(false); }
    else { addBookmark(meme); setBookmarked(true); }
  };

  const handleDownload = async () => {
    try {
      const res = await fetch(meme.image_url);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `meme-${meme.id.slice(0, 8)}.png`;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
    } catch { /* silent */ }
  };

  const share = (platform: string) => {
    const text = encodeURIComponent("Check out this meme!");
    const url = encodeURIComponent(memeUrl);
    const links: Record<string, string> = {
      twitter:  `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      linkedin: `https://linkedin.com/sharing/share-offsite/?url=${url}`,
    };
    if (platform === "copy") {
      navigator.clipboard.writeText(memeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      window.open(links[platform], "_blank");
    }
    setShowShare(false);
  };

  const loadComments = async () => {
    if (commentsLoaded) return;
    try {
      const res = await fetch(getApiUrl(`api/comments/${meme.id}`));
      if (res.ok) setComments(await res.json());
    } catch { /* silent */ }
    setCommentsLoaded(true);
  };

  const toggleComments = () => {
    if (!showComments) loadComments();
    setShowComments((p) => !p);
  };

  const submitComment = async () => {
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      const res = await fetch(getApiUrl("api/comments/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meme_id: meme.id,
          author: commentAuthor.trim() || "Anonymous",
          text: commentText.trim(),
        }),
      });
      if (res.ok) {
        const newComment = await res.json();
        setComments((p) => [newComment, ...p]);
        setCommentText("");
      }
    } catch { /* silent */ }
    setCommentLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-cyber-darker/60 backdrop-blur-md border border-cyber-border rounded-xl overflow-hidden hover:border-cyber-green/50 transition-all duration-500 shadow-lg"
    >
      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-black/40">
        <Image
          src={meme.image_url} alt="Meme" fill
          sizes="(max-width: 768px) 100vw, 25vw"
          className="object-contain group-hover:scale-105 transition-transform duration-700"
          unoptimized={meme.image_url.includes("cloudinary")}
        />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button onClick={handleDownload} title="Download"
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors">
                <Download size={16} className="text-white" />
              </button>
              <button onClick={toggleBookmark} title={bookmarked ? "Remove bookmark" : "Bookmark"}
                className={`p-2 rounded-full backdrop-blur-md transition-colors ${bookmarked ? "bg-cyber-cyan/30 text-cyber-cyan" : "bg-white/10 text-white hover:bg-white/20"}`}>
                <Bookmark size={16} className={bookmarked ? "fill-current" : ""} />
              </button>
            </div>

            {/* Share button + popover */}
            <div className="relative">
              <button onClick={() => setShowShare((p) => !p)} title="Share"
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white">
                  <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
              </button>
              <AnimatePresence>
                {showShare && (
                  <motion.div initial={{ opacity: 0, scale: 0.9, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute bottom-10 right-0 bg-black/90 border border-cyber-border rounded-xl p-2 flex gap-2 z-20 backdrop-blur-md"
                  >
                    {/* Twitter/X */}
                    <button onClick={() => share("twitter")} title="Share on X"
                      className="p-2 bg-sky-500/20 hover:bg-sky-500/40 rounded-full transition-colors">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-sky-400">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    </button>
                    {/* WhatsApp */}
                    <button onClick={() => share("whatsapp")} title="Share on WhatsApp"
                      className="p-2 bg-green-500/20 hover:bg-green-500/40 rounded-full transition-colors">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-green-400">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    </button>
                    {/* LinkedIn */}
                    <button onClick={() => share("linkedin")} title="Share on LinkedIn"
                      className="p-2 bg-blue-600/20 hover:bg-blue-600/40 rounded-full transition-colors">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-blue-400">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </button>
                    {/* Copy */}
                    <button onClick={() => share("copy")} title="Copy link"
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                      {copied
                        ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cyber-green"><polyline points="20 6 9 17 4 12"/></svg>
                        : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                      }
                    </button>
                    {/* Close */}
                    <button onClick={() => setShowShare(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                      <X size={12} className="text-gray-500" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="p-3 flex items-center justify-between border-t border-cyber-border/30">
        <div className="flex items-center gap-3">
          {/* Like */}
          <motion.button whileTap={{ scale: 1.4 }} onClick={handleLike}
            className={`flex items-center gap-1 transition-colors ${isLiked ? "text-rose-500" : "text-gray-400 hover:text-rose-400"}`}
            title={isLiked ? "Liked" : "Like this meme"}
          >
            <Heart size={16} className={isLiked ? "fill-current" : ""} />
            <span className="text-xs font-mono">{likes}</span>
          </motion.button>

          {/* Comments */}
          <button onClick={toggleComments}
            className={`flex items-center gap-1 transition-colors ${showComments ? "text-cyber-cyan" : "text-gray-400 hover:text-cyber-cyan"}`}
            title="Comments"
          >
            <MessageSquare size={16} />
            <span className="text-xs font-mono">{comments.length}</span>
          </button>
        </div>

        {/* Date + time */}
        <div className="text-[9px] font-mono text-cyber-green/50 text-right leading-tight">
          {formatDate(meme.created_at)}
        </div>
      </div>

      {/* Comments panel */}
      <AnimatePresence>
        {showComments && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="border-t border-cyber-border/30 bg-black/40 overflow-hidden"
          >
            <div className="p-3 space-y-3 max-h-64 overflow-y-auto">
              {/* Input */}
              <div className="space-y-2">
                <input
                  type="text" placeholder="Your name (optional)"
                  value={commentAuthor} onChange={(e) => setCommentAuthor(e.target.value)}
                  className="w-full bg-cyber-muted/50 border border-cyber-border rounded-lg px-3 py-1.5 text-white text-xs font-mono focus:outline-none focus:border-cyber-cyan transition-colors"
                />
                <div className="flex gap-2">
                  <input
                    type="text" placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && submitComment()}
                    className="flex-1 bg-cyber-muted/50 border border-cyber-border rounded-lg px-3 py-1.5 text-white text-xs font-mono focus:outline-none focus:border-cyber-cyan transition-colors"
                  />
                  <button onClick={submitComment} disabled={commentLoading || !commentText.trim()}
                    className="p-2 bg-cyber-cyan/20 hover:bg-cyber-cyan/40 border border-cyber-cyan/30 rounded-lg transition-colors disabled:opacity-40">
                    <Send size={12} className="text-cyber-cyan" />
                  </button>
                </div>
              </div>

              {/* Comment list */}
              {comments.length === 0 ? (
                <p className="text-[10px] font-mono text-gray-600 text-center py-2">No comments yet. Be first!</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="border-l-2 border-cyber-border pl-2">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-mono font-bold text-cyber-cyan">{c.author}</span>
                      <span className="text-[9px] font-mono text-gray-600">{formatDate(c.created_at)}</span>
                    </div>
                    <p className="text-xs text-gray-300">{c.text}</p>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
