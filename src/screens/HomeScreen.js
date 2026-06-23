import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, StyleSheet, StatusBar, Animated, RefreshControl, Image } from 'react-native';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';
import { PRODUCTS, BANNERS, CATEGORIES } from '../data/mockData';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';

function BannerCarousel() {
  const [active, setActive] = useState(0);
  const scrollRef = useRef(null);
  useEffect(() => {
    const t = setInterval(() => {
      const next = (active + 1) % BANNERS.length;
      scrollRef.current?.scrollTo({ x: next * 340, animated: true });
      setActive(next);
    }, 3500);
    return () => clearInterval(t);
  }, [active]);
  return (
    <View testID="banner-carousel">
      <ScrollView ref={scrollRef} horizontal pagingEnabled={false} showsHorizontalScrollIndicator={false} snapToInterval={340} decelerationRate="fast" style={styles.bannerScroll}>
        {BANNERS.map((b, i) => (
          <TouchableOpacity key={b.id} style={[styles.bannerCard, { backgroundColor: b.color }]} activeOpacity={0.9} testID={`banner-${b.id}`}>
            <View style={styles.bannerBadge}><Text style={styles.bannerBadgeText}>{b.badge}</Text></View>
            <Text style={[styles.bannerTitle, { color: b.textColor }]}>{b.title}</Text>
            <Text style={[styles.bannerSub, { color: b.textColor, opacity: 0.85 }]}>{b.subtitle}</Text>
            <View style={styles.bannerBtn}><Text style={styles.bannerBtnText}>Shop Now →</Text></View>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {BANNERS.map((_, i) => <View key={i} style={[styles.dot, active === i && styles.dotActive]} />)}
      </View>
    </View>
  );
}

function CategoryStrip({ navigation }) {
  return (
    <View style={styles.section} testID="category-strip">
      <Text style={styles.sectionTitle}>Shop by Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity key={cat.id} style={styles.catItem} onPress={() => navigation.navigate('ProductList', { category: cat.id, title: cat.name })} testID={`category-${cat.id}`}>
            <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
              <Text style={styles.catEmoji}>{cat.icon}</Text>
            </View>
            <Text style={styles.catName}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

function ProductRail({ title, products, navigation, testID: tid }) {
  return (
    <View style={styles.section} testID={tid || 'product-rail'}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ProductList', { title })} testID={`${tid}-see-all`}>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={products}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={i => i.id}
        contentContainerStyle={{ paddingHorizontal: SPACING.base, gap: SPACING.sm }}
        renderItem={({ item }) => (
          <View style={styles.railCard}>
            <TouchableOpacity onPress={() => navigation.navigate('ProductDetail', { product: item })} testID={`rail-product-${item.id}`} activeOpacity={0.88}>
              <Image source={{ uri: item.images[0] }} style={styles.railImg} resizeMode="cover" />
              <Text style={styles.railTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.railPrice}>${item.price.toFixed(2)}</Text>
              <View style={styles.railStars}>
                <Text style={styles.starText}>★ {item.rating}</Text>
                <Text style={styles.reviewCount}> ({item.reviewCount.toLocaleString()})</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

function DealsSection({ navigation }) {
  const deals = PRODUCTS.filter(p => p.discount >= 20).slice(0, 6);
  return (
    <View style={[styles.section, styles.dealSection]} testID="deals-section">
      <View style={styles.sectionHeader}>
        <View style={styles.dealHeader}>
          <Text style={styles.dealHeaderText}>⚡ Today's Deals</Text>
          <View style={styles.dealTimer}><Text style={styles.dealTimerText}>Ends in 04:23:17</Text></View>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('ProductList', { filter: 'deals', title: "Today's Deals" })} testID="deals-see-all">
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: SPACING.base, gap: SPACING.sm }}>
        {deals.map(p => (
          <TouchableOpacity key={p.id} style={styles.dealCard} onPress={() => navigation.navigate('ProductDetail', { product: p })} testID={`deal-${p.id}`} activeOpacity={0.88}>
            <Image source={{ uri: p.images[0] }} style={styles.dealImg} />
            <View style={styles.dealBadge}><Text style={styles.dealPct}>-{p.discount}%</Text></View>
            <Text style={styles.dealPrice}>${p.price.toFixed(2)}</Text>
            <Text style={styles.dealOrig}>${p.originalPrice.toFixed(2)}</Text>
            <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${Math.random() * 60 + 20}%` }]} /></View>
            <Text style={styles.claimedText}>Claimed by many</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { totalItems } = useCart();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1200));
    setRefreshing(false);
  };

  const bestSellers = PRODUCTS.filter(p => p.isBestSeller);
  const electronics = PRODUCTS.filter(p => p.category === 'electronics').slice(0, 6);
  const recentlyViewed = PRODUCTS.slice(-5).reverse();

  return (
    <View style={styles.root} testID="home-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Text style={styles.topLogo}>🛍️ ShopEase</Text>
          <Text style={styles.topLocation}>📍 San Francisco, CA</Text>
        </View>
        <View style={styles.topRight}>
          <TouchableOpacity style={styles.topBtn} onPress={() => navigation.navigate('Notifications')} testID="notifications-btn">
            <Text style={styles.topBtnIcon}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.topBtn} onPress={() => navigation.navigate('Cart')} testID="cart-header-btn">
            <Text style={styles.topBtnIcon}>🛒</Text>
            {totalItems > 0 && <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{totalItems}</Text></View>}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => navigation.navigate('Search')}
          editable={false}
          testID="home-search-bar"
        />
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        testID="home-scroll"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} tintColor={COLORS.primary} testID="pull-to-refresh" />}
      >
        <BannerCarousel />
        <CategoryStrip navigation={navigation} />
        <DealsSection navigation={navigation} />
        <ProductRail title="Best Sellers" products={bestSellers} navigation={navigation} testID="best-sellers-rail" />
        <ProductRail title="Electronics Picks" products={electronics} navigation={navigation} testID="electronics-rail" />
        <ProductRail title="Recently Viewed" products={recentlyViewed} navigation={navigation} testID="recently-viewed-rail" />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Products</Text>
          <View style={styles.grid}>
            {PRODUCTS.map(p => (
              <ProductCard key={p.id} product={p} onPress={() => navigation.navigate('ProductDetail', { product: p })} />
            ))}
          </View>
        </View>
        <View style={styles.footer}><Text style={styles.footerText}>ShopEase © 2024. All rights reserved.</Text></View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  topBar: { backgroundColor: COLORS.headerBg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm, paddingTop: SPACING.lg },
  topLeft: {},
  topLogo: { color: COLORS.primary, fontSize: FONTS.sizes.xl, fontWeight: '800' },
  topLocation: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sizes.xs, marginTop: 2 },
  topRight: { flexDirection: 'row', gap: SPACING.sm },
  topBtn: { position: 'relative', padding: SPACING.sm },
  topBtnIcon: { fontSize: 22 },
  cartBadge: { position: 'absolute', top: 4, right: 4, backgroundColor: COLORS.primary, borderRadius: RADIUS.full, width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  cartBadgeText: { color: COLORS.black, fontSize: 9, fontWeight: '800' },
  searchWrap: { backgroundColor: COLORS.headerBg, paddingHorizontal: SPACING.base, paddingBottom: SPACING.sm },
  scroll: { flex: 1 },
  bannerScroll: { paddingLeft: SPACING.base },
  bannerCard: { width: 320, marginRight: SPACING.sm, borderRadius: RADIUS.lg, padding: SPACING.lg, justifyContent: 'flex-end', minHeight: 160 },
  bannerBadge: { backgroundColor: 'rgba(255,255,255,0.25)', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.sm, marginBottom: 8 },
  bannerBadgeText: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '700' },
  bannerTitle: { fontSize: FONTS.sizes.lg, fontWeight: '800', marginBottom: 4 },
  bannerSub: { fontSize: FONTS.sizes.sm, marginBottom: 12 },
  bannerBtn: { backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.sm },
  bannerBtnText: { color: COLORS.white, fontSize: FONTS.sizes.sm, fontWeight: '700' },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.sm, gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.border },
  dotActive: { backgroundColor: COLORS.primary, width: 16 },
  section: { paddingVertical: SPACING.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.base, marginBottom: SPACING.sm },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, paddingHorizontal: SPACING.base, marginBottom: SPACING.sm },
  seeAll: { color: COLORS.secondary, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  categoryList: { paddingHorizontal: SPACING.base, gap: SPACING.md },
  catItem: { alignItems: 'center', width: 68 },
  catIcon: { width: 56, height: 56, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  catEmoji: { fontSize: 28 },
  catName: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textAlign: 'center', fontWeight: '500' },
  dealSection: { backgroundColor: COLORS.white, paddingBottom: SPACING.md },
  dealHeader: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  dealHeaderText: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  dealTimer: { backgroundColor: COLORS.textPrimary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.sm },
  dealTimerText: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '700' },
  dealCard: { width: 130, backgroundColor: COLORS.white, borderRadius: RADIUS.md, ...SHADOW.sm },
  dealImg: { width: '100%', height: 120, borderTopLeftRadius: RADIUS.md, borderTopRightRadius: RADIUS.md },
  dealBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: COLORS.deal, borderRadius: RADIUS.sm, paddingHorizontal: 5, paddingVertical: 2 },
  dealPct: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '800' },
  dealPrice: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, padding: SPACING.sm, paddingBottom: 2 },
  dealOrig: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textDecorationLine: 'line-through', paddingHorizontal: SPACING.sm },
  progressBar: { height: 4, backgroundColor: COLORS.border, marginHorizontal: SPACING.sm, marginTop: 6, borderRadius: 2 },
  progressFill: { height: '100%', backgroundColor: COLORS.deal, borderRadius: 2 },
  claimedText: { fontSize: FONTS.sizes.xs, color: COLORS.deal, paddingHorizontal: SPACING.sm, paddingTop: 2, paddingBottom: SPACING.sm, fontWeight: '500' },
  railCard: { width: 150, backgroundColor: COLORS.white, borderRadius: RADIUS.md, overflow: 'hidden', ...SHADOW.sm },
  railImg: { width: '100%', height: 140 },
  railTitle: { fontSize: FONTS.sizes.xs, color: COLORS.textPrimary, padding: SPACING.sm, paddingBottom: 2, lineHeight: 16 },
  railPrice: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textPrimary, paddingHorizontal: SPACING.sm },
  railStars: { flexDirection: 'row', paddingHorizontal: SPACING.sm, paddingBottom: SPACING.sm, paddingTop: 2 },
  starText: { fontSize: FONTS.sizes.xs, color: COLORS.star, fontWeight: '600' },
  reviewCount: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.sm },
  footer: { padding: SPACING.xl, alignItems: 'center' },
  footerText: { color: COLORS.textLight, fontSize: FONTS.sizes.xs },
});
