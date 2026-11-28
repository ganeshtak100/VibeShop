import { products } from '../data/products';
import {
  calculateCartItemCount,
  calculateCartTotal,
  calculateDiscountPercentage,
  formatPrice,
  searchProducts,
} from '../utils/format';

describe('Utility functions', () => {
  it('formats prices with two decimal places', () => {
    expect(formatPrice(19)).toBe('$19.00');
    expect(formatPrice(49.99)).toBe('$49.99');
  });

  it('calculates discount percentage when originalPrice is higher', () => {
    expect(calculateDiscountPercentage(75, 100)).toBe(25);
    expect(calculateDiscountPercentage(100, 100)).toBeNull();
    expect(calculateDiscountPercentage(100)).toBeNull();
  });

  it('calculates cart totals and item counts', () => {
    const cartItems = [
      { product: products[0], quantity: 2 },
      { product: products[1], quantity: 1 },
    ];
    const expectedTotal = products[0].price * 2 + products[1].price;
    expect(calculateCartTotal(cartItems)).toBeCloseTo(expectedTotal, 2);
    expect(calculateCartItemCount(cartItems)).toBe(3);
  });

  it('searches products by query and category', () => {
    const electronics = searchProducts(products, '', 'Electronics');
    expect(electronics.length).toBeGreaterThan(0);
    expect(electronics.every((p) => p.category === 'Electronics')).toBe(true);

    const queryMatches = searchProducts(products, 'headphones', 'All');
    expect(queryMatches.length).toBeGreaterThan(0);
    expect(
      queryMatches.some((p) => p.name.toLowerCase().includes('headphones'))
    ).toBe(true);
  });
});
