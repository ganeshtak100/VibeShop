import { Product } from '../types/product';
import { calculateDiscountPercentage } from './format';

export type SortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'reviews_desc'
  | 'discount_desc';

export interface ProductFilterState {
  category: string;
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  inStockOnly: boolean;
  onSaleOnly: boolean;
}

export const DEFAULT_FILTERS: ProductFilterState = {
  category: 'All',
  brands: [],
  minPrice: null,
  maxPrice: null,
  minRating: null,
  inStockOnly: false,
  onSaleOnly: false,
};

export const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'rating_desc', label: 'Top Rated' },
  { key: 'reviews_desc', label: 'Most Reviewed' },
  { key: 'discount_desc', label: 'Biggest Discount' },
];

export interface BrandCount {
  brand: string;
  count: number;
}

export function getPriceBounds(productList: Product[]): {
  min: number;
  max: number;
} {
  if (productList.length === 0) {
    return { min: 0, max: 0 };
  }
  let min = productList[0].price;
  let max = productList[0].price;
  for (const product of productList) {
    if (product.price < min) min = product.price;
    if (product.price > max) max = product.price;
  }
  return { min: Math.floor(min), max: Math.ceil(max) };
}

export function getBrandCounts(productList: Product[]): BrandCount[] {
  const counts = new Map<string, number>();
  for (const product of productList) {
    counts.set(product.brand, (counts.get(product.brand) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

export function countActiveFilters(filters: ProductFilterState): number {
  let count = 0;
  if (filters.category !== 'All') count += 1;
  if (filters.brands.length > 0) count += 1;
  if (filters.minPrice !== null || filters.maxPrice !== null) count += 1;
  if (filters.minRating !== null) count += 1;
  if (filters.inStockOnly) count += 1;
  if (filters.onSaleOnly) count += 1;
  return count;
}

export function applyProductFilters(
  productList: Product[],
  filters: ProductFilterState,
  searchQuery: string = ''
): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return productList.filter((product) => {
    if (filters.category !== 'All' && product.category !== filters.category) {
      return false;
    }

    if (
      filters.brands.length > 0 &&
      !filters.brands.includes(product.brand)
    ) {
      return false;
    }

    if (filters.minPrice !== null && product.price < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }

    if (filters.minRating !== null && product.rating < filters.minRating) {
      return false;
    }

    if (filters.inStockOnly && !product.inStock) {
      return false;
    }

    if (
      filters.onSaleOnly &&
      !(product.originalPrice !== undefined && product.originalPrice > product.price)
    ) {
      return false;
    }

    if (normalizedQuery) {
      const matchesQuery =
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.brand.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery);
      if (!matchesQuery) {
        return false;
      }
    }

    return true;
  });
}

export function sortProducts(
  productList: Product[],
  sortBy: SortOption
): Product[] {
  if (sortBy === 'featured') {
    return productList;
  }

  const copy = [...productList];

  switch (sortBy) {
    case 'price_asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price_desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'rating_desc':
      return copy.sort((a, b) => b.rating - a.rating);
    case 'reviews_desc':
      return copy.sort((a, b) => b.reviewCount - a.reviewCount);
    case 'discount_desc':
      return copy.sort((a, b) => {
        const discA =
          calculateDiscountPercentage(a.price, a.originalPrice) ?? 0;
        const discB =
          calculateDiscountPercentage(b.price, b.originalPrice) ?? 0;
        return discB - discA;
      });
    default:
      return copy;
  }
}
