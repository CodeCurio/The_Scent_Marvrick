export interface ProductReview {
  id: string
  author: string
  location: string
  rating: number
  date: string
  comment: string
  verified: boolean
}

export interface ProductGalleryImage {
  url: string
  alt?: string
  isCover?: boolean
}

export interface ProductVariantSummary {
  id: string
  sku: string
  volume_ml: number
  concentration: string
  mrp: number
  price: number
  landed_cost: number
  stock_on_hand: number
  stock_reserved: number
  stock_available: number
  weight_grams: number
  low_stock_threshold: number
  is_active: boolean
}

export interface Product {
  id: string
  name: string
  house: string
  subtitle: string
  category: 'all' | 'middle-eastern' | 'french-niche' | 'designer' | 'extraits'
  gender?: 'men' | 'women' | 'unisex'
  season: 'summer' | 'winter' | 'spring' | 'autumn'
  price: number
  originalPrice?: number
  size: string
  notes: string[]
  topNotes?: string[]
  heartNotes?: string[]
  baseNotes?: string[]
  longevity?: string
  sillage?: string
  complimentScore?: string
  occasion?: string
  concentration?: string
  origin?: string
  image: string
  gallery?: ProductGalleryImage[]
  videoUrl?: string
  model3dUrl?: string
  variants?: ProductVariantSummary[]
  batchCode?: string
  importerName?: string
  purchaseDate?: string
  badge: string
  rating: number
  reviewsCount: number
  inStock: boolean
  description: string
  reviews?: ProductReview[]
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
    subtitle: 'Nocturnal Beast Elixir',
    category: 'middle-eastern',
    season: 'winter',
    price: 4200,
    originalPrice: 4800,
    size: '100ML Extrait / Elixir',
    notes: ['Bergamot & Lavender', 'Spicy Cardamom', 'Amber & Dark Woods'],
    topNotes: ['Calabrian Bergamot', 'French Lavender', 'Cardamom Pods'],
    heartNotes: ['Smoky Birch', 'Black Pepper', 'Caramelized Woods'],
    baseNotes: ['Rich Amber Resins', 'Dark Vanilla', 'Aged Patchouli'],
    longevity: '16+ Hours (Beast Mode)',
    sillage: '7-8 Feet Room Filling Trail',
    occasion: 'VIP Events, Cold Nights, Clubbing',
    concentration: '32% Extrait de Parfum',
    origin: 'Dubai, United Arab Emirates',
    image: '/images/products/nocturno.webp',
    badge: 'Bestseller',
    rating: 4.9,
    reviewsCount: 412,
    inStock: true,
    description: 'An intensely rich, nocturnal elixir that weaves spicy cardamom and smoky aromatic woods with opulent dark amber for unforgettable evening sillage.',
    reviews: [
      {
        id: 'r1',
        author: 'Arjun K.',
        location: 'Mumbai',
        rating: 5,
        date: '2 weeks ago',
        comment: 'Absolute beast mode! Wore this to a rooftop cocktail party in Bandra and received 6 compliments before the night ended. Sillage lasts on clothes for 48 hours.',
        verified: true,
      },
      {
        id: 'r2',
        author: 'Farhan S.',
        location: 'Delhi NCR',
        rating: 5,
        date: '1 month ago',
        comment: '100% original sealed bottle with batch code verified. Smells like a 25k niche Parisian elixir at a fraction of the cost.',
        verified: true,
      },
    ],
  },
  {
    id: '9pm-edp',
    name: '9 PM Eau de Parfum',
    house: 'Afnan',
    subtitle: 'Date Night Gourmand King',
    category: 'middle-eastern',
    season: 'autumn',
    price: 3450,
    originalPrice: 3999,
    size: '100ML EDP',
    notes: ['Apple & Cinnamon', 'Orange Blossom & Wild Lily', 'Vanilla & Amber'],
    topNotes: ['Crisp Green Apple', 'Wild Lavender', 'Bergamot & Cinnamon'],
    heartNotes: ['Orange Blossom', 'Lily of the Valley'],
    baseNotes: ['Bourbon Vanilla', 'Warm Tonka Bean', 'Ambergris & Cedar'],
    longevity: '14+ Hours Seductive Longevity',
    sillage: '6-8 Feet Magnetic Aura',
    occasion: 'Intimate Dates, Dinners, Parties',
    concentration: '25% Eau de Parfum',
    origin: 'United Arab Emirates',
    image: '/images/products/9pm.webp',
    badge: 'Iconic',
    rating: 4.8,
    reviewsCount: 890,
    inStock: true,
    description: 'The legendary crowd-pleaser engineered with crisp green apple, warm cinnamon, intoxicating white florals, and a creamy vanilla-amber base.',
    reviews: [
      {
        id: 'r3',
        author: 'Vikram R.',
        location: 'Bengaluru',
        rating: 5,
        date: '3 weeks ago',
        comment: 'The date night king. The vanilla and cinnamon drydown is purely addictive. Fast air dispatch to Bangalore!',
        verified: true,
      },
    ],
  },
  {
    id: 'laathani-extrait',
    name: 'Laathani Extrait de Parfum',
    house: 'Ahmed Al Maghribi',
    subtitle: 'Royal Cambodian Agarwood & Leather',
    category: 'middle-eastern',
    season: 'winter',
    price: 5800,
    originalPrice: 6500,
    size: '75ML Extrait de Parfum',
    notes: ['Saffron & Plum', 'Leather & Rose', 'Cambodian Oud & Musk'],
    topNotes: ['Persian Saffron', 'Dark Plum', 'Spicy Nutmeg'],
    heartNotes: ['Tuscan Leather', 'Taif Rose', 'Jasmine Sambac'],
    baseNotes: ['Aged Cambodian Oud', 'Golden Amber', 'White Musk'],
    longevity: '18+ Hours Royal Projection',
    sillage: '8-10 Feet Majestic Sillage',
    occasion: 'Weddings, VIP Galas, Royal Evenings',
    concentration: '35% Pure Extrait',
    origin: 'Sharjah, United Arab Emirates',
    image: '/images/products/laathani.webp',
    badge: 'Artisanal',
    rating: 5.0,
    reviewsCount: 260,
    inStock: true,
    description: 'A royal prestige creation blending juicy dark plum and Persian saffron over buttery leather and genuine aged Cambodian oud.',
    reviews: [
      {
        id: 'r4',
        author: 'Sheikh Omar T.',
        location: 'Dubai / Delhi',
        rating: 5,
        date: '1 week ago',
        comment: 'Genuine Ahmed Al Maghribi stock. The Cambodian oud here is rich, deep, and smooth without any pungent barnyard.',
        verified: true,
      },
    ],
  },
  {
    id: 'oud-and-roses',
    name: 'Oud & Roses Eau de Parfum',
    house: 'Ahmed Al Maghribi',
    subtitle: 'Velvet Floral & Oriental Oud',
    category: 'middle-eastern',
    season: 'spring',
    price: 3900,
    originalPrice: 4400,
    size: '60ML EDP',
    notes: ['Turkish Rose & Peony', 'Sandalwood', 'Rich Oud & Amber'],
    topNotes: ['Turkish Damask Rose', 'Peony Petals', 'Fresh Lavender'],
    heartNotes: ['Frankincense', 'White Flowers', 'Sandalwood'],
    baseNotes: ['Agarwood (Oud)', 'Guaiac Wood', 'Sweet Amber'],
    longevity: '12+ Hours Velvet Projection',
    sillage: '5-6 Feet Elegant Cloud',
    occasion: 'Weddings, Formal Brunches, Signature Daily',
    concentration: '25% Eau de Parfum',
    origin: 'United Arab Emirates',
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
    subtitle: 'High-Concentration Smoky Citrus Extrait',
    category: 'middle-eastern',
    season: 'summer',
    price: 4750,
    originalPrice: 5300,
    size: '100ML Extrait',
    notes: ['Blackcurrant & Bergamot', 'Oakmoss & Patchouli', 'Ambergris & Musk'],
    topNotes: ['Blackcurrant', 'Calabrian Bergamot', 'Crisp Apple'],
    heartNotes: ['Oakmoss', 'Patchouli', 'Lavender'],
    baseNotes: ['Mineral Ambergris', 'Musk', 'Saffron'],
    longevity: '14+ Hours Extreme High-Heat Sillage',
    sillage: '6-8 Feet Executive Trail',
    occasion: 'Executive Boardroom, High Heat, Signature Daily',
    concentration: '30% Extrait de Parfum',
    origin: 'United Arab Emirates',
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
    subtitle: 'Grail Status French Spiced Extrait',
    category: 'french-niche',
    season: 'winter',
    price: 16800,
    originalPrice: 18500,
    size: '60ML Extrait',
    notes: ['Nutmeg & Cardamom', 'Custom Bleue Lavender', 'Rich Licorice & Amber'],
    topNotes: ['Cinnamon', 'Nutmeg', 'Cardamom', 'Grapefruit'],
    heartNotes: ['Custom Nyons Lavender Essence'],
    baseNotes: ['Licorice', 'Sandalwood', 'Amber', 'Haitian Vetiver'],
    longevity: '20+ Hours Nuclear Longevity',
    sillage: '8-10 Feet Legendary Aura',
    occasion: 'Black Tie, Winter Luxury, Power Presence',
    concentration: '35% Haute Extrait',
    origin: 'Paris, France',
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
    subtitle: 'Haute Parfumerie Masterpiece',
    category: 'french-niche',
    season: 'autumn',
    price: 24500,
    originalPrice: 27000,
    size: '125ML EDP',
    notes: ['Crisp Apple & Bergamot', 'Lavender & Geranium', 'Bourbon Vanilla & Guaiac'],
    topNotes: ['Apple', 'Bergamot', 'Lavender', 'Mandarin'],
    heartNotes: ['Jasmine', 'Violet', 'Geranium'],
    baseNotes: ['Bourbon Vanilla', 'Cardamom', 'Sandalwood', 'Guaiac Wood'],
    longevity: '14+ Hours Haute Sillage',
    sillage: '6-8 Feet Aristocratic Aura',
    occasion: 'Autumn Evenings, Luxury Dining, Signature Executive',
    concentration: '28% Haute Parfumerie EDP',
    origin: 'Paris, France',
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
    subtitle: 'Addictive Glazed Chestnut & Vanilla',
    category: 'designer',
    season: 'winter',
    price: 9400,
    originalPrice: 10500,
    size: '100ML EDP',
    notes: ['Pink Pepper & Juniper', 'Toffee & Cinnamon', 'Suede & Vanilla'],
    topNotes: ['Pink Pepper', 'Juniper Essence', 'Violet Leaf'],
    heartNotes: ['Toffee & Cinnamon', 'Sage', 'Lavender'],
    baseNotes: ['Bourbon Vanilla', 'Tonka Bean', 'Amber & Suede'],
    longevity: '14+ Hours Seductive Warmth',
    sillage: '6-8 Feet Gourmand Cloud',
    occasion: 'Date Nights, Cold Weather, Intimate Dinners',
    concentration: '25% Eau de Parfum',
    origin: 'Milan / Paris',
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
    subtitle: 'The Iconic Radiant Fresh Signature',
    category: 'designer',
    season: 'summer',
    price: 11500,
    originalPrice: 12800,
    size: '100ML EDT',
    notes: ['Calabrian Bergamot', 'Sichuan Pepper', 'Ambroxan & Cedar'],
    topNotes: ['Reggio Calabrian Bergamot', 'Sichuan Pepper'],
    heartNotes: ['Star Anise', 'Nutmeg', 'Lavender'],
    baseNotes: ['Pure Ambroxan', 'Papua New Guinean Vanilla', 'Cedarwood'],
    longevity: '12+ Hours Crisp Projection',
    sillage: '6-7 Feet High Heat Projection',
    occasion: 'All Seasons, Signature Everyday, Daytime Executive',
    concentration: '18% Eau de Toilette Intense',
    origin: 'Paris, France',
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
    subtitle: 'Magnetic Aquatic Lavender & Woods',
    category: 'designer',
    season: 'summer',
    price: 9800,
    originalPrice: 10900,
    size: '100ML Parfum',
    notes: ['Fresh Lavender', 'Marine Accord', 'Black Soap & Sandalwood'],
    topNotes: ['Marine Accord', 'Pink Pepper', 'Lavender'],
    heartNotes: ['Black Soap Accord', 'Myrtle', 'Violet Leaf'],
    baseNotes: ['Cashmeran', 'Musk', 'Sandalwood'],
    longevity: '14+ Hours Fresh Beast Mode',
    sillage: '6-8 Feet Pure Victory Sillage',
    occasion: 'Summer Days, Gym, Beach, High Heat',
    concentration: '28% Pure Parfum',
    origin: 'Paris, France',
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
