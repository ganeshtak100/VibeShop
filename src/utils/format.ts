import { CartItem, Product } from '../types/product';

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function calculateDiscountPercentage(
  price: number,
  originalPrice?: number
): number | null {
  if (!originalPrice || originalPrice <= price) {
    return null;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
}

export function calculateCartItemCount(items: CartItem[]): number {
  return items.reduce((count, item) => count + item.quantity, 0);
}

export function searchProducts(
  productList: Product[],
  query: string,
  category: string = 'All'
): Product[] {
  const normalizedQuery = query.trim().toLowerCase();

  return productList.filter((product) => {
    const matchesCategory =
      category === 'All' || product.category === category;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.brand.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery)
    );
  });
}
