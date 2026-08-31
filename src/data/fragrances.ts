export interface Product {
  id: string
  name: string
  house: string
  subtitle: string
  category: 'all' | 'middle-eastern' | 'french-niche'
  season: 'summer' | 'winter' | 'spring' | 'autumn'
  price: number
  originalPrice?: number
  size: string
  notes: string[]
  image: string
  badge: string
  rating: number
  reviewsCount: number
  inStock: boolean
  description: string
}

export interface SeasonCategory {
  id: 'summer' | 'winter' | 'spring' | 'autumn'
  icon: string
  label: string
  blurb: string
}

export interface CommunityReel {
  id: string
  caption: string
  handle: string
  views: string
  videoUrl: string
}

export interface EditorialPost {
  id: string
  tag: string
  title: string
  read: string
  date: string
  excerpt: string
}

export const PRODUCTS: Product[] = [
  {
    id: 'nocturno-elixir',
    name: 'Nocturno Pour Homme Elixir',
    house: 'Rayhaan',
    subtitle: 'Elixir',
    category: 'middle-eastern',
    season: 'winter',
    price: 4200,
    originalPrice: 4800,
    size: '100ML Extrait / Elixir',
    notes: ['Bergamot & Lavender', 'Spicy Cardamom', 'Amber & Dark Woods'],
    image: '/images/products/nocturno.webp',
    badge: 'Bestseller',
    rating: 4.9,
    reviewsCount: 412,
    inStock: true,
    description: 'An intensely rich, nocturnal elixir that weaves spicy cardamom and smoky aromatic woods with opulent dark amber for unforgettable evening sillage.',
  },
  {
    id: '9pm-edp',
    name: '9 PM Eau de Parfum',
    house: 'Afnan',
    subtitle: 'Gourmand',
    category: 'middle-eastern',
    season: 'autumn',
    price: 3450,
    originalPrice: 3999,
    size: '100ML EDP',
    notes: ['Apple & Cinnamon', 'Orange Blossom & Wild Lily', 'Vanilla & Amber'],
    image: '/images/products/9pm.webp',
    badge: 'Iconic',
    rating: 4.8,
    reviewsCount: 890,
    inStock: true,
    description: 'The legendary crowd-pleaser engineered with crisp green apple, warm cinnamon, intoxicating white florals, and a creamy vanilla-amber base.',
  },
  {
    id: 'laathani-extrait',
    name: 'Laathani',
    house: 'Ahmed Al Maghribi',
    subtitle: 'Oud & Leather',
    category: 'middle-eastern',
    season: 'winter',
    price: 5800,
    originalPrice: 6500,
    size: '75ML Extrait de Parfum',
    notes: ['Saffron & Plum', 'Leather & Rose', 'Cambodian Oud & Musk'],
    image: '/images/products/laathani.webp',
    badge: 'Artisanal',
    rating: 5.0,
    reviewsCount: 260,
    inStock: true,
    description: 'A royal prestige creation blending juicy dark plum and Persian saffron over buttery leather and genuine aged Cambodian oud.',
  },
  {
    id: 'oud-and-roses',
    name: 'Oud & Roses',
    house: 'Ahmed Al Maghribi',
    subtitle: 'Floral Oud',
    category: 'middle-eastern',
    season: 'spring',
    price: 3900,
    originalPrice: 4400,
    size: '60ML EDP',
    notes: ['Turkish Rose & Peony', 'Sandalwood', 'Rich Oud & Amber'],
    image: '/images/products/oud-roses.webp',
    badge: 'Signature',
    rating: 4.9,
    reviewsCount: 345,
    inStock: true,
    description: 'A romantic symphony where velvet Turkish rose petals and fresh peony harmoniously intertwine with warm sandalwood and pure oriental oud.',
  },
  {
    id: 'supremacy-not-only-intense',
    name: 'Supremacy Not Only Intense',
    house: 'Afnan',
    subtitle: 'Extrait de Parfum',
    category: 'middle-eastern',
    season: 'summer',
    price: 4750,
    originalPrice: 5300,
    size: '100ML Extrait',
    notes: ['Blackcurrant & Bergamot', 'Oakmoss & Patchouli', 'Ambergris & Musk'],
    image: '/images/products/supremacy.webp',
    badge: 'Beast Mode',
    rating: 4.9,
    reviewsCount: 512,
    inStock: true,
    description: 'A high-concentration beast-mode extrait featuring juicy blackcurrant, sparkling citrus, and mineral ambergris radiating 24-hour executive presence.',
  },
  {
    id: 'sauvage-elixir',
    name: 'Sauvage Elixir',
    house: 'Christian Dior',
    subtitle: 'Extrait de Parfum',
    category: 'french-niche',
    season: 'winter',
    price: 16800,
    originalPrice: 18500,
    size: '60ML Extrait',
    notes: ['Nutmeg & Cardamom', 'Custom Bleue Lavender', 'Rich Licorice & Amber'],
    image: '/images/products/sauvage-elixir.webp',
    badge: 'Grail Status',
    rating: 5.0,
    reviewsCount: 980,
    inStock: true,
    description: 'An extraordinarily concentrated fragrance steeped in iconic freshness with an intoxicating heart of spices, custom crafted lavender essence, and rich liquorous woods.',
  },
  {
    id: 'layton-royal-essence',
    name: 'Layton Royal Essence',
    house: 'Parfums de Marly',
    subtitle: 'Haute Parfumerie',
    category: 'french-niche',
    season: 'autumn',
    price: 24500,
    originalPrice: 27000,
    size: '125ML EDP',
    notes: ['Crisp Apple & Bergamot', 'Lavender & Geranium', 'Bourbon Vanilla & Guaiac'],
    image: '/images/products/layton.webp',
    badge: 'Royal Niche',
    rating: 5.0,
    reviewsCount: 1150,
    inStock: true,
    description: 'A seductive oriental and floral fragrance with an intense olfactory signature, celebrated globally as the pinnacle of modern French luxury niche perfumery.',
  },
  {
    id: 'stronger-with-you-intensely',
    name: 'Stronger With You Intensely',
    house: 'Giorgio Armani',
    subtitle: 'Warm Amber Gourmand',
    category: 'french-niche',
    season: 'winter',
    price: 9400,
    originalPrice: 10500,
    size: '100ML EDP',
    notes: ['Pink Pepper & Juniper', 'Toffee & Cinnamon', 'Suede & Vanilla'],
    image: '/images/products/stronger-with-you.webp',
    badge: 'Date Night King',
    rating: 4.9,
    reviewsCount: 870,
    inStock: true,
    description: 'An addictive woody amber gourmand scent infused with decadent glazed chestnut toffee, spicy pink pepper, and luxurious bourbon vanilla essence.',
  },
  {
    id: 'sauvage-edt',
    name: 'Sauvage Eau de Toilette',
    house: 'Christian Dior',
    subtitle: 'Iconic Signature',
    category: 'french-niche',
    season: 'summer',
    price: 11500,
    originalPrice: 12800,
    size: '100ML EDT',
    notes: ['Calabrian Bergamot', 'Sichuan Pepper', 'Ambroxan & Cedar'],
    image: '/images/products/sauvage-edt.webp',
    badge: 'Iconic French',
    rating: 4.9,
    reviewsCount: 1420,
    inStock: true,
    description: 'A radically fresh composition dictated by a name that sounds like a manifesto: raw and noble with radiant Calabrian bergamot and powerful amber wood trail.',
  },
  {
    id: 'invictus-parfum',
    name: 'Invictus Parfum',
    house: 'Paco Rabanne',
    subtitle: 'Aquatic Woody',
    category: 'french-niche',
    season: 'summer',
    price: 9800,
    originalPrice: 10900,
    size: '100ML Parfum',
    notes: ['Fresh Lavender', 'Marine Accord', 'Black Soap & Sandalwood'],
    image: '/images/products/invictus-parfum.webp',
    badge: 'Pure Victory',
    rating: 4.8,
    reviewsCount: 640,
    inStock: true,
    description: 'An intense, magnetic collision of fresh marine freshness, aromatic lavender, and sensual black soap layered on warm cashmeran and sandalwood.',
  },
]

export const SEASONS: SeasonCategory[] = [
  {
    id: 'summer',
    icon: '☀️',
    label: 'Summer Fresh',
    blurb: 'Citrus, aquatic, weightless woods.',
  },
  {
    id: 'winter',
    icon: '❄️',
    label: 'Winter Oud',
    blurb: 'Smoky oud, leather, dark amber.',
  },
  {
    id: 'spring',
    icon: '🌸',
    label: 'Spring Floral',
    blurb: 'Taif rose, peony, soft musk.',
  },
  {
    id: 'autumn',
    icon: '🍂',
    label: 'Autumn Spice',
    blurb: 'Cinnamon, vanilla, warm gourmand.',
  },
]

export const COMMUNITY_REELS: CommunityReel[] = [
  {
    id: 'reel-middle-eastern',
    caption: 'Top 10 Middle Eastern Fragrances for Men That Turn Heads',
    handle: '@thescentmaverick',
    views: '142.8k',
    videoUrl: '/videos/reel-middle-eastern.mp4',
  },
  {
    id: 'reel-seduction',
    caption: 'This Perfume Is Pure Seduction in a Bottle — 24H Sillage',
    handle: '@aarav.scents',
    views: '218.4k',
    videoUrl: '/videos/reel-seduction.mp4',
  },
  {
    id: 'reel-fall-autumn',
    caption: 'Sexiest Fall & Winter Fragrances for Men (Cold Weather Beast)',
    handle: '@nikhil.notes',
    views: '94.2k',
    videoUrl: '/videos/reel-fall-autumn.mp4',
  },
  {
    id: 'reel-summer-fresh',
    caption: 'Favorite High-Heat Summer Fragrances for Extreme Indian Heat',
    handle: '@meherfragrance',
    views: '165.7k',
    videoUrl: '/videos/reel-summer-fresh.mp4',
  },
  {
    id: 'reel-this-or-that',
    caption: 'This or That: Sexiest Fragrances Edition (Blind Reaction)',
    handle: '@thescentdiary',
    views: '310.5k',
    videoUrl: '/videos/reel-this-or-that.mp4',
  },
  {
    id: 'reel-sexiest-men',
    caption: 'Top 10 Sexiest Fragrances That Stop People in Their Tracks',
    handle: '@rohan.reviews',
    views: '187.1k',
    videoUrl: '/videos/reel-sexiest-men.mp4',
  },
  {
    id: 'reel-luxury-women',
    caption: 'Top Luxury Summer Perfumes for Women (Ultra Elegant & Magnetic)',
    handle: '@ananya.scents',
    views: '126.9k',
    videoUrl: '/videos/reel-luxury-women.mp4',
  },
]

export const EDITORIAL_POSTS: EditorialPost[] = [
  {
    id: 'layering-oud-vanilla',
    tag: 'Layering',
    title: 'The Gen Z Guide to Layering Arabian Oud with French Vanilla',
    read: '6 min',
    date: 'May 2026',
    excerpt: 'How pairing high-concentration Middle Eastern wood notes with sweet Parisian gourmands creates an impossible-to-replicate signature scent.',
  },
  {
    id: 'middle-eastern-vs-french',
    tag: 'Deep Dive',
    title: 'Middle Eastern vs. French Perfumery: Decoding Signature Notes',
    read: '8 min',
    date: 'Apr 2026',
    excerpt: 'From maceration oils to alcohol concentration ratios: why Dubai perfumery projects differently than traditional Grasse compositions.',
  },
  {
    id: 'scent-longevity-101',
    tag: 'Longevity',
    title: 'Scent Longevity 101: Making Your Fragrance Last 24+ Hours',
    read: '5 min',
    date: 'Mar 2026',
    excerpt: 'Pulse point chemistry, unscented moisturizer bases, and the exact spray routine used by master collectors in the Arabian Gulf.',
  },
  {
    id: 'east-meets-west',
    tag: 'Culture',
    title: 'East Meets West: The Modern Evolution of High-End Fragrance',
    read: '7 min',
    date: 'Feb 2026',
    excerpt: 'How contemporary perfume houses are fusing millennia of heritage distillation techniques with cutting-edge French aroma molecules.',
  },
]

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}
