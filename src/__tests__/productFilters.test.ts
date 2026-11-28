import { products } from '../data/products';
import { Product, ProductCategory } from '../types/product';
import {
  DEFAULT_FILTERS,
  applyProductFilters,
  computeFacetCounts,
  countActiveFilters,
  getAppliedFilterChips,
  getBrandCounts,
  getPriceBounds,
  removeFilterChip,
  sortProducts,
} from '../utils/productFilters';

function generateSyntheticCatalog(count: number): Product[] {
  const cats: ProductCategory[] = [
    'Fashion',
    'Electronics',
    'Home',
    'Beauty',
    'Accessories',
  ];
  const brands = [
    'AeroSound',
    'Lumina',
    'UrbanWeave',
    'NordicGlow',
    'VelvetGlow',
    'NomadPack',
    'KeyCraft',
    'PulseFit',
  ];

  const list: Product[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const price = 15 + ((i * 13) % 350);
    const hasDiscount = i % 3 === 0;
    const day = String((i % 28) + 1).padStart(2, '0');
    list[i] = {
      id: `synth-${i}`,
      name: `Product ${i} ${brands[i % brands.length]}`,
      description: 'Synthetic benchmark product',
      price,
      originalPrice: hasDiscount ? Math.round(price * 1.25) : undefined,
      category: cats[i % cats.length],
      brand: brands[i % brands.length],
      rating: 3.5 + ((i % 15) * 0.1),
      reviewCount: 10 + (i % 500),
      inStock: i % 5 !== 0,
      stockQuantity: i % 5 === 0 ? 0 : (i % 40) + 1,
      image: 'https://example.com/img.jpg',
      attributes: {},
      popularity: i % 100,
      createdAt: `2026-11-${day}T10:00:00Z`,
    };
  }
  return list;
}

describe('Centralized product filter and sort engine', () => {
  it('counts active filters accurately', () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0);
    expect(
      countActiveFilters({
        ...DEFAULT_FILTERS,
        categories: ['Electronics'],
        brands: ['AeroSound'],
        inStockOnly: true,
        minDiscountPercent: 15,
      })
    ).toBe(4);
  });

  it('applies OR logic within a group and AND logic between groups', () => {
    const filtered = applyProductFilters(products, {
      ...DEFAULT_FILTERS,
      categories: ['Electronics', 'Home'],
      brands: ['AeroSound', 'NordicGlow'],
      inStockOnly: true,
    });

    expect(filtered.length).toBeGreaterThan(0);
    for (const item of filtered) {
      expect(['Electronics', 'Home']).toContain(item.category);
      expect(['AeroSound', 'NordicGlow']).toContain(item.brand);
      expect(item.inStock).toBe(true);
    }
  });

  it('handles boundary price values, missing optional attributes, and empty results', () => {
    const minimalProducts: Product[] = [
      {
        id: 'min-1',
        name: 'Minimal Item',
        description: 'No optional fields',
        price: 50,
        category: 'Home',
        brand: 'TestBrand',
        rating: 4.5,
        reviewCount: 10,
        inStock: true,
        stockQuantity: 5,
        image: 'https://example.com/a.jpg',
        attributes: {},
      },
    ];

    // Exact boundary inclusive
    expect(
      applyProductFilters(minimalProducts, {
        ...DEFAULT_FILTERS,
        minPrice: 50,
        maxPrice: 50,
        minRating: 4.5,
      })
    ).toHaveLength(1);

    // Missing createdAt / popularity / originalPrice should not throw when sorting
    expect(sortProducts(minimalProducts, 'newest')).toHaveLength(1);
    expect(sortProducts(minimalProducts, 'popularity')).toHaveLength(1);
    expect(sortProducts(minimalProducts, 'discount_desc')).toHaveLength(1);

    // Empty results
    expect(
      applyProductFilters(products, {
        ...DEFAULT_FILTERS,
        minPrice: 999999,
      })
    ).toEqual([]);
  });

  it('computes context-aware facet counts', () => {
    const facets = computeFacetCounts(products, {
      ...DEFAULT_FILTERS,
      categories: ['Electronics'],
    });

    // Category facet ignores category filter so sibling categories remain non-zero
    expect(facets.categories.Fashion).toBeGreaterThan(0);
    expect(facets.categories.Electronics).toBeGreaterThan(0);

    // Brand facet respects category filter (Electronics brands have >0, Fashion-only brands have 0)
    const aero = facets.brands.find((b) => b.brand === 'AeroSound');
    const urban = facets.brands.find((b) => b.brand === 'UrbanWeave');
    expect(aero?.count).toBeGreaterThan(0);
    expect(urban?.count).toBe(0);
  });

  it('supports all sorting strategies', () => {
    const asc = sortProducts(products, 'price_asc');
    expect(asc[0].price).toBeLessThanOrEqual(asc[asc.length - 1].price);

    const desc = sortProducts(products, 'price_desc');
    expect(desc[0].price).toBeGreaterThanOrEqual(desc[desc.length - 1].price);

    const topRated = sortProducts(products, 'rating_desc');
    expect(topRated[0].rating).toBeGreaterThanOrEqual(
      topRated[topRated.length - 1].rating
    );

    const newest = sortProducts(products, 'newest');
    expect(Date.parse(newest[0].createdAt ?? '')).toBeGreaterThanOrEqual(
      Date.parse(newest[newest.length - 1].createdAt ?? '')
    );

    const popular = sortProducts(products, 'popularity');
    expect(popular[0].popularity ?? 0).toBeGreaterThanOrEqual(
      popular[popular.length - 1].popularity ?? 0
    );

    const discounted = sortProducts(products, 'discount_desc');
    expect(discounted[0].originalPrice).toBeDefined();
  });

  it('generates and removes applied filter chips cleanly', () => {
    const state = {
      ...DEFAULT_FILTERS,
      categories: ['Electronics'],
      brands: ['AeroSound'],
      inStockOnly: true,
    };
    const chips = getAppliedFilterChips(state);
    expect(chips).toHaveLength(3);

    const afterRemove = removeFilterChip(state, chips[0]);
    expect(afterRemove.categories).toEqual([]);
    expect(afterRemove.brands).toEqual(['AeroSound']);
  });

  it('computes brand counts and price bounds from catalog', () => {
    const brands = getBrandCounts(products);
    const totalFromBrands = brands.reduce((sum, b) => sum + b.count, 0);
    expect(totalFromBrands).toBe(products.length);

    const bounds = getPriceBounds(products);
    expect(bounds.min).toBeGreaterThan(0);
    expect(bounds.max).toBeGreaterThan(bounds.min);
  });
});

describe('Performance benchmarks (5,000 and 10,000 products)', () => {
  const dataset5k = generateSyntheticCatalog(5000);
  const dataset10k = generateSyntheticCatalog(10000);

  const complexFilters = {
    ...DEFAULT_FILTERS,
    categories: ['Electronics', 'Home'],
    brands: ['AeroSound', 'Lumina', 'NordicGlow'],
    minPrice: 30,
    maxPrice: 300,
    minRating: 4.0,
    inStockOnly: true,
  };

  it('filters, computes facets, and sorts 5,000 products within 100ms (P95 < 150ms)', () => {
    const durations: number[] = [];
    for (let run = 0; run < 20; run++) {
      const start = performance.now();
      const filtered = applyProductFilters(dataset5k, complexFilters, 'Product');
      computeFacetCounts(dataset5k, complexFilters, 'Product');
      sortProducts(filtered, 'price_asc');
      durations.push(performance.now() - start);
    }

    durations.sort((a, b) => a - b);
    const median = durations[Math.floor(durations.length / 2)];
    const p95 = durations[Math.floor(durations.length * 0.95)];

    expect(median).toBeLessThan(100);
    expect(p95).toBeLessThan(150);
  });

  it('completes 10,000-product stress test within 250ms', () => {
    const start = performance.now();
    const filtered = applyProductFilters(dataset10k, complexFilters, 'Product');
    computeFacetCounts(dataset10k, complexFilters, 'Product');
    sortProducts(filtered, 'popularity');
    const elapsed = performance.now() - start;

    expect(filtered.length).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(250);
  });
});
