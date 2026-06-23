import React, { useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, StatusBar, Alert } from 'react-native';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';
import EmptyState from '../components/EmptyState';

function CartItem({ item, onRemove, onQtyChange, onSaveForLater }) {
  return (
    <View style={styles.item} testID={`cart-item-${item.key}`}>
      <Image source={{ uri: item.product.images[0] }} style={styles.itemImg} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={2} testID={`cart-item-title-${item.product.id}`}>{item.product.title}</Text>
        {Object.keys(item.variant || {}).length > 0 && (
          <Text style={styles.itemVariant}>{Object.entries(item.variant).map(([k, v]) => `${k}: ${v}`).join(', ')}</Text>
        )}
        {item.product.isPrime && <Text style={styles.primeText}>prime FREE delivery</Text>}
        <Text style={styles.itemReturn}>Eligible for Return</Text>
        <Text style={styles.itemPrice} testID={`cart-item-price-${item.product.id}`}>${(item.product.price * item.quantity).toFixed(2)}</Text>
        {item.quantity > 1 && <Text style={styles.unitPrice}>(${item.product.price.toFixed(2)} each)</Text>}

        <View style={styles.qtyRow}>
          <TouchableOpacity style={[styles.qtyBtn, item.quantity <= 1 && styles.qtyBtnDisabled]} onPress={() => onQtyChange(item.key, item.quantity - 1)} testID={`cart-qty-decrease-${item.product.id}`} disabled={item.quantity <= 1}>
            <Text style={styles.qtyBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.qtyVal} testID={`cart-qty-${item.product.id}`}>{item.quantity}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => onQtyChange(item.key, item.quantity + 1)} testID={`cart-qty-increase-${item.product.id}`}>
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity onPress={() => onSaveForLater(item)} testID={`save-for-later-${item.product.id}`}>
            <Text style={styles.actionLink}>Save for later</Text>
          </TouchableOpacity>
          <Text style={styles.actionSep}>|</Text>
          <TouchableOpacity onPress={() => onRemove(item.key)} testID={`remove-item-${item.product.id}`}>
            <Text style={styles.actionLink}>Delete</Text>
          </TouchableOpacity>
          <Text style={styles.actionSep}>|</Text>
          <TouchableOpacity testID={`share-item-${item.product.id}`}>
            <Text style={styles.actionLink}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function PromoCode({ applied, onApply }) {
  const [code, setCode] = useState('');
  return (
    <View style={styles.promoBox} testID="promo-code-section">
      {applied ? (
        <View style={styles.appliedPromo}>
          <Text style={styles.appliedPromoText}>✓ Promo code applied: <Text style={styles.appliedCode}>SAVE10</Text></Text>
        </View>
      ) : (
        <View style={styles.promoRow}>
          <Text style={styles.promoIcon}>🏷</Text>
          <TouchableOpacity onPress={onApply} testID="promo-code-button">
            <Text style={styles.promoText}>Enter a gift card, voucher, or promo code</Text>
          </TouchableOpacity>
          <Text style={styles.promoArrow}>›</Text>
        </View>
      )}
    </View>
  );
}

export default function CartScreen({ navigation }) {
  const { items, removeItem, updateQuantity, clearCart, subtotal, shipping, tax, total } = useCart();
  const { addItem: addToWishlist } = useWishlist();
  const [promoApplied, setPromoApplied] = useState(false);
  const [savedItems, setSavedItems] = useState([]);

  const handleSaveForLater = (item) => {
    addToWishlist(item.product);
    removeItem(item.key);
    setSavedItems(prev => [...prev, item]);
  };

  const handleCheckout = () => {
    if (items.length === 0) { Alert.alert('Cart is empty', 'Add items before checking out.'); return; }
    navigation.navigate('CheckoutAddress');
  };

  const promoDiscount = promoApplied ? subtotal * 0.1 : 0;
  const finalTotal = total - promoDiscount;

  if (items.length === 0 && savedItems.length === 0) {
    return (
      <View style={styles.root} testID="cart-screen">
        <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} testID="back-button">
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shopping Cart</Text>
        </View>
        <EmptyState icon="🛒" title="Your cart is empty" subtitle="Looks like you haven't added anything yet. Start browsing to find something you love!" actionLabel="Start Shopping" onAction={() => navigation.navigate('Home')} testID="cart-empty-state" />
      </View>
    );
  }

  return (
    <View style={styles.root} testID="cart-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} testID="back-button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cart ({items.reduce((s, i) => s + i.quantity, 0)} items)</Text>
        {items.length > 0 && (
          <TouchableOpacity onPress={() => Alert.alert('Clear Cart', 'Remove all items?', [{ text: 'Cancel' }, { text: 'Clear', onPress: clearCart, style: 'destructive' }])} style={styles.headerBtn} testID="clear-cart-button">
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={items}
        keyExtractor={i => i.key}
        testID="cart-items-list"
        ListHeaderComponent={
          <View>
            {items.length > 0 && (
              <View style={styles.deliveryBanner} testID="delivery-banner">
                <Text style={styles.deliveryBannerText}>✓ Your order qualifies for FREE Prime delivery!</Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <CartItem item={item} onRemove={removeItem} onQtyChange={updateQuantity} onSaveForLater={handleSaveForLater} />
        )}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListFooterComponent={
          <View>
            <PromoCode applied={promoApplied} onApply={() => setPromoApplied(true)} />

            <View style={styles.summary} testID="order-summary">
              <Text style={styles.summaryTitle}>Order Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</Text>
                <Text style={styles.summaryValue} testID="subtotal-value">${subtotal.toFixed(2)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={[styles.summaryValue, { color: COLORS.success }]} testID="shipping-value">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</Text>
              </View>
              {promoApplied && (
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: COLORS.success }]}>Promo (SAVE10)</Text>
                  <Text style={[styles.summaryValue, { color: COLORS.success }]} testID="promo-discount">-${promoDiscount.toFixed(2)}</Text>
                </View>
              )}
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Estimated Tax</Text>
                <Text style={styles.summaryValue} testID="tax-value">${tax.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Order Total</Text>
                <Text style={styles.totalValue} testID="total-value">${finalTotal.toFixed(2)}</Text>
              </View>
            </View>

            {savedItems.length > 0 && (
              <View style={styles.savedSection} testID="saved-for-later">
                <Text style={styles.savedTitle}>Saved for Later ({savedItems.length})</Text>
                {savedItems.map(item => (
                  <View key={item.key} style={styles.savedItem} testID={`saved-item-${item.product.id}`}>
                    <Image source={{ uri: item.product.images[0] }} style={styles.savedImg} />
                    <View style={styles.savedInfo}>
                      <Text style={styles.savedName} numberOfLines={2}>{item.product.title}</Text>
                      <Text style={styles.savedPrice}>${item.product.price.toFixed(2)}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
            <View style={{ height: 120 }} />
          </View>
        }
      />

      <View style={styles.checkoutBar} testID="checkout-bar">
        <View>
          <Text style={styles.checkoutTotal} testID="checkout-total-display">${finalTotal.toFixed(2)}</Text>
          {shipping === 0 && <Text style={styles.checkoutFree}>FREE delivery included</Text>}
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout} testID="proceed-to-checkout" accessibilityLabel="Proceed to checkout" accessibilityRole="button">
          <Text style={styles.checkoutBtnText}>Proceed to Checkout →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.headerBg, flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.sm, paddingVertical: SPACING.md, paddingTop: SPACING.lg },
  headerBtn: { padding: SPACING.sm },
  backText: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '600' },
  headerTitle: { flex: 1, color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700', paddingHorizontal: SPACING.sm },
  clearText: { color: COLORS.primary, fontWeight: '600', fontSize: FONTS.sizes.sm },
  deliveryBanner: { backgroundColor: '#E8F5E9', padding: SPACING.md, margin: SPACING.base, borderRadius: RADIUS.md },
  deliveryBannerText: { color: COLORS.success, fontWeight: '600', fontSize: FONTS.sizes.sm },
  item: { backgroundColor: COLORS.white, flexDirection: 'row', padding: SPACING.base, gap: SPACING.md },
  itemImg: { width: 100, height: 100, borderRadius: RADIUS.md, backgroundColor: COLORS.lightGray },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, fontWeight: '500', lineHeight: 20, marginBottom: 4 },
  itemVariant: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginBottom: 4 },
  primeText: { fontSize: FONTS.sizes.xs, color: COLORS.prime, fontWeight: '700', fontStyle: 'italic', marginBottom: 2 },
  itemReturn: { fontSize: FONTS.sizes.xs, color: COLORS.success, marginBottom: 4 },
  itemPrice: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  unitPrice: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginVertical: SPACING.sm, gap: SPACING.sm },
  qtyBtn: { width: 30, height: 30, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  qtyBtnDisabled: { opacity: 0.4 },
  qtyBtnText: { fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
  qtyVal: { fontSize: FONTS.sizes.base, fontWeight: '700', minWidth: 24, textAlign: 'center' },
  actionRow: { flexDirection: 'row', gap: SPACING.sm, alignItems: 'center' },
  actionLink: { color: COLORS.secondary, fontSize: FONTS.sizes.xs, fontWeight: '600' },
  actionSep: { color: COLORS.border },
  sep: { height: 1, backgroundColor: COLORS.borderLight },
  promoBox: { backgroundColor: COLORS.white, margin: SPACING.base, borderRadius: RADIUS.md, padding: SPACING.md, ...SHADOW.sm },
  promoRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  promoIcon: { fontSize: 18 },
  promoText: { flex: 1, color: COLORS.secondary, fontWeight: '600', fontSize: FONTS.sizes.sm },
  promoArrow: { color: COLORS.textSecondary, fontSize: FONTS.sizes.xl },
  appliedPromo: { backgroundColor: '#E8F5E9', padding: SPACING.sm, borderRadius: RADIUS.sm },
  appliedPromoText: { color: COLORS.success, fontSize: FONTS.sizes.sm },
  appliedCode: { fontWeight: '700' },
  summary: { backgroundColor: COLORS.white, margin: SPACING.base, borderRadius: RADIUS.md, padding: SPACING.base, ...SHADOW.sm },
  summaryTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  summaryLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  summaryValue: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, fontWeight: '600' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: SPACING.md },
  totalLabel: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  totalValue: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary },
  savedSection: { backgroundColor: COLORS.white, margin: SPACING.base, borderRadius: RADIUS.md, padding: SPACING.base },
  savedTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  savedItem: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md },
  savedImg: { width: 70, height: 70, borderRadius: RADIUS.md },
  savedInfo: { flex: 1 },
  savedName: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, lineHeight: 18 },
  savedPrice: { fontSize: FONTS.sizes.sm, fontWeight: '700', marginTop: 4 },
  checkoutBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border, padding: SPACING.base, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', ...SHADOW.md },
  checkoutTotal: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary },
  checkoutFree: { fontSize: FONTS.sizes.xs, color: COLORS.success, fontWeight: '600' },
  checkoutBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  checkoutBtnText: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.black },
});
