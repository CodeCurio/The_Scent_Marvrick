'use client'

import React, { useState, useMemo } from 'react'
import { Star, CheckCircle2, Sparkles, MessageSquarePlus } from 'lucide-react'
import { ProductReview } from '@/data/fragrances'
import { submitStoredProductReview } from '@/lib/services/storeService'

interface ProductReviewsProps {
  productId: string
  productName: string
  rating: number
  reviewsCount: number
  reviews?: ProductReview[]
}

export default function ProductReviews({
  productId,
  productName,
  rating,
  reviewsCount,
  reviews = [],
}: ProductReviewsProps) {
  const [showModal, setShowModal] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [authorInput, setAuthorInput] = useState('')
  const [locationInput, setLocationInput] = useState('')
  const [ratingInput, setRatingInput] = useState<number>(5)
  const [commentInput, setCommentInput] = useState('')

  const actualReviews = useMemo(
    () => (Array.isArray(reviews) ? reviews.filter((r) => r && r.comment) : []),
    [reviews]
  )

  const starDistribution = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    if (actualReviews.length > 0) {
      for (const rev of actualReviews) {
        const star = Math.min(5, Math.max(1, Math.round(Number(rev.rating || 5))))
        counts[star] = (counts[star] || 0) + 1
      }
      return [5, 4, 3, 2, 1].map((star) => ({
        star,
        pct: Math.round((counts[star] / actualReviews.length) * 100),
      }))
    }
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      pct: 0,
    }))
  }, [actualReviews])

  const effectiveCount = actualReviews.length > 0 ? Math.max(reviewsCount, actualReviews.length) : reviewsCount

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authorInput.trim() || !commentInput.trim()) return

    setSubmitting(true)
    setSubmitError(null)
    try {
      const res = await submitStoredProductReview({
        productId,
        author: authorInput,
        location: locationInput,
        rating: ratingInput,
        comment: commentInput,
      })
      if (!res.ok) {
        setSubmitError(res.error || 'Could not submit review. Please try again.')
        setSubmitting(false)
        return
      }
      setSubmitted(true)
      setAuthorInput('')
      setLocationInput('')
      setRatingInput(5)
      setCommentInput('')
      setTimeout(() => {
        setShowModal(false)
        setSubmitted(false)
      }, 1500)
    } catch (err: any) {
      setSubmitError(err?.message || 'Submission failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-xl p-6 sm:p-8 bg-card border border-[#E5DDD0] dark:border-[#36291E] shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#36291E] pb-6">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] uppercase font-semibold tracking-[0.24em] text-[#8C6D3F] dark:text-[#C8AD77]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Community Wear-Tests</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground mt-1">
            Verified Collector Reviews
          </h3>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="self-start sm:self-auto px-5 py-2.5 border border-[#1E150E]/25 dark:border-[#C8AD77]/45 hover:border-[#1E150E] dark:hover:border-[#DFCDA4] text-foreground text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer inline-flex items-center gap-2"
        >
          <MessageSquarePlus className="w-3.5 h-3.5 text-[#8C6D3F] dark:text-[#C8AD77]" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Rating Snapshot */}
      <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E]">
        <div className="text-center sm:text-left space-y-1.5 shrink-0 min-w-[140px]">
          <div className="font-display text-4xl sm:text-5xl font-semibold text-foreground">
            {effectiveCount > 0 || rating > 0 ? rating.toFixed(1) : '—'}
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-1 text-[#C8AD77]">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  effectiveCount > 0 && i < Math.round(rating)
                    ? 'fill-current'
                    : 'opacity-25'
                }`}
              />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">
            {effectiveCount > 0
              ? `Based on ${effectiveCount} review${effectiveCount === 1 ? '' : 's'}`
              : 'No reviews yet'}
          </p>
        </div>

        <div className="h-px sm:h-16 w-full sm:w-px bg-[#E5DDD0] dark:bg-[#36291E]" />

        <div className="flex-1 space-y-2 w-full text-xs">
          {starDistribution.map((bar) => (
            <div key={bar.star} className="flex items-center gap-3 text-muted-foreground">
              <span className="w-12 text-[11px] font-medium">{bar.star} Stars</span>
              <div className="flex-1 h-1.5 rounded-full bg-foreground/[0.08] overflow-hidden">
                <div
                  className="h-full bg-[#C8AD77] rounded-full transition-all duration-500"
                  style={{ width: `${bar.pct}%` }}
                />
              </div>
              <span className="w-9 text-right text-[11px] font-semibold text-foreground">
                {bar.pct}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Review List OR Honest Luxury Empty State */}
      {actualReviews.length > 0 ? (
        <div className="space-y-4">
          {actualReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 rounded-lg bg-secondary/50 border border-[#E5DDD0] dark:border-[#36291E] space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] font-bold flex items-center justify-center text-xs">
                    {(rev.author || 'C').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-foreground">
                        {rev.author}
                      </span>
                      {rev.verified && (
                        <span className="inline-flex items-center gap-1 text-[9px] text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded-sm">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {rev.location || 'India'} · {rev.date}
                    </span>
                  </div>
                </div>

                <div className="flex text-[#C8AD77]">
                  {[...Array(Math.min(5, Math.max(1, Math.round(rev.rating || 5))))].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-normal">
                &ldquo;{rev.comment}&rdquo;
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-6 sm:p-8 rounded-lg border border-dashed border-[#E5DDD0] dark:border-[#36291E] text-center space-y-2 bg-secondary/30">
          <p className="font-display text-base sm:text-lg font-medium text-foreground">
            {effectiveCount > 0
              ? `Rated ${rating.toFixed(1)} ★ across ${effectiveCount} collector orders`
              : `Be the first collector to review ${productName}`}
          </p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Share your experience with projection, drydown, and longevity in Indian weather.
          </p>
        </div>
      )}

      {/* Interactive Review Modal (Persists to Supabase products.reviews) */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140E0A]/85 backdrop-blur-md"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-card p-6 sm:p-8 rounded-xl border border-[#C8AD77]/40 max-w-md w-full space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#8C6D3F] dark:text-[#C8AD77] font-semibold">
                Wear-Test Submission
              </span>
              <h3 className="font-display text-xl font-semibold text-foreground mt-0.5">
                Review {productName}
              </h3>
            </div>

            {submitted ? (
              <div className="p-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="text-sm font-semibold text-foreground">
                  Thank you! Your review has been published.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {submitError && (
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300 font-medium">
                    {submitError}
                  </div>
                )}

                <div>
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block mb-1.5">
                    Your Rating *
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= ratingInput
                              ? 'text-[#C8AD77] fill-[#C8AD77]'
                              : 'text-muted-foreground/40'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-semibold text-foreground ml-2">
                      {ratingInput} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block mb-1">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
                    placeholder="e.g. Vikram Singhal"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] text-xs text-foreground focus:border-[#C8AD77] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block mb-1">
                    City / Location
                  </label>
                  <input
                    type="text"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    placeholder="e.g. Mumbai / Delhi"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] text-xs text-foreground focus:border-[#C8AD77] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block mb-1">
                    Wear-Test &amp; Longevity Feedback *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="How many hours did it project? How was the drydown and trail?"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] text-xs text-foreground focus:border-[#C8AD77] outline-none resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-2.5 rounded-sm border border-[#E5DDD0] dark:border-[#36291E] text-xs font-semibold text-foreground cursor-pointer hover:bg-secondary/60"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] hover:bg-[#332419] dark:hover:bg-[#DFCDA4] py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Publishing...' : 'Submit Review'}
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
