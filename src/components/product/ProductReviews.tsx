'use client'

import type { Review } from '@/payload-types'
import { useAuth } from '@/providers/Auth'
import { CheckCircle2, MessageSquarePlus, Star } from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { toast } from 'sonner'

type Props = {
  productId: number
  productTitle: string
  initialReviews: Review[]
}

export const ProductReviews: React.FC<Props> = ({
  productId,
  productTitle,
  initialReviews,
}) => {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>(initialReviews)
  const [rating, setRating] = useState<number>(5)
  const [hoverRating, setHoverRating] = useState<number>(0)
  const [authorName, setAuthorName] = useState<string>('')
  const [comment, setComment] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const summary = useMemo(() => {
    const total = reviews.length
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0)
    const average = total > 0 ? Number((sum / total).toFixed(1)) : 0
    const breakdown = [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => Math.round(Number(r.rating)) === star).length
      const pct = total > 0 ? Math.round((count / total) * 100) : 0
      return { star, count, pct }
    })
    return { total, average, breakdown }
  }, [reviews])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (comment.trim().length < 3) {
      setError('Please write a comment (at least 3 characters).')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/product-reviews', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          rating,
          comment: comment.trim(),
          authorName:
            authorName.trim() ||
            user?.name ||
            (user?.email && !user.email.endsWith('@phone.wassaki.store')
              ? user.email.split('@')[0]
              : undefined),
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error || 'Could not submit your review.')
        return
      }

      if (Array.isArray(data.docs)) {
        setReviews(data.docs)
      } else if (data.doc) {
        setReviews((prev) => [data.doc, ...prev])
      }
      setComment('')
      setRating(5)
      toast.success('Thank you! Your review has been posted.')
    } catch {
      setError('Network error while posting review. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="customer-reviews"
      aria-label="Customer Ratings and Comments"
      className="container py-10"
    >
      <div className="rounded-2xl border border-[#dce6e1] bg-white p-6 sm:p-8 shadow-[0_4px_20px_rgba(15,76,58,0.04)]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#dce6e1] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#ea580c]">
              Verified Style Feedback
            </p>
            <h2
              className="mt-1 text-2xl font-bold text-[#0f4c3a]"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              Ratings &amp; Customer Comments
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-[#f2f8f5] px-4 py-2">
            <Star className="h-5 w-5 fill-[#ea580c] text-[#ea580c]" />
            <span className="text-lg font-extrabold text-[#0f4c3a]">
              {summary.total > 0 ? summary.average : 'New'}
            </span>
            <span className="text-xs text-[#5b7068]">
              ({summary.total} {summary.total === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Rating summary + review form */}
          <div className="space-y-6 lg:col-span-5">
            {summary.total > 0 && (
              <div className="space-y-2 rounded-xl bg-[#f2f8f5] p-4 border border-[#dce6e1]">
                {summary.breakdown.map((row) => (
                  <div key={row.star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-bold text-[#0f4c3a]">{row.star} ★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#dce6e1]">
                      <div
                        className="h-full rounded-full bg-[#ea580c]"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-[#5b7068]">{row.count}</span>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-[#dce6e1] bg-[#fff4ed]/50 p-5 space-y-4"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#0f4c3a]">
                <MessageSquarePlus className="h-4 w-4 text-[#ea580c]" />
                <span>Rate &amp; Review {productTitle}</span>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[#0f4c3a]">
                  Your Rating
                </span>
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating || rating) >= star
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        className="p-0.5 transition hover:scale-110 cursor-pointer"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            active ? 'fill-[#ea580c] text-[#ea580c]' : 'text-[#cfe0d7]'
                          }`}
                        />
                      </button>
                    )
                  })}
                  <span className="ml-2 text-xs font-semibold text-[#5b7068]">{rating} / 5</span>
                </div>
              </div>

              {!user?.name && (
                <div>
                  <label
                    htmlFor="review-author"
                    className="mb-1 block text-xs font-semibold text-[#0f4c3a]"
                  >
                    Your Name
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Ananya S."
                    className="w-full rounded-xl border border-[#cfe0d7] bg-white px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="review-comment"
                  className="mb-1 block text-xs font-semibold text-[#0f4c3a]"
                >
                  Your Comment
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how the fit, fabric, and colour feel..."
                  className="w-full rounded-xl border border-[#cfe0d7] bg-white px-3.5 py-2.5 text-sm text-[#13261f] outline-none focus:border-[#0f4c3a]"
                />
              </div>

              {error && <p className="text-xs font-medium text-[#c43c58]">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#0f4c3a] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#ea580c] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Posting Review...' : 'Submit Rating & Comment'}
              </button>
            </form>
          </div>

          {/* Comments list */}
          <div className="lg:col-span-7">
            {reviews.length === 0 ? (
              <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-[#cfe0d7] bg-[#f2f8f5]/50 p-8 text-center">
                <p
                  className="text-lg font-bold text-[#0f4c3a]"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  Be the first to review
                </p>
                <p className="mt-1 text-xs text-[#5b7068]">
                  Tell other shoppers about the fit, comfort, and quality of this piece.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {reviews.map((rev) => (
                  <li
                    key={rev.id}
                    className="rounded-xl border border-[#dce6e1] bg-white p-4 transition hover:border-[#cfe0d7]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0f4c3a]">{rev.authorName}</span>
                        {rev.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#f2f8f5] px-2 py-0.5 text-[10px] font-semibold text-[#15614a]">
                            <CheckCircle2 className="h-3 w-3 text-[#15614a]" />
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#5b7068]">
                        {rev.createdAt
                          ? new Date(rev.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : ''}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= Math.round(Number(rev.rating) || 0)
                              ? 'fill-[#ea580c] text-[#ea580c]'
                              : 'text-[#dce6e1]'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#13261f]">{rev.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
