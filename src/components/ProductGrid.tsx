import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Product } from '../types/product';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  listRef?: React.RefObject<FlatList<Product> | null>;
  products: Product[];
  onProductPress: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  wishlistedIds?: Set<string>;
  onToggleWishlist?: (productId: string) => void;
  ListHeaderComponent?: React.ReactElement;
}

export function ProductGrid({
  listRef,
  products,
  onProductPress,
  onAddToCart,
  wishlistedIds,
  onToggleWishlist,
  ListHeaderComponent,
}: ProductGridProps) {
  return (
    <FlatList
      ref={listRef}
      data={products}
      numColumns={2}
      keyExtractor={(item) => item.id}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      initialNumToRender={6}
      maxToRenderPerBatch={8}
      windowSize={5}
      removeClippedSubviews
      ListHeaderComponent={ListHeaderComponent}
      renderItem={({ item }) => (
        <View style={styles.cardWrapper}>
          <ProductCard
            product={item}
            onPress={onProductPress}
            onAddToCart={onAddToCart}
            isWishlisted={wishlistedIds?.has(item.id) ?? false}
            onToggleWishlist={onToggleWishlist}
          />
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No products found</Text>
          <Text style={styles.emptySubtitle}>
            Try adjusting your search or clearing active filters.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 112,
  },
  row: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  cardWrapper: {
    flex: 1,
    maxWidth: '50%',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl * 2,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
