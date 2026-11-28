import { products } from '../data/products';
import {
  DEFAULT_FILTERS,
  applyProductFilters,
  countActiveFilters,
  getBrandCounts,
  getPriceBounds,
  sortProducts,
} from '../utils/productFilters';

describe('Product filter and sort logic', () => {
  it('counts active filters accurately', () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0);
    expect(
      countActiveFilters({
        ...DEFAULT_FILTERS,
        category: 'Electronics',
        brands: ['AeroSound'],
        inStockOnly: true,
      })
    ).toBe(3);
  });

  it('filters by category, brand, price range, rating, sale, and stock', () => {
    const filtered = applyProductFilters(products, {
      ...DEFAULT_FILTERS,
      category: 'Electronics',
      brands: ['AeroSound'],
      minPrice: 50,
      maxPrice: 200,
      minRating: 4.5,
      inStockOnly: true,
      onSaleOnly: true,
    });

    expect(filtered.length).toBeGreaterThan(0);
    for (const item of filtered) {
      expect(item.category).toBe('Electronics');
      expect(item.brand).toBe('AeroSound');
      expect(item.price).toBeGreaterThanOrEqual(50);
      expect(item.price).toBeLessThanOrEqual(200);
      expect(item.rating).toBeGreaterThanOrEqual(4.5);
      expect(item.inStock).toBe(true);
      expect(item.originalPrice).toBeGreaterThan(item.price);
    }
  });

  it('sorts products by price ascending, descending, and rating', () => {
    const asc = sortProducts(products, 'price_asc');
    expect(asc[0].price).toBeLessThanOrEqual(asc[asc.length - 1].price);

    const desc = sortProducts(products, 'price_desc');
    expect(desc[0].price).toBeGreaterThanOrEqual(desc[desc.length - 1].price);

    const topRated = sortProducts(products, 'rating_desc');
    expect(topRated[0].rating).toBeGreaterThanOrEqual(
      topRated[topRated.length - 1].rating
    );
  });

  it('computes brand counts and price bounds from catalog', () => {
    const brands = getBrandCounts(products);
    expect(brands.length).toBeGreaterThan(0);
    const totalFromBrands = brands.reduce((sum, b) => sum + b.count, 0);
    expect(totalFromBrands).toBe(products.length);

    const bounds = getPriceBounds(products);
    expect(bounds.min).toBeGreaterThan(0);
    expect(bounds.max).toBeGreaterThan(bounds.min);
  });
});
