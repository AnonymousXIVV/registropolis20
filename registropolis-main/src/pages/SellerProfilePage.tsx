import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Star, CheckCircle2, MessageCircle, MapPin,
  Clock, ShoppingBag, Heart, Calendar, Shield, TrendingUp, Pin, PinOff,
  Phone, Package, DollarSign, Award, BarChart2, Share2, Play,
} from 'lucide-react';
import { PRODUCTS, SELLER_METADATA, getCompletedOrders } from '@/data/marketplaceData';
import { useChatContext } from '@/context/ChatContext';
import { useSaved } from '@/context/SavedContext';
import { useSellerCompare, buildPinnedSeller } from '@/context/SellerCompareContext';
import { listingDetailPath } from '@/lib/utils';
import ContactModal from '@/components/shared/ContactModal';
import ShareModal from '@/components/shared/ShareModal';

const COND: Record<string, { bg: string; text: string; border: string }> = {
  'New':      { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' },
  'Like New': { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
  'Good':     { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
  'Fair':     { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA' },
};

const MOCK_REVIEWS = [
  { author: 'Jordan P.', rating: 5, text: 'Super smooth transaction, item was exactly as described. Would buy again!', timeAgo: '3 days ago' },
  { author: 'Mia C.',    rating: 5, text: 'Fast response, great packaging, item arrived in perfect condition.', timeAgo: '1 week ago' },
  { author: 'Leo F.',    rating: 4, text: 'Good seller, honest description. Slight delay on pickup scheduling but sorted out quickly.', timeAgo: '2 weeks ago' },
  { author: 'Sara H.',   rating: 5, text: 'Excellent — went above and beyond. Item even better than the photos!', timeAgo: '1 month ago' },
  { author: 'Chris D.',  rating: 5, text: 'Highly recommend! Seller communicated clearly and item was packaged perfectly.', timeAgo: '6 weeks ago' },
];

function StarRow({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} size={size} className={s <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />
      ))}
    </div>
  );
}

function RatingBar({ label, pct }: { label: string; pct: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-12 shrink-0" style={{ color: '#6E7A8A' }}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#F0EBE1' }}>
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, delay: 0.1 }}
          style={{ backgroundColor: '#C9A96E' }}
        />
      </div>
      <span className="text-xs w-6 text-right shrink-0" style={{ color: '#6E7A8A' }}>{Math.round(pct)}%</span>
    </div>
  );
}

type Tab = 'listings' | 'reels' | 'completed' | 'reviews' | 'about';

export default function SellerProfilePage() {
  const { sellerName } = useParams<{ sellerName: string }>();
  const navigate = useNavigate();
  const { openChatWithListing } = useChatContext();
  const { isSaved, toggleSaved } = useSaved();
  const { isPinned, pin, unpin } = useSellerCompare();

  const [activeTab, setActiveTab] = useState<Tab>('listings');
  const [contactOpen, setContactOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const name = decodeURIComponent(sellerName ?? '');
  const listings = PRODUCTS.filter(p => p.seller === name);
  const meta = SELLER_METADATA[name];
  const rating = listings.length > 0
    ? listings.reduce((sum, l) => sum + l.sellerRating, 0) / listings.length
    : 4.8;
  const verified = listings.some(l => l.verified);
  const completedOrders = getCompletedOrders(name, 6);
  const ratingDist = { '5 stars': 72, '4 stars': 18, '3 stars': 6, '2 stars': 2, '1 star': 2 };

  const profileUrl = `${window.location.origin}/dashboard/seller/${encodeURIComponent(name)}`;

  if (!name) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ color: '#6E7A8A' }}>Seller not found.</p>
      </div>
    );
  }

  const handleMessage = () => {
    if (listings.length > 0) {
      openChatWithListing({
        listingId: listings[0].id,
        listingTitle: listings[0].title,
        listingPrice: `$${listings[0].price.toLocaleString()}`,
        listingImage: listings[0].image,
        listingCategory: 'Marketplace',
        sellerName: name,
      });
    }
  };

  const handleOffer = () => {
    if (listings.length > 0) {
      openChatWithListing({
        listingId: listings[0].id,
        listingTitle: listings[0].title,
        listingPrice: `$${listings[0].price.toLocaleString()}`,
        listingImage: listings[0].image,
        listingCategory: 'Marketplace',
        sellerName: name,
        triggerOffer: true,
      });
    }
  };

  const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'listings',  label: `Listings (${listings.length})`,     icon: <ShoppingBag size={14} /> },
    { key: 'reels',     label: 'Reels',     icon: <Play size={14} /> },
    { key: 'completed', label: `Completed (${meta?.completedOrders ?? completedOrders.length})`, icon: <Package size={14} /> },
    { key: 'reviews',   label: 'Reviews',   icon: <Star size={14} /> },
    { key: 'about',     label: 'About',     icon: <Shield size={14} /> },
  ];

  const platformsAvailable = [
    meta?.whatsapp && 'WhatsApp',
    meta?.viber && 'Viber',
    meta?.telegram && 'Telegram',
  ].filter(Boolean) as string[];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F9F7F4' }}>
      {/* Sticky top bar */}
      <div
        className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3"
        style={{ backgroundColor: 'rgba(249,247,244,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #E8E2D8' }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
            style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F0EBE1')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#fff')}
          >
            <ArrowLeft size={17} style={{ color: '#0F1923' }} />
          </button>
          <span className="text-sm font-semibold" style={{ color: '#0F1923' }}>Seller Profile</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShareOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors"
            style={{ backgroundColor: '#F5F2EC', color: '#6E7A8A', border: '1px solid #E8E2D8' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#EDE8DF'; (e.currentTarget as HTMLElement).style.color = '#1A3353'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; (e.currentTarget as HTMLElement).style.color = '#6E7A8A'; }}
          >
            <Share2 size={13} /> Share
          </button>
        </div>
      </div>

      {/* ── HERO BANNER ── */}
      <div
        className="relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0F1923 0%, #1A3353 60%, #1e3d60 100%)',
          minHeight: 240,
        }}
      >
        {/* Subtle pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, #C9A96E 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
            {/* Avatar */}
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl flex items-center justify-center text-4xl font-bold shrink-0 shadow-2xl"
              style={{ backgroundColor: '#C9A96E', color: '#0F1923', border: '4px solid rgba(255,255,255,0.15)' }}
            >
              {name[0]}
            </div>

            {/* Identity */}
            <div className="flex-1 pb-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: '#fff', letterSpacing: '-0.03em' }}>{name}</h1>
                {verified && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'rgba(201,169,110,0.2)', color: '#C9A96E', border: '1px solid rgba(201,169,110,0.35)' }}>
                    <CheckCircle2 size={11} /> Verified
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <StarRow rating={rating} size={15} />
                <span className="font-bold text-base" style={{ color: '#fff' }}>{rating.toFixed(1)}</span>
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>({meta?.totalSales ?? listings.length * 6} reviews)</span>
              </div>
              {meta?.location && (
                <div className="flex items-center gap-1.5 mt-1.5">
                  <MapPin size={12} style={{ color: 'rgba(255,255,255,0.45)' }} />
                  <span className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>{meta.location}</span>
                </div>
              )}
              {/* Platform badges */}
              {platformsAvailable.length > 0 && (
                <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Available on:</span>
                  {meta?.whatsapp && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(37,211,102,0.15)', color: '#25D366', border: '1px solid rgba(37,211,102,0.3)' }}>WhatsApp</span>
                  )}
                  {meta?.viber && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(115,96,242,0.15)', color: '#9B8DFF', border: '1px solid rgba(115,96,242,0.3)' }}>Viber</span>
                  )}
                  {meta?.telegram && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(34,158,217,0.15)', color: '#68C5E8', border: '1px solid rgba(34,158,217,0.3)' }}>Telegram</span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Stat strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6">
            {[
              { icon: <ShoppingBag size={15} />, label: 'Total Sales', value: `${meta?.totalSales ?? listings.length * 6}` },
              { icon: <Package size={15} />,     label: 'Completed',   value: `${meta?.completedOrders ?? completedOrders.length}` },
              { icon: <DollarSign size={15} />,  label: 'Avg. Sale',   value: `$${(meta?.avgSalePrice ?? 400).toLocaleString()}` },
              { icon: <Clock size={15} />,       label: 'Response',    value: meta?.responseTime ?? '< 1 hour' },
              { icon: <Calendar size={15} />,    label: 'Member Since', value: meta?.memberSince ?? 'Jan 2022' },
            ].map(s => (
              <div key={s.label} className="rounded-xl p-3 flex flex-col items-center gap-1" style={{ backgroundColor: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ color: '#C9A96E' }}>{s.icon}</div>
                <p className="text-sm font-bold text-center" style={{ color: '#fff' }}>{s.value}</p>
                <p className="text-[10px] text-center" style={{ color: 'rgba(255,255,255,0.45)' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">

          {/* ── LEFT SIDEBAR ── */}
          <div className="lg:w-72 shrink-0">
            <div className="lg:sticky lg:top-20 space-y-4">

              {/* CTA card */}
              <div className="rounded-2xl p-4 space-y-3" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <button
                  onClick={handleMessage}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#1A3353', color: '#fff' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#142842'; (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 14px rgba(26,51,83,0.25)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#1A3353'; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
                >
                  <MessageCircle size={15} /> Message {name.split(' ')[0]}
                </button>

                {listings.length > 0 && (
                  <button
                    onClick={handleOffer}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
                    style={{ backgroundColor: '#F0EBE1', color: '#1A3353', border: '1px solid #E8D9BC' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#C9A96E'; (e.currentTarget as HTMLElement).style.color = '#0F1923'; (e.currentTarget as HTMLElement).style.borderColor = '#C9A96E'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F0EBE1'; (e.currentTarget as HTMLElement).style.color = '#1A3353'; (e.currentTarget as HTMLElement).style.borderColor = '#E8D9BC'; }}
                  >
                    💰 Make an Offer
                  </button>
                )}

                {meta?.phone && (
                  <button
                    onClick={() => setContactOpen(true)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
                    style={{ backgroundColor: '#F5F2EC', color: '#6E7A8A', border: '1px solid #E8E2D8' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#EDE8DF'; (e.currentTarget as HTMLElement).style.color = '#1A3353'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; (e.currentTarget as HTMLElement).style.color = '#6E7A8A'; }}
                  >
                    <Phone size={14} /> View Contact
                  </button>
                )}

                <button
                  onClick={() => { isPinned(name) ? unpin(name) : pin(buildPinnedSeller(name, PRODUCTS)); }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    backgroundColor: isPinned(name) ? '#F0EBE1' : 'transparent',
                    color: isPinned(name) ? '#C9A96E' : '#6E7A8A',
                    border: `1px solid ${isPinned(name) ? '#E8D9BC' : '#E8E2D8'}`,
                  }}
                >
                  {isPinned(name) ? <PinOff size={14} /> : <Pin size={14} />}
                  {isPinned(name) ? 'Pinned for Compare' : 'Pin to Compare'}
                </button>
              </div>

              {/* Trust badges */}
              <div className="rounded-2xl p-4 space-y-3" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#6E7A8A' }}>Trust & Safety</p>
                <div className="space-y-2">
                  {verified && (
                    <div className="flex items-center gap-2.5 p-2.5 rounded-xl" style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                      <Shield size={14} style={{ color: '#15803D' }} />
                      <div>
                        <p className="text-xs font-semibold" style={{ color: '#15803D' }}>Identity Verified</p>
                        <p className="text-[10px]" style={{ color: '#6E7A8A' }}>ID confirmed by Buzzer</p>
                      </div>
                    </div>
                  )}
                  {(meta?.totalSales ?? 0) > 50 && (
                    <div className="flex items-center gap-2.5 p-2.5 rounded-xl" style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                      <TrendingUp size={14} style={{ color: '#1D4ED8' }} />
                      <div>
                        <p className="text-xs font-semibold" style={{ color: '#1D4ED8' }}>Top Seller</p>
                        <p className="text-[10px]" style={{ color: '#6E7A8A' }}>50+ successful sales</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl" style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A' }}>
                    <Award size={14} style={{ color: '#B45309' }} />
                    <div>
                      <p className="text-xs font-semibold" style={{ color: '#B45309' }}>{rating.toFixed(1)} Star Rating</p>
                      <p className="text-[10px]" style={{ color: '#6E7A8A' }}>Based on {meta?.totalSales ?? 0} reviews</p>
                    </div>
                  </div>
                  {(meta?.completedOrders ?? 0) > 10 && (
                    <div className="flex items-center gap-2.5 p-2.5 rounded-xl" style={{ backgroundColor: '#F5F3FF', border: '1px solid #DDD6FE' }}>
                      <BarChart2 size={14} style={{ color: '#7C3AED' }} />
                      <div>
                        <p className="text-xs font-semibold" style={{ color: '#7C3AED' }}>Consistent Seller</p>
                        <p className="text-[10px]" style={{ color: '#6E7A8A' }}>{meta?.completedOrders}+ orders completed</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact platforms summary */}
              {platformsAvailable.length > 0 && (
                <div className="rounded-2xl p-4 space-y-3" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#6E7A8A' }}>Reachable on</p>
                  <div className="flex flex-wrap gap-2">
                    {meta?.whatsapp && (
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(37,211,102,0.1)', color: '#16a34a', border: '1px solid rgba(37,211,102,0.25)' }}>WhatsApp</span>
                    )}
                    {meta?.viber && (
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(115,96,242,0.1)', color: '#7C3AED', border: '1px solid rgba(115,96,242,0.25)' }}>Viber</span>
                    )}
                    {meta?.telegram && (
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(34,158,217,0.1)', color: '#0369a1', border: '1px solid rgba(34,158,217,0.25)' }}>Telegram</span>
                    )}
                  </div>
                  <button
                    onClick={() => setContactOpen(true)}
                    className="w-full text-xs font-semibold py-2 rounded-xl transition-colors"
                    style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#EDE8DF'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; }}
                  >
                    View contact details →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT CONTENT ── */}
          <div className="flex-1 min-w-0">
            {/* Tabs */}
            <div className="flex gap-1 p-1 rounded-xl mb-6 overflow-x-auto" style={{ backgroundColor: '#F0EBE1' }}>
              {TABS.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
                  style={{
                    backgroundColor: activeTab === tab.key ? '#fff' : 'transparent',
                    color: activeTab === tab.key ? '#0F1923' : '#6E7A8A',
                    boxShadow: activeTab === tab.key ? '0 1px 4px rgba(15,25,35,0.1)' : '',
                  }}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                {/* ── ACTIVE LISTINGS ── */}
                {activeTab === 'listings' && (
                  listings.length === 0 ? (
                    <div className="rounded-2xl flex flex-col items-center justify-center py-16 space-y-3" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                      <ShoppingBag size={32} style={{ color: '#E8E2D8' }} />
                      <p className="text-sm font-semibold" style={{ color: '#0F1923' }}>No active listings</p>
                      <p className="text-xs" style={{ color: '#6E7A8A' }}>This seller has no items listed right now.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {listings.map(p => {
                        const cond = COND[p.condition] ?? { bg: '#F5F2EC', text: '#6E7A8A', border: '#E8E2D8' };
                        const discount = p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
                        return (
                          <div
                            key={p.id}
                            className="rounded-2xl overflow-hidden cursor-pointer group transition-shadow"
                            style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}
                            onClick={() => navigate(listingDetailPath('marketplace', p.id, p), { state: { listing: p } })}
                            onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 20px rgba(15,25,35,0.08)')}
                            onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}
                          >
                            <div className="relative aspect-[16/10] overflow-hidden" style={{ backgroundColor: '#F5F2EC' }}>
                              <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              {discount > 0 && (
                                <div className="absolute top-2.5 left-2.5">
                                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: '#C9A96E', color: '#0F1923' }}>−{discount}%</span>
                                </div>
                              )}
                              <button
                                onClick={e => { e.stopPropagation(); toggleSaved('marketplace', p); }}
                                className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: 'rgba(255,255,255,0.96)', boxShadow: '0 1px 4px rgba(15,25,35,0.12)' }}
                              >
                                <Heart size={13} className={isSaved('marketplace', p.id) ? 'fill-red-500 text-red-500' : ''} style={{ color: isSaved('marketplace', p.id) ? undefined : '#6E7A8A' }} />
                              </button>
                            </div>
                            <div className="p-4">
                              <div className="flex items-start justify-between gap-2 mb-1.5">
                                <h3 className="font-semibold text-sm leading-tight flex-1 line-clamp-2" style={{ color: '#0F1923' }}>{p.title}</h3>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0" style={{ backgroundColor: cond.bg, color: cond.text, borderColor: cond.border }}>{p.condition}</span>
                              </div>
                              <div className="flex items-baseline gap-2 mb-2">
                                <span className="text-lg font-bold" style={{ color: '#0F1923' }}>${p.price.toLocaleString()}</span>
                                {p.originalPrice > p.price && <span className="text-sm line-through" style={{ color: '#6E7A8A' }}>${p.originalPrice.toLocaleString()}</span>}
                              </div>
                              <div className="flex items-center gap-1 text-xs" style={{ color: '#6E7A8A' }}>
                                <MapPin size={10} className="shrink-0" />
                                <span className="truncate">{p.location}</span>
                                <span className="ml-auto shrink-0">{p.timeAgo}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                )}

                {/* ── REELS ── */}
                {activeTab === 'reels' && (
                  <div>
                    <p className="text-sm mb-4" style={{ color: '#6E7A8A' }}>Short product videos from this seller</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { id: 1, title: 'Summer Collection Drops', thumb: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80', views: '12.4K', duration: '0:28' },
                        { id: 2, title: 'Unboxing Our New Arrivals', thumb: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80', views: '8.1K', duration: '0:30' },
                        { id: 3, title: 'Limited Time Deal — 50% Off', thumb: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&q=80', views: '21.7K', duration: '0:25' },
                        { id: 4, title: 'Behind the Scenes', thumb: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&q=80', views: '5.3K', duration: '0:30' },
                        { id: 5, title: 'Customer Reviews Live', thumb: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=400&q=80', views: '9.8K', duration: '0:22' },
                        { id: 6, title: 'How to Style It', thumb: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80', views: '15.2K', duration: '0:29' },
                      ].map(reel => (
                        <div
                          key={reel.id}
                          className="relative rounded-xl overflow-hidden cursor-pointer group"
                          style={{ aspectRatio: '9/16', maxHeight: 220, backgroundColor: '#0F1923' }}
                        >
                          <img
                            src={reel.thumb}
                            alt={reel.title}
                            className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div
                              className="h-10 w-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              style={{ backgroundColor: 'rgba(201,169,110,0.9)' }}
                            >
                              <Play size={18} fill="#fff" color="#fff" />
                            </div>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 p-2" style={{ background: 'linear-gradient(to top, rgba(15,25,35,0.9), transparent)' }}>
                            <p className="text-white text-xs font-medium leading-tight truncate">{reel.title}</p>
                            <div className="flex items-center justify-between mt-0.5">
                              <span className="text-xs" style={{ color: '#C9A96E' }}>{reel.views} views</span>
                              <span className="text-xs text-white/60">{reel.duration}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── COMPLETED ORDERS ── */}
                {activeTab === 'completed' && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-4 rounded-2xl" style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                      <Package size={18} style={{ color: '#15803D' }} />
                      <div>
                        <p className="text-sm font-bold" style={{ color: '#15803D' }}>{meta?.completedOrders ?? completedOrders.length} Orders Completed</p>
                        <p className="text-xs" style={{ color: '#6E7A8A' }}>Average sale price: ${meta?.avgSalePrice?.toLocaleString() ?? '400'} · All buyers rated ★ {rating.toFixed(1)}</p>
                      </div>
                    </div>
                    {completedOrders.map(order => (
                      <div key={order.id} className="flex items-center gap-4 p-4 rounded-2xl" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: '#F0EBE1' }}>
                          <Package size={18} style={{ color: '#C9A96E' }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold line-clamp-1" style={{ color: '#0F1923' }}>{order.item}</p>
                          <p className="text-xs mt-0.5" style={{ color: '#6E7A8A' }}>Sold to {order.buyer} · {order.daysAgo}d ago</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold" style={{ color: '#0F1923' }}>${order.price.toLocaleString()}</p>
                          <div className="flex items-center gap-0.5 justify-end mt-0.5">
                            {[1,2,3,4,5].map(s => (
                              <Star key={s} size={9} className={s <= order.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* ── REVIEWS ── */}
                {activeTab === 'reviews' && (
                  <div className="space-y-4">
                    {/* Summary */}
                    <div className="rounded-2xl p-5" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                      <div className="flex items-start gap-6">
                        <div className="flex flex-col items-center shrink-0">
                          <span className="text-5xl font-bold" style={{ color: '#0F1923' }}>{rating.toFixed(1)}</span>
                          <StarRow rating={rating} size={16} />
                          <span className="text-xs mt-1" style={{ color: '#6E7A8A' }}>{meta?.totalSales ?? listings.length * 6} reviews</span>
                        </div>
                        <div className="flex-1 space-y-1.5">
                          {Object.entries(ratingDist).map(([label, pct]) => (
                            <RatingBar key={label} label={label} pct={pct} />
                          ))}
                        </div>
                      </div>
                    </div>
                    {/* Review list */}
                    <div className="space-y-3">
                      {MOCK_REVIEWS.map((r, i) => (
                        <div key={i} className="p-4 rounded-2xl" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ backgroundColor: '#1A3353', color: '#C9A96E' }}>{r.author[0]}</div>
                              <span className="text-sm font-semibold" style={{ color: '#0F1923' }}>{r.author}</span>
                            </div>
                            <span className="text-xs" style={{ color: '#6E7A8A' }}>{r.timeAgo}</span>
                          </div>
                          <StarRow rating={r.rating} size={12} />
                          <p className="text-sm mt-2 leading-relaxed" style={{ color: '#4A5568' }}>{r.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── ABOUT ── */}
                {activeTab === 'about' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                      <h3 className="text-sm font-bold" style={{ color: '#0F1923' }}>About {name}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: '#4A5568' }}>{meta?.bio ?? 'Community member on Buzzer.'}</p>
                    </div>
                    <div className="rounded-2xl p-5 space-y-3" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                      <h3 className="text-sm font-bold" style={{ color: '#0F1923' }}>Member Info</h3>
                      {[
                        { icon: <Calendar size={14} style={{ color: '#C9A96E' }} />, label: 'Member Since', value: meta?.memberSince ?? 'Jan 2022' },
                        { icon: <MapPin size={14} style={{ color: '#C9A96E' }} />, label: 'Location', value: meta?.location ?? 'Unknown' },
                        { icon: <Clock size={14} style={{ color: '#C9A96E' }} />, label: 'Response Time', value: meta?.responseTime ?? '< 1 hour' },
                        { icon: <ShoppingBag size={14} style={{ color: '#C9A96E' }} />, label: 'Active Listings', value: `${listings.length}` },
                        { icon: <Package size={14} style={{ color: '#C9A96E' }} />, label: 'Completed Orders', value: `${meta?.completedOrders ?? completedOrders.length}` },
                        { icon: <DollarSign size={14} style={{ color: '#C9A96E' }} />, label: 'Avg. Sale Price', value: `$${(meta?.avgSalePrice ?? 400).toLocaleString()}` },
                      ].map(item => (
                        <div key={item.label} className="flex items-center gap-3 py-2" style={{ borderBottom: '1px solid #F0EBE1' }}>
                          {item.icon}
                          <span className="text-xs flex-1" style={{ color: '#6E7A8A' }}>{item.label}</span>
                          <span className="text-xs font-semibold" style={{ color: '#0F1923' }}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ── MODALS ── */}
      <AnimatePresence>
        {contactOpen && (
          <ContactModal
            sellerName={name}
            phone={meta?.phone}
            whatsapp={meta?.whatsapp}
            viber={meta?.viber}
            telegram={meta?.telegram}
            onClose={() => setContactOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shareOpen && (
          <ShareModal
            url={profileUrl}
            title={`Check out ${name}'s seller profile on Buzzer`}
            onClose={() => setShareOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
