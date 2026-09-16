export interface Product {
  id: string;
  productId?: number;
  name: string;
  desc: string;
  price: number;
  category: string;
  emoji?: string;
  imageUrl?: string;
  badge?: string;
  isNew?: boolean;
}

export interface Category {
  id: string;
  name: string;
  emoji?: string;
  imageUrl?: string;
}

export interface Offer {
  id: string;
  title: string;
  discount: string;
  desc: string;
  badge?: string;
  emoji?: string;
  bgColor?: string;
}

export interface CartItem extends Product {
  qty: number;
}
