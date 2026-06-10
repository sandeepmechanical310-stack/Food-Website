import React, { useState } from 'react';
import { Star, MessageSquarePlus, CheckCircle2 } from 'lucide-react';
import { Review } from '../types';
import { REVIEWS } from '../data';

interface ReviewsSectionProps {
  initialReviews?: Review[];
}

export default function ReviewsSection({ initialReviews = REVIEWS }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('village_reviews');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return initialReviews;
  });

  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [dishName, setDishName] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      name: name.trim(),
      rating: rating,
      comment: comment.trim(),
      date: 'Just now',
      dishName: dishName.trim() || undefined
    };

    const updated = [newReview, ...reviews];
    setReviews(updated);
    localStorage.setItem('village_reviews', JSON.stringify(updated));

    // Reset status
    setName('');
    setRating(5);
    setComment('');
    setDishName('');
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setShowForm(false);
    }, 2000);
  };

  return (
    <div className="bg-white border-y border-slate-100 py-12 px-4 shadow-xs">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <span className="text-amber-600 font-bold uppercase tracking-wider text-xs block mb-1">Customer Voice</span>
            <h2 className="text-2xl font-bold font-display text-slate-800">What Village Food Lovers Say</h2>
            <p className="text-slate-500 text-sm mt-1">Verified reviews from regular neighbors in our local region.</p>
          </div>

          <button
            id="write-review-toggle"
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-medium py-2 px-4 rounded-xl text-sm shadow-sm transition-all hover:opacity-90 active:scale-95 cursor-pointer max-w-max"
          >
            <MessageSquarePlus size={16} />
            {showForm ? 'Close Writing Area' : 'Share My Review'}
          </button>
        </div>

        {/* Floating Form to write review */}
        {showForm && (
          <form
            onSubmit={handleSubmitReview}
            className="bg-amber-50/50 border border-amber-100 rounded-2xl p-6 mb-8 transition-all"
          >
            <h3 className="text-lg font-bold font-display text-amber-900 mb-4">Write Your Honest Review</h3>
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-4 text-green-600 gap-2 font-medium">
                <CheckCircle2 size={36} className="animate-bounce" />
                <span>Thank you! Your food review was shared instantly.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Pappu Yadav, Seema"
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">Dish You Ordered (Optional)</label>
                  <input
                    type="text"
                    value={dishName}
                    onChange={e => setDishName(e.target.value)}
                    placeholder="e.g. Chicken Fried Rice, Veg Noodles"
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">Rating Stars</label>
                  <div className="flex gap-2 my-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="text-amber-500 hover:scale-110 active:scale-95 transition-all text-xl cursor-pointer"
                      >
                        {star <= rating ? '★' : '☆'}
                      </button>
                    ))}
                    <span className="text-xs text-amber-800 font-bold ml-2 self-center font-mono">({rating} / 5 Stars)</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">Your Comment *</label>
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="Tell us about the hot taste, portion size, and delivery speed..."
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all active:scale-95 cursor-pointer"
                  >
                    Submit Review Live!
                  </button>
                </div>
              </div>
            )}
          </form>
        )}

        {/* Reviews List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 hover:shadow-xs hover:border-slate-200 transition-all">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm md:text-base leading-tight font-display">{rev.name}</h4>
                  <span className="text-xs text-slate-500 mt-0.5 block">{rev.date}</span>
                </div>
                <div className="flex bg-amber-100 text-amber-900 font-bold font-mono px-2 py-0.5 rounded-sm text-xs items-center gap-0.5">
                  <Star fill="currentColor" size={12} className="text-amber-600" />
                  <span>{rev.rating}.0</span>
                </div>
              </div>

              {rev.dishName && (
                <span className="inline-block bg-slate-200/70 text-slate-700 font-bold text-[10px] uppercase px-2 py-0.5 rounded-full mb-2">
                  🍽️ Ordered: {rev.dishName}
                </span>
              )}

              <p className="text-slate-600 text-sm italic mt-1 leading-relaxed">
                "{rev.comment}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
