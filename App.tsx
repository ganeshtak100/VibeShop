import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CartProvider } from './src/hooks/useCart';
import { ProductFiltersProvider } from './src/hooks/useProductFilters';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <CartProvider>
        <ProductFiltersProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </ProductFiltersProvider>
      </CartProvider>
    </SafeAreaProvider>
  );
}
