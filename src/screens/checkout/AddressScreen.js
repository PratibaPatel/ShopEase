import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList, StatusBar,
  Modal, TextInput, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../theme';
import { MOCK_ADDRESSES } from '../../data/mockData';

const EMPTY_FORM = { name: '', street: '', apt: '', city: '', state: '', zip: '', country: 'United States', phone: '' };

// ─── Address Form Modal ──────────────────────────────────────────────────────

function FormField({ label, value, onChange, error, placeholder, keyboardType, maxLength, testID, autoCapitalize }) {
  return (
    <View style={ms.fieldWrap}>
      <Text style={ms.fieldLabel}>{label}</Text>
      <TextInput
        style={[ms.fieldInput, error && ms.fieldInputError]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textLight}
        keyboardType={keyboardType || 'default'}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize || 'words'}
        autoCorrect={false}
        testID={testID}
      />
      {error ? <Text style={ms.fieldError} testID={`${testID}-error`}>{error}</Text> : null}
    </View>
  );
}

function AddressFormModal({ visible, address, onClose, onSave }) {
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setForm(address
        ? { name: address.name, street: address.street, apt: address.apt || '', city: address.city, state: address.state, zip: address.zip, country: address.country || 'United States', phone: address.phone || '' }
        : { ...EMPTY_FORM });
      setErrors({});
    }
  }, [visible, address]);

  const set = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    setErrors(p => ({ ...p, [key]: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.street.trim()) e.street = 'Street address is required';
    if (!form.city.trim()) e.city = 'City is required';
    if (!form.state.trim()) e.state = 'State is required';
    else if (form.state.trim().length < 2) e.state = 'Use 2-letter code (e.g. CA)';
    if (!form.zip.trim()) e.zip = 'ZIP code is required';
    else if (!/^\d{5}(-\d{4})?$/.test(form.zip.trim())) e.zip = 'Enter a valid 5-digit ZIP';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 900));
    setSaving(false);
    onSave({ ...form, state: form.state.toUpperCase() });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={ms.overlay} testID="address-form-overlay">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={ms.kavWrap}>
          <View style={ms.sheet} testID="address-form-modal">
            <View style={ms.sheetHeader}>
              <Text style={ms.sheetTitle}>{address ? 'Edit Address' : 'Add New Address'}</Text>
              <TouchableOpacity onPress={onClose} testID="close-address-modal" hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                <Text style={ms.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={ms.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <FormField
                label="Full Name *" value={form.name} onChange={v => set('name', v)}
                error={errors.name} placeholder="Alex Johnson" testID="address-name-input"
              />
              <FormField
                label="Street Address *" value={form.street} onChange={v => set('street', v)}
                error={errors.street} placeholder="123 Main Street" testID="address-street-input"
              />
              <FormField
                label="Apt / Suite / Unit" value={form.apt} onChange={v => set('apt', v)}
                placeholder="Apt 4B (optional)" testID="address-apt-input"
              />

              <View style={ms.row}>
                <View style={{ flex: 2, marginRight: SPACING.sm }}>
                  <FormField
                    label="City *" value={form.city} onChange={v => set('city', v)}
                    error={errors.city} placeholder="San Francisco" testID="address-city-input"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <FormField
                    label="State *" value={form.state} onChange={v => set('state', v.toUpperCase())}
                    error={errors.state} placeholder="CA" maxLength={2} testID="address-state-input"
                    autoCapitalize="characters"
                  />
                </View>
              </View>

              <View style={ms.row}>
                <View style={{ flex: 1, marginRight: SPACING.sm }}>
                  <FormField
                    label="ZIP Code *" value={form.zip} onChange={v => set('zip', v)}
                    error={errors.zip} placeholder="94102" keyboardType="numeric" maxLength={10}
                    testID="address-zip-input"
                  />
                </View>
                <View style={{ flex: 2 }}>
                  <FormField
                    label="Country" value={form.country} onChange={v => set('country', v)}
                    placeholder="United States" testID="address-country-input"
                  />
                </View>
              </View>

              <FormField
                label="Phone Number" value={form.phone} onChange={v => set('phone', v)}
                placeholder="+1 (415) 555-0192" keyboardType="phone-pad"
                testID="address-phone-input" autoCapitalize="none"
              />

              <View style={ms.btnRow}>
                <TouchableOpacity style={ms.cancelBtn} onPress={onClose} testID="cancel-address-form">
                  <Text style={ms.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[ms.saveBtn, saving && ms.saveBtnDisabled]}
                  onPress={handleSave}
                  disabled={saving}
                  testID="save-address-button"
                >
                  {saving
                    ? <ActivityIndicator color={COLORS.black} testID="save-address-loader" />
                    : <Text style={ms.saveText}>{address ? 'Save Changes' : 'Add Address'}</Text>
                  }
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const ms = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  kavWrap: { maxHeight: '95%' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, overflow: 'hidden' },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.base, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  sheetTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  closeBtn: { fontSize: FONTS.sizes.lg, color: COLORS.textLight, paddingHorizontal: SPACING.sm },
  scroll: { padding: SPACING.base },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  fieldWrap: { marginBottom: SPACING.md },
  fieldLabel: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  fieldInput: { backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  fieldInputError: { borderColor: COLORS.error },
  fieldError: { color: COLORS.error, fontSize: FONTS.sizes.xs, marginTop: 4 },
  btnRow: { flexDirection: 'row', gap: SPACING.md, paddingVertical: SPACING.lg, paddingBottom: SPACING.xxl },
  cancelBtn: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  cancelText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: FONTS.sizes.base },
  saveBtn: { flex: 2, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.7 },
  saveText: { color: COLORS.black, fontWeight: '700', fontSize: FONTS.sizes.base },
});

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function AddressScreen({ navigation }) {
  const [addresses, setAddresses] = useState(MOCK_ADDRESSES);
  const [selected, setSelected] = useState(MOCK_ADDRESSES[0].id);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const openEdit = (addr) => { setEditingAddress(addr); setModalVisible(true); };
  const openAdd = () => { setEditingAddress(null); setModalVisible(true); };

  const handleSave = (form) => {
    if (editingAddress) {
      setAddresses(prev => prev.map(a => a.id === editingAddress.id ? { ...a, ...form } : a));
    } else {
      const newId = `ADDR${Date.now()}`;
      const isFirst = addresses.length === 0;
      setAddresses(prev => [...prev, { id: newId, ...form, isDefault: isFirst }]);
      if (isFirst) setSelected(newId);
    }
    setModalVisible(false);
  };

  const handleSetDefault = (id) => {
    setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
    setSelected(id);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Address', 'Are you sure you want to remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: () => {
          setAddresses(prev => {
            const next = prev.filter(a => a.id !== id);
            if (selected === id) {
              const fallback = next.find(a => a.isDefault) || next[0];
              if (fallback) setSelected(fallback.id);
            }
            return next;
          });
        },
      },
    ]);
  };

  return (
    <View style={styles.root} testID="address-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} testID="back-button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shipping Address</Text>
      </View>

      <View style={styles.steps} testID="checkout-steps">
        {['Address', 'Delivery', 'Payment', 'Review'].map((s, i) => (
          <View key={s} style={styles.stepWrap}>
            <View style={[styles.stepDot, i === 0 && styles.stepDotActive]}>
              <Text style={[styles.stepNum, i === 0 && styles.stepNumActive]}>{i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, i === 0 && styles.stepLabelActive]}>{s}</Text>
            {i < 3 && <View style={styles.stepLine} />}
          </View>
        ))}
      </View>

      <FlatList
        data={addresses}
        keyExtractor={a => a.id}
        testID="address-list"
        contentContainerStyle={{ padding: SPACING.base }}
        ListHeaderComponent={<Text style={styles.sectionTitle}>Saved Addresses</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.addrCard, selected === item.id && styles.addrCardSelected, SHADOW.sm]}
            onPress={() => setSelected(item.id)}
            testID={`address-${item.id}`}
            activeOpacity={0.85}
          >
            <View style={styles.addrRow}>
              <View style={[styles.radio, selected === item.id && styles.radioActive]}>
                {selected === item.id && <View style={styles.radioDot} />}
              </View>
              <View style={styles.addrInfo}>
                <View style={styles.addrNameRow}>
                  <Text style={styles.addrName}>{item.name}</Text>
                  {item.isDefault && (
                    <View style={styles.defaultBadge}><Text style={styles.defaultText}>Default</Text></View>
                  )}
                </View>
                <Text style={styles.addrLine}>{item.street}{item.apt ? `, ${item.apt}` : ''}</Text>
                <Text style={styles.addrLine}>{item.city}, {item.state} {item.zip}</Text>
                <Text style={styles.addrLine}>{item.country}</Text>
                {item.phone ? <Text style={styles.addrPhone}>{item.phone}</Text> : null}
              </View>
            </View>

            <View style={styles.addrActions}>
              <TouchableOpacity
                testID={`edit-address-${item.id}`}
                onPress={() => openEdit(item)}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              >
                <Text style={styles.addrAction}>Edit</Text>
              </TouchableOpacity>

              <Text style={styles.addrSep}>|</Text>

              <TouchableOpacity
                testID={`delete-address-${item.id}`}
                onPress={() => handleDelete(item.id)}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              >
                <Text style={[styles.addrAction, { color: COLORS.error }]}>Delete</Text>
              </TouchableOpacity>

              {!item.isDefault && (
                <>
                  <Text style={styles.addrSep}>|</Text>
                  <TouchableOpacity
                    testID={`set-default-address-${item.id}`}
                    onPress={() => handleSetDefault(item.id)}
                    hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                  >
                    <Text style={styles.addrAction}>Set as Default</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <TouchableOpacity style={styles.addAddrBtn} onPress={openAdd} testID="add-address-button">
            <Text style={styles.addAddrText}>+ Add New Address</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.continueBtn}
          onPress={() => navigation.navigate('CheckoutDelivery')}
          testID="continue-to-delivery"
        >
          <Text style={styles.continueBtnText}>Continue to Delivery →</Text>
        </TouchableOpacity>
      </View>

      <AddressFormModal
        visible={modalVisible}
        address={editingAddress}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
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
  stepDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white },
  stepDotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNum: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.textLight },
  stepNumActive: { color: COLORS.black },
  stepLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginHorizontal: 4, fontWeight: '500' },
  stepLabelActive: { color: COLORS.primary, fontWeight: '700' },
  stepLine: { width: 20, height: 1, backgroundColor: COLORS.border },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  addrCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 2, borderColor: COLORS.white },
  addrCardSelected: { borderColor: COLORS.primary },
  addrRow: { flexDirection: 'row', gap: SPACING.md },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  radioActive: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  addrInfo: { flex: 1 },
  addrNameRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 4, flexWrap: 'wrap' },
  addrName: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary },
  defaultBadge: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: RADIUS.sm },
  defaultText: { fontSize: FONTS.sizes.xs, color: COLORS.primaryDark, fontWeight: '600' },
  addrLine: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 22 },
  addrPhone: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  addrActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.borderLight, flexWrap: 'wrap' },
  addrAction: { color: COLORS.secondary, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  addrSep: { color: COLORS.border, fontSize: FONTS.sizes.sm },
  addAddrBtn: { borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', borderStyle: 'dashed', backgroundColor: COLORS.primaryLight, marginTop: SPACING.sm },
  addAddrText: { color: COLORS.primary, fontWeight: '700', fontSize: FONTS.sizes.base },
  footer: { backgroundColor: COLORS.white, padding: SPACING.base, borderTopWidth: 1, borderTopColor: COLORS.border },
  continueBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  continueBtnText: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.black },
});
