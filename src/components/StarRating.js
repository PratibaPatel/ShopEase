import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../theme';

export default function StarRating({ rating, size = 14, showNumber = true, reviewCount }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;

  return (
    <View style={styles.row} testID="star-rating">
      {[...Array(full)].map((_, i) => <Text key={`f${i}`} style={[styles.star, { fontSize: size }]}>★</Text>)}
      {half === 1 && <Text style={[styles.half, { fontSize: size }]}>★</Text>}
      {[...Array(empty)].map((_, i) => <Text key={`e${i}`} style={[styles.empty, { fontSize: size }]}>★</Text>)}
      {showNumber && (
        <Text style={[styles.num, { fontSize: size - 2 }]} testID="rating-number">
          {' '}{rating.toFixed(1)}
          {reviewCount !== undefined && <Text style={styles.count}> ({reviewCount.toLocaleString()})</Text>}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  star: { color: COLORS.star },
  half: { color: COLORS.star, opacity: 0.6 },
  empty: { color: '#DDD' },
  num: { color: COLORS.secondary, fontWeight: '600' },
  count: { color: COLORS.textSecondary, fontWeight: '400' },
});
