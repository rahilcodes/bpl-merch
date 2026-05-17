export type DropType = 'core' | 'seasonal' | 'collab' | 'tournament';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductMedia {
  type: 'image' | 'video';
  src: string;
  poster?: string;
  alt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  team: string;
  teamSlug: string;
  category: string;
  categoryLabel: string;
  price: number;
  compareAtPrice?: number;
  status: 'active' | 'preorder' | 'sold_out';
  isPreorder?: boolean;
  estimatedShip?: string;
  bgColor: string;
  number?: string;
  sizes: string[];
  colors: ProductColor[];
  colorLabel: string;
  isFeatured?: boolean;
  isLimited?: boolean;
  dropType?: DropType;
  description?: string;
  rating?: number;
  reviewCount?: number;
  media?: ProductMedia[];
}

export const TEAMS: any[] = [];

export const CATEGORIES = [
  { slug: 'jerseys',     label: 'Jerseys',     description: 'Authentic on-field jerseys for every team', icon: 'jersey',     count: 7 },
  { slug: 'tshirts',     label: 'T-Shirts',    description: 'Premium cotton tees for everyday wear',      icon: 'tshirt',     count: 6 },
  { slug: 'hoodies',     label: 'Hoodies',     description: 'Warm fleece hoodies for die-hard fans',      icon: 'hoodie',     count: 4 },
  { slug: 'caps',        label: 'Caps',        description: 'Snapbacks, fitted and performance hats',     icon: 'cap',        count: 5 },
  { slug: 'jackets',     label: 'Jackets',     description: 'Bomber and track jackets for game days',     icon: 'jacket',     count: 2 },
  { slug: 'accessories', label: 'Accessories', description: 'Bags, helmets, wristbands and more',         icon: 'accessories', count: 3 },
];

export const ALL_PRODUCTS: Product[] = [];
export const COLLECTIONS: any[] = [];
