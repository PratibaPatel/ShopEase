import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, StatusBar, ActivityIndicator } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../theme';

export default function LoginScreen({ navigation }) {
  const { login, isLoading, error, setError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email address';
    if (!password) errs.password = 'Password is required';
    else if (password.length < 6) errs.password = 'Password must be at least 6 characters';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async () => {
    setError(null);
    if (!validate()) return;
    const result = await login(email.trim(), password);
    if (result.success) navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'MainTabs' }] }));
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" testID="login-screen">
        <View style={styles.header}>
          <Text style={styles.logo}>🛍️</Text>
          <Text style={styles.appName}>ShopEase</Text>
        </View>

        <View style={[styles.card, SHADOW.md]}>
          <Text style={styles.title}>Sign In</Text>
          <Text style={styles.subtitle}>Welcome back! Please sign in to continue.</Text>

          <TouchableOpacity
            style={styles.hintBox}
            onPress={() => { setEmail('alex.johnson@example.com'); setPassword('password123'); setFieldErrors({}); }}
            testID="autofill-demo-credentials"
          >
            <Text style={styles.hintText}>🧪 Tap to autofill demo credentials</Text>
          </TouchableOpacity>

          {error ? (
            <View style={styles.errorBox} testID="login-error">
              <Text style={styles.errorBoxText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={[styles.input, fieldErrors.email && styles.inputError]}
              value={email}
              onChangeText={v => { setEmail(v); setFieldErrors(p => ({ ...p, email: null })); }}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              testID="email-input"
              accessibilityLabel="Email address"
            />
            {fieldErrors.email ? <Text style={styles.fieldError} testID="email-error">{fieldErrors.email}</Text> : null}
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputWrap, fieldErrors.password && styles.inputError]}>
              <TextInput
                style={styles.inputInner}
                value={password}
                onChangeText={v => { setPassword(v); setFieldErrors(p => ({ ...p, password: null })); }}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textLight}
                secureTextEntry={!showPass}
                testID="password-input"
                accessibilityLabel="Password"
              />
              <TouchableOpacity onPress={() => setShowPass(p => !p)} testID="toggle-password" hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                <Text style={styles.showHide}>{showPass ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
            {fieldErrors.password ? <Text style={styles.fieldError} testID="password-error">{fieldErrors.password}</Text> : null}
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} testID="forgot-password-link" style={styles.forgotWrap}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, isLoading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
            testID="login-button"
            accessibilityLabel="Sign in"
            accessibilityRole="button"
          >
            {isLoading ? <ActivityIndicator color={COLORS.black} testID="login-loader" /> : <Text style={styles.btnText}>Sign In</Text>}
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.divider} /><Text style={styles.dividerText}>or</Text><View style={styles.divider} />
          </View>

          <TouchableOpacity style={styles.guestBtn} onPress={() => navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'MainTabs' }] }))} testID="guest-button">
            <Text style={styles.guestText}>Continue as Guest</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.signupRow}>
          <Text style={styles.signupPrompt}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')} testID="signup-link">
            <Text style={styles.signupLink}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.headerBg },
  container: { flexGrow: 1, padding: SPACING.base, paddingTop: SPACING.xxl },
  header: { alignItems: 'center', marginBottom: SPACING.xl },
  logo: { fontSize: 48 },
  appName: { fontSize: 28, fontWeight: '800', color: COLORS.primary, marginTop: 8 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.xl },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  errorBox: { backgroundColor: '#FFF5F5', borderColor: COLORS.error, borderWidth: 1, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md },
  errorBoxText: { color: COLORS.error, fontSize: FONTS.sizes.sm },
  fieldWrap: { marginBottom: SPACING.md },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  input: { backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md },
  inputInner: { flex: 1, paddingVertical: SPACING.md, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  inputError: { borderColor: COLORS.error },
  fieldError: { color: COLORS.error, fontSize: FONTS.sizes.xs, marginTop: 4 },
  showHide: { color: COLORS.secondary, fontWeight: '600', fontSize: FONTS.sizes.sm },
  forgotWrap: { alignSelf: 'flex-end', marginBottom: SPACING.md },
  forgotText: { color: COLORS.secondary, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  btn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center', marginBottom: SPACING.md },
  btnDisabled: { opacity: 0.7 },
  btnText: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.black },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  divider: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { paddingHorizontal: SPACING.sm, color: COLORS.textLight, fontSize: FONTS.sizes.sm },
  guestBtn: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  guestText: { fontSize: FONTS.sizes.base, fontWeight: '600', color: COLORS.textSecondary },
  signupRow: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.xl, paddingBottom: SPACING.base },
  signupPrompt: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sizes.sm },
  signupLink: { color: COLORS.primary, fontWeight: '700', fontSize: FONTS.sizes.sm },
  hintBox: { backgroundColor: '#F0F9FF', borderWidth: 1, borderColor: '#BAE6FD', borderRadius: RADIUS.md, padding: SPACING.sm, marginBottom: SPACING.md, alignItems: 'center' },
  hintText: { color: '#0369A1', fontSize: FONTS.sizes.xs, fontWeight: '600' },
});
