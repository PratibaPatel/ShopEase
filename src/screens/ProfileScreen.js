import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView, StatusBar, Alert, Switch } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { navigationRef } from '../navigation/AppNavigator';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';

const goToRoot = (name) => {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(CommonActions.reset({ index: 0, routes: [{ name }] }));
  }
};

function MenuItem({ icon, label, value, onPress, showArrow = true, testID, isSwitch, switchVal, onSwitch }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} testID={testID} activeOpacity={isSwitch ? 1 : 0.7}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <Text style={styles.menuLabel}>{label}</Text>
      <View style={styles.menuRight}>
        {value ? <Text style={styles.menuValue}>{value}</Text> : null}
        {isSwitch ? <Switch value={switchVal} onValueChange={onSwitch} trackColor={{ true: COLORS.primary }} testID={`${testID}-switch`} /> : showArrow ? <Text style={styles.menuArrow}>›</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => { logout(); goToRoot('Login'); } },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.root} testID="profile-screen-guest">
        <View style={styles.header}><Text style={styles.headerTitle}>Account</Text></View>
        <View style={styles.guestSection}>
          <Text style={styles.guestIcon}>👤</Text>
          <Text style={styles.guestTitle}>Sign in to your account</Text>
          <Text style={styles.guestSubtitle}>Sign in to track orders, manage your wishlist, and get personalized recommendations.</Text>
          <TouchableOpacity style={styles.signInBtn} onPress={() => goToRoot('Login')} testID="guest-sign-in">
            <Text style={styles.signInBtnText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.createAccountBtn} onPress={() => goToRoot('Signup')} testID="guest-create-account">
            <Text style={styles.createAccountText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root} testID="profile-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}><Text style={styles.headerTitle}>Account</Text></View>

      <ScrollView testID="profile-scroll" showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard} testID="profile-header">
          <Image source={{ uri: user.avatar }} style={styles.avatar} testID="profile-avatar" />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName} testID="profile-name">{user.name}</Text>
            <Text style={styles.profileEmail} testID="profile-email">{user.email}</Text>
            {user.isPrime && <View style={styles.primeBadge}><Text style={styles.primeBadgeText}>✦ prime member</Text></View>}
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={() => {}} testID="edit-profile-button">
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow} testID="account-stats">
          {[{ label: 'Orders', value: '12', icon: '📦' }, { label: 'Wishlist', value: '8', icon: '❤️' }, { label: 'Reviews', value: '5', icon: '⭐' }].map(s => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Orders & Shopping</Text>
        <View style={styles.menuSection}>
          <MenuItem icon="📦" label="Your Orders" onPress={() => navigation.navigate('Orders')} testID="menu-orders" />
          <MenuItem icon="🔄" label="Returns & Refunds" onPress={() => {}} testID="menu-returns" />
          <MenuItem icon="❤️" label="Wishlist" onPress={() => navigation.navigate('Wishlist')} testID="menu-wishlist" />
          <MenuItem icon="🔁" label="Subscribe & Save" onPress={() => {}} testID="menu-subscribe-save" />
          <MenuItem icon="🎁" label="Gift Cards" value="$45.00 balance" onPress={() => {}} testID="menu-gift-cards" />
        </View>

        <Text style={styles.sectionTitle}>Account Settings</Text>
        <View style={styles.menuSection}>
          <MenuItem icon="📍" label="Manage Addresses" onPress={() => {}} testID="menu-addresses" />
          <MenuItem icon="💳" label="Payment Methods" onPress={() => {}} testID="menu-payment" />
          <MenuItem icon="🔒" label="Change Password" onPress={() => {}} testID="menu-password" />
          <MenuItem icon="🔔" label="Push Notifications" isSwitch switchVal={notifications} onSwitch={setNotifications} testID="menu-notifications" />
          <MenuItem icon="🌙" label="Dark Mode" isSwitch switchVal={darkMode} onSwitch={setDarkMode} testID="menu-dark-mode" />
          <MenuItem icon="🌍" label="Language" value="English" onPress={() => {}} testID="menu-language" />
        </View>

        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.menuSection}>
          <MenuItem icon="❓" label="Help Center" onPress={() => {}} testID="menu-help" />
          <MenuItem icon="💬" label="Contact Us" onPress={() => {}} testID="menu-contact" />
          <MenuItem icon="📋" label="Privacy Policy" onPress={() => {}} testID="menu-privacy" />
          <MenuItem icon="📄" label="Terms of Service" onPress={() => {}} testID="menu-terms" />
          <MenuItem icon="⭐" label="Rate the App" onPress={() => {}} testID="menu-rate" />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} testID="logout-button">
          <Text style={styles.logoutText}>🚪 Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version} testID="app-version">ShopEase v1.0.0 · Build 100</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.headerBg, padding: SPACING.base, paddingTop: SPACING.lg },
  headerTitle: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '700' },
  profileCard: { backgroundColor: COLORS.white, flexDirection: 'row', alignItems: 'center', padding: SPACING.base, gap: SPACING.md, ...SHADOW.sm },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.lightGray },
  profileInfo: { flex: 1 },
  profileName: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  profileEmail: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  primeBadge: { backgroundColor: COLORS.prime, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.sm, marginTop: 4 },
  primeBadgeText: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '700', fontStyle: 'italic' },
  editBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.sm, paddingHorizontal: SPACING.md, paddingVertical: 6 },
  editBtnText: { color: COLORS.secondary, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  statsRow: { backgroundColor: COLORS.white, flexDirection: 'row', marginTop: 1, marginBottom: SPACING.md },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: SPACING.md },
  statIcon: { fontSize: 22, marginBottom: 4 },
  statValue: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  sectionTitle: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textSecondary, paddingHorizontal: SPACING.base, paddingTop: SPACING.md, paddingBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  menuSection: { backgroundColor: COLORS.white, ...SHADOW.sm, marginBottom: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.base, paddingVertical: SPACING.md, gap: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  menuIcon: { fontSize: 20, width: 28 },
  menuLabel: { flex: 1, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  menuValue: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  menuArrow: { color: COLORS.textLight, fontSize: FONTS.sizes.xl },
  logoutBtn: { margin: SPACING.base, marginTop: SPACING.xl, borderWidth: 1.5, borderColor: COLORS.error, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center' },
  logoutText: { color: COLORS.error, fontWeight: '700', fontSize: FONTS.sizes.base },
  version: { textAlign: 'center', color: COLORS.textLight, fontSize: FONTS.sizes.xs, paddingBottom: SPACING.xxl },
  guestSection: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl },
  guestIcon: { fontSize: 64, marginBottom: SPACING.lg },
  guestTitle: { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.sm, textAlign: 'center' },
  guestSubtitle: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.xl },
  signInBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, paddingHorizontal: SPACING.xxl, alignItems: 'center', marginBottom: SPACING.sm, width: '100%' },
  signInBtnText: { fontWeight: '700', color: COLORS.black, fontSize: FONTS.sizes.base },
  createAccountBtn: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center', width: '100%' },
  createAccountText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: FONTS.sizes.base },
});
