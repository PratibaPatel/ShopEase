import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, ScrollView, StatusBar } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../theme';
import { PRODUCTS } from '../data/mockData';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price_asc', label: 'Price: Low to High' },
  { id: 'price_desc', label: 'Price: High to Low' },
  { id: 'rating', label: 'Avg. Customer Review' },
  { id: 'newest', label: 'Newest Arrivals' },
  { id: 'bestselling', label: 'Best Selling' },
];

const PRICE_RANGES = [
  { id: 'any', label: 'Any Price' },
  { id: 'under25', label: 'Under $25' },
  { id: '25to50', label: '$25 to $50' },
  { id: '50to100', label: '$50 to $100' },
  { id: 'over100', label: 'Over $100' },
];

const MIN_RATINGS = [
  { id: 0, label: 'Any Rating' },
  { id: 3, label: '3★ & up' },
  { id: 4, label: '4★ & up' },
  { id: 4.5, label: '4.5★ & up' },
];

export default function ProductListScreen({ route, navigation }) {
  const { category, title = 'Products', filter } = route.params || {};
  const [sort, setSort] = useState('featured');
  const [priceRange, setPriceRange] = useState('any');
  const [minRating, setMinRating] = useState(0);
  const [primeOnly, setPrimeOnly] = useState(false);
  const [filterModal, setFilterModal] = useState(false);
  const [sortModal, setSortModal] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const products = useMemo(() => {
    let list = category ? PRODUCTS.filter(p => p.category === category) : PRODUCTS;
    if (filter === 'deals') list = list.filter(p => p.discount > 0);
    if (primeOnly) list = list.filter(p => p.isPrime);
    if (minRating > 0) list = list.filter(p => p.rating >= minRating);
    if (priceRange === 'under25') list = list.filter(p => p.price < 25);
    if (priceRange === '25to50') list = list.filter(p => p.price >= 25 && p.price < 50);
    if (priceRange === '50to100') list = list.filter(p => p.price >= 50 && p.price < 100);
    if (priceRange === 'over100') list = list.filter(p => p.price >= 100);
    if (sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'bestselling') list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    return list;
  }, [category, filter, sort, priceRange, minRating, primeOnly]);

  const activeFilterCount = [primeOnly, priceRange !== 'any', minRating > 0].filter(Boolean).length;

  return (
    <View style={styles.root} testID="product-list-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} testID="back-button" style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')} testID="view-mode-toggle" style={styles.headerBtn}>
            <Text style={styles.headerBtnText}>{viewMode === 'grid' ? '☰' : '⊞'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.toolbar} testID="filter-toolbar">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolbarScroll}>
          <TouchableOpacity style={[styles.toolBtn, activeFilterCount > 0 && styles.toolBtnActive]} onPress={() => setFilterModal(true)} testID="filter-button">
            <Text style={[styles.toolBtnText, activeFilterCount > 0 && styles.toolBtnTextActive]}>
              ⚙ Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolBtn} onPress={() => setSortModal(true)} testID="sort-button">
            <Text style={styles.toolBtnText}>↕ {SORT_OPTIONS.find(o => o.id === sort)?.label || 'Sort'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toolBtn, primeOnly && styles.toolBtnActive]} onPress={() => setPrimeOnly(p => !p)} testID="prime-toggle">
            <Text style={[styles.toolBtnText, primeOnly && styles.toolBtnTextActive]}>prime</Text>
          </TouchableOpacity>
          {MIN_RATINGS.filter(r => r.id > 0).map(r => (
            <TouchableOpacity key={r.id} style={[styles.toolBtn, minRating === r.id && styles.toolBtnActive]} onPress={() => setMinRating(minRating === r.id ? 0 : r.id)} testID={`rating-filter-${r.id}`}>
              <Text style={[styles.toolBtnText, minRating === r.id && styles.toolBtnTextActive]}>{r.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.count} testID="product-count">{products.length} result{products.length !== 1 ? 's' : ''}</Text>

      {products.length === 0 ? (
        <EmptyState icon="🔍" title="No products found" subtitle="Try adjusting your filters." actionLabel="Clear Filters" onAction={() => { setPriceRange('any'); setMinRating(0); setPrimeOnly(false); }} testID="product-list-empty" />
      ) : (
        <FlatList
          data={products}
          numColumns={viewMode === 'grid' ? 2 : 1}
          key={viewMode}
          keyExtractor={i => i.id}
          contentContainerStyle={styles.list}
          testID="product-list"
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => navigation.navigate('ProductDetail', { product: item })} horizontal={viewMode === 'list'} />
          )}
        />
      )}

      {/* Filter Modal */}
      <Modal visible={filterModal} animationType="slide" presentationStyle="formSheet" onRequestClose={() => setFilterModal(false)} testID="filter-modal">
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setFilterModal(false)} testID="close-filter-modal"><Text style={styles.modalClose}>✕</Text></TouchableOpacity>
          </View>
          <ScrollView>
            <Text style={styles.filterGroup}>Price Range</Text>
            {PRICE_RANGES.map(r => (
              <TouchableOpacity key={r.id} style={styles.filterOption} onPress={() => setPriceRange(r.id)} testID={`price-range-${r.id}`}>
                <View style={[styles.radio, priceRange === r.id && styles.radioActive]}>
                  {priceRange === r.id && <View style={styles.radioDot} />}
                </View>
                <Text style={styles.filterOptionText}>{r.label}</Text>
              </TouchableOpacity>
            ))}
            <Text style={styles.filterGroup}>Customer Rating</Text>
            {MIN_RATINGS.map(r => (
              <TouchableOpacity key={r.id} style={styles.filterOption} onPress={() => setMinRating(r.id)} testID={`min-rating-${r.id}`}>
                <View style={[styles.radio, minRating === r.id && styles.radioActive]}>
                  {minRating === r.id && <View style={styles.radioDot} />}
                </View>
                <Text style={styles.filterOptionText}>{r.label}</Text>
              </TouchableOpacity>
            ))}
            <Text style={styles.filterGroup}>Prime</Text>
            <TouchableOpacity style={styles.filterOption} onPress={() => setPrimeOnly(p => !p)} testID="filter-prime-toggle">
              <View style={[styles.checkbox, primeOnly && styles.checkboxActive]}>
                {primeOnly && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.filterOptionText}>Prime Eligible Only</Text>
            </TouchableOpacity>
          </ScrollView>
          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.clearBtn} onPress={() => { setPriceRange('any'); setMinRating(0); setPrimeOnly(false); }} testID="clear-filters">
              <Text style={styles.clearBtnText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyBtn} onPress={() => setFilterModal(false)} testID="apply-filters">
              <Text style={styles.applyBtnText}>Show Results</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Sort Modal */}
      <Modal visible={sortModal} transparent animationType="slide" onRequestClose={() => setSortModal(false)} testID="sort-modal">
        <TouchableOpacity style={styles.sortOverlay} activeOpacity={1} onPress={() => setSortModal(false)}>
          <View style={styles.sortSheet}>
            <Text style={styles.sortTitle}>Sort By</Text>
            {SORT_OPTIONS.map(o => (
              <TouchableOpacity key={o.id} style={styles.sortOption} onPress={() => { setSort(o.id); setSortModal(false); }} testID={`sort-option-${o.id}`}>
                <View style={[styles.radio, sort === o.id && styles.radioActive]}>
                  {sort === o.id && <View style={styles.radioDot} />}
                </View>
                <Text style={[styles.sortOptionText, sort === o.id && styles.sortOptionActive]}>{o.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.headerBg, flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.sm, paddingVertical: SPACING.md, paddingTop: SPACING.lg },
  backBtn: { padding: SPACING.sm },
  backText: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '600' },
  headerTitle: { flex: 1, color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700', paddingHorizontal: SPACING.sm },
  headerRight: { flexDirection: 'row' },
  headerBtn: { padding: SPACING.sm },
  headerBtnText: { color: COLORS.white, fontSize: FONTS.sizes.xl },
  toolbar: { backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  toolbarScroll: { paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm, gap: SPACING.sm },
  toolBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 6 },
  toolBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  toolBtnText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, fontWeight: '600' },
  toolBtnTextActive: { color: COLORS.black },
  count: { paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm, fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  list: { paddingHorizontal: SPACING.sm, paddingBottom: SPACING.xl },
  modalRoot: { flex: 1, backgroundColor: COLORS.white },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.base, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalTitle: { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.textPrimary },
  modalClose: { fontSize: FONTS.sizes.xl, color: COLORS.textSecondary, padding: SPACING.sm },
  filterGroup: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textSecondary, paddingHorizontal: SPACING.base, paddingTop: SPACING.lg, paddingBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  filterOption: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.base, paddingVertical: SPACING.md, gap: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  filterOptionText: { fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  checkbox: { width: 20, height: 20, borderRadius: RADIUS.sm, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  checkmark: { color: COLORS.black, fontSize: 12, fontWeight: '800' },
  modalFooter: { flexDirection: 'row', padding: SPACING.base, gap: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.border },
  clearBtn: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  clearBtnText: { fontSize: FONTS.sizes.base, color: COLORS.textSecondary, fontWeight: '600' },
  applyBtn: { flex: 2, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  applyBtnText: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.black },
  sortOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: COLORS.overlay },
  sortSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, padding: SPACING.lg },
  sortTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  sortOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.md, gap: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  sortOptionText: { fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  sortOptionActive: { color: COLORS.primary, fontWeight: '700' },
});
