"use client";
import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Loader2, Monitor, Upload, ChevronDown, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { getApiUrl } from "@/lib/apiConfig";

export interface Template {
  id: string;
  name: string;
  category: string;
  image_url: string;
}

interface TemplateResponse {
  templates: Template[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

interface TemplateGalleryProps {
  onSelect: (template: Template) => void;
  onCustomUpload: () => void;
}

const TEMPLATES_PER_PAGE = 12;

export default function TemplateList({ onSelect, onCustomUpload }: TemplateGalleryProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [categories, setCategories] = useState<string[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);

  // Fetch templates with pagination and category filtering
  const fetchTemplates = useCallback(async (newOffset: number = 0, isLoadMore: boolean = false) => {
    const isLoading = newOffset === 0 ? setLoading : setLoadingMore;
    isLoading(true);
    
    try {
      const category = selectedCategory === "ALL" ? "" : selectedCategory;
      const params = new URLSearchParams({
        limit: TEMPLATES_PER_PAGE.toString(),
        offset: newOffset.toString(),
        ...(category && { category }),
      });
      
      const res = await fetch(getApiUrl(`api/templates?${params}`));
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      
      const data: TemplateResponse = await res.json();
      
      if (newOffset === 0) {
        // First load or category change - replace
        setTemplates(data.templates);
        setCategories(["ALL", ...new Set(data.templates.map(t => t.category.toUpperCase()))]);
      } else {
        // Load more - append
        setTemplates(prev => [...prev, ...data.templates]);
      }
      
      setTotal(data.total);
      setHasMore(data.has_more);
      setOffset(newOffset + TEMPLATES_PER_PAGE);
    } catch (err) {
      console.error("Failed to fetch templates:", err);
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      isLoading(false);
    }
  }, [selectedCategory]);

  // Fetch all categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(getApiUrl('api/templates/categories'));
        if (res.ok) {
          const data = await res.json();
          if (data.categories) {
            setCategories(['ALL', ...data.categories.map((c: string) => c.toUpperCase())]);
          }
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Initial load
  useEffect(() => {
    fetch(getApiUrl("api/health")).catch(() => {});
    fetchTemplates(0, false);
  }, []);

  // When category changes, reset and reload
  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setOffset(0);
    setTemplates([]);
  };

  useEffect(() => {
    if (selectedCategory) {
      fetchTemplates(0, false);
    }
  }, [selectedCategory, fetchTemplates]);

  const handleLoadMore = () => {
    fetchTemplates(offset, true);
  };

  if (error && templates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-40">
        <div className="text-red-500 text-6xl mb-4">⚠</div>
        <p className="font-mono text-lg text-red-500 mb-2">ERROR: {error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-6 px-6 py-2 bg-cyber-green text-black font-mono rounded hover:bg-cyber-cyan transition"
        >
          RETRY
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 border-b border-cyber-border pb-8 gap-8">
        <div className="flex items-center gap-4">
          <div className="bg-cyber-muted p-2 rounded-lg border border-cyber-border">
            <Monitor size={24} className="text-cyber-green" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-white tracking-tight leading-none uppercase">
              Select_Base<span className="text-cyber-cyan">.sh</span>
            </h2>
            <p className="mt-2 font-mono text-[11px] text-gray-500 uppercase tracking-widest">
              Browse the library of active meme templates
            </p>
          </div>
        </div>

        {/* Filter Section - All categories visible */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 text-gray-400 mr-2">
            <Filter size={14} />
            <span className="font-mono text-[10px] uppercase tracking-widest">FILTER:</span>
          </div>
          
          {/* ALL button - prominent when selected */}
          <button
            onClick={() => handleCategoryChange("ALL")}
            className={`px-4 py-1.5 rounded-full font-mono text-[10px] tracking-widest transition-all ${
              selectedCategory === "ALL"
                ? "bg-cyber-green text-black font-bold shadow-lg shadow-cyber-green/30"
                : "bg-white/5 text-gray-400 border border-white/10 hover:bg-cyber-green/20 hover:text-black hover:border-cyber-green"
            }`}
          >
            ALL ({total})
          </button>
          
          {/* All category buttons */}
          {categories.filter(c => c !== "ALL").map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-1.5 rounded-full font-mono text-[10px] tracking-widest transition-all ${
                selectedCategory === cat
                  ? "bg-cyber-cyan text-black font-bold shadow-lg shadow-cyber-cyan/20"
                  : "bg-white/5 text-gray-400 border border-white/10 hover:bg-cyber-green/20 hover:text-black hover:border-cyber-green"
              }`}
            >
              {cat}
            </button>
          ))}
          
          {/* Count */}
          <div className="ml-4 px-3 py-1.5 bg-cyber-muted/50 rounded border border-cyber-border font-mono text-[10px] text-cyber-cyan uppercase">
            {templates.length}/{total}
          </div>
        </div>
      </div>

      {loading && templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-40">
          <Loader2 className="animate-spin text-cyber-green" size={64} strokeWidth={3} />
          <p className="mt-6 font-mono text-sm tracking-widest text-cyber-green animate-pulse">
            LOADING_TEMPLATES...
          </p>
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-cyber-border rounded-2xl bg-cyber-muted/10">
          <p className="font-mono text-gray-600">[ERROR: NO_TEMPLATES_FOUND]</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {/* Custom Upload Card */}
            <motion.div
              whileHover={{ y: -8 }}
              onClick={onCustomUpload}
              className="group cursor-pointer rounded-2xl bg-cyber-muted border-2 border-dashed border-cyber-border overflow-hidden transition-all duration-300 hover:border-cyber-green/70 hover:shadow-2xl flex flex-col items-center justify-center h-[320px] gap-4"
            >
              <div className="p-4 rounded-full bg-cyber-green/10 border border-cyber-green/20 group-hover:bg-cyber-green/20 transition-all">
                <Upload size={32} className="text-cyber-green" />
              </div>
              <div className="text-center px-4">
                <h3 className="text-lg font-bold text-white">UPLOAD CUSTOM</h3>
                <p className="font-mono text-[10px] text-gray-500 mt-1 uppercase tracking-widest">Use your own image</p>
              </div>
            </motion.div>

            {templates.map((template) => (
              <motion.div
                key={template.id}
                whileHover={{ y: -8 }}
                className="group cursor-pointer rounded-2xl bg-cyber-muted border border-cyber-border overflow-hidden transition-all duration-300 hover:border-cyber-green/50 hover:shadow-2xl"
                onClick={() => onSelect(template)}
              >
                <div className="relative h-64 w-full bg-black">
                  <Image
                    src={getApiUrl(template.image_url)}
                    alt={template.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    loading="lazy"
                    className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-5 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white truncate">
                      {template.name.toUpperCase()}
                    </h3>
                    <p className="font-mono text-[10px] text-cyber-cyan mt-1">
                      CAT: {template.category.toUpperCase()}
                    </p>
                  </div>
                  <div className="ml-4 opacity-0 group-hover:opacity-100 transition-opacity bg-cyber-green text-black px-2 py-1 rounded text-[10px] font-black">
                    EDIT
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <motion.div className="flex justify-center mt-12">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="px-8 py-3 bg-cyber-green/10 border-2 border-cyber-green text-cyber-green font-mono font-bold rounded-lg hover:bg-cyber-green/20 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    LOADING...
                  </>
                ) : (
                  <>
                    <ChevronDown size={18} />
                    LOAD_MORE ({templates.length}/{total})
                  </>
                )}
              </button>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
