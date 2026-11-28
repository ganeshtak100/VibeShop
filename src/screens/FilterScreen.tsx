import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilterScreenProps } from '../navigation/types';
import { products } from '../data/products';
import { categories } from '../data/categories';
import { useProductFilters } from '../hooks/useProductFilters';
import {
  DEFAULT_FILTERS,
  ProductFilterState,
  applyProductFilters,
  countActiveFilters,
  getBrandCounts,
  getPriceBounds,
} from '../utils/productFilters';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

const RATING_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Any', value: null },
  { label: '4.5+ ★', value: 4.5 },
  { label: '4.7+ ★', value: 4.7 },
  { label: '4.8+ ★', value: 4.8 },
];

const PRICE_PRESETS: {
  label: string;
  min: number | null;
  max: number | null;
}[] = [
  { label: 'Under $50', min: null, max: 50 },
  { label: '$50 - $100', min: 50, max: 100 },
  { label: '$100+', min: 100, max: null },
];

export function FilterScreen({ navigation }: FilterScreenProps) {
  const { filters, setFilters } = useProductFilters();
  const [draft, setDraft] = useState<ProductFilterState>(filters);
  const [viewMode, setViewMode] = useState<'main' | 'brand'>('main');
  const [brandQuery, setBrandQuery] = useState('');

  const priceBounds = useMemo(() => getPriceBounds(products), []);
  const allBrands = useMemo(() => getBrandCounts(products), []);

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return allBrands;
    return allBrands.filter((item) => item.brand.toLowerCase().includes(q));
  }, [allBrands, brandQuery]);

  const matchingCount = useMemo(
    () => applyProductFilters(products, draft).length,
    [draft]
  );

  const activeCount = useMemo(() => countActiveFilters(draft), [draft]);

  const [minText, setMinText] = useState(
    filters.minPrice !== null ? String(filters.minPrice) : ''
  );
  const [maxText, setMaxText] = useState(
    filters.maxPrice !== null ? String(filters.maxPrice) : ''
  );

  const handleMinPriceChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setMinText(cleaned);
    setDraft((prev) => ({
      ...prev,
      minPrice: cleaned ? Number(cleaned) : null,
    }));
  };

  const handleMaxPriceChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setMaxText(cleaned);
    setDraft((prev) => ({
      ...prev,
      maxPrice: cleaned ? Number(cleaned) : null,
    }));
  };

  const handleApplyPreset = (min: number | null, max: number | null) => {
    setMinText(min !== null ? String(min) : '');
    setMaxText(max !== null ? String(max) : '');
    setDraft((prev) => ({ ...prev, minPrice: min, maxPrice: max }));
  };

  const handleToggleBrand = (brand: string) => {
    setDraft((prev) => {
      const exists = prev.brands.includes(brand);
      return {
        ...prev,
        brands: exists
          ? prev.brands.filter((b) => b !== brand)
          : [...prev.brands, brand],
      };
    });
  };

  const handleClearAll = () => {
    setDraft(DEFAULT_FILTERS);
    setMinText('');
    setMaxText('');
  };

  const handleApply = () => {
    setFilters(draft);
    navigation.goBack();
  };

  if (viewMode === 'brand') {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Pressable
            onPress={() => setViewMode('main')}
            style={styles.headerIconBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Back to filters"
          >
            <Text style={styles.headerIconText}>←</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Brand</Text>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.headerIconBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close filters"
          >
            <Text style={styles.headerIconText}>✕</Text>
          </Pressable>
        </View>

        <View style={styles.brandSearchWrapper}>
          <TextInput
            style={styles.brandSearchInput}
            value={brandQuery}
            onChangeText={setBrandQuery}
            placeholder="Search brands..."
            placeholderTextColor={colors.textMuted}
            autoCorrect={false}
          />
        </View>

        <FlatList
          data={filteredBrands}
          keyExtractor={(item) => item.brand}
          contentContainerStyle={styles.brandListContent}
          renderItem={({ item }) => {
            const checked = draft.brands.includes(item.brand);
            return (
              <Pressable
                style={styles.brandRow}
                onPress={() => handleToggleBrand(item.brand)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
              >
                <View style={styles.brandLeft}>
                  <View style={styles.brandAvatar}>
                    <Text style={styles.brandAvatarText}>
                      {item.brand.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.brandName}>{item.brand}</Text>
                </View>

                <View style={styles.brandRight}>
                  <Text style={styles.brandCount}>{item.count}</Text>
                  <View
                    style={[styles.checkbox, checked && styles.checkboxChecked]}
                  >
                    {checked && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                </View>
              </Pressable>
            );
          }}
        />

        <View style={styles.footer}>
          <Pressable
            style={styles.clearBtn}
            onPress={() => setDraft((prev) => ({ ...prev, brands: [] }))}
            accessibilityRole="button"
          >
            <Text style={styles.clearBtnText}>
              Clear filter{draft.brands.length > 0 ? ` (${draft.brands.length})` : ''}
            </Text>
          </Pressable>
          <Pressable
            style={styles.showBtn}
            onPress={() => setViewMode('main')}
            accessibilityRole="button"
          >
            <Text style={styles.showBtnText}>Show {matchingCount}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Filter</Text>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerIconBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close filters"
        >
          <Text style={styles.headerIconText}>✕</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Category */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Category</Text>
            <Text style={styles.cardValue}>{draft.category}</Text>
          </View>
          <View style={styles.chipWrap}>
            {categories.map((cat) => {
              const selected = draft.category === cat.name;
              return (
                <Pressable
                  key={cat.id}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() =>
                    setDraft((prev) => ({ ...prev, category: cat.name }))
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Brand Drill-down */}
        <Pressable
          style={styles.navCard}
          onPress={() => setViewMode('brand')}
          accessibilityRole="button"
        >
          <Text style={styles.cardTitle}>Brand</Text>
          <View style={styles.navCardRight}>
            <Text style={styles.cardValue}>
              {draft.brands.length === 0
                ? 'All'
                : `${draft.brands.length} selected`}
            </Text>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Pressable>

        {/* Price Range */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Price</Text>
            <Text style={styles.cardSubtle}>
              ${priceBounds.min} – ${priceBounds.max}
            </Text>
          </View>

          <View style={styles.priceInputRow}>
            <View style={styles.priceInputBox}>
              <Text style={styles.currencyPrefix}>$</Text>
              <TextInput
                style={styles.priceInput}
                value={minText}
                onChangeText={handleMinPriceChange}
                placeholder={String(priceBounds.min)}
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
              />
            </View>
            <Text style={styles.priceDash}>–</Text>
            <View style={styles.priceInputBox}>
              <Text style={styles.currencyPrefix}>$</Text>
              <TextInput
                style={styles.priceInput}
                value={maxText}
                onChangeText={handleMaxPriceChange}
                placeholder={String(priceBounds.max)}
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.chipWrap}>
            {PRICE_PRESETS.map((preset) => {
              const active =
                draft.minPrice === preset.min && draft.maxPrice === preset.max;
              return (
                <Pressable
                  key={preset.label}
                  style={[styles.chip, active && styles.chipSelected]}
                  onPress={() => handleApplyPreset(preset.min, preset.max)}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextSelected]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Rating */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Rating</Text>
          <View style={styles.chipWrap}>
            {RATING_OPTIONS.map((opt) => {
              const selected = draft.minRating === opt.value;
              return (
                <Pressable
                  key={opt.label}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() =>
                    setDraft((prev) => ({ ...prev, minRating: opt.value }))
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Sale & Availability */}
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.cardTitle}>On Sale</Text>
              <Text style={styles.cardSubtle}>
                Only show discounted products
              </Text>
            </View>
            <Switch
              value={draft.onSaleOnly}
              onValueChange={(val) =>
                setDraft((prev) => ({ ...prev, onSaleOnly: val }))
              }
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.white}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <View>
              <Text style={styles.cardTitle}>In Stock Only</Text>
              <Text style={styles.cardSubtle}>Hide out-of-stock items</Text>
            </View>
            <Switch
              value={draft.inStockOnly}
              onValueChange={(val) =>
                setDraft((prev) => ({ ...prev, inStockOnly: val }))
              }
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.white}
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={styles.clearBtn}
          onPress={handleClearAll}
          accessibilityRole="button"
        >
          <Text style={styles.clearBtnText}>
            Clear all{activeCount > 0 ? ` (${activeCount})` : ''}
          </Text>
        </Pressable>
        <Pressable
          style={styles.showBtn}
          onPress={handleApply}
          accessibilityRole="button"
        >
          <Text style={styles.showBtnText}>Show {matchingCount}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerSpacer: {
    width: 32,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  headerIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerIconText: {
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
  },
  navCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  chevron: {
    fontSize: 20,
    color: colors.textMuted,
    lineHeight: 22,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  cardValue: {
    ...typography.body,
    color: colors.textSecondary,
  },
  cardSubtle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: 999,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.white,
  },
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  priceInputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  currencyPrefix: {
    ...typography.bodyMedium,
    color: colors.textMuted,
    marginRight: spacing.xs,
  },
  priceInput: {
    flex: 1,
    ...typography.bodyMedium,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  priceDash: {
    ...typography.body,
    color: colors.textMuted,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  brandSearchWrapper: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  brandSearchInput: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 44,
    ...typography.body,
    color: colors.textPrimary,
  },
  brandListContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  brandAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandAvatarText: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  brandName: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  brandRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  brandCount: {
    ...typography.caption,
    color: colors.textMuted,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    fontSize: 12,
    color: colors.white,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  clearBtn: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  showBtn: {
    flex: 1.3,
    height: 48,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  showBtnText: {
    ...typography.h3,
    color: colors.white,
  },
});
