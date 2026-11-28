import React, { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Product } from "../types/product";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";
import { calculateDiscountPercentage, formatPrice } from "../utils/format";

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
}

export function ProductCard({
  product,
  onPress,
  onAddToCart,
  isWishlisted = false,
  onToggleWishlist,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const [localWishlisted, setLocalWishlisted] = useState(isWishlisted);

  const liked = onToggleWishlist ? isWishlisted : localWishlisted;
  const discountPercent = calculateDiscountPercentage(
    product.price,
    product.originalPrice,
  );

  const handleWishlistPress = () => {
    if (onToggleWishlist) {
      onToggleWishlist(product.id);
    } else {
      setLocalWishlisted((prev) => !prev);
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(product)}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatPrice(product.price)}`}
    >
      <View style={styles.imageContainer}>
        {imageError ? (
          <View style={styles.imageFallback}>
            <Text style={styles.fallbackText}>No Image</Text>
          </View>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        )}

        {discountPercent !== null && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discountPercent}%</Text>
          </View>
        )}

        <Pressable
          style={styles.wishlistButton}
          onPress={handleWishlistPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={
            liked ? "Remove from wishlist" : "Add to wishlist"
          }
        >
          <Text style={[styles.heartIcon, liked && styles.heartIconActive]}>
            {liked ? "♥" : "♡"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={styles.brand} numberOfLines={1}>
            {product.brand}
          </Text>
          <View style={styles.ratingRow}>
            <Text style={styles.star}>★</Text>
            <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
          </View>
        </View>

        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.bottomRow}>
          <View style={styles.priceColumn}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {product.originalPrice !== undefined &&
              product.originalPrice > product.price && (
                <Text style={styles.originalPrice}>
                  {formatPrice(product.originalPrice)}
                </Text>
              )}
          </View>

          <Pressable
            style={[
              styles.addButton,
              !product.inStock && styles.addButtonDisabled,
            ]}
            onPress={() => onAddToCart?.(product)}
            disabled={!product.inStock || !onAddToCart}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={
              product.inStock
                ? `Add ${product.name} to cart`
                : `${product.name} is out of stock`
            }
          >
            <Text style={styles.addButtonText}>
              {product.inStock ? "+" : "—"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.94,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: colors.surfaceMuted,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
  },
  fallbackText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  discountBadge: {
    position: "absolute",
    top: spacing.sm + 2,
    left: spacing.sm + 2,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 10,
  },
  discountText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.white,
  },
  wishlistButton: {
    position: "absolute",
    top: spacing.sm + 2,
    right: spacing.sm + 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  heartIcon: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  heartIconActive: {
    color: colors.accent,
  },
  content: {
    padding: spacing.md,
    gap: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    flex: 1,
    marginRight: spacing.xs,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  star: {
    fontSize: 11,
    color: colors.warning,
  },
  rating: {
    ...typography.captionBold,
    color: colors.textPrimary,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    minHeight: 40,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 2,
  },
  priceColumn: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.xs + 2,
    flexWrap: "wrap",
    flex: 1,
  },
  price: {
    ...typography.price,
    color: colors.textPrimary,
  },
  originalPrice: {
    ...typography.caption,
    color: colors.textMuted,
    textDecorationLine: "line-through",
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonDisabled: {
    backgroundColor: colors.textMuted,
    opacity: 0.6,
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.white,
    lineHeight: 20,
  },
});
