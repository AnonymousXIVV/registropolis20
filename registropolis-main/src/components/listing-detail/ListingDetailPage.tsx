import React, { useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Heart, Share2, MapPin, Star, CheckCircle2, MessageCircle,
  Calendar, Clock, Users, Ticket, BedDouble, Bath, Maximize2, Phone,
  Building, DollarSign, Gauge, Fuel, Zap, ArrowUpRight, Bookmark,
  BadgeCheck, Timer, Briefcase, ChevronLeft, ChevronRight, Tag, Copy, Check,
  Flag, X, AlertTriangle, Bell, BellOff,
} from 'lucide-react';
import { useChatContext } from '@/context/ChatContext';
import { cn, listingDetailPath } from '@/lib/utils';
import { SIMILAR_BY_SECTION } from './similarData';
import { useSaved } from '@/context/SavedContext';
import { useRecentlyViewed } from '@/context/RecentlyViewedContext';
import { usePriceAlerts } from '@/context/PriceAlertContext';
import { useEffect } from 'react';
import ReviewsSection from './ReviewsSection';
import ContactModal from '@/components/shared/ContactModal';
import ShareModal from '@/components/shared/ShareModal';
import { SELLER_METADATA } from '@/data/marketplaceData';

/* ─── Per-listing product-specific gallery images ────────────────── */
const GALLERY_BY_LISTING: Record<string, string[]> = {
  // ── MARKETPLACE ──────────────────────────────────────────────────
  // MacBook Pro 14"
  'marketplace-1': [
    'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1611186871525-3cc8a66db4a4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
  ],
  // Sony WH-1000XM5 Headphones
  'marketplace-2': [
    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80',
  ],
  // Nike Air Jordan 1 Retro
  'marketplace-3': [
    'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1607522370275-f6fd21a234af?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
  ],
  // Canon EOS R6 Camera
  'marketplace-4': [
    'https://images.unsplash.com/photo-1452780212458-52a5a2d9f2e7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1568607689150-17e625c1586e?auto=format&fit=crop&w=800&q=80',
  ],
  // Vintage Leather Watch
  'marketplace-5': [
    'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1548171915-f1a3f6745f8b?auto=format&fit=crop&w=800&q=80',
  ],
  // Velvet Accent Sofa
  'marketplace-6': [
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80',
  ],
  // Trek Carbon Road Bike
  'marketplace-7': [
    'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?auto=format&fit=crop&w=800&q=80',
  ],
  // Designer Leather Handbag
  'marketplace-8': [
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=800&q=80',
  ],

  // ── TRANSPORT ────────────────────────────────────────────────────
  // 2023 Tesla Model S Plaid
  'transport-1': [
    'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1619253703703-e23a00f43e0a?auto=format&fit=crop&w=800&q=80',
  ],
  // 2021 Ducati Panigale V4
  'transport-2': [
    'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=800&q=80',
  ],
  // 2022 Range Rover Sport SE
  'transport-3': [
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583267746897-2cf415887172?auto=format&fit=crop&w=800&q=80',
  ],
  // 2023 Ford F-150 Raptor
  'transport-4': [
    'https://images.unsplash.com/photo-1609521263047-f8f205293f24?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
  ],
  // 2022 Porsche 911 GT3 RS
  'transport-5': [
    'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1555652736-e92021d28a10?auto=format&fit=crop&w=800&q=80',
  ],
  // 2024 Rivian R1T Adventure
  'transport-6': [
    'https://images.unsplash.com/photo-1546614042-7df3c24c9e5d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1580274455191-1c62238fa333?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80',
  ],
  // 2020 BMW M3
  'transport-7': [
    'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1523983254932-c7e7f08d25e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=800&q=80',
  ],
  // 2023 Harley-Davidson Road King
  'transport-8': [
    'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=800&q=80',
  ],

  // ── REAL ESTATE ──────────────────────────────────────────────────
  // Modern Hillside Villa
  'real-estate-1': [
    'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560185127-6a7f87a7741a?auto=format&fit=crop&w=800&q=80',
  ],
  // Downtown Penthouse Condo
  'real-estate-2': [
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80',
  ],
  // Luxury 2BR Apartment
  'real-estate-3': [
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1510596618481-b0ef2863f4ee?auto=format&fit=crop&w=800&q=80',
  ],
  // Contemporary Family Home
  'real-estate-4': [
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=800&q=80',
  ],
  // Coastal Modern Estate
  'real-estate-5': [
    'https://images.unsplash.com/photo-1560185127-6a7f87a7741a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80',
  ],
  // Studio Loft
  'real-estate-6': [
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1495433324511-bf8e92934d90?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80',
  ],

  // ── EVENTS ───────────────────────────────────────────────────────
  // Coachella Valley Music & Arts
  'events-1': [
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80',
  ],
  // TechCrunch Disrupt
  'events-2': [
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
  ],
  // World Street Food Congress
  'events-3': [
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80',
  ],
  // NBA All-Star Weekend
  'events-4': [
    'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=800&q=80',
  ],
  // Art Basel
  'events-5': [
    'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80',
  ],
  // Electric Daisy Carnival
  'events-7': [
    'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
  ],

  // ── SERVICES ─────────────────────────────────────────────────────
  // Marcus Johnson — Plumber
  'services-1': [
    'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1587830516820-87a0a58bda22?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=800&q=80',
  ],
  // Sophia Chen — Cleaning
  'services-2': [
    'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
  ],
  // David Park — Designer
  'services-3': [
    'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80',
  ],
  // Jordan Williams — Personal Trainer
  'services-5': [
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
  ],
  // Ryan Thompson — Tech Support
  'services-7': [
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
  ],

  // ── JOBS ─────────────────────────────────────────────────────────
  // Senior Frontend Engineer — Vercel
  'jobs-1': [
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
  ],
  // Product Designer — Figma
  'jobs-2': [
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
  ],
  // Data Scientist — Stripe
  'jobs-3': [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  ],
  // iOS Engineer — Linear
  'jobs-4': [
    'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1537432376769-00f5c2f4c8d2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
  ],
};

/* ─── description generator ─────────────────────────────────────── */
function generateDescription(listing: any, section: string): string {
  switch (section) {
    case 'marketplace':
      return `This ${listing.condition?.toLowerCase() ?? 'quality'} ${listing.title} is available for sale in ${listing.location}. ${
        listing.originalPrice > listing.price
          ? `Originally priced at $${listing.originalPrice?.toLocaleString()}, it is now offered at $${listing.price?.toLocaleString()} — a saving of ${Math.round((1 - listing.price / listing.originalPrice) * 100)}%.`
          : ''
      } The item is well-maintained and ready for immediate pickup or local delivery. All details listed are accurate, and the item can be inspected before purchase. Serious inquiries only — please message the seller to arrange a viewing.`;
    case 'jobs':
      return listing.desc + `\n\nAbout ${listing.company}: We're a fast-moving team building tools that developers and creators rely on every day. We value impact, ownership, and collaboration. This role reports directly to senior leadership and will have real influence on product direction.\n\nWhat you'll be doing:\n• Own and ship features end-to-end\n• Collaborate with cross-functional teams\n• Define and improve team processes\n• Mentor junior team members\n\nWhat we offer:\n• Competitive salary + equity\n• Unlimited PTO\n• Remote-first culture\n• Top-tier health, dental & vision coverage\n• $2,000/yr learning stipend`;
    case 'real-estate':
      return `Welcome to ${listing.title}, a stunning property located at ${listing.address}. This ${listing.mode === 'Rent' ? 'rental' : 'sale'} offers ${listing.beds} bedroom${listing.beds !== 1 ? 's' : ''} and ${listing.baths} bathroom${listing.baths !== 1 ? 's' : ''} across ${listing.sqft?.toLocaleString()} sq ft of beautifully designed living space.\n\nThe property features an open-concept floor plan with high ceilings, premium finishes throughout, gourmet kitchen with quartz countertops, and a spacious primary suite with walk-in closet. The living areas flow seamlessly to outdoor spaces perfect for entertaining.\n\nKey features include central air conditioning, in-unit laundry, dedicated parking, and access to building amenities. Located in a sought-after neighborhood with easy access to dining, shopping, parks, and transit. Contact the licensed agent to schedule a private showing today.`;
    case 'services':
      return `${listing.name} is a highly-rated ${listing.title.toLowerCase()} based in ${listing.location}. With ${listing.jobs}+ completed jobs and a ${listing.rating}-star rating from ${listing.reviews} verified reviews, ${listing.name.split(' ')[0]} brings professional-grade quality to every project.\n\nSpecializing in ${listing.tags?.join(', ')}, ${listing.name.split(' ')[0]} works with residential and commercial clients across the area. All services come with a satisfaction guarantee. ${listing.verified ? 'Fully licensed, bonded, and insured.' : ''}\n\nTypical response time is under 2 hours. Available for one-time jobs, recurring contracts, and emergency services. Message to discuss your specific needs and get a custom quote.`;
    case 'events':
      return `Join thousands of attendees at ${listing.title}, one of the most anticipated ${listing.category?.toLowerCase()} events of the year. Hosted by ${listing.host} at ${listing.location}, this ${listing.price === 0 ? 'free' : `$${listing.price}`} event promises an unforgettable experience.\n\nScheduled for ${listing.date} starting at ${listing.time}, this event brings together the best of the ${listing.category?.toLowerCase()} world in one incredible venue.\n\nWhat to expect:\n• World-class performances and attractions\n• Exclusive vendor showcases\n• Networking opportunities with ${listing.attendees?.toLocaleString()}+ attendees\n• Premium food & drink options\n• VIP experiences available\n\nTickets are limited — secure yours now before they sell out.`;
    case 'transport':
      return `This ${listing.year} ${listing.title} is a ${listing.condition?.toLowerCase()} example of automotive excellence. With only ${listing.mileage} on the odometer and meticulously maintained throughout, this vehicle is ready for its next owner.\n\nPowered by a ${listing.fuel} engine paired with a ${listing.transmission} transmission, it delivers a refined and capable driving experience. The ${listing.color} exterior is in excellent condition with no visible scratches or dents. Full service history available upon request.\n\nSold by ${listing.seller}${listing.verified ? ' (Verified Seller)' : ''}. Located in ${listing.location}. Open to reasonable offers — message the seller to arrange a test drive or inspection.`;
    default:
      return 'Full details available upon request. Contact the listing owner for more information.';
  }
}

/* ─── image gallery component ───────────────────────────────────── */
function ImageGallery({ images }: { images: string[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const prev = () => setActiveIdx(i => (i - 1 + images.length) % images.length);
  const next = () => setActiveIdx(i => (i + 1) % images.length);

  return (
    <div className="space-y-3">
      {/* Main image */}
      <div className="relative rounded-2xl overflow-hidden" style={{ height: '420px', backgroundColor: '#F5F2EC' }}>
        <img
          src={images[activeIdx]}
          alt="Listing"
          className="w-full h-full object-cover transition-all duration-300"
          onError={e => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'; }}
        />
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all"
              style={{ backgroundColor: 'rgba(255,255,255,0.92)', boxShadow: '0 2px 8px rgba(15,25,35,0.15)' }}
            >
              <ChevronLeft size={18} style={{ color: '#0F1923' }} />
            </button>
            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all"
              style={{ backgroundColor: 'rgba(255,255,255,0.92)', boxShadow: '0 2px 8px rgba(15,25,35,0.15)' }}
            >
              <ChevronRight size={18} style={{ color: '#0F1923' }} />
            </button>
            <div
              className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-xs font-semibold"
              style={{ backgroundColor: 'rgba(15,25,35,0.65)', color: '#fff' }}
            >
              {activeIdx + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIdx(i)}
              className="flex-1 rounded-xl overflow-hidden transition-all"
              style={{
                height: '72px',
                border: activeIdx === i ? '2px solid #C9A96E' : '2px solid transparent',
                opacity: activeIdx === i ? 1 : 0.6,
              }}
            >
              <img
                src={img}
                alt=""
                className="w-full h-full object-cover"
                onError={e => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'; }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── spec row helper ────────────────────────────────────────────── */
function Spec({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-3 py-3" style={{ borderBottom: '1px solid #F0EBE1' }}>
      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: '#F5F2EC' }}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium" style={{ color: '#6E7A8A' }}>{label}</p>
        <p className="text-sm font-semibold truncate" style={{ color: '#0F1923' }}>{value}</p>
      </div>
    </div>
  );
}

/* ─── helpers ────────────────────────────────────────────────────── */
function encodeListingData(listing: any): string {
  try { return btoa(unescape(encodeURIComponent(JSON.stringify(listing)))); } catch { return ''; }
}
function decodeListingData(encoded: string): any | null {
  try { return JSON.parse(decodeURIComponent(escape(atob(encoded)))); } catch { return null; }
}

/* ─── main component ─────────────────────────────────────────────── */
export default function ListingDetailPage() {
  const navigate = useNavigate();
  const { section, id } = useParams<{ section: string; id: string }>();
  const { state } = useLocation() as { state: { listing: any } | null };
  const [searchParams] = useSearchParams();
  const { openChatWithListing } = useChatContext();
  const { isSaved, toggleSaved } = useSaved();
  const { isWatched, addWatch, removeWatch: removeWatchAlert } = usePriceAlerts();
  const { recordView } = useRecentlyViewed();
  const [reportOpen, setReportOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const listing: any = state?.listing ?? decodeListingData(searchParams.get('d') ?? '');

  useEffect(() => {
    if (listing && section) {
      recordView(section, listing);
    }
  }, [listing?.id, section]);

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-32" style={{ color: '#6E7A8A' }}>
        <p className="text-lg font-semibold mb-2" style={{ color: '#0F1923' }}>Listing not found</p>
        <p className="text-sm mb-6">This listing may have been removed or expired.</p>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
          style={{ backgroundColor: '#1A3353', color: '#fff' }}
        >
          <ArrowLeft size={15} /> Go back
        </button>
      </div>
    );
  }

  const sec = section ?? 'marketplace';

  const shareUrl = `${window.location.origin}/dashboard/${sec}/${id ?? listing.id}?d=${encodeListingData(listing)}`;

  /* build gallery images — user-uploaded first, then per-listing, then nothing */
  const perListing = GALLERY_BY_LISTING[`${sec}-${listing.id}`] ?? [];
  const gallery = Array.isArray(listing.galleryImages) && listing.galleryImages.length
    ? listing.galleryImages
    : perListing;
  const images = [listing.image, ...gallery].filter(Boolean);

  const description = generateDescription(listing, sec);

  /* ── MARKETPLACE ───────────────────────────────────────────────── */
  if (sec === 'marketplace') {
    const COND: Record<string, { bg: string; text: string; border: string }> = {
      'New':      { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' },
      'Like New': { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
      'Good':     { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
      'Fair':     { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA' },
    };
    const cond = COND[listing.condition] ?? { bg: '#F5F2EC', text: '#6E7A8A', border: '#E8E2D8' };
    const discount = listing.originalPrice > listing.price
      ? Math.round((1 - listing.price / listing.originalPrice) * 100) : 0;

    return (
      <div className="section-padding">
        <TopBar onBack={() => navigate(`/dashboard/${sec}`)} saved={isSaved(sec!, listing?.id)} onSave={() => toggleSaved(sec!, listing)} shareUrl={shareUrl} onShare={() => setShareOpen(true)} onReport={() => setReportOpen(true)} />
        <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} listingTitle={listing.title ?? listing.name ?? ''} />

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left */}
          <div className="lg:col-span-3 space-y-6">
            <ImageGallery images={images} />

            <div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <h1 className="text-2xl font-bold leading-tight" style={{ color: '#0F1923', letterSpacing: '-0.03em' }}>{listing.title}</h1>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border shrink-0" style={{ backgroundColor: cond.bg, color: cond.text, borderColor: cond.border }}>
                  {listing.condition}
                </span>
              </div>
              {listing.verified && (
                <div className="flex items-center gap-1.5 text-sm font-medium mb-4" style={{ color: '#1A3353' }}>
                  <CheckCircle2 size={14} style={{ color: '#C9A96E' }} /> Verified Listing
                </div>
              )}
            </div>

            {/* Specs */}
            <div className="rounded-2xl p-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0F1923' }}>Item Details</h3>
              <Spec icon={<Tag size={14} style={{ color: '#C9A96E' }} />} label="Category" value={listing.category} />
              <Spec icon={<MapPin size={14} style={{ color: '#C9A96E' }} />} label="Location" value={listing.location} />
              <Spec icon={<Clock size={14} style={{ color: '#C9A96E' }} />} label="Listed" value={listing.timeAgo} />
              {discount > 0 && (
                <Spec icon={<Tag size={14} style={{ color: '#C9A96E' }} />} label="Discount" value={`${discount}% off original price`} />
              )}
            </div>

            {/* Description */}
            <DescriptionBlock text={description} />

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {['Cash accepted', 'Local pickup', 'Negotiable', listing.condition].map(tag => (
                <span key={tag} className="text-xs font-medium px-3 py-1.5 rounded-full" style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right sticky sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-6 space-y-4">
              {/* Price card */}
              <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-bold" style={{ color: '#0F1923' }}>${listing.price?.toLocaleString()}</span>
                    {listing.originalPrice > listing.price && (
                      <span className="text-lg line-through" style={{ color: '#6E7A8A' }}>${listing.originalPrice?.toLocaleString()}</span>
                    )}
                  </div>
                  {discount > 0 && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-lg mt-1 inline-block" style={{ backgroundColor: '#C9A96E', color: '#0F1923' }}>
                      Save ${(listing.originalPrice - listing.price)?.toLocaleString()}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => openChatWithListing({
                    listingId: listing.id,
                    listingTitle: listing.title,
                    listingPrice: `$${listing.price?.toLocaleString()}`,
                    listingImage: listing.image,
                    listingCategory: listing.category,
                    sellerName: listing.seller,
                  })}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#1A3353', color: '#fff' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#142842'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#1A3353'; }}
                >
                  <MessageCircle size={15} /> Message Seller
                </button>

                <button
                  onClick={() => openChatWithListing({
                    listingId: listing.id,
                    listingTitle: listing.title,
                    listingPrice: `$${listing.price?.toLocaleString()}`,
                    listingImage: listing.image,
                    listingCategory: listing.category,
                    sellerName: listing.seller,
                    triggerOffer: true,
                  })}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#F0EBE1', color: '#1A3353', border: '1px solid #E8D9BC' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#C9A96E'; (e.currentTarget as HTMLElement).style.color = '#0F1923'; (e.currentTarget as HTMLElement).style.borderColor = '#C9A96E'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F0EBE1'; (e.currentTarget as HTMLElement).style.color = '#1A3353'; (e.currentTarget as HTMLElement).style.borderColor = '#E8D9BC'; }}
                >
                  💰 Make an Offer
                </button>

                {SELLER_METADATA[listing.seller]?.phone && (
                  <button
                    onClick={() => setContactOpen(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                    style={{ backgroundColor: '#F5F2EC', color: '#6E7A8A', border: '1px solid #E8E2D8' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#EDE8DF'; (e.currentTarget as HTMLElement).style.color = '#1A3353'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; (e.currentTarget as HTMLElement).style.color = '#6E7A8A'; }}
                  >
                    <Phone size={15} /> Contact Seller
                  </button>
                )}

                <button
                  onClick={() => toggleSaved(sec!, listing)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: isSaved(sec!, listing?.id) ? '#FEF2F2' : '#F5F2EC', color: isSaved(sec!, listing?.id) ? '#B91C1C' : '#1A3353', border: `1px solid ${isSaved(sec!, listing?.id) ? '#FECACA' : '#E8E2D8'}` }}
                >
                  <Heart size={15} className={isSaved(sec!, listing?.id) ? 'fill-red-500' : ''} /> {isSaved(sec!, listing?.id) ? 'Saved' : 'Save Listing'}
                </button>

                {sec === 'marketplace' && listing?.price && (
                  <button
                    onClick={() => {
                      if (isWatched(sec!, listing.id)) {
                        removeWatchAlert(sec!, listing.id);
                      } else {
                        addWatch(sec!, {
                          id: listing.id,
                          title: listing.title,
                          image: listing.image,
                          seller: listing.seller,
                          price: listing.price,
                        });
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                    style={{
                      backgroundColor: isWatched(sec!, listing.id) ? '#FFFBEB' : '#F5F2EC',
                      color: isWatched(sec!, listing.id) ? '#92400E' : '#6E7A8A',
                      border: `1px solid ${isWatched(sec!, listing.id) ? '#FDE68A' : '#E8E2D8'}`,
                    }}
                    onMouseEnter={e => { if (!isWatched(sec!, listing.id)) { (e.currentTarget as HTMLElement).style.backgroundColor = '#FFFBEB'; (e.currentTarget as HTMLElement).style.color = '#92400E'; (e.currentTarget as HTMLElement).style.borderColor = '#FDE68A'; } }}
                    onMouseLeave={e => { if (!isWatched(sec!, listing.id)) { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; (e.currentTarget as HTMLElement).style.color = '#6E7A8A'; (e.currentTarget as HTMLElement).style.borderColor = '#E8E2D8'; } }}
                  >
                    {isWatched(sec!, listing.id)
                      ? <><BellOff size={15} /> Stop Watching Price</>
                      : <><Bell size={15} /> Watch for Price Drop</>
                    }
                  </button>
                )}
              </div>

              {/* Seller card */}
              <SellerCard
                name={listing.seller}
                rating={listing.sellerRating}
                verified={listing.verified}
                subtitle="Community Seller"
                stats={[{ label: 'Response time', value: '< 1 hour' }, { label: 'Listings', value: '12 active' }]}
                onViewProfile={() => navigate(`/dashboard/seller/${encodeURIComponent(listing.seller)}`)}
              />
              <ListingMap location={listing.location} />
            </div>
          </div>
        </div>
        <ReviewsSection listingId={listing.id} section="marketplace" listingTitle={listing.title} sellerName={listing.seller ?? 'Seller'} />
        <SimilarListings section={sec} currentId={listing.id} category={listing.category} />

        {/* Contact Modal */}
        {contactOpen && (
          <ContactModal
            sellerName={listing.seller}
            phone={SELLER_METADATA[listing.seller]?.phone}
            whatsapp={SELLER_METADATA[listing.seller]?.whatsapp}
            viber={SELLER_METADATA[listing.seller]?.viber}
            telegram={SELLER_METADATA[listing.seller]?.telegram}
            onClose={() => setContactOpen(false)}
          />
        )}

        {/* Share Modal */}
        {shareOpen && (
          <ShareModal
            url={shareUrl}
            title={listing.title}
            onClose={() => setShareOpen(false)}
          />
        )}
      </div>
    );
  }

  /* ── JOBS ──────────────────────────────────────────────────────── */
  if (sec === 'jobs') {
    const TYPE_STYLE: Record<string, { bg: string; text: string; border: string }> = {
      'Full-time': { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' },
      'Contract':  { bg: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE' },
      'Part-time': { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
      'Internship':{ bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
    };
    const typeStyle = TYPE_STYLE[listing.type] ?? { bg: '#F5F2EC', text: '#6E7A8A', border: '#E8E2D8' };

    return (
      <div className="section-padding">
        <TopBar onBack={() => navigate(`/dashboard/${sec}`)} saved={isSaved(sec!, listing?.id)} onSave={() => toggleSaved(sec!, listing)} saveLabel="Bookmark" shareUrl={shareUrl} onReport={() => setReportOpen(true)} />
        <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} listingTitle={listing.title ?? listing.name ?? ''} />

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            {/* Company hero */}
            <div className="rounded-2xl overflow-hidden" style={{ height: '200px', backgroundColor: '#F5F2EC' }}>
              <img src={images[1] ?? images[0]} alt={listing.company} className="w-full h-full object-cover" />
            </div>

            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shrink-0" style={{ backgroundColor: listing.color }}>
                {listing.logo}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold" style={{ color: '#0F1923', letterSpacing: '-0.03em' }}>{listing.title}</h1>
                <div className="flex items-center gap-2 flex-wrap mt-1">
                  <span className="flex items-center gap-1 font-medium text-sm" style={{ color: '#1A3353' }}>
                    <Building size={14} style={{ color: '#6E7A8A' }} />{listing.company}
                  </span>
                  <span style={{ color: '#E8E2D8' }}>·</span>
                  <span className="flex items-center gap-1 text-sm" style={{ color: '#6E7A8A' }}>
                    <MapPin size={13} />{listing.location}
                  </span>
                </div>
              </div>
            </div>

            {/* Specs */}
            <div className="rounded-2xl p-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0F1923' }}>Role Details</h3>
              <Spec icon={<DollarSign size={14} style={{ color: '#C9A96E' }} />} label="Compensation" value={listing.salary} />
              <Spec icon={<Briefcase size={14} style={{ color: '#C9A96E' }} />} label="Employment Type" value={listing.type} />
              <Spec icon={<MapPin size={14} style={{ color: '#C9A96E' }} />} label="Location" value={listing.location} />
              <Spec icon={<Clock size={14} style={{ color: '#C9A96E' }} />} label="Posted" value={listing.posted} />
              <Spec icon={<Building size={14} style={{ color: '#C9A96E' }} />} label="Department" value={listing.category} />
            </div>

            <DescriptionBlock text={description} title="About This Role" />

            {/* Skills */}
            <div>
              <h3 className="text-sm font-bold mb-3" style={{ color: '#0F1923' }}>Required Skills</h3>
              <div className="flex flex-wrap gap-2">
                {listing.tags?.map((tag: string) => (
                  <span key={tag} className="text-xs font-semibold px-3 py-1.5 rounded-full" style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-6 space-y-4">
              <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: '#6E7A8A' }}>Salary Range</p>
                  <p className="text-2xl font-bold" style={{ color: '#0F1923' }}>{listing.salary}</p>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border inline-block mt-2" style={{ backgroundColor: typeStyle.bg, color: typeStyle.text, borderColor: typeStyle.border }}>
                    {listing.type}
                  </span>
                </div>

                <button
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#1A3353', color: '#fff' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#142842'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#1A3353'; }}
                >
                  Apply Now <ArrowUpRight size={15} />
                </button>

                <button
                  onClick={() => toggleSaved(sec!, listing)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: isSaved(sec!, listing?.id) ? '#FFFBEB' : '#F5F2EC', color: isSaved(sec!, listing?.id) ? '#B45309' : '#1A3353', border: `1px solid ${isSaved(sec!, listing?.id) ? '#FDE68A' : '#E8E2D8'}` }}
                >
                  <Bookmark size={15} className={isSaved(sec!, listing?.id) ? 'fill-amber-500' : ''} /> {isSaved(sec!, listing?.id) ? 'Bookmarked' : 'Save Job'}
                </button>
              </div>

              <SellerCard
                name={listing.company}
                subtitle="Hiring Company"
                verified={true}
                avatarLetter={listing.logo}
                avatarBg={listing.color}
                stats={[{ label: 'Open roles', value: '8 positions' }, { label: 'Company size', value: '200–500' }]}
              />
              <ListingMap location={listing.location} />
            </div>
          </div>
        </div>
        <SimilarListings section={sec} currentId={listing.id} category={listing.category} />
      </div>
    );
  }

  /* ── REAL ESTATE ───────────────────────────────────────────────── */
  if (sec === 'real-estate') {
    const TAG_STYLE: Record<string, { bg: string; text: string }> = {
      'New Listing':   { bg: '#EFF6FF', text: '#1D4ED8' },
      'Hot Deal':      { bg: '#FEF2F2', text: '#B91C1C' },
      'Price Reduced': { bg: '#FFFBEB', text: '#B45309' },
      'Available Now': { bg: '#F0FDF4', text: '#15803D' },
      'Luxury':        { bg: '#F5F3FF', text: '#6D28D9' },
      'Move-in Ready': { bg: '#F0FDFA', text: '#0F766E' },
    };
    const tagStyle = TAG_STYLE[listing.tag] ?? { bg: '#F5F2EC', text: '#6E7A8A' };
    const pricePerSqft = listing.sqft > 0 ? Math.round(listing.price / listing.sqft) : 0;

    return (
      <div className="section-padding">
        <TopBar onBack={() => navigate(`/dashboard/${sec}`)} saved={isSaved(sec!, listing?.id)} onSave={() => toggleSaved(sec!, listing)} shareUrl={shareUrl} onReport={() => setReportOpen(true)} />
        <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} listingTitle={listing.title ?? listing.name ?? ''} />

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <ImageGallery images={images} />

            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: tagStyle.bg, color: tagStyle.text }}>{listing.tag}</span>
                <span
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg"
                  style={{ backgroundColor: listing.mode === 'Rent' ? '#EFF6FF' : '#0F1923', color: listing.mode === 'Rent' ? '#1D4ED8' : '#fff' }}
                >
                  For {listing.mode}
                </span>
              </div>
              <h1 className="text-2xl font-bold" style={{ color: '#0F1923', letterSpacing: '-0.03em' }}>{listing.title}</h1>
              <div className="flex items-center gap-1.5 mt-1 text-sm" style={{ color: '#6E7A8A' }}>
                <MapPin size={13} className="shrink-0" /> {listing.address}
              </div>
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: <BedDouble size={14} style={{ color: '#C9A96E' }} />, label: 'Bedrooms', value: `${listing.beds} bed${listing.beds !== 1 ? 's' : ''}` },
                { icon: <Bath size={14} style={{ color: '#C9A96E' }} />, label: 'Bathrooms', value: `${listing.baths} bath${listing.baths !== 1 ? 's' : ''}` },
                { icon: <Maximize2 size={14} style={{ color: '#C9A96E' }} />, label: 'Floor Area', value: `${listing.sqft?.toLocaleString()} ft²` },
                { icon: <Tag size={14} style={{ color: '#C9A96E' }} />, label: 'Price / ft²', value: pricePerSqft > 0 ? `$${pricePerSqft.toLocaleString()}/ft²` : '—' },
              ].map(s => (
                <div key={s.label} className="rounded-xl p-4 flex items-center gap-3" style={{ backgroundColor: '#F5F2EC', border: '1px solid #E8E2D8' }}>
                  {s.icon}
                  <div>
                    <p className="text-[11px]" style={{ color: '#6E7A8A' }}>{s.label}</p>
                    <p className="text-sm font-bold" style={{ color: '#0F1923' }}>{s.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <DescriptionBlock text={description} />

            {/* Features */}
            <div>
              <h3 className="text-sm font-bold mb-3" style={{ color: '#0F1923' }}>Property Features</h3>
              <div className="flex flex-wrap gap-2">
                {['Central A/C', 'In-unit Laundry', 'Dedicated Parking', 'Open Floor Plan', 'Hardwood Floors', 'Stainless Appliances', 'Walk-in Closet', 'High Ceilings'].map(f => (
                  <span key={f} className="text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5" style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}>
                    <CheckCircle2 size={11} style={{ color: '#C9A96E' }} /> {f}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-6 space-y-4">
              <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <div>
                  <p className="text-3xl font-bold" style={{ color: '#C9A96E' }}>{listing.priceDisplay}</p>
                  <p className="text-xs mt-1" style={{ color: '#6E7A8A' }}>{listing.mode === 'Rent' ? 'Monthly rent' : 'Listing price'}</p>
                </div>

                <button
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#1A3353', color: '#fff' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#142842'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#1A3353'; }}
                >
                  <Phone size={15} /> Schedule a Viewing
                </button>

                <button
                  onClick={() => toggleSaved(sec!, listing)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: isSaved(sec!, listing?.id) ? '#FEF2F2' : '#F5F2EC', color: isSaved(sec!, listing?.id) ? '#B91C1C' : '#1A3353', border: `1px solid ${isSaved(sec!, listing?.id) ? '#FECACA' : '#E8E2D8'}` }}
                >
                  <Heart size={15} className={isSaved(sec!, listing?.id) ? 'fill-red-500' : ''} /> {isSaved(sec!, listing?.id) ? 'Saved' : 'Save Property'}
                </button>
              </div>

              {/* Agent card */}
              <div className="rounded-2xl p-4 space-y-3" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <h3 className="text-xs font-bold uppercase tracking-wide" style={{ color: '#6E7A8A' }}>Listed By</h3>
                <div className="flex items-center gap-3">
                  {listing.agentImg ? (
                    <img src={listing.agentImg} alt={listing.agent} className="w-12 h-12 rounded-full object-cover" style={{ border: '2px solid #E8E2D8' }} />
                  ) : (
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: '#1A3353' }}>
                      {listing.agent?.[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-sm" style={{ color: '#0F1923' }}>{listing.agent}</p>
                    <div className="flex items-center gap-1 text-xs" style={{ color: '#6E7A8A' }}>
                      <CheckCircle2 size={11} style={{ color: '#C9A96E' }} /> Licensed Agent
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[{ label: 'Response', value: '< 2 hrs' }, { label: 'Listings', value: '18 active' }].map(s => (
                    <div key={s.label} className="rounded-xl p-3 text-center" style={{ backgroundColor: '#F5F2EC' }}>
                      <p className="text-sm font-bold" style={{ color: '#0F1923' }}>{s.value}</p>
                      <p className="text-[10px]" style={{ color: '#6E7A8A' }}>{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <ListingMap location={listing.address} />
            </div>
          </div>
        </div>
        <SimilarListings section={sec} currentId={listing.id} category={listing.mode} />
      </div>
    );
  }

  /* ── SERVICES ──────────────────────────────────────────────────── */
  if (sec === 'services') {
    return (
      <div className="section-padding">
        <TopBar onBack={() => navigate(`/dashboard/${sec}`)} saved={isSaved(sec!, listing?.id)} onSave={() => toggleSaved(sec!, listing)} shareUrl={shareUrl} onReport={() => setReportOpen(true)} />
        <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} listingTitle={listing.title ?? listing.name ?? ''} />

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <ImageGallery images={images} />

            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                <img src={listing.image} alt={listing.name} className="w-16 h-16 rounded-2xl object-cover" style={{ border: '2px solid #E8E2D8' }}
                  onError={e => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'; }}
                />
                <div
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white"
                  style={{ backgroundColor: listing.available ? '#22C55E' : '#9CA3AF' }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold" style={{ color: '#0F1923', letterSpacing: '-0.02em' }}>{listing.name}</h1>
                  {listing.verified && (
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#EFF6FF', color: '#1D4ED8' }}>
                      <BadgeCheck size={11} /> Verified Pro
                    </span>
                  )}
                </div>
                <p className="text-sm mt-0.5" style={{ color: '#6E7A8A' }}>{listing.title}</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold" style={{ color: '#0F1923' }}>{listing.rating}</span>
                  <span className="text-xs" style={{ color: '#6E7A8A' }}>({listing.reviews} reviews)</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0F1923' }}>Provider Info</h3>
              <Spec icon={<MapPin size={14} style={{ color: '#C9A96E' }} />} label="Location" value={listing.location} />
              <Spec icon={<Briefcase size={14} style={{ color: '#C9A96E' }} />} label="Jobs Completed" value={`${listing.jobs}+ projects`} />
              <Spec icon={<Timer size={14} style={{ color: '#C9A96E' }} />} label="Response Time" value="Usually within 2 hours" />
              <Spec icon={<Clock size={14} style={{ color: '#C9A96E' }} />} label="Availability" value={listing.available ? 'Currently available' : 'Currently busy'} />
            </div>

            <DescriptionBlock text={description} title="About This Provider" />

            <div>
              <h3 className="text-sm font-bold mb-3" style={{ color: '#0F1923' }}>Specialties</h3>
              <div className="flex flex-wrap gap-2">
                {listing.tags?.map((tag: string) => (
                  <span key={tag} className="text-xs font-medium px-3 py-1.5 rounded-full" style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Live reviews */}
            <ReviewsSection listingId={listing.id} section={sec} listingTitle={listing.title ?? listing.name ?? ''} sellerName={listing.name ?? listing.seller ?? 'Provider'} />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-6 space-y-4">
              <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <div>
                  <p className="text-3xl font-bold" style={{ color: '#0F1923' }}>{listing.rate}</p>
                  <p className="text-xs mt-1" style={{ color: '#6E7A8A' }}>Starting rate · Final price may vary</p>
                </div>

                <button
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#C9A96E', color: '#0F1923' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#ba965c'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#C9A96E'; }}
                >
                  <Calendar size={15} /> Book Now
                </button>

                <button
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#1A3353'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; (e.currentTarget as HTMLElement).style.color = '#1A3353'; }}
                >
                  <MessageCircle size={15} /> Send Message
                </button>

                <div className="flex items-center gap-2 justify-center py-2" style={{ borderTop: '1px solid #F0EBE1' }}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: listing.available ? '#22C55E' : '#9CA3AF' }} />
                  <span className="text-xs font-medium" style={{ color: '#6E7A8A' }}>
                    {listing.available ? 'Available for new bookings' : 'Currently busy'}
                  </span>
                </div>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: '#F5F2EC', border: '1px solid #E8E2D8' }}>
                <div className="flex items-center gap-2 mb-3">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold" style={{ color: '#0F1923' }}>{listing.rating} / 5.0</span>
                </div>
                {[5, 4, 3].map(n => (
                  <div key={n} className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs w-4" style={{ color: '#6E7A8A' }}>{n}★</span>
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#E8E2D8' }}>
                      <div className="h-full rounded-full" style={{ width: n === 5 ? '78%' : n === 4 ? '16%' : '6%', backgroundColor: '#C9A96E' }} />
                    </div>
                    <span className="text-xs w-6 text-right" style={{ color: '#6E7A8A' }}>{n === 5 ? '78%' : n === 4 ? '16%' : '6%'}</span>
                  </div>
                ))}
              </div>
              <ListingMap location={listing.location} />
            </div>
          </div>
        </div>
        <SimilarListings section={sec} currentId={listing.id} category={listing.category} />
      </div>
    );
  }

  /* ── EVENTS ────────────────────────────────────────────────────── */
  if (sec === 'events') {
    const TAG_STYLE: Record<string, { bg: string; text: string }> = {
      'Trending':      { bg: '#FEF2F2', text: '#B91C1C' },
      'Must Attend':   { bg: '#F5F3FF', text: '#6D28D9' },
      'Limited Seats': { bg: '#FFFBEB', text: '#B45309' },
      'Hot':           { bg: '#FFF7ED', text: '#C2410C' },
      'Premium':       { bg: '#EFF6FF', text: '#1D4ED8' },
    };
    const tagStyle = TAG_STYLE[listing.tag] ?? { bg: '#F5F2EC', text: '#6E7A8A' };

    return (
      <div className="section-padding">
        <TopBar onBack={() => navigate(`/dashboard/${sec}`)} saved={isSaved(sec!, listing?.id)} onSave={() => toggleSaved(sec!, listing)} shareUrl={shareUrl} onReport={() => setReportOpen(true)} />
        <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} listingTitle={listing.title ?? listing.name ?? ''} />

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <ImageGallery images={images} />

            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: tagStyle.bg, color: tagStyle.text }}>{listing.tag}</span>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: '#F5F2EC', color: '#6E7A8A' }}>{listing.category}</span>
              </div>
              <h1 className="text-2xl font-bold" style={{ color: '#0F1923', letterSpacing: '-0.03em' }}>{listing.title}</h1>
              <p className="text-sm mt-1" style={{ color: '#6E7A8A' }}>Hosted by {listing.host}</p>
            </div>

            <div className="rounded-2xl p-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0F1923' }}>Event Details</h3>
              <Spec icon={<Calendar size={14} style={{ color: '#C9A96E' }} />} label="Date" value={listing.date} />
              <Spec icon={<Clock size={14} style={{ color: '#C9A96E' }} />} label="Time" value={listing.time} />
              <Spec icon={<MapPin size={14} style={{ color: '#C9A96E' }} />} label="Location" value={listing.location} />
              <Spec icon={<Users size={14} style={{ color: '#C9A96E' }} />} label="Attendees" value={`${listing.attendees?.toLocaleString()} registered`} />
            </div>

            <DescriptionBlock text={description} title="About This Event" />

            <div>
              <h3 className="text-sm font-bold mb-3" style={{ color: '#0F1923' }}>What's Included</h3>
              <div className="flex flex-wrap gap-2">
                {['General Admission', 'Event Program', 'Food & Beverages', 'Artist Meet & Greet (VIP)', 'Commemorative Merch', 'Parking Pass (VIP)'].map(f => (
                  <span key={f} className="text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5" style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}>
                    <CheckCircle2 size={11} style={{ color: '#C9A96E' }} /> {f}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-6 space-y-4">
              <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <div>
                  <p className="text-3xl font-bold" style={{ color: '#0F1923' }}>{listing.priceDisplay}</p>
                  <p className="text-xs mt-1" style={{ color: '#6E7A8A' }}>per person · General Admission</p>
                </div>

                {/* Ticket tiers */}
                <div className="space-y-2">
                  {[
                    { tier: 'General Admission', price: listing.priceDisplay },
                    { tier: 'VIP Package', price: listing.price === 0 ? 'Free' : `$${(listing.price * 2.5).toLocaleString()}` },
                    { tier: 'Premium Experience', price: listing.price === 0 ? 'Free' : `$${(listing.price * 5).toLocaleString()}` },
                  ].map(t => (
                    <div key={t.tier} className="flex items-center justify-between px-3 py-2 rounded-xl" style={{ backgroundColor: '#F5F2EC', border: '1px solid #E8E2D8' }}>
                      <span className="text-xs font-medium" style={{ color: '#1A3353' }}>{t.tier}</span>
                      <span className="text-xs font-bold" style={{ color: '#0F1923' }}>{t.price}</span>
                    </div>
                  ))}
                </div>

                <button
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#C9A96E', color: '#0F1923' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#ba965c'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#C9A96E'; }}
                >
                  <Ticket size={15} /> Get Tickets <ArrowUpRight size={15} />
                </button>

                <button
                  onClick={() => toggleSaved(sec!, listing)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: isSaved(sec!, listing?.id) ? '#FEF2F2' : '#F5F2EC', color: isSaved(sec!, listing?.id) ? '#B91C1C' : '#1A3353', border: `1px solid ${isSaved(sec!, listing?.id) ? '#FECACA' : '#E8E2D8'}` }}
                >
                  <Heart size={15} className={isSaved(sec!, listing?.id) ? 'fill-red-500' : ''} /> {isSaved(sec!, listing?.id) ? 'Saved' : 'Save Event'}
                </button>
              </div>

              <SellerCard
                name={listing.host}
                subtitle="Event Organizer"
                verified={true}
                stats={[{ label: 'Events hosted', value: '24 this year' }, { label: 'Total attendees', value: '500K+' }]}
              />
              <ListingMap location={listing.location} />
            </div>
          </div>
        </div>
        <SimilarListings section={sec} currentId={listing.id} category={listing.category} />
      </div>
    );
  }

  /* ── TRANSPORT ─────────────────────────────────────────────────── */
  if (sec === 'transport') {
    const COND: Record<string, { bg: string; text: string; border: string }> = {
      'New':       { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' },
      'Like New':  { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
      'Excellent': { bg: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE' },
      'Good':      { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
    };
    const cond = COND[listing.condition] ?? { bg: '#F5F2EC', text: '#6E7A8A', border: '#E8E2D8' };

    return (
      <div className="section-padding">
        <TopBar onBack={() => navigate(`/dashboard/${sec}`)} saved={isSaved(sec!, listing?.id)} onSave={() => toggleSaved(sec!, listing)} shareUrl={shareUrl} onReport={() => setReportOpen(true)} />
        <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} listingTitle={listing.title ?? listing.name ?? ''} />

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <ImageGallery images={images} />

            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border" style={{ backgroundColor: cond.bg, color: cond.text, borderColor: cond.border }}>
                  {listing.condition}
                </span>
                {listing.electric && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0' }}>
                    <Zap size={10} /> Electric
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold" style={{ color: '#0F1923', letterSpacing: '-0.03em' }}>{listing.title}</h1>
              <div className="flex items-center gap-1.5 mt-1 text-sm" style={{ color: '#6E7A8A' }}>
                <MapPin size={13} /> {listing.location}
              </div>
            </div>

            <div className="rounded-2xl p-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0F1923' }}>Vehicle Specs</h3>
              <Spec icon={<Gauge size={14} style={{ color: '#C9A96E' }} />} label="Mileage" value={listing.mileage} />
              <Spec icon={<Calendar size={14} style={{ color: '#C9A96E' }} />} label="Year" value={String(listing.year)} />
              <Spec icon={<Fuel size={14} style={{ color: '#C9A96E' }} />} label="Fuel Type" value={listing.fuel} />
              <Spec icon={<Tag size={14} style={{ color: '#C9A96E' }} />} label="Transmission" value={listing.transmission} />
              <Spec icon={<Tag size={14} style={{ color: '#C9A96E' }} />} label="Exterior Color" value={listing.color} />
              <Spec icon={<MapPin size={14} style={{ color: '#C9A96E' }} />} label="Located" value={listing.location} />
            </div>

            <DescriptionBlock text={description} />

            <div>
              <h3 className="text-sm font-bold mb-3" style={{ color: '#0F1923' }}>Vehicle Features</h3>
              <div className="flex flex-wrap gap-2">
                {['Navigation System', 'Backup Camera', 'Bluetooth', 'Heated Seats', 'Sunroof', listing.electric ? 'Fast Charging' : 'Fuel Efficient', 'Lane Assist', 'Apple CarPlay'].map(f => (
                  <span key={f} className="text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5" style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}>
                    <CheckCircle2 size={11} style={{ color: '#C9A96E' }} /> {f}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-6 space-y-4">
              <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
                <div>
                  <p className="text-3xl font-bold" style={{ color: '#0F1923' }}>${listing.price?.toLocaleString()}</p>
                  <p className="text-xs mt-1" style={{ color: '#6E7A8A' }}>Listed price · Negotiable</p>
                </div>

                <button
                  onClick={() => openChatWithListing({
                    listingId: listing.id,
                    listingTitle: listing.title,
                    listingPrice: `$${listing.price?.toLocaleString()}`,
                    listingImage: listing.image,
                    listingCategory: listing.category,
                    sellerName: listing.seller,
                  })}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#1A3353', color: '#fff' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#142842'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#1A3353'; }}
                >
                  <MessageCircle size={15} /> Chat with Seller
                </button>

                <button
                  onClick={() => toggleSaved(sec!, listing)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: isSaved(sec!, listing?.id) ? '#FEF2F2' : '#F5F2EC', color: isSaved(sec!, listing?.id) ? '#B91C1C' : '#1A3353', border: `1px solid ${isSaved(sec!, listing?.id) ? '#FECACA' : '#E8E2D8'}` }}
                >
                  <Heart size={15} className={isSaved(sec!, listing?.id) ? 'fill-red-500' : ''} /> {isSaved(sec!, listing?.id) ? 'Saved' : 'Save Vehicle'}
                </button>
              </div>

              <SellerCard
                name={listing.seller}
                subtitle="Vehicle Seller"
                verified={listing.verified}
                stats={[{ label: 'Response time', value: '< 3 hours' }, { label: 'Other vehicles', value: '5 listed' }]}
                onViewProfile={() => navigate(`/dashboard/seller/${encodeURIComponent(listing.seller)}`)}
              />
              <ListingMap location={listing.location} />
            </div>
          </div>
        </div>
        <SimilarListings section={sec} currentId={listing.id} category={listing.category} />
      </div>
    );
  }

  return null;
}

/* ─── similar listings ───────────────────────────────────────────── */
function getPriceLabel(item: any, section: string): string {
  if (section === 'marketplace') return `$${item.price?.toLocaleString()}`;
  if (section === 'jobs') return item.salary ?? '';
  if (section === 'real-estate') return item.priceDisplay ?? '';
  if (section === 'services') return item.rate ?? '';
  if (section === 'events') return item.priceDisplay ?? '';
  if (section === 'transport') return `$${item.price?.toLocaleString()}`;
  return '';
}

function getSubLabel(item: any, section: string): string {
  if (section === 'marketplace') return `${item.condition} · ${item.category}`;
  if (section === 'jobs') return `${item.company} · ${item.type}`;
  if (section === 'real-estate') return `${item.beds}bd ${item.baths}ba · ${item.mode}`;
  if (section === 'services') return `${item.category} · ${item.rating}★`;
  if (section === 'events') return `${item.date} · ${item.category}`;
  if (section === 'transport') return `${item.year} · ${item.category}`;
  return '';
}

function getDisplayTitle(item: any): string {
  return item.title ?? item.name ?? '';
}

function SimilarListings({ section, currentId, category }: { section: string; currentId: string; category?: string }) {
  const navigate = useNavigate();
  const all: any[] = SIMILAR_BY_SECTION[section] ?? [];

  const sameCategory = category ? all.filter(i => i.id !== currentId && (i.category === category || i.mode === category)) : [];
  const others = all.filter(i => i.id !== currentId && !sameCategory.includes(i));
  const items = [...sameCategory, ...others].slice(0, 4);

  if (items.length === 0) return null;

  return (
    <div className="mt-10 pt-8" style={{ borderTop: '1px solid #E8E2D8' }}>
      <h3 className="text-base font-bold mb-5" style={{ color: '#0F1923', letterSpacing: '-0.02em' }}>
        Similar Listings
      </h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map(item => (
          <div
            key={item.id}
            className="group cursor-pointer rounded-2xl overflow-hidden transition-all hover:shadow-md"
            style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}
            onClick={() => navigate(listingDetailPath(section, item.id, item), { state: { listing: item } })}
          >
            {/* Image */}
            <div className="relative overflow-hidden" style={{ height: '120px', backgroundColor: '#F5F2EC' }}>
              <img
                src={item.image}
                alt={getDisplayTitle(item)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={e => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'; }}
              />
            </div>

            {/* Info */}
            <div className="p-3 space-y-1">
              <p className="text-xs font-bold leading-snug line-clamp-2" style={{ color: '#0F1923' }}>
                {getDisplayTitle(item)}
              </p>
              <p className="text-xs font-bold" style={{ color: '#C9A96E' }}>
                {getPriceLabel(item, section)}
              </p>
              <p className="text-[10px] leading-tight truncate" style={{ color: '#6E7A8A' }}>
                {getSubLabel(item, section)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── report modal ───────────────────────────────────────────────── */
const REPORT_REASONS = [
  { id: 'spam',        label: 'Spam or scam',           icon: '🚫' },
  { id: 'misleading',  label: 'Misleading information', icon: '⚠️' },
  { id: 'prohibited',  label: 'Prohibited item',        icon: '🔒' },
  { id: 'wrong_cat',   label: 'Wrong category',         icon: '📂' },
  { id: 'inappropriate', label: 'Inappropriate content', icon: '🙈' },
  { id: 'other',       label: 'Other',                  icon: '💬' },
];

function ReportModal({ open, onClose, listingTitle }: { open: boolean; onClose: () => void; listingTitle: string }) {
  const [selected, setSelected] = useState<string>('');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit() {
    if (!selected) return;
    setSubmitted(true);
  }

  function handleClose() {
    onClose();
    setTimeout(() => { setSelected(''); setDetails(''); setSubmitted(false); }, 300);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(15,25,35,0.55)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #F0EBE1' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#FEF2F2' }}>
              <Flag size={15} style={{ color: '#DC2626' }} />
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: '#0F1923' }}>Report Listing</p>
              <p className="text-xs truncate max-w-[220px]" style={{ color: '#6E7A8A' }}>{listingTitle}</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ backgroundColor: '#F5F2EC' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#EDE8DF'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; }}
          >
            <X size={15} style={{ color: '#6E7A8A' }} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {submitted ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#F0FDF4' }}>
                <Check size={26} style={{ color: '#15803D' }} />
              </div>
              <p className="text-base font-bold mb-1" style={{ color: '#0F1923' }}>Report submitted</p>
              <p className="text-sm" style={{ color: '#6E7A8A' }}>Thanks for helping keep the community safe. We'll review this listing shortly.</p>
              <button
                onClick={handleClose}
                className="mt-6 px-6 py-2.5 rounded-xl text-sm font-semibold"
                style={{ backgroundColor: '#1A3353', color: '#fff' }}
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: '#6E7A8A' }}>
                What's the issue?
              </p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {REPORT_REASONS.map(r => (
                  <button
                    key={r.id}
                    onClick={() => setSelected(r.id)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-all"
                    style={{
                      backgroundColor: selected === r.id ? '#FEF2F2' : '#F5F2EC',
                      border: `1.5px solid ${selected === r.id ? '#FECACA' : 'transparent'}`,
                      color: selected === r.id ? '#DC2626' : '#3D4F61',
                    }}
                  >
                    <span className="text-base leading-none">{r.icon}</span>
                    <span className="leading-tight">{r.label}</span>
                  </button>
                ))}
              </div>

              <div className="mb-5">
                <label className="text-xs font-semibold uppercase tracking-wide block mb-1.5" style={{ color: '#6E7A8A' }}>
                  Additional details <span style={{ color: '#B0BAC4', fontWeight: 400 }}>(optional)</span>
                </label>
                <textarea
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  placeholder="Describe the issue in more detail…"
                  rows={3}
                  maxLength={500}
                  className="w-full rounded-xl px-3 py-2.5 text-sm resize-none outline-none transition-all"
                  style={{
                    backgroundColor: '#F5F2EC',
                    border: '1.5px solid #E8E2D8',
                    color: '#0F1923',
                  }}
                  onFocus={e => { e.currentTarget.style.borderColor = '#C9A96E'; e.currentTarget.style.backgroundColor = '#fff'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = '#E8E2D8'; e.currentTarget.style.backgroundColor = '#F5F2EC'; }}
                />
                <p className="text-right text-xs mt-1" style={{ color: '#B0BAC4' }}>{details.length}/500</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: '#F5F2EC', color: '#6E7A8A', border: '1px solid #E8E2D8' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!selected}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: selected ? '#DC2626' : '#F5F2EC',
                    color: selected ? '#fff' : '#B0BAC4',
                    cursor: selected ? 'pointer' : 'not-allowed',
                  }}
                >
                  <Flag size={13} />
                  Submit Report
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── shared sub-components ──────────────────────────────────────── */
function TopBar({ onBack, saved, onSave, saveLabel = 'Save', shareUrl, onReport, onShare }: { onBack: () => void; saved: boolean; onSave: () => void; saveLabel?: string; shareUrl?: string; onReport?: () => void; onShare?: () => void }) {
  const [copied, setCopied] = useState(false);

  function handleShare() {
    if (onShare) { onShare(); return; }
    const url = shareUrl ?? window.location.href;
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  }

  return (
    <div className="flex items-center justify-between mb-1">
      <button
        onClick={onBack}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
        style={{ backgroundColor: '#F5F2EC', color: '#1A3353', border: '1px solid #E8E2D8' }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#EDE8DF'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; }}
      >
        <ArrowLeft size={15} /> Back to listings
      </button>

      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all"
          style={{ backgroundColor: saved ? '#FEF2F2' : '#F5F2EC', color: saved ? '#B91C1C' : '#6E7A8A', border: `1px solid ${saved ? '#FECACA' : '#E8E2D8'}` }}
        >
          <Heart size={14} className={saved ? 'fill-red-500' : ''} />
          <span className="hidden sm:inline">{saveLabel}</span>
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all"
          style={{
            backgroundColor: copied ? '#F0FDF4' : '#F5F2EC',
            color: copied ? '#15803D' : '#6E7A8A',
            border: `1px solid ${copied ? '#BBF7D0' : '#E8E2D8'}`,
          }}
          onClick={handleShare}
        >
          {copied ? <Check size={14} /> : <Share2 size={14} />}
          <span className="hidden sm:inline">{copied ? 'Copied!' : 'Share'}</span>
        </button>
        {onReport && (
          <button
            onClick={onReport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{ backgroundColor: '#F5F2EC', color: '#6E7A8A', border: '1px solid #E8E2D8' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#DC2626'; (e.currentTarget as HTMLElement).style.borderColor = '#FECACA'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F5F2EC'; (e.currentTarget as HTMLElement).style.color = '#6E7A8A'; (e.currentTarget as HTMLElement).style.borderColor = '#E8E2D8'; }}
            title="Report this listing"
          >
            <Flag size={14} />
            <span className="hidden sm:inline">Report</span>
          </button>
        )}
      </div>
    </div>
  );
}

function DescriptionBlock({ text, title = 'Description' }: { text: string; title?: string }) {
  const [expanded, setExpanded] = useState(false);
  const lines = text.split('\n').filter(Boolean);
  const showMore = lines.length > 5;
  const displayed = expanded ? lines : lines.slice(0, 5);

  return (
    <div>
      <h3 className="text-sm font-bold mb-3" style={{ color: '#0F1923' }}>{title}</h3>
      <div className="space-y-2">
        {displayed.map((line, i) => (
          <p key={i} className="text-sm leading-relaxed" style={{ color: '#3D4F61' }}>{line}</p>
        ))}
      </div>
      {showMore && (
        <button
          onClick={() => setExpanded(e => !e)}
          className="text-sm font-semibold mt-3 transition-colors"
          style={{ color: '#C9A96E' }}
        >
          {expanded ? 'Show less ↑' : 'Show more ↓'}
        </button>
      )}
    </div>
  );
}

function ListingMap({ location }: { location?: string }) {
  if (!location) return null;
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(location)}&output=embed&z=14`;
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid #E8E2D8' }}>
      <div className="px-4 py-3" style={{ backgroundColor: '#fff' }}>
        <h3 className="text-xs font-bold uppercase tracking-wide mb-0.5" style={{ color: '#6E7A8A' }}>Location</h3>
        <p className="text-sm font-semibold" style={{ color: '#1A3353' }}>{location}</p>
      </div>
      <iframe
        title="Map"
        src={src}
        width="100%"
        height="200"
        style={{ border: 0, display: 'block' }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

function SellerCard({
  name, subtitle, verified, avatarLetter, avatarBg, rating, stats, onViewProfile,
}: {
  name: string;
  subtitle: string;
  verified?: boolean;
  avatarLetter?: string;
  avatarBg?: string;
  rating?: number;
  stats?: { label: string; value: string }[];
  onViewProfile?: () => void;
}) {
  return (
    <div className="rounded-2xl p-4 space-y-3" style={{ backgroundColor: '#fff', border: '1px solid #E8E2D8' }}>
      <h3 className="text-xs font-bold uppercase tracking-wide" style={{ color: '#6E7A8A' }}>Contact</h3>
      <div className="flex items-center gap-3">
        <button
          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 transition-opacity"
          style={{ backgroundColor: avatarBg ?? '#1A3353', opacity: onViewProfile ? 1 : 1 }}
          onClick={onViewProfile}
          title={onViewProfile ? `View ${name}'s profile` : undefined}
        >
          {avatarLetter ?? name?.[0]}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {onViewProfile ? (
              <button
                className="font-semibold text-sm hover:underline text-left"
                style={{ color: '#0F1923' }}
                onClick={onViewProfile}
              >
                {name}
              </button>
            ) : (
              <p className="font-semibold text-sm" style={{ color: '#0F1923' }}>{name}</p>
            )}
            {verified && <CheckCircle2 size={13} style={{ color: '#C9A96E' }} />}
          </div>
          <p className="text-xs" style={{ color: '#6E7A8A' }}>{subtitle}</p>
          {rating && (
            <div className="flex items-center gap-1 mt-0.5">
              <Star size={11} className="fill-amber-400 text-amber-400" />
              <span className="text-xs font-semibold" style={{ color: '#0F1923' }}>{rating}</span>
            </div>
          )}
        </div>
        {onViewProfile && (
          <button
            onClick={onViewProfile}
            className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
            style={{ backgroundColor: '#F0EBE1', color: '#1A3353', border: '1px solid #E8D9BC' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#C9A96E'; (e.currentTarget as HTMLElement).style.color = '#0F1923'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F0EBE1'; (e.currentTarget as HTMLElement).style.color = '#1A3353'; }}
          >
            View Profile
          </button>
        )}
      </div>
      {stats && (
        <div className="grid grid-cols-2 gap-2">
          {stats.map(s => (
            <div key={s.label} className="rounded-xl p-3 text-center" style={{ backgroundColor: '#F5F2EC' }}>
              <p className="text-sm font-bold" style={{ color: '#0F1923' }}>{s.value}</p>
              <p className="text-[10px]" style={{ color: '#6E7A8A' }}>{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

