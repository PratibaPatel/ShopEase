import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, StatusBar, ScrollView } from 'react-native';
import { useCart } from '../../context/CartContext';
import { COLORS, FONTS, SPACING, RADIUS } from '../../theme';

export default function OrderConfirmationScreen({ navigation }) {
  const { clearCart } = useCart();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const orderId = `ORD-2024-${Math.floor(10000 + Math.random() * 90000)}`;

  useEffect(() => {
    clearCart();
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.root} testID="order-confirmation-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Animated.View style={[styles.successIcon, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.checkmark}>✓</Text>
        </Animated.View>
        <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
          <Text style={styles.title} testID="confirmation-title">Order Placed!</Text>
          <Text style={styles.subtitle}>Thank you for your order. We'll send you a confirmation email shortly.</Text>
          <View style={styles.orderBox} testID="order-id-box">
            <Text style={styles.orderLabel}>Order ID</Text>
            <Text style={styles.orderId} testID="order-id">{orderId}</Text>
          </View>
          <View style={styles.trackingSteps} testID="tracking-steps">
            {[
              { icon: '✓', label: 'Order Confirmed', done: true },
              { icon: '📦', label: 'Processing', done: false },
              { icon: '🚚', label: 'Out for Delivery', done: false },
              { icon: '🏠', label: 'Delivered', done: false },
            ].map((step, i) => (
              <View key={i} style={styles.trackStep} testID={`track-step-${i}`}>
                <View style={[styles.trackDot, step.done && styles.trackDotDone]}><Text style={[styles.trackIcon, step.done && styles.trackIconDone]}>{step.icon}</Text></View>
                <Text style={[styles.trackLabel, step.done && styles.trackLabelDone]}>{step.label}</Text>
                {i < 3 && <View style={[styles.trackLine, step.done && styles.trackLineDone]} />}
              </View>
            ))}
          </View>
          <View style={styles.deliveryInfo} testID="estimated-delivery">
            <Text style={styles.deliveryTitle}>Estimated Delivery</Text>
            <Text style={styles.deliveryDate}>Tomorrow, Jun 24</Text>
            <Text style={styles.deliveryNote}>📦 Your package will arrive between 8 AM – 8 PM</Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.trackBtn} onPress={() => navigation.navigate('Orders')} testID="track-order-button">
          <Text style={styles.trackBtnText}>Track Your Order</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.navigate('Home')} testID="continue-shopping-button">
          <Text style={styles.continueBtnText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.white },
  scroll: { flexGrow: 1, alignItems: 'center', padding: SPACING.xl },
  successIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xl, marginTop: SPACING.xxl },
  checkmark: { color: COLORS.white, fontSize: 48, fontWeight: '700' },
  title: { fontSize: FONTS.sizes.xxxl, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.sm, textAlign: 'center' },
  subtitle: { fontSize: FONTS.sizes.base, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: SPACING.xl, paddingHorizontal: SPACING.md },
  orderBox: { backgroundColor: COLORS.lightGray, borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center', marginBottom: SPACING.xl, width: '100%' },
  orderLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600', marginBottom: 4 },
  orderId: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: 1 },
  trackingSteps: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', width: '100%', marginBottom: SPACING.xl },
  trackStep: { alignItems: 'center', flex: 1 },
  trackDot: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  trackDotDone: { backgroundColor: COLORS.success },
  trackIcon: { fontSize: 16 },
  trackIconDone: { color: COLORS.white },
  trackLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, textAlign: 'center' },
  trackLabelDone: { color: COLORS.success, fontWeight: '700' },
  trackLine: { position: 'absolute', top: 18, left: '50%', width: '100%', height: 2, backgroundColor: COLORS.border, zIndex: -1 },
  trackLineDone: { backgroundColor: COLORS.success },
  deliveryInfo: { backgroundColor: '#E8F5E9', borderRadius: RADIUS.lg, padding: SPACING.lg, width: '100%', alignItems: 'center' },
  deliveryTitle: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600', marginBottom: 4 },
  deliveryDate: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8 },
  deliveryNote: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  footer: { backgroundColor: COLORS.white, padding: SPACING.base, borderTopWidth: 1, borderTopColor: COLORS.border, gap: SPACING.sm },
  trackBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  trackBtnText: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.black },
  continueBtn: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  continueBtnText: { fontSize: FONTS.sizes.base, fontWeight: '600', color: COLORS.textSecondary },
});
