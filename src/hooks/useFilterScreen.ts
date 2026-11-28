import { useCallback, useMemo, useState } from 'react';
import { products } from '../data/products';
import { useProductFilters } from './useProductFilters';
import {
  DEFAULT_FILTERS,
  ProductFilterState,
  applyProductFilters,
  computeFacetCounts,
  countActiveFilters,
  getPriceBounds,
} from '../utils/productFilters';

export function useFilterScreen(onClose: () => void) {
  const { filters, setFilters } = useProductFilters();
  const [draft, setDraft] = useState<ProductFilterState>(filters);
  const [viewMode, setViewMode] = useState<'main' | 'brand'>('main');
  const [brandQuery, setBrandQuery] = useState('');

  const [minText, setMinText] = useState(
    filters.minPrice !== null ? String(filters.minPrice) : ''
  );
  const [maxText, setMaxText] = useState(
    filters.maxPrice !== null ? String(filters.maxPrice) : ''
  );

  const priceBounds = useMemo(() => getPriceBounds(products), []);

  const facetCounts = useMemo(
    () => computeFacetCounts(products, draft),
    [draft]
  );

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return facetCounts.brands;
    return facetCounts.brands.filter((item) =>
      item.brand.toLowerCase().includes(q)
    );
  }, [facetCounts.brands, brandQuery]);

  const matchingCount = useMemo(
    () => applyProductFilters(products, draft).length,
    [draft]
  );

  const activeCount = useMemo(() => countActiveFilters(draft), [draft]);

  const handleMinPriceChange = useCallback((text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setMinText(cleaned);
    setDraft((prev) => ({
      ...prev,
      minPrice: cleaned ? Number(cleaned) : null,
    }));
  }, []);

  const handleMaxPriceChange = useCallback((text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setMaxText(cleaned);
    setDraft((prev) => ({
      ...prev,
      maxPrice: cleaned ? Number(cleaned) : null,
    }));
  }, []);

  const handleApplyPreset = useCallback(
    (min: number | null, max: number | null) => {
      setMinText(min !== null ? String(min) : '');
      setMaxText(max !== null ? String(max) : '');
      setDraft((prev) => ({ ...prev, minPrice: min, maxPrice: max }));
    },
    []
  );

  const handleToggleCategory = useCallback((categoryName: string) => {
    if (categoryName === 'All') {
      setDraft((prev) => ({ ...prev, categories: [] }));
      return;
    }
    setDraft((prev) => {
      const exists = prev.categories.includes(categoryName);
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== categoryName)
          : [...prev.categories, categoryName],
      };
    });
  }, []);

  const handleToggleBrand = useCallback((brand: string) => {
    setDraft((prev) => {
      const exists = prev.brands.includes(brand);
      return {
        ...prev,
        brands: exists
          ? prev.brands.filter((b) => b !== brand)
          : [...prev.brands, brand],
      };
    });
  }, []);

  const handleClearBrands = useCallback(() => {
    setDraft((prev) => ({ ...prev, brands: [] }));
  }, []);

  const handleClearAll = useCallback(() => {
    setDraft(DEFAULT_FILTERS);
    setMinText('');
    setMaxText('');
  }, []);

  const handleApply = useCallback(() => {
    setFilters(draft);
    onClose();
  }, [draft, setFilters, onClose]);

  return {
    draft,
    setDraft,
    viewMode,
    setViewMode,
    brandQuery,
    setBrandQuery,
    minText,
    maxText,
    priceBounds,
    facetCounts,
    filteredBrands,
    matchingCount,
    activeCount,
    handleMinPriceChange,
    handleMaxPriceChange,
    handleApplyPreset,
    handleToggleCategory,
    handleToggleBrand,
    handleClearBrands,
    handleClearAll,
    handleApply,
  };
}
