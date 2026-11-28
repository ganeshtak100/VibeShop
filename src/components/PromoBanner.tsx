import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface PromoBannerProps {
  onPressShopNow: () => void;
}

export function PromoBanner({ onPressShopNow }: PromoBannerProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <View style={styles.banner}>
      <View style={styles.decorCircleLarge} />
      <View style={styles.decorCircleSmall} />

      <View style={styles.leftContent}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>Limited Time</Text>
        </View>

        <Text style={styles.title}>Season&apos;s Biggest Sale</Text>
        <Text style={styles.subtitle}>
          Discover your favourites at irresistible prices.
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.ctaButtonPressed,
          ]}
          onPress={onPressShopNow}
          accessibilityRole="button"
        >
          <Text style={styles.ctaText}>Shop Now</Text>
        </Pressable>
      </View>

      <View style={styles.visualWrapper}>
        {imageError ? (
          <View style={styles.visualFallback}>
            <Text style={styles.visualFallbackText}>30% OFF</Text>
          </View>
        ) : (
          <Image
            source={{
              uri: 'https://picsum.photos/seed/vibeshop-promo/320/360',
            }}
            style={styles.visualImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: spacing.lg,
    borderRadius: 22,
    backgroundColor: colors.primary,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
    minHeight: 162,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 4,
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(242, 106, 56, 0.22)',
    right: -35,
    top: -45,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    left: -25,
    bottom: -30,
  },
  leftContent: {
    flex: 1,
    paddingRight: spacing.md,
    gap: spacing.xs + 2,
    zIndex: 1,
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    ...typography.h2,
    fontSize: 19,
    color: colors.white,
    lineHeight: 24,
  },
  subtitle: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.78)',
    lineHeight: 17,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  ctaButtonPressed: {
    backgroundColor: colors.accentDark,
  },
  ctaText: {
    ...typography.captionBold,
    color: colors.white,
  },
  visualWrapper: {
    width: 106,
    height: 128,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  visualImage: {
    width: '100%',
    height: '100%',
  },
  visualFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  visualFallbackText: {
    ...typography.h3,
    color: colors.white,
  },
});
