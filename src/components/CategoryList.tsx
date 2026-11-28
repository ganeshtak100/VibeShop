import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Category } from '../types/product';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface CategoryListProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryName: string) => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  Fashion: '👕',
  Electronics: '🎧',
  Home: '🛋️',
  Beauty: '✨',
  Accessories: '⌚',
  All: '🛍️',
};

export function CategoryList({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryListProps) {
  const handlePress = (name: string) => {
    if (name === selectedCategory && name !== 'All') {
      onSelectCategory('All');
    } else {
      onSelectCategory(name);
    }
  };

  return (
    <FlatList
      data={categories}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => {
        const isSelected = item.name === selectedCategory;
        const icon = CATEGORY_ICONS[item.name] ?? '🏷️';

        return (
          <Pressable
            onPress={() => handlePress(item.name)}
            style={styles.itemContainer}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
          >
            <View
              style={[
                styles.iconBox,
                isSelected ? styles.iconBoxSelected : styles.iconBoxDefault,
              ]}
            >
              <Text style={styles.iconText}>{icon}</Text>
            </View>
            <Text
              style={[styles.label, isSelected && styles.labelSelected]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md + 2,
  },
  itemContainer: {
    alignItems: 'center',
    gap: spacing.xs + 2,
    width: 66,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconBoxDefault: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  iconBoxSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  iconText: {
    fontSize: 22,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  labelSelected: {
    color: colors.accent,
    fontWeight: '700',
  },
});
