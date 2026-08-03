"use client";

import { Meme } from "@/components/MemeCard";

const BOOKMARKS_KEY = "tech_meme_engine_bookmarks";

export const getBookmarks = (): Meme[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(BOOKMARKS_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error("Failed to parse bookmarks", e);
    return [];
  }
};

export const addBookmark = (meme: Meme) => {
  if (typeof window === "undefined") return;
  const current = getBookmarks();
  if (current.some(m => m.id === meme.id)) return;
  
  const updated = [meme, ...current];
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
  
  // Dispatch custom event for reactive updates across components
  window.dispatchEvent(new Event("bookmarksUpdated"));
};

export const removeBookmark = (memeId: string) => {
  if (typeof window === "undefined") return;
  const current = getBookmarks();
  const updated = current.filter(m => m.id !== memeId);
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
  
  window.dispatchEvent(new Event("bookmarksUpdated"));
};

export const isBookmarked = (memeId: string): boolean => {
  const current = getBookmarks();
  return current.some(m => m.id === memeId);
};
