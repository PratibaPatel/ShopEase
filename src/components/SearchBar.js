import React from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';

export default function SearchBar({ value, onChangeText, onSubmit, onFocus, placeholder = 'Search ShopEase', editable = true, autoFocus = false, testID = 'search-bar' }) {
  return (
    <View style={[styles.container, SHADOW.sm]} testID={testID}>
      <Text style={styles.icon}>🔍</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onFocus={onFocus}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textLight}
        returnKeyType="search"
        editable={editable}
        autoFocus={autoFocus}
        autoCorrect={false}
        testID={`${testID}-input`}
        accessibilityLabel="Search input"
        accessibilityRole="search"
      />
      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')} testID={`${testID}-clear`} hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <Text style={styles.clear}>✕</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={() => {}} testID={`${testID}-camera`} hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <Text style={styles.camera}>📷</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, gap: SPACING.sm },
  icon: { fontSize: 16 },
  input: { flex: 1, fontSize: FONTS.sizes.base, color: COLORS.textPrimary, padding: 0 },
  clear: { fontSize: 16, color: COLORS.textSecondary, fontWeight: '600' },
  camera: { fontSize: 18 },
});
