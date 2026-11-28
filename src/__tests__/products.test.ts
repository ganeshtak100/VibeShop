import { products } from '../data/products';
import { categories } from '../data/categories';

describe('Product mock dataset', () => {
  it('contains at least 20 products', () => {
    expect(products.length).toBeGreaterThanOrEqual(20);
  });

  it('has unique product IDs and required fields', () => {
    const ids = new Set<string>();
    for (const product of products) {
      expect(product.id).toBeTruthy();
      expect(ids.has(product.id)).toBe(false);
      ids.add(product.id);

      expect(product.name.length).toBeGreaterThan(0);
      expect(product.description.length).toBeGreaterThan(0);
      expect(product.price).toBeGreaterThan(0);
      expect(product.brand.length).toBeGreaterThan(0);
      expect(product.rating).toBeGreaterThanOrEqual(0);
      expect(product.rating).toBeLessThanOrEqual(5);
      expect(product.reviewCount).toBeGreaterThanOrEqual(0);
      expect(typeof product.inStock).toBe('boolean');
      expect(product.stockQuantity).toBeGreaterThanOrEqual(0);
      expect(product.image).toMatch(/^https?:\/\//);
      expect(Object.keys(product.attributes).length).toBeGreaterThan(0);
    }
  });

  it('includes products across multiple categories and stock states', () => {
    const productCategories = new Set(products.map((p) => p.category));
    expect(productCategories.size).toBeGreaterThanOrEqual(4);
    expect(categories.some((c) => c.name === 'All')).toBe(true);

    const hasInStock = products.some((p) => p.inStock);
    const hasOutOfStock = products.some((p) => !p.inStock);
    expect(hasInStock).toBe(true);
    expect(hasOutOfStock).toBe(true);
  });
});
