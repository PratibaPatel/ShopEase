import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, StatusBar } from 'react-native';
import { COLORS } from '../theme';

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => navigation.replace('Login'), 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.container} testID="splash-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }], alignItems: 'center' }}>
        <Text style={styles.logo}>🛍️</Text>
        <Text style={styles.name}>ShopEase</Text>
        <Text style={styles.tagline}>Everything you need, delivered.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.headerBg, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 72, marginBottom: 16 },
  name: { fontSize: 36, fontWeight: '800', color: COLORS.primary, letterSpacing: 1 },
  tagline: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 8 },
});
