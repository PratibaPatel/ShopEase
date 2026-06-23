import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../theme';

export default function SignupScreen({ navigation }) {
  const { signup, isLoading, error, setError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [agreed, setAgreed] = useState(false);

  const validate = () => {
    const errs = {};
    if (!name.trim() || name.trim().length < 2) errs.name = 'Enter your full name';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email';
    if (password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (!/(?=.*[A-Z])(?=.*[0-9])/.test(password)) errs.password = 'Must contain uppercase letter and number';
    if (password !== confirm) errs.confirm = 'Passwords do not match';
    if (!agreed) errs.terms = 'You must agree to the terms';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSignup = async () => {
    setError(null);
    if (!validate()) return;
    const result = await signup(name.trim(), email.trim(), password);
    if (result.success) navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'MainTabs' }] }));
  };

  const Field = ({ label, value, onChange, placeholder, keyboardType, secure, testID, errorKey }) => (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, fieldErrors[errorKey] && styles.inputError]}>
        <TextInput
          style={styles.inputInner}
          value={value}
          onChangeText={v => { onChange(v); setFieldErrors(p => ({ ...p, [errorKey]: null })); }}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textLight}
          keyboardType={keyboardType || 'default'}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
          secureTextEntry={secure && !showPass}
          testID={testID}
        />
        {secure && (
          <TouchableOpacity onPress={() => setShowPass(p => !p)} testID={`toggle-${testID}`}>
            <Text style={styles.showHide}>{showPass ? 'Hide' : 'Show'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {fieldErrors[errorKey] ? <Text style={styles.fieldError} testID={`${testID}-error`}>{fieldErrors[errorKey]}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" testID="signup-screen">
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} testID="back-button">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={[styles.card, SHADOW.md]}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join ShopEase for exclusive deals and fast delivery.</Text>

          {error ? <View style={styles.errorBox} testID="signup-error"><Text style={styles.errorText}>⚠️ {error}</Text></View> : null}

          <Field label="Full Name" value={name} onChange={setName} placeholder="Alex Johnson" testID="name-input" errorKey="name" />
          <Field label="Email Address" value={email} onChange={setEmail} placeholder="you@example.com" keyboardType="email-address" testID="email-input" errorKey="email" />
          <Field label="Password" value={password} onChange={setPassword} placeholder="Min. 8 characters" secure testID="password-input" errorKey="password" />
          <Field label="Confirm Password" value={confirm} onChange={setConfirm} placeholder="Repeat your password" secure testID="confirm-password-input" errorKey="confirm" />

          <TouchableOpacity style={styles.termsRow} onPress={() => setAgreed(p => !p)} testID="terms-checkbox" accessibilityRole="checkbox" accessibilityState={{ checked: agreed }}>
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.termsText}>I agree to the <Text style={styles.termsLink}>Terms of Service</Text> and <Text style={styles.termsLink}>Privacy Policy</Text></Text>
          </TouchableOpacity>
          {fieldErrors.terms ? <Text style={styles.fieldError} testID="terms-error">{fieldErrors.terms}</Text> : null}

          <TouchableOpacity style={[styles.btn, isLoading && styles.btnDisabled]} onPress={handleSignup} disabled={isLoading} testID="signup-button">
            {isLoading ? <ActivityIndicator color={COLORS.black} testID="signup-loader" /> : <Text style={styles.btnText}>Create Account</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.loginRow}>
          <Text style={styles.loginPrompt}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')} testID="login-link">
            <Text style={styles.loginLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.headerBg },
  container: { flexGrow: 1, padding: SPACING.base, paddingTop: SPACING.xl },
  backBtn: { marginBottom: SPACING.md },
  backText: { color: COLORS.primary, fontSize: FONTS.sizes.base, fontWeight: '600' },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.xl },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  errorBox: { backgroundColor: '#FFF5F5', borderColor: COLORS.error, borderWidth: 1, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md },
  errorText: { color: COLORS.error, fontSize: FONTS.sizes.sm },
  fieldWrap: { marginBottom: SPACING.md },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md },
  inputInner: { flex: 1, paddingVertical: SPACING.md, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  inputError: { borderColor: COLORS.error },
  fieldError: { color: COLORS.error, fontSize: FONTS.sizes.xs, marginTop: 4 },
  showHide: { color: COLORS.secondary, fontWeight: '600', fontSize: FONTS.sizes.sm },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.md, gap: SPACING.sm },
  checkbox: { width: 20, height: 20, borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkboxChecked: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  checkmark: { color: COLORS.black, fontSize: 12, fontWeight: '800' },
  termsText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
  termsLink: { color: COLORS.secondary, fontWeight: '600' },
  btn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center', marginTop: SPACING.sm },
  btnDisabled: { opacity: 0.7 },
  btnText: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.black },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.xl, paddingBottom: SPACING.xl },
  loginPrompt: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sizes.sm },
  loginLink: { color: COLORS.primary, fontWeight: '700', fontSize: FONTS.sizes.sm },
});
