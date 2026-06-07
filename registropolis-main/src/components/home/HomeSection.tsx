import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, MapPin, TrendingUp } from 'lucide-react';
import StoriesStrip from '@/components/social/StoriesStrip';
import { listingDetailPath } from '@/lib/utils';
import {
  SIMILAR_MARKETPLACE,
  SIMILAR_JOBS,
  SIMILAR_PROPERTIES,
  SIMILAR_SERVICES,
  SIMILAR_EVENTS,
  SIMILAR_VEHICLES,
} from '@/components/listing-detail/similarData';

const SECTION_META: Record<string, { bg: string; text: string; label: string }> = {
  marketplace:  { bg: '#FFF7ED', text: '#C2410C', label: 'Marketplace' },
  jobs:         { bg: '#F0FDF4', text: '#15803D', label: 'Jobs' },
  'real-estate':{ bg: '#EFF6FF', text: '#1D4ED8', label: 'Real Estate' },
  transport:    { bg: '#F5F3FF', text: '#7C3AED', label: 'Transport' },
  events:       { bg: '#FDF2F8', text: '#BE185D', label: 'Events' },
  services:     { bg: '#ECFDF5', text: '#047857', label: 'Services' },
};

const RAW_TRENDING = [
  { ...SIMILAR_MARKETPLACE[0], section: 'marketplace', views: 2847, priceDisplay: '$1,850' },
  { ...SIMILAR_VEHICLES[0],    section: 'transport',   views: 2341, priceDisplay: '$89,900' },
  { ...SIMILAR_PROPERTIES[0], section: 'real-estate', views: 1923, priceDisplay: '$3.25M' },
  { ...SIMILAR_EVENTS[0],      section: 'events',      views: 1876, priceDisplay: '$449' },
  { ...SIMILAR_JOBS[0],        section: 'jobs',        views: 1654, priceDisplay: '$140k–$180k' },
  { ...SIMILAR_SERVICES[0],   section: 'services',    views: 1432, priceDisplay: '$75/hr' },
  { ...SIMILAR_MARKETPLACE[3], section: 'marketplace', views: 1398, priceDisplay: '$1,600' },
  { ...SIMILAR_VEHICLES[4],    section: 'transport',   views: 1287, priceDisplay: '$215,000' },
  { ...SIMILAR_MARKETPLACE[1], section: 'marketplace', views: 1245, priceDisplay: '$220' },
  { ...SIMILAR_PROPERTIES[1], section: 'real-estate', views: 1189, priceDisplay: '$2.1M' },
  { ...SIMILAR_EVENTS[2],      section: 'events',      views: 1134, priceDisplay: '$85' },
  { ...SIMILAR_JOBS[2],        section: 'jobs',        views: 1098, priceDisplay: '$150k–$200k' },
  { ...SIMILAR_SERVICES[1],   section: 'services',    views:  987, priceDisplay: '$120/visit' },
  { ...SIMILAR_VEHICLES[2],    section: 'transport',   views:  934, priceDisplay: '$72,000' },
  { ...SIMILAR_MARKETPLACE[6], section: 'marketplace', views:  876, priceDisplay: '$1,200' },
  { ...SIMILAR_PROPERTIES[4], section: 'real-estate', views:  823, priceDisplay: '$4.8M' },
  { ...SIMILAR_EVENTS[6],      section: 'events',      views:  791, priceDisplay: '$379' },
  { ...SIMILAR_JOBS[3],        section: 'jobs',        views:  743, priceDisplay: '$160k–$210k' },
  { ...SIMILAR_SERVICES[4],   section: 'services',    views:  698, priceDisplay: '$80/session' },
  { ...SIMILAR_VEHICLES[6],    section: 'transport',   views:  621, priceDisplay: '$58,000' },
  { ...SIMILAR_MARKETPLACE[4], section: 'marketplace', views:  589, priceDisplay: '$480' },
  { ...SIMILAR_EVENTS[4],      section: 'events',      views:  543, priceDisplay: '$72' },
  { ...SIMILAR_JOBS[6],        section: 'jobs',        views:  498, priceDisplay: '$120k–$150k' },
  { ...SIMILAR_PROPERTIES[2], section: 'real-estate', views:  467, priceDisplay: '$3,200/mo' },
];

const CATEGORIES = [
  { key: 'all',          label: 'All' },
  { key: 'marketplace',  label: 'Marketplace' },
  { key: 'jobs',         label: 'Jobs' },
  { key: 'real-estate',  label: 'Real Estate' },
  { key: 'transport',    label: 'Transport' },
  { key: 'events',       label: 'Events' },
  { key: 'services',     label: 'Services' },
];

const RANK_COLORS = ['#C9A96E', '#9CA3AF', '#CD7F32'];

function fmtViews(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export default function HomeSection() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = useMemo(
    () => activeCategory === 'all' ? RAW_TRENDING : RAW_TRENDING.filter(i => i.section === activeCategory),
    [activeCategory],
  );

  const goTo = (item: any) => navigate(listingDetailPath(item.section, item.id, item), { state: { listing: item } });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="section-padding space-y-8">
      {/* Page header */}
      <div>
        <div className="gold-accent mb-3" />
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#0F1923', letterSpacing: '-0.03em' }}>
              {greeting} 👋
            </h1>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin size={13} style={{ color: '#C9A96E' }} />
              <span className="text-sm" style={{ color: '#6E7A8A' }}>San Francisco, CA</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stories ── */}
      <div className="rounded-2xl px-4 py-3" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="h-1 w-4 rounded-full" style={{ backgroundColor: '#C9A96E' }} />
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#6E7A8A' }}>Stories</span>
        </div>
        <StoriesStrip />
      </div>

      {/* Hero — dark gradient card */}
      <div
        className="rounded-2xl p-6"
        style={{
          background: 'linear-gradient(135deg, #0F1923 0%, #1A3353 100%)',
          border: '1px solid rgba(201,169,110,0.2)',
        }}
      >
        <div className="flex items-center gap-2 mb-0.5">
          <Flame size={18} style={{ color: '#C9A96E' }} />
          <span className="text-lg font-bold" style={{ color: '#FAFAF7', letterSpacing: '-0.02em' }}>
            Trending in your area
          </span>
        </div>
        <p className="text-sm mb-5" style={{ color: 'rgba(250,250,247,0.5)' }}>
          Most-viewed listings near San Francisco, CA right now
        </p>

        {/* Top-3 quick cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {RAW_TRENDING.slice(0, 3).map((item, i) => (
            <button
              key={item.id + item.section}
              onClick={() => goTo(item)}
              className="text-left rounded-xl p-3.5 transition-all"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.12)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; }}
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="text-xs font-bold" style={{ color: RANK_COLORS[i] }}>#{i + 1}</span>
                <span
                  className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(201,169,110,0.15)', color: '#C9A96E' }}
                >
                  {SECTION_META[item.section]?.label}
                </span>
              </div>
              <p className="text-xs font-semibold leading-snug line-clamp-2 mb-1" style={{ color: '#FAFAF7' }}>
                {item.title}
              </p>
              <p className="text-[10px]" style={{ color: 'rgba(250,250,247,0.45)' }}>
                🔥 {fmtViews(item.views)} views · {item.location}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className="shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all"
            style={{
              backgroundColor: activeCategory === cat.key ? '#1A3353' : '#F5F2EC',
              color: activeCategory === cat.key ? '#FAFAF7' : '#6E7A8A',
              border: `1px solid ${activeCategory === cat.key ? 'transparent' : '#E8E2D8'}`,
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item, i) => {
            const sec = SECTION_META[item.section] ?? { bg: '#F5F2EC', text: '#6E7A8A', label: item.section };
            const isTop = activeCategory === 'all' && i < 3;
            return (
              <button
                key={item.id + item.section + i}
                onClick={() => goTo(item)}
                className="group text-left rounded-2xl overflow-hidden transition-all"
                style={{
                  border: '1px solid #E8E2D8',
                  background: '#fff',
                  boxShadow: isTop ? '0 4px 18px rgba(201,169,110,0.14)' : 'none',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 30px rgba(0,0,0,0.12)';
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = isTop ? '0 4px 18px rgba(201,169,110,0.14)' : 'none';
                  (e.currentTarget as HTMLElement).style.transform = 'none';
                }}
              >
                {/* Image */}
                <div className="relative" style={{ paddingBottom: '62%' }}>
                  <img
                    src={item.image}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    {isTop && (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{ backgroundColor: RANK_COLORS[i], color: i === 0 ? '#0F1923' : '#fff' }}
                      >
                        #{i + 1}
                      </span>
                    )}
                    <span
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                      style={{ backgroundColor: sec.bg, color: sec.text }}
                    >
                      {sec.label}
                    </span>
                  </div>
                  <div
                    className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                    style={{
                      backgroundColor: 'rgba(15,25,35,0.72)',
                      color: '#FAFAF7',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    <Flame size={8} style={{ color: '#C9A96E' }} />
                    {fmtViews(item.views)}
                  </div>
                </div>

                {/* Body */}
                <div className="p-3.5 space-y-1.5">
                  <p className="text-sm font-semibold leading-snug line-clamp-2" style={{ color: '#0F1923' }}>
                    {item.title}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold" style={{ color: '#C9A96E' }}>
                      {item.priceDisplay}
                    </span>
                    <div className="flex items-center gap-1 min-w-0">
                      <MapPin size={10} style={{ color: '#9CA3AF' }} />
                      <span className="text-[10px] truncate" style={{ color: '#9CA3AF' }}>{item.location}</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <TrendingUp size={40} style={{ color: '#E8E2D8' }} />
          <p className="text-sm" style={{ color: '#6E7A8A' }}>No trending listings in this category yet</p>
        </div>
      )}
    </div>
  );
}
