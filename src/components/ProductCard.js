import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';
import StarRating from './StarRating';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, onPress, horizontal = false, testID }) {
  const { isInWishlist, toggleItem } = useWishlist();
  const { addItem, isInCart } = useCart();
  const wished = isInWishlist(product.id);
  const inCart = isInCart(product.id);

  const cardStyle = horizontal ? styles.hCard : styles.vCard;
  const imgStyle = horizontal ? styles.hImage : styles.vImage;

  return (
    <TouchableOpacity
      style={[styles.card, cardStyle, SHADOW.sm]}
      onPress={onPress}
      activeOpacity={0.92}
      testID={testID || `product-card-${product.id}`}
      accessibilityLabel={product.title}
      accessibilityRole="button"
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: product.images[0] }} style={imgStyle} resizeMode="cover" testID={`product-image-${product.id}`} />
        {product.discount > 0 && (
          <View style={styles.discountBadge} testID="discount-badge">
            <Text style={styles.discountText}>-{product.discount}%</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.wishBtn, wished && styles.wishedBtn]}
          onPress={() => toggleItem(product)}
          testID={`wishlist-btn-${product.id}`}
          accessibilityLabel={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <Text style={styles.wishIcon}>{wished ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.info}>
        {product.badge ? (
          <View style={[styles.badge, product.badge === 'Deal' && styles.dealBadge, product.badge === 'Best Seller' && styles.bsBadge]} testID="product-badge">
            <Text style={styles.badgeText}>{product.badge}</Text>
          </View>
        ) : null}
        <Text style={styles.title} numberOfLines={2} testID={`product-title-${product.id}`}>{product.title}</Text>
        <Text style={styles.brand} testID={`product-brand-${product.id}`}>{product.brand}</Text>
        <StarRating rating={product.rating} size={12} reviewCount={product.reviewCount} />
        <View style={styles.priceRow}>
          <Text style={styles.price} testID={`product-price-${product.id}`}>${product.price.toFixed(2)}</Text>
          {product.originalPrice > product.price && (
            <Text style={styles.originalPrice}>${product.originalPrice.toFixed(2)}</Text>
          )}
        </View>
        {product.isPrime && (
          <View style={styles.primeRow}>
            <Text style={styles.primeText}>prime</Text>
            <Text style={styles.deliveryText}> {product.delivery}</Text>
          </View>
        )}
        {product.hasCoupon && (
          <View style={styles.couponBadge} testID="coupon-badge">
            <Text style={styles.couponText}>🏷 {product.couponValue}</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.addBtn, inCart && styles.addedBtn]}
          onPress={() => addItem(product)}
          testID={`add-to-cart-${product.id}`}
          accessibilityLabel={inCart ? 'Added to cart' : 'Add to cart'}
        >
          <Text style={styles.addBtnText}>{inCart ? '✓ Added' : 'Add to Cart'}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, overflow: 'hidden' },
  vCard: { width: '48%', margin: '1%' },
  hCard: { flexDirection: 'row', marginHorizontal: SPACING.base, marginBottom: SPACING.sm, width: 280 },
  vImage: { width: '100%', height: 180 },
  hImage: { width: 110, height: 110 },
  imageWrap: { position: 'relative' },
  discountBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: COLORS.deal, borderRadius: RADIUS.sm, paddingHorizontal: 6, paddingVertical: 2 },
  discountText: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '700' },
  wishBtn: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: RADIUS.full, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  wishedBtn: { backgroundColor: 'rgba(255,255,255,0.95)' },
  wishIcon: { fontSize: 16 },
  info: { padding: SPACING.sm },
  badge: { backgroundColor: COLORS.prime, borderRadius: RADIUS.sm, alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, marginBottom: 4 },
  dealBadge: { backgroundColor: COLORS.deal },
  bsBadge: { backgroundColor: '#007600' },
  badgeText: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '700' },
  title: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, fontWeight: '500', marginBottom: 2, lineHeight: 18 },
  brand: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginBottom: 3 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 },
  price: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary },
  originalPrice: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textDecorationLine: 'line-through' },
  primeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  primeText: { fontSize: FONTS.sizes.xs, color: COLORS.prime, fontWeight: '800', fontStyle: 'italic' },
  deliveryText: { fontSize: FONTS.sizes.xs, color: COLORS.success },
  couponBadge: { backgroundColor: '#f0fff0', borderColor: '#067D62', borderWidth: 1, borderRadius: RADIUS.sm, paddingHorizontal: 4, paddingVertical: 2, marginTop: 4, alignSelf: 'flex-start' },
  couponText: { fontSize: FONTS.sizes.xs, color: '#067D62', fontWeight: '600' },
  addBtn: { marginTop: SPACING.sm, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 7, alignItems: 'center' },
  addedBtn: { backgroundColor: '#007600' },
  addBtnText: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.black },
});
