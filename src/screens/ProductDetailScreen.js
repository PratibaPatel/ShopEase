import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, FlatList, Animated, StatusBar, Alert } from 'react-native';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';
import { PRODUCTS, REVIEWS } from '../data/mockData';
import StarRating from '../components/StarRating';

function ImageGallery({ images }) {
  const [active, setActive] = useState(0);
  return (
    <View testID="image-gallery">
      <Image source={{ uri: images[active] }} style={styles.mainImage} resizeMode="cover" testID="main-product-image" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbRow}>
        {images.map((img, i) => (
          <TouchableOpacity key={i} onPress={() => setActive(i)} testID={`thumbnail-${i}`}>
            <Image source={{ uri: img }} style={[styles.thumb, active === i && styles.thumbActive]} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

function VariantSelector({ variants, selected, onSelect }) {
  return (
    <View testID="variant-selector">
      {Object.entries(variants).map(([key, options]) => (
        <View key={key} style={styles.variantGroup}>
          <Text style={styles.variantLabel}>{key.charAt(0).toUpperCase() + key.slice(1)}: <Text style={styles.variantSelected}>{selected[key] || options[0]}</Text></Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionRow}>
            {options.map(opt => {
              const isActive = (selected[key] || options[0]) === opt;
              return (
                <TouchableOpacity key={opt} style={[styles.variantChip, isActive && styles.variantChipActive]} onPress={() => onSelect({ ...selected, [key]: opt })} testID={`variant-${key}-${opt}`}>
                  <Text style={[styles.variantChipText, isActive && styles.variantChipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ))}
    </View>
  );
}

function ReviewCard({ review }) {
  return (
    <View style={styles.reviewCard} testID={`review-${review.id}`}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewAvatar}><Text style={styles.reviewAvatarText}>{review.author[0].toUpperCase()}</Text></View>
        <View style={styles.reviewMeta}>
          <Text style={styles.reviewAuthor}>{review.author}</Text>
          <View style={styles.reviewHeaderRight}>
            {review.verified && <Text style={styles.verified}>✓ Verified</Text>}
            <Text style={styles.reviewDate}>{review.date}</Text>
          </View>
        </View>
      </View>
      <StarRating rating={review.rating} size={12} showNumber={false} />
      <Text style={styles.reviewTitle}>{review.title}</Text>
      <Text style={styles.reviewBody} numberOfLines={4}>{review.body}</Text>
      {review.images?.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 8 }}>
          {review.images.map((img, i) => <Image key={i} source={{ uri: img }} style={styles.reviewImg} />)}
        </ScrollView>
      )}
      <View style={styles.helpfulRow}>
        <Text style={styles.helpfulText}>Helpful? </Text>
        <TouchableOpacity style={styles.helpfulBtn} testID={`helpful-yes-${review.id}`}><Text style={styles.helpfulBtnText}>Yes ({review.helpful})</Text></TouchableOpacity>
        <TouchableOpacity style={styles.helpfulBtn} testID={`helpful-no-${review.id}`}><Text style={styles.helpfulBtnText}>No</Text></TouchableOpacity>
      </View>
    </View>
  );
}

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
  const { addItem, isInCart } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const [selectedVariant, setSelectedVariant] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('overview');
  const [couponClipped, setCouponClipped] = useState(false);
  const [addedAnim] = useState(new Animated.Value(1));
  const scrollRef = useRef(null);

  const inCart = isInCart(product.id);
  const wished = isInWishlist(product.id);
  const reviews = REVIEWS[product.id] || [];
  const relatedProducts = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 6);

  const ratingDist = [5, 4, 3, 2, 1].map(s => ({
    star: s,
    pct: reviews.length ? Math.round((reviews.filter(r => r.rating === s).length / reviews.length) * 100) : s * 12,
  }));

  const handleAddToCart = () => {
    addItem(product, selectedVariant, quantity);
    Animated.sequence([
      Animated.timing(addedAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.spring(addedAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  const handleBuyNow = () => {
    addItem(product, selectedVariant, quantity);
    navigation.navigate('Cart');
  };

  const handleShare = () => Alert.alert('Share', `Share "${product.title}" with friends!`);

  const TABS = ['overview', 'reviews', 'related'];

  return (
    <View style={styles.root} testID="product-detail-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} testID="back-button" style={styles.headerBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{product.title}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.headerBtn} testID="cart-header-btn">
          <Text style={styles.headerBtnIcon}>🛒</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleShare} style={styles.headerBtn} testID="share-button">
          <Text style={styles.headerBtnIcon}>⎙</Text>
        </TouchableOpacity>
      </View>

      <ScrollView ref={scrollRef} style={styles.scroll} showsVerticalScrollIndicator={false} testID="product-detail-scroll">
        <ImageGallery images={product.images} />

        <View style={styles.body}>
          {product.badge ? <View style={[styles.topBadge, product.badge === 'Deal' && styles.dealTopBadge, product.badge === 'Best Seller' && styles.bsTopBadge]}><Text style={styles.topBadgeText}>{product.badge}</Text></View> : null}

          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.title} testID="product-title">{product.title}</Text>

          <TouchableOpacity onPress={() => scrollRef.current?.scrollTo({ y: 800, animated: true })} testID="rating-link">
            <StarRating rating={product.rating} reviewCount={product.reviewCount} />
          </TouchableOpacity>

          <View style={styles.priceRow}>
            <Text style={styles.price} testID="product-price">${product.price.toFixed(2)}</Text>
            {product.originalPrice > product.price && (
              <>
                <Text style={styles.originalPrice}>${product.originalPrice.toFixed(2)}</Text>
                <View style={styles.savingBadge}><Text style={styles.savingText}>Save {product.discount}%</Text></View>
              </>
            )}
          </View>

          {product.hasCoupon && !couponClipped && (
            <TouchableOpacity style={styles.couponBox} onPress={() => setCouponClipped(true)} testID="clip-coupon">
              <Text style={styles.couponText}>🏷 {product.couponValue} — </Text>
              <Text style={styles.couponAction}>Clip Coupon</Text>
            </TouchableOpacity>
          )}
          {couponClipped && <View style={styles.clippedBox} testID="coupon-clipped"><Text style={styles.clippedText}>✓ Coupon clipped! Applied at checkout.</Text></View>}

          <View style={styles.divider} />

          <View style={styles.deliveryBox} testID="delivery-info">
            <Text style={styles.deliveryLabel}>Delivery</Text>
            <Text style={styles.deliveryValue}>{product.delivery}</Text>
            <Text style={styles.deliveryDate}>Arrives: <Text style={styles.deliveryDateValue}>{product.deliveryDate}</Text></Text>
          </View>

          {product.inStock ? (
            <View style={styles.stockRow}>
              <Text style={styles.inStockText} testID="in-stock-label">✓ In Stock</Text>
              {product.stockCount < 20 && <Text style={styles.lowStockText} testID="low-stock-warning"> — Only {product.stockCount} left!</Text>}
            </View>
          ) : (
            <Text style={styles.outOfStockText} testID="out-of-stock-label">✗ Currently Unavailable</Text>
          )}

          {Object.keys(product.variants || {}).length > 0 && (
            <>
              <View style={styles.divider} />
              <VariantSelector variants={product.variants} selected={selectedVariant} onSelect={setSelectedVariant} />
            </>
          )}

          <View style={styles.divider} />
          <Text style={styles.qtyLabel}>Quantity</Text>
          <View style={styles.qtyRow} testID="quantity-selector">
            <TouchableOpacity style={[styles.qtyBtn, quantity <= 1 && styles.qtyBtnDisabled]} onPress={() => quantity > 1 && setQuantity(q => q - 1)} testID="qty-decrease" disabled={quantity <= 1}>
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue} testID="qty-value">{quantity}</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(q => q + 1)} testID="qty-increase">
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />
          <View style={styles.sellerRow}>
            <Text style={styles.sellerLabel}>Sold by</Text>
            <TouchableOpacity testID="seller-link"><Text style={styles.sellerLink}>{product.seller}</Text></TouchableOpacity>
          </View>
          <View style={styles.returnsRow}>
            <Text style={styles.returnsIcon}>↩</Text>
            <Text style={styles.returnsText}>{product.returnPolicy} · Free returns</Text>
          </View>

          <View style={styles.divider} />
          <View style={styles.tabBar} testID="pdp-tabs">
            {TABS.map(t => (
              <TouchableOpacity key={t} style={[styles.tab, activeTab === t && styles.tabActive]} onPress={() => setActiveTab(t)} testID={`tab-${t}`}>
                <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>{t.charAt(0).toUpperCase() + t.slice(1)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {activeTab === 'overview' && (
            <View testID="overview-tab">
              <Text style={styles.sectionTitle}>About This Product</Text>
              <Text style={styles.description}>{product.description}</Text>
              {product.keyFeatures?.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Key Features</Text>
                  {product.keyFeatures.map((f, i) => (
                    <View key={i} style={styles.featureRow} testID={`feature-${i}`}>
                      <Text style={styles.featureBullet}>✦</Text>
                      <Text style={styles.featureText}>{f}</Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          )}

          {activeTab === 'reviews' && (
            <View testID="reviews-tab">
              <Text style={styles.sectionTitle}>Customer Reviews</Text>
              <View style={styles.ratingSummary}>
                <View style={styles.ratingBig}>
                  <Text style={styles.ratingBigNum}>{product.rating}</Text>
                  <StarRating rating={product.rating} size={14} showNumber={false} />
                  <Text style={styles.ratingBigCount}>{product.reviewCount.toLocaleString()} reviews</Text>
                </View>
                <View style={styles.ratingBars}>
                  {ratingDist.map(r => (
                    <TouchableOpacity key={r.star} style={styles.ratingBarRow} testID={`rating-bar-${r.star}`}>
                      <Text style={styles.ratingBarLabel}>{r.star}★</Text>
                      <View style={styles.ratingBarBg}><View style={[styles.ratingBarFill, { width: `${r.pct}%` }]} /></View>
                      <Text style={styles.ratingBarPct}>{r.pct}%</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              {reviews.length === 0 ? (
                <View style={styles.noReviews}><Text style={styles.noReviewsText}>No reviews yet. Be the first to review!</Text></View>
              ) : (
                reviews.map(r => <ReviewCard key={r.id} review={r} />)
              )}
            </View>
          )}

          {activeTab === 'related' && (
            <View testID="related-tab">
              <Text style={styles.sectionTitle}>Related Products</Text>
              {relatedProducts.map(p => (
                <TouchableOpacity key={p.id} style={styles.relatedCard} onPress={() => navigation.replace('ProductDetail', { product: p })} testID={`related-${p.id}`}>
                  <Image source={{ uri: p.images[0] }} style={styles.relatedImg} />
                  <View style={styles.relatedInfo}>
                    <Text style={styles.relatedTitle} numberOfLines={2}>{p.title}</Text>
                    <StarRating rating={p.rating} size={11} reviewCount={p.reviewCount} />
                    <Text style={styles.relatedPrice}>${p.price.toFixed(2)}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TouchableOpacity style={styles.wishlistRow} onPress={() => toggleItem(product)} testID="wishlist-button">
            <Text style={styles.wishlistText}>{wished ? '❤️ Remove from Wishlist' : '🤍 Add to Wishlist'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.stickyBar} testID="sticky-buy-bar">
        <View style={styles.stickyPrice}>
          <Text style={styles.stickyPriceText}>${(product.price * quantity).toFixed(2)}</Text>
          {product.isPrime && <Text style={styles.stickyPrime}>prime</Text>}
        </View>
        <Animated.View style={[styles.stickyBtns, { transform: [{ scale: addedAnim }] }]}>
          <TouchableOpacity style={styles.atcBtn} onPress={handleAddToCart} testID="add-to-cart-button" accessibilityLabel="Add to cart" accessibilityRole="button">
            <Text style={styles.atcBtnText}>{inCart ? '✓ Added to Cart' : 'Add to Cart'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buyNowBtn} onPress={handleBuyNow} testID="buy-now-button" accessibilityLabel="Buy now" accessibilityRole="button">
            <Text style={styles.buyNowBtnText}>Buy Now</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.headerBg, flexDirection: 'row', alignItems: 'center', paddingTop: SPACING.lg, paddingBottom: SPACING.sm },
  headerBtn: { padding: SPACING.md },
  backText: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '600' },
  headerTitle: { flex: 1, color: COLORS.white, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  headerBtnIcon: { color: COLORS.white, fontSize: 20 },
  scroll: { flex: 1 },
  mainImage: { width: '100%', height: 320, backgroundColor: COLORS.lightGray },
  thumbRow: { paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm, gap: SPACING.sm, backgroundColor: COLORS.white },
  thumb: { width: 60, height: 60, borderRadius: RADIUS.md, borderWidth: 2, borderColor: COLORS.border },
  thumbActive: { borderColor: COLORS.primary },
  body: { padding: SPACING.base },
  topBadge: { backgroundColor: COLORS.prime, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.sm, marginBottom: 8 },
  dealTopBadge: { backgroundColor: COLORS.deal },
  bsTopBadge: { backgroundColor: '#007600' },
  topBadgeText: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '700' },
  brand: { fontSize: FONTS.sizes.sm, color: COLORS.secondary, fontWeight: '600', marginBottom: 4 },
  title: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, lineHeight: 26, marginBottom: SPACING.sm },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginVertical: SPACING.sm },
  price: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.textPrimary },
  originalPrice: { fontSize: FONTS.sizes.base, color: COLORS.textSecondary, textDecorationLine: 'line-through' },
  savingBadge: { backgroundColor: '#E8F5E9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: RADIUS.sm },
  savingText: { color: '#067D62', fontSize: FONTS.sizes.xs, fontWeight: '700' },
  couponBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0FFF4', borderColor: '#067D62', borderWidth: 1, borderRadius: RADIUS.sm, padding: SPACING.sm, marginBottom: SPACING.sm },
  couponText: { color: '#067D62', fontSize: FONTS.sizes.sm },
  couponAction: { color: '#067D62', fontSize: FONTS.sizes.sm, fontWeight: '700', textDecorationLine: 'underline' },
  clippedBox: { backgroundColor: '#F0FFF4', borderRadius: RADIUS.sm, padding: SPACING.sm, marginBottom: SPACING.sm },
  clippedText: { color: '#067D62', fontSize: FONTS.sizes.sm, fontWeight: '600' },
  divider: { height: 1, backgroundColor: COLORS.borderLight, marginVertical: SPACING.md },
  deliveryBox: { backgroundColor: COLORS.lightGray, borderRadius: RADIUS.md, padding: SPACING.md },
  deliveryLabel: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', marginBottom: 2 },
  deliveryValue: { fontSize: FONTS.sizes.sm, color: COLORS.success, fontWeight: '600' },
  deliveryDate: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 2 },
  deliveryDateValue: { fontWeight: '700', color: COLORS.textPrimary },
  stockRow: { flexDirection: 'row', marginTop: SPACING.sm },
  inStockText: { color: COLORS.success, fontWeight: '700', fontSize: FONTS.sizes.sm },
  lowStockText: { color: COLORS.error, fontWeight: '600', fontSize: FONTS.sizes.sm },
  outOfStockText: { color: COLORS.error, fontWeight: '700', fontSize: FONTS.sizes.sm, marginTop: SPACING.sm },
  variantGroup: { marginBottom: SPACING.md },
  variantLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: SPACING.sm },
  variantSelected: { color: COLORS.textPrimary, fontWeight: '700' },
  optionRow: { gap: SPACING.sm },
  variantChip: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.sm, paddingHorizontal: SPACING.md, paddingVertical: 8 },
  variantChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  variantChipText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  variantChipTextActive: { color: COLORS.primaryDark, fontWeight: '700' },
  qtyLabel: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  qtyBtn: { width: 36, height: 36, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  qtyBtnDisabled: { opacity: 0.4 },
  qtyBtnText: { fontSize: FONTS.sizes.xl, color: COLORS.textPrimary, fontWeight: '400' },
  qtyValue: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, minWidth: 32, textAlign: 'center' },
  sellerRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  sellerLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  sellerLink: { fontSize: FONTS.sizes.sm, color: COLORS.secondary, fontWeight: '600' },
  returnsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  returnsIcon: { color: COLORS.success, fontSize: FONTS.sizes.base },
  returnsText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  tabBar: { flexDirection: 'row', borderBottomWidth: 2, borderBottomColor: COLORS.border, marginBottom: SPACING.md },
  tab: { flex: 1, paddingVertical: SPACING.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -2 },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  tabTextActive: { color: COLORS.primary },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md, marginTop: SPACING.sm },
  description: { fontSize: FONTS.sizes.base, color: COLORS.textSecondary, lineHeight: 24, marginBottom: SPACING.md },
  featureRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm, alignItems: 'flex-start' },
  featureBullet: { color: COLORS.primary, fontSize: FONTS.sizes.sm, marginTop: 3 },
  featureText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 22 },
  ratingSummary: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg, backgroundColor: COLORS.lightGray, borderRadius: RADIUS.md, padding: SPACING.md },
  ratingBig: { alignItems: 'center', width: 80 },
  ratingBigNum: { fontSize: FONTS.sizes.xxxl, fontWeight: '800', color: COLORS.textPrimary },
  ratingBigCount: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  ratingBars: { flex: 1, gap: 4 },
  ratingBarRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  ratingBarLabel: { width: 20, fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textAlign: 'right' },
  ratingBarBg: { flex: 1, height: 8, backgroundColor: COLORS.border, borderRadius: 4 },
  ratingBarFill: { height: '100%', backgroundColor: COLORS.star, borderRadius: 4 },
  ratingBarPct: { width: 30, fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  noReviews: { padding: SPACING.xl, alignItems: 'center' },
  noReviewsText: { color: COLORS.textSecondary, fontSize: FONTS.sizes.base },
  reviewCard: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, paddingVertical: SPACING.md },
  reviewHeader: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.sm, alignItems: 'flex-start' },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  reviewAvatarText: { color: COLORS.black, fontWeight: '700' },
  reviewMeta: { flex: 1 },
  reviewHeaderRight: { flexDirection: 'row', gap: SPACING.sm, marginTop: 2 },
  reviewAuthor: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textPrimary },
  verified: { fontSize: FONTS.sizes.xs, color: COLORS.success, fontWeight: '600' },
  reviewDate: { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  reviewTitle: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textPrimary, marginTop: 6, marginBottom: 4 },
  reviewBody: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 22 },
  reviewImg: { width: 80, height: 80, borderRadius: RADIUS.sm },
  helpfulRow: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.md },
  helpfulText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  helpfulBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 4, marginRight: SPACING.sm },
  helpfulBtnText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  relatedCard: { flexDirection: 'row', gap: SPACING.md, paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  relatedImg: { width: 80, height: 80, borderRadius: RADIUS.md },
  relatedInfo: { flex: 1 },
  relatedTitle: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, marginBottom: 6, lineHeight: 20 },
  relatedPrice: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  wishlistRow: { marginVertical: SPACING.md, alignItems: 'center', paddingVertical: SPACING.md },
  wishlistText: { fontSize: FONTS.sizes.base, color: COLORS.secondary, fontWeight: '600' },
  stickyBar: { backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border, paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm, flexDirection: 'row', gap: SPACING.sm, alignItems: 'center', ...SHADOW.md },
  stickyPrice: { minWidth: 80 },
  stickyPriceText: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.textPrimary },
  stickyPrime: { fontSize: FONTS.sizes.xs, color: COLORS.prime, fontWeight: '800', fontStyle: 'italic' },
  stickyBtns: { flex: 1, flexDirection: 'row', gap: SPACING.sm },
  atcBtn: { flex: 1, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  atcBtnText: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.black },
  buyNowBtn: { flex: 1, backgroundColor: '#FFA41C', borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  buyNowBtnText: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.black },
});
