import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppliedFilterChip,
  DEFAULT_FILTERS,
  ProductFilterState,
  SortOption,
  countActiveFilters,
  getAppliedFilterChips,
  removeFilterChip,
} from '../utils/productFilters';

const STORAGE_KEY = 'vibeshop:filter_preferences_v1';

interface PersistedPreferences {
  filters: ProductFilterState;
  sortBy: SortOption;
}

interface ProductFiltersContextValue {
  filters: ProductFilterState;
  sortBy: SortOption;
  isHydrated: boolean;
  activeFilterCount: number;
  appliedChips: AppliedFilterChip[];
  setFilters: React.Dispatch<React.SetStateAction<ProductFilterState>>;
  toggleCategory: (category: string) => void;
  setSortBy: (sort: SortOption) => void;
  removeChip: (chip: AppliedFilterChip) => void;
  resetFilters: () => void;
  resetAll: () => void;
}

const ProductFiltersContext = createContext<
  ProductFiltersContextValue | undefined
>(undefined);

export function ProductFiltersProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [filters, setFilters] = useState<ProductFilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isHydrated, setIsHydrated] = useState(false);

  // Restore persisted filter & sort preferences on mount
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistedPreferences>;
        if (parsed.filters) {
          setFilters({ ...DEFAULT_FILTERS, ...parsed.filters });
        }
        if (parsed.sortBy) {
          setSortBy(parsed.sortBy);
        }
      })
      .catch(() => {
        // Ignore storage read errors in non-persistent environments
      })
      .finally(() => {
        if (active) setIsHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Persist changes whenever filters or sortBy update after hydration
  useEffect(() => {
    if (!isHydrated) return;
    const payload: PersistedPreferences = { filters, sortBy };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {
      // Ignore storage write errors
    });
  }, [filters, sortBy, isHydrated]);

  const toggleCategory = useCallback((category: string) => {
    if (category === 'All') {
      setFilters((prev) => ({ ...prev, categories: [] }));
      return;
    }
    setFilters((prev) => {
      const exists = prev.categories.includes(category);
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== category)
          : [...prev.categories, category],
      };
    });
  }, []);

  const removeChip = useCallback((chip: AppliedFilterChip) => {
    setFilters((prev) => removeFilterChip(prev, chip));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const resetAll = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setSortBy('featured');
  }, []);

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  const appliedChips = useMemo(
    () => getAppliedFilterChips(filters),
    [filters]
  );

  return (
    <ProductFiltersContext.Provider
      value={{
        filters,
        sortBy,
        isHydrated,
        activeFilterCount,
        appliedChips,
        setFilters,
        toggleCategory,
        setSortBy,
        removeChip,
        resetFilters,
        resetAll,
      }}
    >
      {children}
    </ProductFiltersContext.Provider>
  );
}

export function useProductFilters(): ProductFiltersContextValue {
  const context = useContext(ProductFiltersContext);
  if (!context) {
    throw new Error(
      'useProductFilters must be used within a ProductFiltersProvider'
    );
  }
  return context;
}
