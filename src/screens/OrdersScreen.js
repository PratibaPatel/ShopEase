import React, { useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';
import { MOCK_ORDERS } from '../data/mockData';
import EmptyState from '../components/EmptyState';

const TABS = ['All', 'In Transit', 'Delivered', 'Cancelled'];

export default function OrdersScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('All');
  const orders = activeTab === 'All' ? MOCK_ORDERS : MOCK_ORDERS.filter(o => o.status.includes(activeTab === 'In Transit' ? 'Transit' : activeTab === 'Delivered' ? 'Delivered' : 'Cancelled'));

  return (
    <View style={styles.root} testID="orders-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Orders</Text>
      </View>

      <View style={styles.tabs} testID="order-filter-tabs">
        {TABS.map(t => (
          <TouchableOpacity key={t} style={[styles.tab, activeTab === t && styles.tabActive]} onPress={() => setActiveTab(t)} testID={`orders-tab-${t.toLowerCase().replace(' ', '-')}`}>
            <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {orders.length === 0 ? (
        <EmptyState icon="📦" title="No orders found" subtitle="You haven't placed any orders in this category yet." actionLabel="Start Shopping" onAction={() => navigation.navigate('Home')} testID="orders-empty-state" />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={o => o.id}
          contentContainerStyle={styles.list}
          testID="orders-list"
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.orderCard, SHADOW.sm]} onPress={() => navigation.navigate('OrderDetail', { order: item })} testID={`order-${item.id}`}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderId} testID={`order-id-${item.id}`}>#{item.id}</Text>
                  <Text style={styles.orderDate}>{item.date}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: item.statusColor + '20', borderColor: item.statusColor }]}>
                  <Text style={[styles.statusText, { color: item.statusColor }]} testID={`order-status-${item.id}`}>{item.status}</Text>
                </View>
              </View>

              <View style={styles.itemsPreview}>
                {item.items.slice(0, 3).map((it, i) => (
                  <Image key={i} source={{ uri: it.image }} style={styles.itemThumb} />
                ))}
                {item.items.length > 3 && <View style={styles.moreItems}><Text style={styles.moreItemsText}>+{item.items.length - 3}</Text></View>}
                <View style={styles.itemsInfo}>
                  <Text style={styles.itemsCount}>{item.items.length} item{item.items.length > 1 ? 's' : ''}</Text>
                  <Text style={styles.orderTotal} testID={`order-total-${item.id}`}>${item.total.toFixed(2)}</Text>
                </View>
              </View>

              {item.deliveredDate && (
                <View style={styles.deliveredBanner}>
                  <Text style={styles.deliveredText}>✓ Delivered on {item.deliveredDate}</Text>
                </View>
              )}

              <View style={styles.orderActions}>
                <TouchableOpacity style={styles.orderActionBtn} onPress={() => navigation.navigate('OrderDetail', { order: item })} testID={`track-order-${item.id}`}>
                  <Text style={styles.orderActionText}>Track Order</Text>
                </TouchableOpacity>
                {item.status === 'Delivered' && (
                  <TouchableOpacity style={styles.orderActionBtn} testID={`return-order-${item.id}`}>
                    <Text style={styles.orderActionText}>Return Items</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.orderActionBtn} testID={`reorder-${item.id}`}>
                  <Text style={styles.orderActionText}>Reorder</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.headerBg, padding: SPACING.base, paddingTop: SPACING.lg },
  headerTitle: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '700' },
  tabs: { backgroundColor: COLORS.white, flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, paddingVertical: SPACING.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, fontWeight: '600' },
  tabTextActive: { color: COLORS.primary },
  list: { padding: SPACING.base, gap: SPACING.md },
  orderCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.base },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.md },
  orderId: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textPrimary },
  orderDate: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 2 },
  statusBadge: { borderWidth: 1, borderRadius: RADIUS.sm, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  itemsPreview: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  itemThumb: { width: 56, height: 56, borderRadius: RADIUS.sm, backgroundColor: COLORS.lightGray },
  moreItems: { width: 56, height: 56, borderRadius: RADIUS.sm, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  moreItemsText: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textSecondary },
  itemsInfo: { flex: 1 },
  itemsCount: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  orderTotal: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  deliveredBanner: { backgroundColor: '#E8F5E9', borderRadius: RADIUS.sm, padding: SPACING.sm, marginBottom: SPACING.sm },
  deliveredText: { color: COLORS.success, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  orderActions: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  orderActionBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.sm, paddingHorizontal: SPACING.md, paddingVertical: 6 },
  orderActionText: { color: COLORS.secondary, fontSize: FONTS.sizes.xs, fontWeight: '600' },
});
