import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, FlatList } from 'react-native';
import { products } from '../data/products';
import { categories } from '../data/categories';
import { Product } from '../types/product';
import { BottomTabKey } from '../components/BottomTabBar';
import { useCart } from './useCart';
import { useProductFilters } from './useProductFilters';
import { useDebouncedValue } from './useDebouncedValue';
import {
  SORT_OPTIONS,
  applyProductFilters,
  sortProducts,
} from '../utils/productFilters';

export function useHomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [activeTab, setActiveTab] = useState<BottomTabKey>('Home');
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(
    () => new Set(['prod-01', 'prod-12'])
  );

  const listRef = useRef<FlatList<Product>>(null);

  const { totalItems, addToCart } = useCart();
  const {
    filters,
    sortBy,
    activeFilterCount,
    appliedChips,
    toggleCategory,
    setSortBy,
    removeChip,
    resetAll,
  } = useProductFilters();

  const homeCategories = useMemo(
    () => categories.filter((c) => c.name !== 'All'),
    []
  );

  const visibleProducts = useMemo(() => {
    const filtered = applyProductFilters(
      products,
      filters,
      debouncedSearchQuery
    );
    const sorted = sortProducts(filtered, sortBy);
    if (activeTab === 'Wishlist') {
      return sorted.filter((item) => wishlistedIds.has(item.id));
    }
    return sorted;
  }, [filters, debouncedSearchQuery, sortBy, activeTab, wishlistedIds]);

  // Reset scroll offset when filters, search, sort, or tab change to prevent invalid scroll positions
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [filters, debouncedSearchQuery, sortBy, activeTab]);

  const activeSortLabel = useMemo(
    () => SORT_OPTIONS.find((opt) => opt.key === sortBy)?.label ?? 'Sort',
    [sortBy]
  );

  const handleToggleWishlist = useCallback((productId: string) => {
    setWishlistedIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setSearchQuery('');
    resetAll();
    setActiveTab('Home');
  }, [resetAll]);

  const handleSelectTab = useCallback((tab: BottomTabKey) => {
    if (tab === 'Profile') {
      Alert.alert('Profile', 'Account profile will be available soon.');
      return;
    }
    setActiveTab(tab);
  }, []);

  return {
    listRef,
    searchQuery,
    setSearchQuery,
    activeTab,
    sortModalVisible,
    setSortModalVisible,
    wishlistedIds,
    totalItems,
    addToCart,
    filters,
    sortBy,
    activeFilterCount,
    appliedChips,
    activeSortLabel,
    homeCategories,
    visibleProducts,
    toggleCategory,
    setSortBy,
    removeChip,
    handleToggleWishlist,
    handleClearAll,
    handleSelectTab,
  };
}
