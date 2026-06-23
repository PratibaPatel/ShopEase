import React from 'react';
import { View, Text, FlatList, StyleSheet, StatusBar } from 'react-native';
import { useWishlist } from '../context/WishlistContext';
import { COLORS, FONTS, SPACING } from '../theme';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

export default function WishlistScreen({ navigation }) {
  const { items, count } = useWishlist();

  return (
    <View style={styles.root} testID="wishlist-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wishlist</Text>
        <Text style={styles.headerCount}>{count} item{count !== 1 ? 's' : ''}</Text>
      </View>

      {count === 0 ? (
        <EmptyState icon="🤍" title="Your wishlist is empty" subtitle="Save items you love by tapping the heart icon on any product." actionLabel="Start Browsing" onAction={() => navigation.navigate('Home')} testID="wishlist-empty-state" />
      ) : (
        <FlatList
          data={items}
          numColumns={2}
          keyExtractor={i => i.id}
          contentContainerStyle={styles.grid}
          testID="wishlist-grid"
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => navigation.navigate('ProductDetail', { product: item })} testID={`wishlist-product-${item.id}`} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.headerBg, padding: SPACING.base, paddingTop: SPACING.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '700' },
  headerCount: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sizes.sm },
  grid: { padding: SPACING.sm },
});
