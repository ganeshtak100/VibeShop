import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HomeScreenProps } from '../navigation/types';
import { products } from '../data/products';
import { categories } from '../data/categories';
import { SearchBar } from '../components/SearchBar';
import { PromoBanner } from '../components/PromoBanner';
import { CategoryList } from '../components/CategoryList';
import { ProductGrid } from '../components/ProductGrid';
import { BottomTabBar, BottomTabKey } from '../components/BottomTabBar';
import { SortModal } from '../components/SortModal';
import { useCart } from '../hooks/useCart';
import { useProductFilters } from '../hooks/useProductFilters';
import {
  SORT_OPTIONS,
  applyProductFilters,
  sortProducts,
} from '../utils/productFilters';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { Product } from '../types/product';

export function HomeScreen({ navigation }: HomeScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<BottomTabKey>('Home');
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(
    () => new Set(['prod-01', 'prod-12'])
  );

  const { totalItems, addToCart } = useCart();
  const {
    filters,
    sortBy,
    activeFilterCount,
    setCategory,
    setSortBy,
    resetFilters,
  } = useProductFilters();

  const homeCategories = useMemo(
    () => categories.filter((c) => c.name !== 'All'),
    []
  );

  const visibleProducts = useMemo(() => {
    const filtered = applyProductFilters(products, filters, searchQuery);
    const sorted = sortProducts(filtered, sortBy);
    if (activeTab === 'Wishlist') {
      return sorted.filter((item) => wishlistedIds.has(item.id));
    }
    return sorted;
  }, [filters, searchQuery, sortBy, activeTab, wishlistedIds]);

  const activeSortLabel = useMemo(
    () => SORT_OPTIONS.find((opt) => opt.key === sortBy)?.label ?? 'Sort',
    [sortBy]
  );

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetails', { productId: product.id });
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistedIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const handleSeeAll = () => {
    setSearchQuery('');
    resetFilters();
    setSortBy('featured');
    setActiveTab('Home');
  };

  const handleSelectTab = (tab: BottomTabKey) => {
    if (tab === 'Profile') {
      Alert.alert('Profile', 'Account profile will be available soon.');
      return;
    }
    setActiveTab(tab);
  };

  const renderHeader = () => (
    <View style={styles.sectionsContainer}>
      <View style={styles.searchWrapper}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFilterPress={() => navigation.navigate('Filter')}
          activeFilterCount={activeFilterCount}
        />
      </View>

      <PromoBanner onPressShopNow={handleSeeAll} />

      <View style={styles.sectionBlock}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
          {filters.category !== 'All' && (
            <Pressable onPress={() => setCategory('All')}>
              <Text style={styles.seeAllText}>Reset</Text>
            </Pressable>
          )}
        </View>
        <CategoryList
          categories={homeCategories}
          selectedCategory={filters.category}
          onSelectCategory={setCategory}
        />
      </View>

      <View style={styles.sectionHeader}>
        <View style={styles.trendingLeft}>
          <Text style={styles.sectionTitle}>
            {activeTab === 'Wishlist' ? 'Your Wishlist' : 'Trending Now'}
          </Text>
          <Text style={styles.countText}>({visibleProducts.length})</Text>
        </View>

        <View style={styles.trendingActions}>
          <Pressable
            style={[
              styles.sortPill,
              sortBy !== 'featured' && styles.sortPillActive,
            ]}
            onPress={() => setSortModalVisible(true)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Sort products"
          >
            <Text
              style={[
                styles.sortPillText,
                sortBy !== 'featured' && styles.sortPillTextActive,
              ]}
            >
              ⇅ {sortBy === 'featured' ? 'Sort' : activeSortLabel}
            </Text>
          </Pressable>

          {(activeFilterCount > 0 || searchQuery.length > 0) && (
            <Pressable onPress={handleSeeAll} hitSlop={8}>
              <Text style={styles.seeAllText}>Clear</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <View style={styles.logoMark}>
            <View style={styles.logoBagHandle} />
            <View style={styles.logoBagBody} />
          </View>
          <View>
            <Text style={styles.brandName}>VibeShop</Text>
            <Text style={styles.brandSubtitle}>Discover your style</Text>
          </View>
        </View>

        <Pressable
          style={styles.bagButton}
          onPress={() => navigation.navigate('Cart')}
          accessibilityRole="button"
          accessibilityLabel={`Shopping bag with ${totalItems} items`}
        >
          <View style={styles.bagIcon}>
            <View style={styles.bagHandle} />
            <View style={styles.bagBody} />
          </View>
          {totalItems > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{totalItems}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <ProductGrid
        products={visibleProducts}
        onProductPress={handleProductPress}
        onAddToCart={addToCart}
        wishlistedIds={wishlistedIds}
        onToggleWishlist={handleToggleWishlist}
        ListHeaderComponent={renderHeader()}
      />

      <BottomTabBar activeTab={activeTab} onSelectTab={handleSelectTab} />

      <SortModal
        visible={sortModalVisible}
        selectedSort={sortBy}
        onSelectSort={setSortBy}
        onClose={() => setSortModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logoMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  logoBagHandle: {
    width: 10,
    height: 5,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: colors.white,
    marginBottom: -1,
  },
  logoBagBody: {
    width: 16,
    height: 12,
    borderRadius: 3,
    backgroundColor: colors.white,
  },
  brandName: {
    ...typography.brand,
    color: colors.textPrimary,
  },
  brandSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  bagButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  bagIcon: {
    alignItems: 'center',
  },
  bagHandle: {
    width: 10,
    height: 5,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderWidth: 1.8,
    borderBottomWidth: 0,
    borderColor: colors.textPrimary,
    marginBottom: -1,
  },
  bagBody: {
    width: 16,
    height: 12,
    borderRadius: 3,
    borderWidth: 1.8,
    borderColor: colors.textPrimary,
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: colors.background,
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.white,
  },
  sectionsContainer: {
    gap: spacing.xl,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  searchWrapper: {
    paddingHorizontal: spacing.lg,
  },
  sectionBlock: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  trendingLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs + 2,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  countText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  trendingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  sortPill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  sortPillActive: {
    backgroundColor: colors.surfaceWarm,
    borderColor: colors.accent,
  },
  sortPillText: {
    ...typography.captionBold,
    color: colors.textPrimary,
  },
  sortPillTextActive: {
    color: colors.accent,
  },
  seeAllText: {
    ...typography.captionBold,
    color: colors.accent,
  },
});
