export type ProductCategory =
  | 'Fashion'
  | 'Electronics'
  | 'Home'
  | 'Beauty'
  | 'Accessories';

export interface Category {
  id: string;
  name: 'All' | ProductCategory;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: ProductCategory;
  brand: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockQuantity: number;
  image: string;
  attributes: Record<string, string>;
  popularity?: number;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
