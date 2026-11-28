import React, { createContext, useContext, useState } from 'react';
import {
  DEFAULT_FILTERS,
  ProductFilterState,
  SortOption,
  countActiveFilters,
} from '../utils/productFilters';

interface ProductFiltersContextValue {
  filters: ProductFilterState;
  sortBy: SortOption;
  activeFilterCount: number;
  setFilters: React.Dispatch<React.SetStateAction<ProductFilterState>>;
  setCategory: (category: string) => void;
  setSortBy: (sort: SortOption) => void;
  resetFilters: () => void;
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

  const setCategory = (category: string) => {
    setFilters((prev) => ({ ...prev, category }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const activeFilterCount = countActiveFilters(filters);

  return (
    <ProductFiltersContext.Provider
      value={{
        filters,
        sortBy,
        activeFilterCount,
        setFilters,
        setCategory,
        setSortBy,
        resetFilters,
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
