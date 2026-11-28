# VibeShop — React Native & Expo E-Commerce App

A modern, mobile-first e-commerce application built with **React Native**, **Expo**, **TypeScript**, and **React Navigation**. Designed with a warm off-white (`#F8F7F4`), dark charcoal (`#191919`), and vibrant orange (`#F26A38`) design system.

---

## Screenshots

| Home & Product Discovery | Filter & Brand Selection | Product Details & Cart |
| :---: | :---: | :---: |
| ![VibeShop Home Screen](docs/screenshots/home-screen.jpg) | ![VibeShop Filter Modal](docs/screenshots/filter-modal.jpg) | ![VibeShop Details and Cart](docs/screenshots/details-and-cart.jpg) |

---

## Key Features

- **Modern Home Experience**: Branded header with live cart badge, rounded search bar, promotional sale banner, horizontal category tiles (`Fashion`, `Electronics`, `Home`, `Beauty`, `Accessories`), 2-column product grid, and a floating bottom tab bar.
- **Separated Filter & Sort Engine**:
  - Pure, unit-tested filtering and sorting utilities in `src/utils/productFilters.ts`.
  - **Filter Modal**: Filter by Category, multi-select Brand (with searchable drill-down & item counts), Price range (Min/Max + quick presets), Minimum Rating, On Sale, and In-Stock availability, with live matching product count.
  - **Sort Bottom Sheet**: Sort by Featured, Price (Low to High / High to Low), Top Rated, Most Reviewed, and Biggest Discount.
- **Product Details**: High-resolution product preview with graceful image fallback, stock status badge, rating & review count, specifications table, and Add-to-Cart action.
- **Shopping Cart & Wishlist**: Interactive cart state (`useCart`) with quantity controls, item removal, live total calculation, and visual wishlist toggling.
- **Typed Navigation**: Native stack navigation (`Home`, `ProductDetails`, `Cart`, and modal `Filter`) powered by `@react-navigation/native-stack`.

---

## Tech Stack

- **Framework**: React Native (`0.83`) + Expo (`~55.0`)
- **Language**: TypeScript (`strict: true`)
- **Navigation**: React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`)
- **Testing**: Jest + `jest-expo`

---

## Project Structure

```text
src/
├── __tests__/          # Unit tests for product data, formatting, and filter/sort logic
├── components/         # Reusable UI (ProductCard, ProductGrid, SearchBar, CategoryList, PromoBanner, SortModal, BottomTabBar)
├── data/               # Mock catalog (24 products across 5 categories)
├── hooks/              # Context hooks (useCart, useProductFilters)
├── navigation/         # AppNavigator and typed route definitions
├── screens/            # HomeScreen, ProductDetailsScreen, CartScreen, FilterScreen
├── theme/              # Centralized colors, spacing, and typography tokens
├── types/              # TypeScript interfaces for Product, Category, and CartItem
└── utils/              # Pure helpers for formatting, search, filtering, and sorting
```

---

## Getting Started

### Prerequisites
- Node.js (LTS)
- Expo Go on iOS/Android, or Xcode / Android Studio for native builds

### Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. Start the Expo development server
npx expo start
```

Press **`i`** for iOS Simulator, **`a`** for Android Emulator, or scan the QR code with **Expo Go**.

To run a native iOS build via Xcode:

```bash
npx expo run:ios
```

### Typecheck & Tests

```bash
# Run TypeScript typecheck
npm run typecheck

# Run Jest unit tests
npm test
```
