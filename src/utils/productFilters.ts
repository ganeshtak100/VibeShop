import { Product } from '../types/product';
import { calculateDiscountPercentage } from './format';

export type SortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'newest'
  | 'popularity'
  | 'discount_desc';

export interface ProductFilterState {
  categories: string[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  minDiscountPercent: number | null;
  inStockOnly: boolean;
  onSaleOnly: boolean;
}

export const DEFAULT_FILTERS: ProductFilterState = {
  categories: [],
  brands: [],
  minPrice: null,
  maxPrice: null,
  minRating: null,
  minDiscountPercent: null,
  inStockOnly: false,
  onSaleOnly: false,
};

export const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'popularity', label: 'Most Popular' },
  { key: 'newest', label: 'Newest' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'rating_desc', label: 'Highest Rated' },
  { key: 'discount_desc', label: 'Highest Discount' },
];

export interface BrandCount {
  brand: string;
  count: number;
}

export interface FacetCounts {
  categories: Record<string, number>;
  brands: BrandCount[];
  ratings: Record<number, number>;
  onSaleCount: number;
  inStockCount: number;
}

export interface AppliedFilterChip {
  id: string;
  label: string;
  group:
    | 'category'
    | 'brand'
    | 'price'
    | 'rating'
    | 'discount'
    | 'sale'
    | 'stock';
  value?: string;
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
  for (let i = 1; i < productList.length; i++) {
    const p = productList[i].price;
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return { min: Math.floor(min), max: Math.ceil(max) };
}

export function getBrandCounts(productList: Product[]): BrandCount[] {
  const counts = new Map<string, number>();
  for (let i = 0; i < productList.length; i++) {
    const brand = productList[i].brand;
    counts.set(brand, (counts.get(brand) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

export function countActiveFilters(filters: ProductFilterState): number {
  let count = 0;
  if (filters.categories.length > 0) count += 1;
  if (filters.brands.length > 0) count += 1;
  if (filters.minPrice !== null || filters.maxPrice !== null) count += 1;
  if (filters.minRating !== null) count += 1;
  if (filters.minDiscountPercent !== null) count += 1;
  if (filters.inStockOnly) count += 1;
  if (filters.onSaleOnly) count += 1;
  return count;
}

function getDiscountPercent(product: Product): number {
  if (
    product.originalPrice === undefined ||
    product.originalPrice <= product.price
  ) {
    return 0;
  }
  return Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );
}

function matchesSearch(product: Product, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return (
    product.name.toLowerCase().includes(normalizedQuery) ||
    product.brand.toLowerCase().includes(normalizedQuery) ||
    product.category.toLowerCase().includes(normalizedQuery)
  );
}

function matchesNonCategoryAndNonBrand(
  product: Product,
  filters: ProductFilterState,
  normalizedQuery: string,
  ignoreGroup?: 'price' | 'rating' | 'discount' | 'sale' | 'stock'
): boolean {
  if (!matchesSearch(product, normalizedQuery)) return false;

  if (ignoreGroup !== 'price') {
    if (filters.minPrice !== null && product.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }
  }

  if (
    ignoreGroup !== 'rating' &&
    filters.minRating !== null &&
    product.rating < filters.minRating
  ) {
    return false;
  }

  if (ignoreGroup !== 'sale' && filters.onSaleOnly) {
    if (
      product.originalPrice === undefined ||
      product.originalPrice <= product.price
    ) {
      return false;
    }
  }

  if (
    ignoreGroup !== 'discount' &&
    filters.minDiscountPercent !== null &&
    getDiscountPercent(product) < filters.minDiscountPercent
  ) {
    return false;
  }

  if (ignoreGroup !== 'stock' && filters.inStockOnly && !product.inStock) {
    return false;
  }

  return true;
}

export function applyProductFilters(
  productList: Product[],
  filters: ProductFilterState,
  searchQuery: string = ''
): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const categorySet =
    filters.categories.length > 0 ? new Set(filters.categories) : null;
  const brandSet = filters.brands.length > 0 ? new Set(filters.brands) : null;

  const result: Product[] = [];
  for (let i = 0; i < productList.length; i++) {
    const product = productList[i];
    if (categorySet && !categorySet.has(product.category)) continue;
    if (brandSet && !brandSet.has(product.brand)) continue;
    if (!matchesNonCategoryAndNonBrand(product, filters, normalizedQuery)) {
      continue;
    }
    result.push(product);
  }
  return result;
}

/**
 * Context-aware facet counts:
 * - Within a group (e.g. categories, brands), counts reflect all OTHER active filter groups
 *   so users can see available OR-selections without zeroing out sibling options.
 * - Between different groups, AND logic applies.
 */
export function computeFacetCounts(
  productList: Product[],
  filters: ProductFilterState,
  searchQuery: string = '',
  ratingThresholds: number[] = [4.5, 4.7, 4.8]
): FacetCounts {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const categorySet =
    filters.categories.length > 0 ? new Set(filters.categories) : null;
  const brandSet = filters.brands.length > 0 ? new Set(filters.brands) : null;

  const categories: Record<string, number> = {};
  const brandMap = new Map<string, number>();
  const ratings: Record<number, number> = {};
  for (const t of ratingThresholds) ratings[t] = 0;
  let onSaleCount = 0;
  let inStockCount = 0;

  for (let i = 0; i < productList.length; i++) {
    const p = productList[i];

    // Ensure every brand appears in the list even if count is 0
    if (!brandMap.has(p.brand)) {
      brandMap.set(p.brand, 0);
    }

    const passesBase = matchesNonCategoryAndNonBrand(
      p,
      filters,
      normalizedQuery
    );
    const passesCat = !categorySet || categorySet.has(p.category);
    const passesBrand = !brandSet || brandSet.has(p.brand);

    // Category facet (ignore category filter, keep brand + others)
    if (passesBase && passesBrand) {
      categories[p.category] = (categories[p.category] ?? 0) + 1;
    }

    // Brand facet (ignore brand filter, keep category + others)
    if (passesBase && passesCat) {
      brandMap.set(p.brand, (brandMap.get(p.brand) ?? 0) + 1);
    }

    // Rating facet (ignore rating filter, keep category + brand + others)
    if (
      passesCat &&
      passesBrand &&
      matchesNonCategoryAndNonBrand(p, filters, normalizedQuery, 'rating')
    ) {
      for (let j = 0; j < ratingThresholds.length; j++) {
        const threshold = ratingThresholds[j];
        if (p.rating >= threshold) {
          ratings[threshold] += 1;
        }
      }
    }

    // On Sale facet (ignore sale filter)
    if (
      passesCat &&
      passesBrand &&
      matchesNonCategoryAndNonBrand(p, filters, normalizedQuery, 'sale') &&
      p.originalPrice !== undefined &&
      p.originalPrice > p.price
    ) {
      onSaleCount += 1;
    }

    // In Stock facet (ignore stock filter)
    if (
      passesCat &&
      passesBrand &&
      matchesNonCategoryAndNonBrand(p, filters, normalizedQuery, 'stock') &&
      p.inStock
    ) {
      inStockCount += 1;
    }
  }

  const brands = Array.from(brandMap.entries())
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => a.brand.localeCompare(b.brand));

  return {
    categories,
    brands,
    ratings,
    onSaleCount,
    inStockCount,
  };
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
    case 'newest':
      return copy.sort((a, b) => {
        const timeA = a.createdAt ? Date.parse(a.createdAt) || 0 : 0;
        const timeB = b.createdAt ? Date.parse(b.createdAt) || 0 : 0;
        return timeB - timeA;
      });
    case 'popularity':
      return copy.sort((a, b) => {
        const popA = a.popularity ?? a.reviewCount ?? 0;
        const popB = b.popularity ?? b.reviewCount ?? 0;
        return popB - popA;
      });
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

export function getAppliedFilterChips(
  filters: ProductFilterState
): AppliedFilterChip[] {
  const chips: AppliedFilterChip[] = [];

  for (const cat of filters.categories) {
    chips.push({
      id: `cat:${cat}`,
      label: cat,
      group: 'category',
      value: cat,
    });
  }

  for (const brand of filters.brands) {
    chips.push({
      id: `brand:${brand}`,
      label: brand,
      group: 'brand',
      value: brand,
    });
  }

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    const minStr = filters.minPrice !== null ? `$${filters.minPrice}` : '$0';
    const maxStr =
      filters.maxPrice !== null ? `$${filters.maxPrice}` : 'Any';
    chips.push({
      id: 'price',
      label: `${minStr} - ${maxStr}`,
      group: 'price',
    });
  }

  if (filters.minRating !== null) {
    chips.push({
      id: 'rating',
      label: `${filters.minRating}+ ★`,
      group: 'rating',
    });
  }

  if (filters.minDiscountPercent !== null) {
    chips.push({
      id: 'discount',
      label: `${filters.minDiscountPercent}%+ Off`,
      group: 'discount',
    });
  }

  if (filters.onSaleOnly) {
    chips.push({
      id: 'sale',
      label: 'On Sale',
      group: 'sale',
    });
  }

  if (filters.inStockOnly) {
    chips.push({
      id: 'stock',
      label: 'In Stock',
      group: 'stock',
    });
  }

  return chips;
}

export function removeFilterChip(
  filters: ProductFilterState,
  chip: AppliedFilterChip
): ProductFilterState {
  switch (chip.group) {
    case 'category':
      return {
        ...filters,
        categories: filters.categories.filter((c) => c !== chip.value),
      };
    case 'brand':
      return {
        ...filters,
        brands: filters.brands.filter((b) => b !== chip.value),
      };
    case 'price':
      return { ...filters, minPrice: null, maxPrice: null };
    case 'rating':
      return { ...filters, minRating: null };
    case 'discount':
      return { ...filters, minDiscountPercent: null };
    case 'sale':
      return { ...filters, onSaleOnly: false };
    case 'stock':
      return { ...filters, inStockOnly: false };
    default:
      return filters;
  }
}
