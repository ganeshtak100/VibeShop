import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProductDetailsScreenProps } from '../navigation/types';
import { products } from '../data/products';
import { useCart } from '../hooks/useCart';
import { formatPrice } from '../utils/format';
import { colors } from '../theme/colors';
import { borderRadius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export function ProductDetailsScreen({
  route,
  navigation,
}: ProductDetailsScreenProps) {
  const { productId } = route.params;
  const product = products.find((item) => item.id === productId);
  const { addToCart } = useCart();
  const [imageError, setImageError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) {
    return (
      <View style={styles.missingContainer}>
        <Text style={styles.missingTitle}>Product not found</Text>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleAddToCart = () => {
    addToCart(product);
    setAddedFeedback(true);
  };

  const attributeEntries = Object.entries(product.attributes);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.imageContainer}>
          {imageError ? (
            <View style={styles.imageFallback}>
              <Text style={styles.fallbackText}>Image unavailable</Text>
            </View>
          ) : (
            <Image
              source={{ uri: product.image }}
              style={styles.image}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          )}
        </View>

        <View style={styles.detailsContainer}>
          <View style={styles.metaRow}>
            <Text style={styles.brand}>{product.brand}</Text>
            <View
              style={[
                styles.stockBadge,
                product.inStock ? styles.inStockBadge : styles.outOfStockBadge,
              ]}
            >
              <Text
                style={[
                  styles.stockText,
                  product.inStock ? styles.inStockText : styles.outOfStockText,
                ]}
              >
                {product.inStock
                  ? `In Stock (${product.stockQuantity} available)`
                  : 'Out of Stock'}
              </Text>
            </View>
          </View>

          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.ratingRow}>
            <Text style={styles.star}>★</Text>
            <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
            <Text style={styles.reviewCount}>
              ({product.reviewCount} reviews)
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {product.originalPrice !== undefined &&
              product.originalPrice > product.price && (
                <Text style={styles.originalPrice}>
                  {formatPrice(product.originalPrice)}
                </Text>
              )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {attributeEntries.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Specifications</Text>
              <View style={styles.attributesCard}>
                {attributeEntries.map(([key, value]) => (
                  <View key={key} style={styles.attributeRow}>
                    <Text style={styles.attributeKey}>{key}</Text>
                    <Text style={styles.attributeValue}>{value}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[
            styles.addToCartButton,
            !product.inStock && styles.addToCartDisabled,
          ]}
          onPress={handleAddToCart}
          disabled={!product.inStock}
          accessibilityRole="button"
          accessibilityLabel={
            product.inStock ? 'Add to Cart' : 'Out of Stock'
          }
        >
          <Text style={styles.addToCartText}>
            {!product.inStock
              ? 'Out of Stock'
              : addedFeedback
                ? 'Added to Cart — Add Another'
                : 'Add to Cart'}
          </Text>
        </Pressable>

        {addedFeedback && (
          <Pressable
            style={styles.viewCartButton}
            onPress={() => navigation.navigate('Cart')}
            accessibilityRole="button"
          >
            <Text style={styles.viewCartText}>View Cart</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1.1,
    backgroundColor: colors.surfaceMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    ...typography.body,
    color: colors.textMuted,
  },
  detailsContainer: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    ...typography.captionBold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  stockBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  inStockBadge: {
    backgroundColor: colors.successLight,
  },
  outOfStockBadge: {
    backgroundColor: colors.dangerLight,
  },
  stockText: {
    ...typography.captionBold,
  },
  inStockText: {
    color: colors.success,
  },
  outOfStockText: {
    color: colors.danger,
  },
  name: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  star: {
    fontSize: 15,
    color: colors.warning,
  },
  rating: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  reviewCount: {
    ...typography.body,
    color: colors.textSecondary,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  price: {
    ...typography.priceLarge,
    color: colors.textPrimary,
  },
  originalPrice: {
    ...typography.h3,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  section: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
  },
  attributesCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  attributeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  attributeKey: {
    ...typography.body,
    color: colors.textSecondary,
  },
  attributeValue: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addToCartButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToCartDisabled: {
    backgroundColor: colors.textMuted,
  },
  addToCartText: {
    ...typography.h3,
    color: colors.white,
  },
  viewCartButton: {
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewCartText: {
    ...typography.h3,
    color: colors.accent,
  },
  missingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  missingTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  backButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },
});
