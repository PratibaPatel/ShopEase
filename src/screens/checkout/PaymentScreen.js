import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { useCart } from '../../context/CartContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../theme';
import { MOCK_PAYMENT_METHODS } from '../../data/mockData';

const CARD_ICONS = { visa: '💳', mastercard: '💳', amex: '💳' };

export default function PaymentScreen({ navigation }) {
  const { total } = useCart();
  const [selected, setSelected] = useState(MOCK_PAYMENT_METHODS[0].id);
  const [loading, setLoading] = useState(false);

  const handlePlaceOrder = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    setLoading(false);
    navigation.navigate('OrderConfirmation');
  };

  return (
    <View style={styles.root} testID="payment-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} testID="back-button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment</Text>
      </View>

      <View style={styles.steps} testID="checkout-steps">
        {['Address', 'Delivery', 'Payment', 'Review'].map((s, i) => (
          <View key={s} style={styles.stepWrap}>
            <View style={[styles.stepDot, i <= 2 && styles.stepDotActive]}><Text style={[styles.stepNum, i <= 2 && styles.stepNumActive]}>{i + 1}</Text></View>
            <Text style={[styles.stepLabel, i === 2 && styles.stepLabelActive]}>{s}</Text>
            {i < 3 && <View style={[styles.stepLine, i < 2 && styles.stepLineDone]} />}
          </View>
        ))}
      </View>

      <ScrollView style={styles.scroll} testID="payment-scroll">
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saved Payment Methods</Text>
          {MOCK_PAYMENT_METHODS.map(pm => (
            <TouchableOpacity key={pm.id} style={[styles.pmCard, selected === pm.id && styles.pmCardSelected, SHADOW.sm]} onPress={() => setSelected(pm.id)} testID={`payment-method-${pm.id}`}>
              <View style={[styles.radio, selected === pm.id && styles.radioActive]}>
                {selected === pm.id && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.pmIcon}>{CARD_ICONS[pm.type]}</Text>
              <View style={styles.pmInfo}>
                <Text style={styles.pmName}>{pm.type.charAt(0).toUpperCase() + pm.type.slice(1)} •••• {pm.last4}</Text>
                <Text style={styles.pmExpiry}>Expires {pm.expiry}</Text>
                {pm.isDefault && <Text style={styles.pmDefault}>Default</Text>}
              </View>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.addPmBtn} testID="add-payment-method">
            <Text style={styles.addPmText}>+ Add Credit/Debit Card</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addPmBtn} testID="add-gift-card">
            <Text style={styles.addPmText}>🎁 Add Gift Card</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.orderReview} testID="order-review-summary">
          <Text style={styles.sectionTitle}>Order Total</Text>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total to pay</Text>
            <Text style={styles.totalValue} testID="payment-total">${total.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.secureRow} testID="secure-badge">
          <Text style={styles.secureIcon}>🔒</Text>
          <Text style={styles.secureText}>All transactions are secured with 256-bit SSL encryption</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.placeOrderBtn, loading && styles.btnDisabled]} onPress={handlePlaceOrder} disabled={loading} testID="place-order-button" accessibilityLabel="Place order" accessibilityRole="button">
          {loading ? <Text style={styles.placeOrderText}>⏳ Processing Order...</Text> : <Text style={styles.placeOrderText}>🔒 Place Your Order · ${total.toFixed(2)}</Text>}
        </TouchableOpacity>
        <Text style={styles.termsText}>By placing your order, you agree to our Terms of Service and Privacy Policy.</Text>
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
  steps: { backgroundColor: COLORS.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  stepWrap: { flexDirection: 'row', alignItems: 'center' },
  stepDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  stepDotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNum: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.textLight },
  stepNumActive: { color: COLORS.black },
  stepLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginHorizontal: 4 },
  stepLabelActive: { color: COLORS.primary, fontWeight: '700' },
  stepLine: { width: 20, height: 1, backgroundColor: COLORS.border },
  stepLineDone: { backgroundColor: COLORS.primary },
  scroll: { flex: 1 },
  section: { padding: SPACING.base },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  pmCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, borderWidth: 2, borderColor: COLORS.white },
  pmCardSelected: { borderColor: COLORS.primary },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  pmIcon: { fontSize: 24 },
  pmInfo: { flex: 1 },
  pmName: { fontSize: FONTS.sizes.base, fontWeight: '600', color: COLORS.textPrimary },
  pmExpiry: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  pmDefault: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: '600' },
  addPmBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', marginBottom: SPACING.sm, backgroundColor: COLORS.white },
  addPmText: { color: COLORS.secondary, fontWeight: '600', fontSize: FONTS.sizes.sm },
  orderReview: { padding: SPACING.base, backgroundColor: COLORS.white, margin: SPACING.base, borderRadius: RADIUS.md },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: FONTS.sizes.lg, color: COLORS.textSecondary },
  totalValue: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.textPrimary },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, padding: SPACING.base, margin: SPACING.base, backgroundColor: '#F0F8FF', borderRadius: RADIUS.md },
  secureIcon: { fontSize: 20 },
  secureText: { flex: 1, fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, lineHeight: 18 },
  footer: { backgroundColor: COLORS.white, padding: SPACING.base, borderTopWidth: 1, borderTopColor: COLORS.border },
  placeOrderBtn: { backgroundColor: '#FFA41C', borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center', marginBottom: SPACING.sm },
  btnDisabled: { opacity: 0.7 },
  placeOrderText: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.black },
  termsText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18 },
});
