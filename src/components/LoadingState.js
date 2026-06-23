import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../theme';

function SkeletonBox({ width, height, style }) {
  const anim = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0.3, duration: 700, useNativeDriver: true }),
    ])).start();
  }, []);
  return <Animated.View style={[{ width, height, backgroundColor: COLORS.border, borderRadius: RADIUS.md, opacity: anim }, style]} />;
}

function ProductCardSkeleton() {
  return (
    <View style={styles.card}>
      <SkeletonBox width="100%" height={180} style={{ borderRadius: RADIUS.md }} />
      <SkeletonBox width="80%" height={14} style={{ marginTop: 10 }} />
      <SkeletonBox width="50%" height={12} style={{ marginTop: 6 }} />
      <SkeletonBox width="40%" height={18} style={{ marginTop: 6 }} />
      <SkeletonBox width="70%" height={12} style={{ marginTop: 6 }} />
    </View>
  );
}

export function ProductListLoading({ count = 4 }) {
  return (
    <View style={styles.grid} testID="loading-state">
      {[...Array(count)].map((_, i) => <ProductCardSkeleton key={i} />)}
    </View>
  );
}

export function ProductDetailLoading() {
  return (
    <ScrollView style={styles.container} testID="loading-state">
      <SkeletonBox width="100%" height={320} style={{ borderRadius: 0 }} />
      <View style={{ padding: SPACING.base }}>
        <SkeletonBox width="90%" height={18} />
        <SkeletonBox width="60%" height={14} style={{ marginTop: 8 }} />
        <SkeletonBox width="40%" height={24} style={{ marginTop: 12 }} />
        <SkeletonBox width="70%" height={14} style={{ marginTop: 8 }} />
        <SkeletonBox width="100%" height={1} style={{ marginTop: 16, backgroundColor: COLORS.border }} />
        <SkeletonBox width="100%" height={48} style={{ marginTop: 16, borderRadius: RADIUS.lg }} />
        <SkeletonBox width="100%" height={48} style={{ marginTop: 12, borderRadius: RADIUS.lg }} />
      </View>
    </ScrollView>
  );
}

export default function LoadingState({ message = 'Loading...' }) {
  return (
    <View style={styles.center} testID="loading-state">
      <ProductListLoading count={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  center: { flex: 1, backgroundColor: COLORS.background },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: SPACING.sm, backgroundColor: COLORS.background },
  card: { width: '48%', margin: '1%', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.sm },
});
