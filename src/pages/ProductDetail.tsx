import React, { useState, useEffect } from 'react';
import { Star, ShoppingBag, Heart, Shield, Truck, RefreshCw, CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, Review } from '../types';

export const ProductDetail: React.FC = () => {
  const { 
    selectedProductId, products, 
    formatPrice, addToCart, toggleWishlist, isInWishlist,
    showToast, settings, setCurrentView, setSelectedProductId 
  } = useStore();

  const [productData, setProductData] = useState<Product & { reviews?: Review[]; related?: Product[] } | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<{ id: string; name: string; priceAdjustment: number } | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'description' | 'reviews'>('specs');

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!selectedProductId) return;
    fetch(`/api/products/${selectedProductId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setProductData(data.data);
          setSelectedImage(data.data.images[0]);
          if (data.data.variants && data.data.variants.length > 0) {
            setSelectedVariant(data.data.variants[0]);
          }
        }
      })
      .catch(err => console.error(err));
  }, [selectedProductId]);

  if (!productData) {
    return <div className="py-24 text-center text-zinc-500">Loading product...</div>;
  }

  const finalPrice = productData.price + (selectedVariant?.priceAdjustment || 0);
  const inWish = isInWishlist(productData.id);

  const handleWhatsAppOrder = () => {
    const num = settings?.whatsappNumber || '923001234567';
    const cleanNum = num.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      `Hello Zerobyte Store, I want to order:\n\n*Product:* ${productData.name}\n*Variant:* ${selectedVariant?.name || 'Standard'}\n*Quantity:* ${quantity}\n*Price:* ${formatPrice(finalPrice * quantity)}\n\nPlease confirm availability and delivery.`
    );
    window.open(`https://wa.me/${cleanNum}?text=${msg}`, '_blank');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) {
      showToast('Please fill in your name and review comment', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: productData.id,
          author: reviewAuthor,
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Review submitted successfully!');
        setReviewAuthor('');
        setReviewTitle('');
        setReviewComment('');
        // Refresh product data
        const updated = await fetch(`/api/products/${productData.id}`).then(r => r.json());
        if (updated.success) setProductData(updated.data);
      }
    } catch {
      showToast('Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Breadcrumb */}
      <div className="text-xs font-semibold text-zinc-400">
        <span className="cursor-pointer hover:text-zinc-700" onClick={() => setCurrentView('home')}>Home</span> / 
        <span className="cursor-pointer hover:text-zinc-700" onClick={() => setCurrentView('collection')}> Catalog</span> / 
        <span className="text-zinc-900 font-bold"> {productData.name}</span>
      </div>

      {/* Top Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="bg-zinc-100 rounded-3xl overflow-hidden aspect-square border border-zinc-200 shadow-sm relative">
            <img src={selectedImage} alt={productData.name} className="w-full h-full object-cover" />
            {productData.isSale && (
              <span className="absolute top-6 left-6 bg-emerald-600 text-white font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                Sale Offer
              </span>
            )}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {productData.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(img)}
                className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition ${selectedImage === img ? 'border-black shadow-md' : 'border-zinc-200 opacity-70 hover:opacity-100'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
              <span>Brand: {productData.brand}</span>
              <span>SKU: {productData.sku}</span>
            </div>

            <h1 className="text-3xl font-extrabold text-zinc-950 tracking-tight">{productData.name}</h1>

            <div className="flex items-center gap-2 mt-3">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.floor(productData.rating) ? 'fill-current' : ''}`} />
                ))}
              </div>
              <span className="text-xs font-bold text-zinc-900">{productData.rating}</span>
              <span className="text-xs text-zinc-500">({productData.reviewCount} customer reviews)</span>
            </div>
          </div>

          <div className="flex items-baseline gap-4 pt-4 border-t border-zinc-100">
            <span className="text-3xl font-extrabold text-emerald-600">{formatPrice(finalPrice)}</span>
            {productData.compareAtPrice && (
              <span className="text-lg font-medium text-zinc-400 line-through">{formatPrice(productData.compareAtPrice)}</span>
            )}
            <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-lg">
              In Stock ({productData.stock} units)
            </span>
          </div>

          <p className="text-xs text-zinc-600 leading-relaxed">{productData.shortDescription}</p>

          {/* Variants */}
          {productData.variants && productData.variants.length > 0 && (
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-zinc-700 uppercase tracking-wider block">Choose Model / Color:</label>
              <div className="flex flex-wrap gap-3">
                {productData.variants.map(v => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                      selectedVariant?.id === v.id
                        ? 'border-black bg-black text-white shadow-md'
                        : 'border-zinc-200 text-zinc-700 hover:border-zinc-400 bg-white'
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-4 pt-4 border-t border-zinc-100">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-zinc-200 rounded-xl bg-white overflow-hidden shadow-xs">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 text-zinc-600 hover:bg-zinc-100 font-bold"
                >
                  -
                </button>
                <span className="px-4 text-sm font-bold text-zinc-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-3 text-zinc-600 hover:bg-zinc-100 font-bold"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => addToCart(productData, quantity, selectedVariant)}
                className="flex-1 bg-zinc-950 hover:bg-zinc-800 text-white font-bold py-4 px-6 rounded-2xl text-xs transition shadow-xl flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={() => toggleWishlist(productData)}
                className={`p-4 rounded-2xl border transition ${inWish ? 'border-red-500 bg-red-50 text-red-600' : 'border-zinc-200 text-zinc-600 hover:border-zinc-400 bg-white'}`}
              >
                <Heart className={`w-5 h-5 ${inWish ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* WhatsApp Quick Order */}
            <button
              onClick={handleWhatsAppOrder}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-6 rounded-2xl text-xs transition shadow-lg flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Order Instantly via WhatsApp</span>
            </button>
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-zinc-100 text-center">
            <div className="p-3 bg-zinc-50 rounded-2xl">
              <Truck className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-zinc-700">Fast Shipping</span>
            </div>
            <div className="p-3 bg-zinc-50 rounded-2xl">
              <Shield className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-zinc-700">100% Genuine</span>
            </div>
            <div className="p-3 bg-zinc-50 rounded-2xl">
              <RefreshCw className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-zinc-700">Easy Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section (Specs, Description, Reviews) */}
      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs">
        <div className="flex border-b border-zinc-200 bg-zinc-50 px-6">
          <button
            onClick={() => setActiveTab('specs')}
            className={`py-4 px-6 text-xs font-bold transition border-b-2 ${activeTab === 'specs' ? 'border-black text-black bg-white' : 'border-transparent text-zinc-500 hover:text-black'}`}
          >
            Technical Specifications
          </button>
          <button
            onClick={() => setActiveTab('description')}
            className={`py-4 px-6 text-xs font-bold transition border-b-2 ${activeTab === 'description' ? 'border-black text-black bg-white' : 'border-transparent text-zinc-500 hover:text-black'}`}
          >
            Detailed Overview
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`py-4 px-6 text-xs font-bold transition border-b-2 ${activeTab === 'reviews' ? 'border-black text-black bg-white' : 'border-transparent text-zinc-500 hover:text-black'}`}
          >
            Customer Reviews ({productData.reviews?.length || 0})
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(productData.specs).map(([key, value], idx) => (
                <div key={idx} className="flex justify-between p-3.5 bg-zinc-50 rounded-2xl border border-zinc-100 text-xs">
                  <span className="font-bold text-zinc-500">{key}</span>
                  <span className="font-semibold text-zinc-900">{value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'description' && (
            <div className="prose max-w-none text-xs text-zinc-700 leading-relaxed space-y-4">
              <p>{productData.description}</p>
              <p>Designed for supreme reliability and plug-and-play ease of use. Backed by official Zerobyte Store warranty and support in Pakistan.</p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-8">
              {/* Existing Reviews */}
              <div className="space-y-4">
                {productData.reviews && productData.reviews.length > 0 ? (
                  productData.reviews.map(rev => (
                    <div key={rev.id} className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-zinc-900">{rev.author}</span>
                          {rev.verified && (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Verified Purchase
                            </span>
                          )}
                        </div>
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : ''}`} />
                          ))}
                        </div>
                      </div>
                      <h4 className="font-bold text-xs text-zinc-900">{rev.title}</h4>
                      <p className="text-xs text-zinc-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500">No reviews yet. Be the first to review this product!</p>
                )}
              </div>

              {/* Submit Review Form */}
              <form onSubmit={handleReviewSubmit} className="bg-zinc-50 p-6 rounded-3xl border border-zinc-200 space-y-4">
                <h3 className="font-bold text-sm text-zinc-900">Write a Review</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Your Name</label>
                    <input
                      type="text"
                      value={reviewAuthor}
                      onChange={e => setReviewAuthor(e.target.value)}
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Rating</label>
                    <select
                      value={reviewRating}
                      onChange={e => setReviewRating(Number(e.target.value))}
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none font-semibold text-amber-600"
                    >
                      <option value="5">⭐⭐⭐⭐⭐ 5 Stars - Excellent</option>
                      <option value="4">⭐⭐⭐⭐ 4 Stars - Very Good</option>
                      <option value="3">⭐⭐⭐ 3 Stars - Average</option>
                      <option value="2">⭐⭐ 2 Stars - Below Expectations</option>
                      <option value="1">⭐ 1 Star - Poor</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Review Title</label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={e => setReviewTitle(e.target.value)}
                    placeholder="e.g. Amazing projector for home theater"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Review Comment</label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Write your detailed experience here..."
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition"
                >
                  Submit Review
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {productData.related && productData.related.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-xl font-extrabold text-zinc-900">You Might Also Like</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {productData.related.map(p => (
              <div
                key={p.id}
                onClick={() => { setSelectedProductId(p.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="group bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-xl transition cursor-pointer p-4 flex flex-col justify-between"
              >
                <img src={p.images[0]} alt={p.name} className="w-full h-48 object-cover rounded-2xl mb-4 group-hover:scale-105 transition" />
                <div>
                  <h4 className="font-bold text-xs text-zinc-900 line-clamp-1">{p.name}</h4>
                  <p className="text-xs font-extrabold text-emerald-600 mt-1">{formatPrice(p.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
