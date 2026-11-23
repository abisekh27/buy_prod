import { useState, useEffect, useMemo } from 'react';
import { categoryService } from '../services/categoryService';
import { productService } from '../services/productService';
import { useAuth } from './useAuth';

export const useProductCatalog = () => {
  const { isAuthenticated } = useAuth();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [activeCategoryInfo, setActiveCategoryInfo] = useState(null);

  // Loading & error states
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [categoryError, setCategoryError] = useState(null);
  const [productError, setProductError] = useState(null);

  // Search & filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Reload keys
  const [categoriesReloadKey, setCategoriesReloadKey] = useState(0);
  const [productsReloadKey, setProductsReloadKey] = useState(0);

  // Fetch categories when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    let isCancelled = false;

    async function loadCategories() {
      try {
        const data = await categoryService.getCategories();
        if (!isCancelled) {
          setCategories(data);
          setCategoryError(null);
          if (data && data.length > 0) {
            setSelectedCategory((current) => (current === null ? data[0].id : current));
          }
        }
      } catch (err) {
        if (!isCancelled) {
          setCategoryError(err.message || 'Failed to load categories');
        }
      } finally {
        if (!isCancelled) {
          setLoadingCategories(false);
        }
      }
    }

    Promise.resolve().then(() => {
      if (!isCancelled) {
        setLoadingCategories(true);
        loadCategories();
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated, categoriesReloadKey]);

  // Fetch products whenever selectedCategory changes and authenticated
  useEffect(() => {
    if (!isAuthenticated || selectedCategory === null) return;

    let isCancelled = false;

    async function loadProducts() {
      try {
        const result = await productService.getProductsByCategory(selectedCategory);
        if (!isCancelled) {
          setProducts(result.products || []);
          setActiveCategoryInfo(result.category || null);
          setProductError(null);
        }
      } catch (err) {
        if (!isCancelled) {
          setProductError(err.message || `Failed to load products for category #${selectedCategory}`);
        }
      } finally {
        if (!isCancelled) {
          setLoadingProducts(false);
        }
      }
    }

    Promise.resolve().then(() => {
      if (!isCancelled) {
        setLoadingProducts(true);
        loadProducts();
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated, selectedCategory, productsReloadKey]);

  // Handle clicking a category
  const handleSelectCategory = (categoryId) => {
    if (!isAuthenticated) return;
    if (selectedCategory === categoryId) return;
    setLoadingProducts(true);
    setSelectedCategory(categoryId);
  };

  const retryCategories = () => {
    setLoadingCategories(true);
    setCategoriesReloadKey((k) => k + 1);
  };

  const retryProducts = () => {
    setLoadingProducts(true);
    setProductsReloadKey((k) => k + 1);
  };

  // Filter & sort products
  const filteredProducts = useMemo(() => {
    if (!isAuthenticated) return [];

    let result = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (prod) =>
          prod.name?.toLowerCase().includes(q) ||
          prod.description?.toLowerCase().includes(q)
      );
    }

    if (inStockOnly) {
      result = result.filter((prod) => prod.stock > 0);
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'name-asc':
        result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      case 'featured':
      default:
        break;
    }

    return result;
  }, [isAuthenticated, products, searchQuery, inStockOnly, sortBy]);

  const activeCategoryObj = useMemo(() => {
    if (!isAuthenticated) return null;
    if (activeCategoryInfo) return activeCategoryInfo;
    return categories.find((cat) => cat.id === selectedCategory) || null;
  }, [isAuthenticated, categories, selectedCategory, activeCategoryInfo]);

  const resetFilters = () => {
    setSearchQuery('');
    setSortBy('featured');
    setInStockOnly(false);
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() !== '' ||
    sortBy !== 'featured' ||
    inStockOnly
  );

  return {
    categories: isAuthenticated ? categories : [],
    selectedCategory: isAuthenticated ? selectedCategory : null,
    onSelectCategory: handleSelectCategory,
    products: filteredProducts,
    rawProductsCount: isAuthenticated ? products.length : 0,
    activeCategoryObj,
    loadingCategories,
    loadingProducts,
    categoryError,
    productError,
    retryCategories,
    retryProducts,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    inStockOnly,
    setInStockOnly,
    resetFilters,
    hasActiveFilters,
  };
};
