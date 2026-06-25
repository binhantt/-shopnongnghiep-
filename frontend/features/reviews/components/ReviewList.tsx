"use client";

import { useEffect, useRef, useState } from "react";
import { reviewsApi } from "../api";
import type { Review, ReviewStats } from "../types";
import { StarRating } from "./StarRating";
import { ReviewDecoration } from "./ReviewDecoration";

export function ReviewSection({
  productId,
  isAuthenticated,
}: {
  productId: string;
  isAuthenticated: boolean;
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>({ average: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void Promise.all([
      reviewsApi.getByProduct(productId, { limit: 20 }),
      reviewsApi.getStats(productId),
    ]).then(([reviewsData, statsData]) => {
      setReviews(reviewsData);
      setStats(statsData);
      setLoading(false);
    });
  }, [productId]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedImage(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveImage() {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit() {
    if (newRating === 0) return;
    setSubmitting(true);
    try {
      const created = await reviewsApi.create(productId, {
        rating: newRating,
        comment: newComment || null,
        image: selectedImage || null,
      });
      setReviews((prev) => [created, ...prev]);
      setStats((prev) => ({
        average:
          (prev.average * prev.count + newRating) / (prev.count + 1),
        count: prev.count + 1,
      }));
      setNewRating(0);
      setNewComment("");
      setSelectedImage(null);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-b from-white to-blue-50/30 py-10 dark:from-[var(--shop-surface)] dark:to-[var(--shop-bg)]"
      id="reviews"
    >
      <ReviewDecoration />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* ── Header ── */}
        <div className="mb-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            <span className="size-1.5 rounded-full bg-current opacity-60" />
            Đánh giá
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl dark:text-[var(--shop-text)]">
              Khách hàng nói gì
            </h2>
            <div className="mt-2 h-1 w-12 rounded-full bg-blue-500 sm:w-16" />
          </div>

          {stats.count > 0 && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <StarRating rating={stats.average} size="md" showValue />
              <span className="text-xs text-gray-500 dark:text-[var(--shop-muted)] sm:text-sm">
                ({stats.count} đánh giá)
              </span>
            </div>
          )}
        </div>

        {/* ── Review Form ── */}
        {isAuthenticated ? (
          <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)] sm:mt-6 sm:p-5">
            <p className="text-sm font-semibold text-gray-900 dark:text-[var(--shop-text)]">
              Viết đánh giá của bạn
            </p>

            {/* Star picker */}
            <div className="mt-3 flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  className="touch-manipulation transition-transform active:scale-90 sm:hover:scale-110"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setNewRating(star)}
                  type="button"
                  aria-label={`${star} sao`}
                >
                  <svg
                    aria-hidden="true"
                    className={`size-7 sm:size-6 ${
                      star <= (hoverRating || newRating)
                        ? "text-yellow-400"
                        : "text-gray-200 dark:text-gray-600"
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              ))}
              {newRating > 0 && (
                <span className="ml-1 text-xs font-semibold text-gray-500 dark:text-[var(--shop-muted)]">
                  {newRating}/5
                </span>
              )}
            </div>

            {/* Comment */}
            <textarea
              className="mt-3 w-full rounded-lg border border-gray-200 p-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)] dark:text-[var(--shop-text)]"
              disabled={submitting}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
              rows={3}
              value={newComment}
            />

            {/* Image upload + submit */}
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                  type="file"
                />
                <button
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 active:bg-gray-100 dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)] dark:text-[var(--shop-muted)]"
                  disabled={submitting}
                  onClick={() => fileInputRef.current?.click()}
                  type="button"
                >
                  <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                    <rect height="18" rx="2" width="18" x="3" y="3" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  Thêm ảnh
                </button>

                {selectedImage && (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt="Preview"
                      className="h-12 w-12 rounded-lg border border-gray-200 object-cover sm:h-14 sm:w-14"
                      src={selectedImage}
                    />
                    <button
                      className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-red-500 text-white shadow transition hover:bg-red-600 sm:size-5"
                      onClick={handleRemoveImage}
                      type="button"
                      aria-label="Xoá ảnh"
                    >
                      <svg aria-hidden="true" className="size-2.5 sm:size-3" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              <button
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 active:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                disabled={newRating === 0 || submitting}
                onClick={handleSubmit}
                type="button"
              >
                {submitting ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-400 dark:text-[var(--shop-muted)]">
            <a
              className="text-blue-600 underline hover:text-blue-700"
              href="/login"
            >
              Đăng nhập
            </a>{" "}
            để viết đánh giá.
          </p>
        )}

        {/* ── Review List ── */}
        <div className="mt-5 space-y-3 sm:mt-6 sm:space-y-4">
          {/* Loading skeleton */}
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-xl border border-gray-200 bg-white p-4 dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)] sm:p-5"
              >
                <div className="mb-3 h-4 w-20 rounded bg-gray-200 sm:w-24" />
                <div className="mb-2 h-3 w-full rounded bg-gray-200" />
                <div className="h-3 w-2/3 rounded bg-gray-200" />
              </div>
            ))}

          {/* Empty state */}
          {!loading && reviews.length === 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)] sm:p-8">
              <p className="text-sm text-gray-500 dark:text-[var(--shop-muted)]">
                Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá sản phẩm này!
              </p>
            </div>
          )}

          {/* Review cards */}
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)] sm:p-5"
            >
              {/* Avatar + name + date row */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600 sm:size-9">
                    {(review.userName ?? "A")[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-[var(--shop-text)]">
                      {review.userName ?? "Người dùng"}
                    </p>
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                </div>
                <time className="shrink-0 text-[11px] text-gray-400 dark:text-[var(--shop-muted)] sm:text-xs">
                  {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                </time>
              </div>

              {/* Comment */}
              {review.comment && (
                <p className="mt-2.5 text-sm leading-6 text-gray-600 dark:text-[var(--shop-muted)] sm:mt-3">
                  {review.comment}
                </p>
              )}

              {/* Image */}
              {review.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt="Review image"
                  className="mt-2.5 max-h-40 w-full rounded-lg border border-gray-200 object-cover sm:mt-3 sm:max-h-48 sm:w-72"
                  src={review.imageUrl}
                />
              )}

              {/* Verified badge */}
              {review.isVerified && (
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-green-600 sm:text-xs">
                  <svg
                    aria-hidden="true"
                    className="size-3 sm:size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <path d="M22 4 12 14.01l-3-3" />
                  </svg>
                  Đã mua hàng
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
