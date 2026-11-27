'use client'

import React, { useState } from 'react'
import { Clock, ArrowRight, X, Sparkles } from 'lucide-react'
import { EDITORIAL_POSTS, EditorialPost } from '@/data/fragrances'

export default function EditorialJournal() {
  const [selectedPost, setSelectedPost] = useState<EditorialPost | null>(null)

  return (
    <section id="blog" className="max-w-7xl mx-auto px-5 sm:px-8 py-24 scroll-mt-20">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full gold-badge text-[10px] uppercase font-bold tracking-[0.3em] mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[#C8AD77]" />
          <span>Scent Essays & Guides</span>
        </div>
        <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight">
          Editorial Notes
        </h2>
      </div>

      {/* Articles Grid */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {EDITORIAL_POSTS.map((post) => (
          <article
            key={post.id}
            onClick={() => setSelectedPost(post)}
            className="group flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1.5 cursor-pointer bg-card shadow-xl border border-[#C8AD77]/20 hover:border-[#C8AD77]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[#C8AD77] text-[10px] font-bold tracking-[0.3em] uppercase bg-foreground/[0.04] px-2.5 py-1 rounded-md border border-[#C8AD77]/20">
                  {post.tag}
                </span>
                <span className="text-[10px] text-muted-foreground font-semibold">
                  {post.date}
                </span>
              </div>

              <h3 className="group-hover:text-[#C8AD77] mt-5 font-display text-xl font-bold leading-snug text-foreground transition-colors">
                {post.title}
              </h3>

              <p className="text-xs text-muted-foreground mt-3 leading-relaxed line-clamp-3 font-normal">
                {post.excerpt}
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-[#C8AD77]/20 flex items-center justify-between text-xs text-muted-foreground group-hover:text-foreground font-medium">
              <span className="flex items-center gap-1.5 text-[11px]">
                <Clock className="w-3 h-3 text-[#C8AD77]" />
                {post.read} read
              </span>
              <span className="flex items-center gap-1 text-[11px] font-bold text-[#C8AD77]">
                Read <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Article Reading Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#185553]/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="rounded-3xl p-6 sm:p-8 max-w-xl w-full border border-[#C8AD77]/40 relative bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#C8AD77]/20 pb-4">
              <span className="text-xs uppercase font-bold tracking-[0.25em] text-[#C8AD77]">
                {selectedPost.tag} · {selectedPost.read}
              </span>
              <button
                onClick={() => setSelectedPost(null)}
                aria-label="Close modal"
                className="p-2 rounded-full bg-foreground/[0.06] text-foreground hover:text-[#C8AD77] hover:scale-105 transition-transform cursor-pointer border border-[#C8AD77]/30"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl text-foreground mt-4 leading-tight font-bold">
              {selectedPost.title}
            </h3>

            <div className="my-6 p-5 rounded-2xl bg-foreground/[0.03] border border-[#C8AD77]/15 text-sm text-foreground leading-relaxed font-normal space-y-3">
              <p>{selectedPost.excerpt}</p>
              <p className="text-xs text-muted-foreground leading-relaxed pt-2 border-t border-[#C8AD77]/15">
                Full editorial articles are published bi-weekly in The Scent Maverick Journal. Subscribe to drop alerts below to receive new olfactory essays and fragrance formulation breakdowns directly.
              </p>
            </div>

            <button
              onClick={() => setSelectedPost(null)}
              className="w-full gold-button py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider cursor-pointer"
            >
              Close Essay
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
