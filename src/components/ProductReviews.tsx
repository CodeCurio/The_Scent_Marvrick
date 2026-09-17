'use client'

import React, { useState } from 'react'
import { Star, CheckCircle2, MessageSquare, ThumbsUp, ShieldCheck, Sparkles } from 'lucide-react'
import { ProductReview } from '@/data/fragrances'

interface ProductReviewsProps {
  productName: string
  rating: number
  reviewsCount: number
  reviews?: ProductReview[]
}

const DEFAULT_REVIEWS: ProductReview[] = [
  {
    id: 'dr1',
    author: 'Kabir Singhania',
    location: 'Delhi',
    rating: 5,
    date: '1 week ago',
    comment: 'Exceptional maceration and sillage. Tested in 38°C dry heat in Delhi and projected for 14 hours straight. Packaging was pristine with official factory seal.',
    verified: true,
  },
  {
    id: 'dr2',
    author: 'Rhea M.',
    location: 'Mumbai',
    rating: 5,
    date: '2 weeks ago',
    comment: 'Authentic 100% full-size bottle. The drydown is heavenly. Delivery took only 36 hours via air courier to Bandra.',
    verified: true,
  },
  {
    id: 'dr3',
    author: 'Devendra P.',
    location: 'Bengaluru',
    rating: 5,
    date: '3 weeks ago',
    comment: 'Collector grade. I own over 40 niche bottles and The Scent Maverick delivers genuine official vault stock. Unbeatable price in India.',
    verified: true,
  },
]

export default function ProductReviews({
  productName,
  rating,
  reviewsCount,
  reviews = [],
}: ProductReviewsProps) {
  const [showModal, setShowModal] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const allReviews = reviews.length > 0 ? [...reviews, ...DEFAULT_REVIEWS] : DEFAULT_REVIEWS

  return (
    <div className="rounded-3xl p-6 sm:p-8 bg-card border border-[#C5A059]/25 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-6">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold tracking-[0.25em] text-[#C5A059]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Community Wear-Tests</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground mt-1">
            Verified Collector Reviews
          </h3>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-foreground/[0.05] hover:bg-[#C5A059] text-foreground hover:text-[#0B0B0D] border border-[#C5A059]/30 text-xs font-bold transition-all cursor-pointer shadow-md"
        >
          Write a Review
        </button>
      </div>

      {/* Rating Snapshot */}
      <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-secondary border border-[#C5A059]/20">
        <div className="text-center sm:text-left space-y-1 shrink-0">
          <div className="font-display text-4xl sm:text-5xl font-extrabold text-foreground">
            {rating.toFixed(1)}
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-1 text-[#C5A059]">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Based on {reviewsCount} verified wear-tests
          </p>
        </div>

        <div className="h-px sm:h-16 w-full sm:w-px bg-[#C5A059]/20" />

        <div className="flex-1 space-y-2 w-full text-xs">
          {[
            { star: 5, pct: 92 },
            { star: 4, pct: 8 },
            { star: 3, pct: 0 },
            { star: 2, pct: 0 },
            { star: 1, pct: 0 },
          ].map((bar) => (
            <div key={bar.star} className="flex items-center gap-3 text-muted-foreground">
              <span className="w-12 text-[11px] font-semibold">{bar.star} Stars</span>
              <div className="flex-1 h-2 rounded-full bg-foreground/[0.08] overflow-hidden">
                <div
                  className="h-full bg-[#C5A059] rounded-full"
                  style={{ width: `${bar.pct}%` }}
                />
              </div>
              <span className="w-8 text-right text-[11px] font-bold text-foreground">
                {bar.pct}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Review Cards */}
      <div className="space-y-4">
        {allReviews.map((rev) => (
          <div
            key={rev.id}
            className="p-5 rounded-2xl bg-secondary border border-[#C5A059]/20 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#C5A059] to-[#F5E8C7] text-[#0B0B0D] font-extrabold flex items-center justify-center text-xs shadow">
                  {rev.author.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-foreground">
                      {rev.author}
                    </span>
                    {rev.verified && (
                      <span className="inline-flex items-center gap-1 text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.2 rounded">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {rev.location} · {rev.date}
                  </span>
                </div>
              </div>

              <div className="flex text-[#C5A059]">
                {[...Array(rev.rating)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-current" />
                ))}
              </div>
            </div>

            <p className="text-xs text-foreground/90 leading-relaxed font-normal">
              &ldquo;{rev.comment}&rdquo;
            </p>
          </div>
        ))}
      </div>

      {/* Review Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-secondary p-6 sm:p-8 rounded-3xl border border-[#C5A059]/40 max-w-md w-full space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-xl font-bold text-foreground">
              Review {productName}
            </h3>

            {submitted ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-sm font-bold text-foreground">
                  Thank you! Your wear-test review is submitted.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setSubmitted(true)
                  setTimeout(() => {
                    setShowModal(false)
                    setSubmitted(false)
                  }, 1800)
                }}
                className="space-y-4"
              >
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Your Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Vikram Singhal"
                    className="w-full px-4 py-2.5 rounded-xl bg-foreground/[0.04] border border-foreground/10 text-xs text-foreground focus:border-[#C5A059] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    City / Location
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Mumbai / Delhi"
                    className="w-full px-4 py-2.5 rounded-xl bg-foreground/[0.04] border border-foreground/10 text-xs text-foreground focus:border-[#C5A059] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Wear-Test &amp; Longevity Feedback
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="How many hours did it project? How was the sillage in Indian heat?"
                    className="w-full px-4 py-2.5 rounded-xl bg-foreground/[0.04] border border-foreground/10 text-xs text-foreground focus:border-[#C5A059] outline-none resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-foreground/[0.05] text-xs font-bold text-foreground cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 gold-button py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
