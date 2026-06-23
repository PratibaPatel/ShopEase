import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';

const TRACKING_EVENTS = [
  { label: 'Delivered', detail: 'Package delivered to front door', time: 'Jun 18, 2:34 PM', done: true },
  { label: 'Out for Delivery', detail: 'With delivery associate', time: 'Jun 18, 9:01 AM', done: true },
  { label: 'Arrived at Facility', detail: 'Chicago Sorting Center', time: 'Jun 17, 11:45 PM', done: true },
  { label: 'In Transit', detail: 'Departed Dallas Distribution Center', time: 'Jun 17, 6:20 AM', done: true },
  { label: 'Order Shipped', detail: 'Handed to carrier', time: 'Jun 16, 3:10 PM', done: true },
  { label: 'Order Confirmed', detail: 'Payment processed', time: 'Jun 15, 10:00 AM', done: true },
];

export default function OrderDetailScreen({ navigation, route }) {
  const { order } = route.params;

  return (
    <View style={styles.root} testID="order-detail-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} testID="back-button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView testID="order-detail-scroll" showsVerticalScrollIndicator={false}>
        <View style={styles.statusCard} testID="order-status-card">
          <View style={[styles.statusBadge, { backgroundColor: order.statusColor + '20', borderColor: order.statusColor }]}>
            <Text style={[styles.statusText, { color: order.statusColor }]}>{order.status}</Text>
          </View>
          <Text style={styles.orderId} testID="detail-order-id">Order #{order.id}</Text>
          <Text style={styles.orderDate}>Placed on {order.date}</Text>
          {order.deliveredDate && <Text style={styles.deliveredText}>✓ Delivered on {order.deliveredDate}</Text>}
        </View>

        <View style={styles.section} testID="order-items-section">
          <Text style={styles.sectionTitle}>Items Ordered</Text>
          {order.items.map((item, i) => (
            <View key={i} style={styles.itemRow} testID={`order-item-${i}`}>
              <Image source={{ uri: item.image }} style={styles.itemImage} />
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.itemVariant}>{item.variant}</Text>
                <View style={styles.itemFooter}>
                  <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
                  <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section} testID="order-tracking-section">
          <Text style={styles.sectionTitle}>Tracking History</Text>
          <Text style={styles.trackingNum} testID="tracking-number">Tracking: {order.trackingNumber || 'TRK-7823491023'}</Text>
          {TRACKING_EVENTS.slice(0, order.status === 'Delivered' ? 6 : order.status.includes('Transit') ? 4 : 2).map((evt, i) => (
            <View key={i} style={styles.trackRow} testID={`tracking-event-${i}`}>
              <View style={styles.trackDotCol}>
                <View style={[styles.trackDot, evt.done && styles.trackDotDone]} />
                {i < 5 && <View style={[styles.trackLine, evt.done && styles.trackLineDone]} />}
              </View>
              <View style={styles.trackContent}>
                <Text style={[styles.trackLabel, evt.done && styles.trackLabelDone]}>{evt.label}</Text>
                <Text style={styles.trackDetail}>{evt.detail}</Text>
                <Text style={styles.trackTime}>{evt.time}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section} testID="order-address-section">
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressBox}>
            <Text style={styles.addressName}>{order.address?.name || 'Alex Johnson'}</Text>
            <Text style={styles.addressLine}>{order.address?.line1 || '123 Main Street, Apt 4B'}</Text>
            <Text style={styles.addressLine}>{order.address?.city || 'Chicago, IL 60601'}</Text>
          </View>
        </View>

        <View style={styles.section} testID="order-payment-section">
          <Text style={styles.sectionTitle}>Payment</Text>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentCard}>💳 Visa •••• 4242</Text>
            <Text style={styles.paymentAmount}>${order.total.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.section} testID="order-summary-section">
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Subtotal</Text><Text style={styles.summaryValue}>${(order.total * 0.92).toFixed(2)}</Text></View>
          <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Shipping</Text><Text style={[styles.summaryValue, { color: COLORS.success }]}>FREE</Text></View>
          <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Tax</Text><Text style={styles.summaryValue}>${(order.total * 0.08).toFixed(2)}</Text></View>
          <View style={[styles.summaryRow, styles.summaryTotal]}><Text style={styles.summaryTotalLabel}>Total</Text><Text style={styles.summaryTotalValue}>${order.total.toFixed(2)}</Text></View>
        </View>

        <View style={styles.actionsSection}>
          {order.status === 'Delivered' && (
            <TouchableOpacity style={styles.actionBtn} testID="return-btn">
              <Text style={styles.actionBtnText}>Return or Replace Items</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.actionBtn} testID="invoice-btn">
            <Text style={styles.actionBtnText}>Download Invoice</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} testID="contact-seller-btn">
            <Text style={styles.actionBtnText}>Contact Seller</Text>
          </TouchableOpacity>
          {order.status !== 'Delivered' && (
            <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} testID="cancel-order-btn">
              <Text style={styles.cancelBtnText}>Cancel Order</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.headerBg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.sm, paddingTop: SPACING.lg },
  backBtn: { padding: SPACING.sm, width: 40 },
  backText: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '600' },
  headerTitle: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700' },
  statusCard: { backgroundColor: COLORS.white, alignItems: 'center', padding: SPACING.xl, ...SHADOW.sm, marginBottom: SPACING.sm },
  statusBadge: { borderWidth: 1, borderRadius: RADIUS.sm, paddingHorizontal: 12, paddingVertical: 4, marginBottom: SPACING.md },
  statusText: { fontWeight: '700', fontSize: FONTS.sizes.sm },
  orderId: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  orderDate: { color: COLORS.textSecondary, fontSize: FONTS.sizes.sm },
  deliveredText: { color: COLORS.success, fontSize: FONTS.sizes.sm, fontWeight: '600', marginTop: 4 },
  section: { backgroundColor: COLORS.white, padding: SPACING.base, marginBottom: SPACING.sm, ...SHADOW.sm },
  sectionTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  itemRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md },
  itemImage: { width: 72, height: 72, borderRadius: RADIUS.sm, backgroundColor: COLORS.lightGray },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 20, marginBottom: 2 },
  itemVariant: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginBottom: 4 },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  itemQty: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  itemPrice: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textPrimary },
  trackingNum: { fontSize: FONTS.sizes.xs, color: COLORS.secondary, fontWeight: '600', marginBottom: SPACING.md },
  trackRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: 0 },
  trackDotCol: { alignItems: 'center', width: 20 },
  trackDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: COLORS.border, backgroundColor: COLORS.white, marginTop: 2 },
  trackDotDone: { borderColor: COLORS.success, backgroundColor: COLORS.success },
  trackLine: { width: 2, flex: 1, backgroundColor: COLORS.border, minHeight: 28, marginVertical: 2 },
  trackLineDone: { backgroundColor: COLORS.success },
  trackContent: { flex: 1, paddingBottom: SPACING.md },
  trackLabel: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary },
  trackLabelDone: { color: COLORS.textPrimary },
  trackDetail: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 2 },
  trackTime: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 2 },
  addressBox: { backgroundColor: COLORS.background, borderRadius: RADIUS.sm, padding: SPACING.md, borderLeftWidth: 3, borderLeftColor: COLORS.primary },
  addressName: { fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  addressLine: { color: COLORS.textSecondary, fontSize: FONTS.sizes.sm },
  paymentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paymentCard: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary },
  paymentAmount: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryLabel: { color: COLORS.textSecondary, fontSize: FONTS.sizes.sm },
  summaryValue: { color: COLORS.textPrimary, fontSize: FONTS.sizes.sm },
  summaryTotal: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: SPACING.sm, paddingTop: SPACING.sm },
  summaryTotalLabel: { fontWeight: '700', fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  summaryTotalValue: { fontWeight: '800', fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
  actionsSection: { padding: SPACING.base, gap: SPACING.sm, paddingBottom: SPACING.xxl },
  actionBtn: { borderWidth: 1.5, borderColor: COLORS.secondary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  actionBtnText: { color: COLORS.secondary, fontWeight: '600', fontSize: FONTS.sizes.sm },
  cancelBtn: { borderColor: COLORS.error },
  cancelBtnText: { color: COLORS.error, fontWeight: '600', fontSize: FONTS.sizes.sm },
});
