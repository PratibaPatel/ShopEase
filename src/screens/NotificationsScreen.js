import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';
import { MOCK_NOTIFICATIONS } from '../data/mockData';
import EmptyState from '../components/EmptyState';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const markRead = (id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const dismiss = (id) => setNotifications(prev => prev.filter(n => n.id !== id));

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <View style={styles.root} testID="notifications-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} testID="back-button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead} style={styles.headerBtn} testID="mark-all-read">
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {notifications.length === 0 ? (
        <EmptyState icon="🔔" title="No notifications" subtitle="You're all caught up! We'll notify you about deals, deliveries, and order updates." testID="notifications-empty-state" />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={n => n.id}
          testID="notifications-list"
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.notifCard, !item.read && styles.notifUnread]}
              onPress={() => { markRead(item.id); item.orderId && navigation.navigate('Orders'); }}
              testID={`notification-${item.id}`}
            >
              <View style={styles.notifIconWrap}><Text style={styles.notifIcon}>{item.icon}</Text></View>
              <View style={styles.notifContent}>
                <View style={styles.notifHeader}>
                  <Text style={[styles.notifTitle, !item.read && styles.notifTitleUnread]} testID={`notif-title-${item.id}`}>{item.title}</Text>
                  {!item.read && <View style={styles.unreadDot} testID={`unread-dot-${item.id}`} />}
                </View>
                <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
                <Text style={styles.notifTime}>{item.time}</Text>
              </View>
              <TouchableOpacity onPress={() => dismiss(item.id)} style={styles.dismissBtn} testID={`dismiss-notification-${item.id}`} hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                <Text style={styles.dismissIcon}>✕</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.headerBg, flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.sm, paddingVertical: SPACING.md, paddingTop: SPACING.lg },
  headerBtn: { padding: SPACING.sm },
  backText: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '600' },
  headerTitle: { flex: 1, color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700', paddingHorizontal: SPACING.sm },
  markAllText: { color: COLORS.primary, fontSize: FONTS.sizes.xs, fontWeight: '600' },
  notifCard: { backgroundColor: COLORS.white, flexDirection: 'row', padding: SPACING.md, gap: SPACING.md, alignItems: 'flex-start' },
  notifUnread: { backgroundColor: '#FFF8F0' },
  notifIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  notifIcon: { fontSize: 22 },
  notifContent: { flex: 1 },
  notifHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 4 },
  notifTitle: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, fontWeight: '500', lineHeight: 20 },
  notifTitleUnread: { fontWeight: '700' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, flexShrink: 0 },
  notifBody: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, lineHeight: 18 },
  notifTime: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 4 },
  dismissBtn: { padding: SPACING.sm },
  dismissIcon: { color: COLORS.textLight, fontSize: 14 },
  sep: { height: 1, backgroundColor: COLORS.borderLight },
});
