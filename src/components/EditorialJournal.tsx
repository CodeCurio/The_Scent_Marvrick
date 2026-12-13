'use client'

import React, { useState, useEffect } from 'react'
import { Clock, ArrowRight, X, Sparkles } from 'lucide-react'
import { BlogArticle, INITIAL_ARTICLES, getStoredArticles } from '@/lib/services/storeService'

export default function EditorialJournal() {
  const [articles, setArticles] = useState<BlogArticle[]>(INITIAL_ARTICLES)
  const [selectedPost, setSelectedPost] = useState<BlogArticle | null>(null)

  useEffect(() => {
    const load = () => getStoredArticles().then(setArticles)
    load()
    window.addEventListener('tsm-cms-updated', load)
    return () => window.removeEventListener('tsm-cms-updated', load)
  }, [])

  const publishedArticles = articles.filter((a) => a.status === 'published')

  return (
    <section id="blog" className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14 lg:py-20 scroll-mt-20">
      {/* Header */}
      <div className="pb-6 border-b border-[#E5DDD0] dark:border-[#36291E]">
        <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] uppercase font-semibold tracking-[0.26em] text-[#8C6D3F] dark:text-[#C8AD77] mb-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>FRAGRANCE GUIDES</span>
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground tracking-tight">
          How to Choose &amp; Wear
        </h2>
      </div>

      {/* Articles Grid */}
      <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {publishedArticles.map((post) => (
          <article
            key={post.id}
            onClick={() => setSelectedPost(post)}
            className="group flex flex-col justify-between rounded-xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 cursor-pointer bg-card shadow-xs hover:shadow-lg border border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[#8C6D3F] dark:text-[#C8AD77] text-[10px] font-semibold tracking-[0.22em] uppercase bg-foreground/[0.04] px-2.5 py-1 rounded-sm border border-[#C8AD77]/25">
                  {post.tag}
                </span>
                <span className="text-[10px] text-muted-foreground font-semibold">
                  {post.date}
                </span>
              </div>

              <h3 className="group-hover:text-[#8C6D3F] dark:group-hover:text-[#DFCDA4] mt-5 font-display text-xl font-semibold leading-snug text-foreground transition-colors">
                {post.title}
              </h3>

              <p className="text-xs text-muted-foreground mt-3 leading-relaxed line-clamp-3 font-normal">
                {post.excerpt}
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-[#E5DDD0] dark:border-[#36291E] flex items-center justify-between text-xs text-muted-foreground group-hover:text-foreground font-medium">
              <span className="flex items-center gap-1.5 text-[11px]">
                <Clock className="w-3 h-3 text-[#C8AD77]" />
                {post.read} read
              </span>
              <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] font-semibold text-[#8C6D3F] dark:text-[#C8AD77]">
                Read <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Article Reading Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140E0A]/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="rounded-xl p-6 sm:p-8 max-w-xl w-full border border-[#C8AD77]/40 relative bg-card shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5DDD0] dark:border-[#36291E] pb-4">
              <span className="text-xs uppercase font-semibold tracking-[0.22em] text-[#8C6D3F] dark:text-[#C8AD77]">
                {selectedPost.tag} · {selectedPost.read} · {selectedPost.author}
              </span>
              <button
                onClick={() => setSelectedPost(null)}
                aria-label="Close modal"
                className="p-2 rounded-full bg-foreground/[0.06] text-foreground hover:text-[#C8AD77] transition-colors cursor-pointer border border-[#C8AD77]/30"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl text-foreground mt-4 leading-tight font-semibold">
              {selectedPost.title}
            </h3>

            <div className="my-6 p-5 rounded-lg bg-foreground/[0.03] border border-[#E5DDD0] dark:border-[#36291E] text-sm text-foreground leading-relaxed font-normal space-y-3">
              <p className="font-semibold">{selectedPost.excerpt}</p>
              {selectedPost.body && selectedPost.body !== selectedPost.excerpt && (
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-2 border-t border-[#E5DDD0] dark:border-[#36291E]">
                  {selectedPost.body}
                </p>
              )}
            </div>

            <button
              onClick={() => setSelectedPost(null)}
              className="w-full bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] hover:bg-[#332419] dark:hover:bg-[#DFCDA4] py-3.5 rounded-sm text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer transition-colors"
            >
              Close Essay
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
