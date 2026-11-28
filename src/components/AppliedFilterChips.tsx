import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppliedFilterChip } from '../utils/productFilters';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface AppliedFilterChipsProps {
  chips: AppliedFilterChip[];
  onRemoveChip: (chip: AppliedFilterChip) => void;
  onClearAll: () => void;
}

export function AppliedFilterChips({
  chips,
  onRemoveChip,
  onClearAll,
}: AppliedFilterChipsProps) {
  if (chips.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={chips}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={
          chips.length > 1 ? (
            <Pressable
              style={styles.clearChip}
              onPress={onClearAll}
              accessibilityRole="button"
              accessibilityLabel="Clear all filters"
            >
              <Text style={styles.clearText}>Clear all</Text>
            </Pressable>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.chip}
            onPress={() => onRemoveChip(item)}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.label} filter`}
          >
            <Text style={styles.chipText}>{item.label}</Text>
            <Text style={styles.removeIcon}>✕</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -spacing.xs,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  chipText: {
    ...typography.captionBold,
    color: colors.accent,
  },
  removeIcon: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accent,
  },
  clearChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surfaceMuted,
  },
  clearText: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
});
