export interface MarketplaceListing {
  id: string;
  title: string;
  price: number;
  originalPrice: number;
  condition: string;
  location: string;
  seller: string;
  sellerRating: number;
  verified: boolean;
  category: string;
  saved: boolean;
  timeAgo: string;
  image: string;
}

export const PRODUCTS: MarketplaceListing[] = [
  { id:'1', title:'MacBook Pro 14"', price:1850, originalPrice:2499, condition:'Like New', location:'San Francisco, CA', seller:'Alex K.', sellerRating:4.9, verified:true, category:'Electronics', saved:false, timeAgo:'2h ago', image:'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80' },
  { id:'2', title:'Sony WH-1000XM5 Headphones', price:220, originalPrice:380, condition:'Good', location:'Austin, TX', seller:'Maria S.', sellerRating:4.7, verified:true, category:'Electronics', saved:true, timeAgo:'5h ago', image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' },
  { id:'3', title:'Nike Air Jordan 1 Retro', price:340, originalPrice:180, condition:'New', location:'New York, NY', seller:'James R.', sellerRating:5.0, verified:true, category:'Clothing', saved:false, timeAgo:'1d ago', image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80' },
  { id:'4', title:'Canon EOS R6 Camera', price:1600, originalPrice:2200, condition:'Good', location:'Seattle, WA', seller:'Priya M.', sellerRating:4.8, verified:false, category:'Electronics', saved:false, timeAgo:'3d ago', image:'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80' },
  { id:'5', title:'Vintage Leather Watch', price:480, originalPrice:780, condition:'Like New', location:'Chicago, IL', seller:'Tom B.', sellerRating:4.6, verified:true, category:'Clothing', saved:true, timeAgo:'1d ago', image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' },
  { id:'6', title:'Velvet Accent Sofa', price:890, originalPrice:1400, condition:'Good', location:'Miami, FL', seller:'Clara N.', sellerRating:4.9, verified:true, category:'Home & Living', saved:false, timeAgo:'2d ago', image:'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80' },
  { id:'7', title:'Trek Carbon Road Bike', price:1200, originalPrice:2100, condition:'Good', location:'Portland, OR', seller:'Dan W.', sellerRating:4.8, verified:false, category:'Sports', saved:false, timeAgo:'4d ago', image:'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80' },
  { id:'8', title:'Designer Leather Handbag', price:420, originalPrice:950, condition:'Like New', location:'Los Angeles, CA', seller:'Sophie T.', sellerRating:4.7, verified:true, category:'Clothing', saved:true, timeAgo:'6h ago', image:'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80' },
];

export interface SellerMeta {
  memberSince: string;
  responseTime: string;
  totalSales: number;
  completedOrders: number;
  avgSalePrice: number;
  bio: string;
  location: string;
  phone?: string;
  whatsapp?: boolean;
  viber?: boolean;
  telegram?: boolean;
}

export const SELLER_METADATA: Record<string, SellerMeta> = {
  'Alex K.':  { memberSince: 'Jan 2022', responseTime: '< 30 min', totalSales: 47, completedOrders: 44, avgSalePrice: 620, location: 'San Francisco, CA', bio: 'Tech enthusiast selling premium electronics. All items tested and verified before listing.', phone: '+1 (415) 555-0182', whatsapp: true, viber: false, telegram: true },
  'Maria S.': { memberSince: 'Mar 2021', responseTime: '< 1 hour', totalSales: 83, completedOrders: 79, avgSalePrice: 310, location: 'Austin, TX', bio: 'Audio gear collector. Honest descriptions, fast shipping, always open to reasonable offers.', phone: '+1 (512) 555-0247', whatsapp: true, viber: true, telegram: false },
  'James R.': { memberSince: 'Aug 2023', responseTime: '< 2 hours', totalSales: 12, completedOrders: 11, avgSalePrice: 290, location: 'New York, NY', bio: 'Sneaker aficionado. Authenticated kicks only — every pair ships with original box and receipt.', phone: '+1 (212) 555-0391', whatsapp: true, viber: false, telegram: false },
  'Priya M.': { memberSince: 'Nov 2020', responseTime: '< 1 hour', totalSales: 61, completedOrders: 57, avgSalePrice: 840, location: 'Seattle, WA', bio: 'Professional photographer downsizing gear. Everything in great working condition, no low-ball offers.', phone: '+1 (206) 555-0128', whatsapp: false, viber: true, telegram: true },
  'Tom B.':   { memberSince: 'Jun 2019', responseTime: '< 3 hours', totalSales: 129, completedOrders: 122, avgSalePrice: 530, location: 'Chicago, IL', bio: 'Vintage watch collector for 15 years. Curated pieces only — what I list is what I would wear.', phone: '+1 (312) 555-0476', whatsapp: true, viber: true, telegram: true },
  'Clara N.': { memberSince: 'Feb 2022', responseTime: '< 1 hour', totalSales: 34, completedOrders: 31, avgSalePrice: 760, location: 'Miami, FL', bio: 'Interior designer selling pre-loved furniture. Pick-up preferred, delivery negotiable.', phone: '+1 (305) 555-0213', whatsapp: true, viber: false, telegram: false },
  'Dan W.':   { memberSince: 'Sep 2021', responseTime: '< 2 hours', totalSales: 19, completedOrders: 17, avgSalePrice: 450, location: 'Portland, OR', bio: 'Cycling enthusiast upgrading my kit. Frames and components well-maintained, always happy to chat specs.', phone: '+1 (503) 555-0349', whatsapp: false, viber: false, telegram: true },
  'Sophie T.':{ memberSince: 'Apr 2020', responseTime: '< 1 hour', totalSales: 95, completedOrders: 91, avgSalePrice: 680, location: 'Los Angeles, CA', bio: 'Fashion lover rotating my collection. Authenticated luxury pieces only, receipts available on request.', phone: '+1 (310) 555-0165', whatsapp: true, viber: false, telegram: true },
};

const COMPLETED_ITEMS = [
  'Vintage Rolleiflex Camera', 'Standing Desk (Motorized)', 'Levi\'s 501 Jeans (36x32)', 'Bose QuietComfort 45',
  'Patagonia Down Jacket (L)', 'iPhone 14 Pro (256GB)', 'Herman Miller Chair', 'Dyson V11 Vacuum',
  'Kindle Paperwhite (2022)', 'Sony A7 III Body', 'Nintendo Switch OLED', 'Vitamix Blender Pro 750',
  'Rimowa Classic Cabin', 'Gibson Les Paul Standard', 'Leica Q2 Camera', 'Sonos Arc Soundbar',
  'Yeti Tundra 45 Cooler', 'Brompton Electric Bike', 'TAG Heuer Aquaracer', 'Weber Summit Grill',
];

const BUYERS = ['Jordan P.', 'Mia C.', 'Leo F.', 'Sara H.', 'Chris D.', 'Amy L.', 'Ryan K.', 'Nina B.', 'Owen S.', 'Zoe M.'];

function seededRand(seed: number, max: number): number {
  const x = Math.sin(seed) * 10000;
  return Math.floor((x - Math.floor(x)) * max);
}

export interface CompletedOrder {
  id: string;
  item: string;
  buyer: string;
  price: number;
  rating: number;
  daysAgo: number;
  category: string;
}

export function getCompletedOrders(sellerName: string, count = 6): CompletedOrder[] {
  const meta = SELLER_METADATA[sellerName];
  const base = meta?.avgSalePrice ?? 400;
  const seed = sellerName.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const cats = ['Electronics', 'Clothing', 'Home & Living', 'Sports', 'Books'];

  return Array.from({ length: count }, (_, i) => ({
    id: `co_${i}`,
    item: COMPLETED_ITEMS[seededRand(seed + i * 7, COMPLETED_ITEMS.length)],
    buyer: BUYERS[seededRand(seed + i * 13, BUYERS.length)],
    price: Math.round((base * (0.6 + seededRand(seed + i * 3, 80) / 100)) / 10) * 10,
    rating: seededRand(seed + i * 5, 3) > 0 ? 5 : 4,
    daysAgo: 3 + seededRand(seed + i * 11, 90),
    category: cats[seededRand(seed + i * 17, cats.length)],
  }));
}
