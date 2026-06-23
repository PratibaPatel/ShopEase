import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../theme';
import { DELIVERY_OPTIONS } from '../../data/mockData';

export default function DeliveryScreen({ navigation }) {
  const [selected, setSelected] = useState(DELIVERY_OPTIONS[0].id);

  return (
    <View style={styles.root} testID="delivery-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} testID="back-button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery Options</Text>
      </View>

      <View style={styles.steps} testID="checkout-steps">
        {['Address', 'Delivery', 'Payment', 'Review'].map((s, i) => (
          <View key={s} style={styles.stepWrap}>
            <View style={[styles.stepDot, i <= 1 && styles.stepDotActive]}><Text style={[styles.stepNum, i <= 1 && styles.stepNumActive]}>{i + 1}</Text></View>
            <Text style={[styles.stepLabel, i === 1 && styles.stepLabelActive]}>{s}</Text>
            {i < 3 && <View style={[styles.stepLine, i === 0 && styles.stepLineDone]} />}
          </View>
        ))}
      </View>

      <View style={styles.body}>
        <Text style={styles.sectionTitle}>Choose Delivery Speed</Text>
        {DELIVERY_OPTIONS.map(opt => (
          <TouchableOpacity key={opt.id} style={[styles.optCard, selected === opt.id && styles.optCardSelected, SHADOW.sm]} onPress={() => setSelected(opt.id)} testID={`delivery-option-${opt.id}`}>
            <View style={[styles.radio, selected === opt.id && styles.radioActive]}>
              {selected === opt.id && <View style={styles.radioDot} />}
            </View>
            <View style={styles.optInfo}>
              <View style={styles.optHeader}>
                <Text style={styles.optName}>{opt.name}</Text>
                {opt.badge && <View style={[styles.optBadge, opt.isPrime && styles.primeBadge]}><Text style={styles.optBadgeText}>{opt.badge}</Text></View>}
              </View>
              <Text style={styles.optSubtitle}>{opt.subtitle}</Text>
              <Text style={[styles.optPrice, opt.price === 0 && styles.optPriceFree]}>{opt.price === 0 ? 'FREE' : `$${opt.price.toFixed(2)}`}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.navigate('CheckoutPayment')} testID="continue-to-payment">
          <Text style={styles.continueBtnText}>Continue to Payment →</Text>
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
  body: { flex: 1, padding: SPACING.base },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  optCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md, flexDirection: 'row', gap: SPACING.md, alignItems: 'flex-start', borderWidth: 2, borderColor: COLORS.white },
  optCardSelected: { borderColor: COLORS.primary },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  radioActive: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  optInfo: { flex: 1 },
  optHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 4 },
  optName: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary },
  optBadge: { backgroundColor: COLORS.textPrimary, paddingHorizontal: 6, paddingVertical: 2, borderRadius: RADIUS.sm },
  primeBadge: { backgroundColor: COLORS.prime },
  optBadgeText: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '700' },
  optSubtitle: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: 4 },
  optPrice: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textPrimary },
  optPriceFree: { color: COLORS.success },
  footer: { backgroundColor: COLORS.white, padding: SPACING.base, borderTopWidth: 1, borderTopColor: COLORS.border },
  continueBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  continueBtnText: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.black },
});
