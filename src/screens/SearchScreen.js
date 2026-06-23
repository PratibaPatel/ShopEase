import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, StatusBar, Keyboard } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme';
import { PRODUCTS, SEARCH_SUGGESTIONS, TRENDING_SEARCHES } from '../data/mockData';
import SearchBar from '../components/SearchBar';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [activeFilters, setActiveFilters] = useState({ sort: 'relevance', primeOnly: false });

  const [recentSearches] = useState(['Sony headphones', 'Nike Air Max', 'Instant Pot']);

  useEffect(() => {
    if (query.trim().length > 1) {
      const filtered = SEARCH_SUGGESTIONS.filter(s => s.toLowerCase().includes(query.toLowerCase()));
      const productMatches = PRODUCTS.filter(p => p.title.toLowerCase().includes(query.toLowerCase())).map(p => p.title);
      setSuggestions([...new Set([...filtered, ...productMatches])].slice(0, 8));
    } else {
      setSuggestions([]);
    }
  }, [query]);

  const doSearch = async (q) => {
    const term = (q || query).trim();
    if (!term) return;
    Keyboard.dismiss();
    setLoading(true);
    setSearched(true);
    await new Promise(r => setTimeout(r, 600));
    let res = PRODUCTS.filter(p =>
      p.title.toLowerCase().includes(term.toLowerCase()) ||
      p.brand.toLowerCase().includes(term.toLowerCase()) ||
      p.category.toLowerCase().includes(term.toLowerCase()) ||
      (p.tags || []).some(t => t.toLowerCase().includes(term.toLowerCase()))
    );
    if (activeFilters.primeOnly) res = res.filter(p => p.isPrime);
    if (activeFilters.sort === 'price_asc') res = [...res].sort((a, b) => a.price - b.price);
    if (activeFilters.sort === 'price_desc') res = [...res].sort((a, b) => b.price - a.price);
    if (activeFilters.sort === 'rating') res = [...res].sort((a, b) => b.rating - a.rating);
    setResults(res);
    setLoading(false);
  };

  const SORT_OPTIONS = [
    { id: 'relevance', label: 'Relevance' },
    { id: 'price_asc', label: 'Price: Low to High' },
    { id: 'price_desc', label: 'Price: High to Low' },
    { id: 'rating', label: 'Avg. Rating' },
  ];

  return (
    <View style={styles.root} testID="search-screen">
      <StatusBar backgroundColor={COLORS.headerBg} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} testID="search-back-btn" style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={styles.searchWrap}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onSubmit={() => doSearch()}
            autoFocus
            testID="search-input-bar"
          />
        </View>
      </View>

      {!searched ? (
        <FlatList
          testID="search-suggestions-list"
          ListHeaderComponent={
            <View>
              {query.length > 1 && suggestions.length > 0 ? (
                <View testID="typeahead-suggestions">
                  {suggestions.map((s, i) => (
                    <TouchableOpacity key={i} style={styles.suggestionRow} onPress={() => { setQuery(s); doSearch(s); }} testID={`suggestion-${i}`}>
                      <Text style={styles.suggestionIcon}>🔍</Text>
                      <Text style={styles.suggestionText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <>
                  <Text style={styles.groupLabel}>Recent Searches</Text>
                  {recentSearches.map((s, i) => (
                    <TouchableOpacity key={i} style={styles.suggestionRow} onPress={() => { setQuery(s); doSearch(s); }} testID={`recent-search-${i}`}>
                      <Text style={styles.suggestionIcon}>🕐</Text>
                      <Text style={styles.suggestionText}>{s}</Text>
                      <TouchableOpacity testID={`remove-recent-${i}`}><Text style={styles.removeIcon}>✕</Text></TouchableOpacity>
                    </TouchableOpacity>
                  ))}
                  <Text style={styles.groupLabel}>Trending Searches</Text>
                  <View style={styles.trendingWrap}>
                    {TRENDING_SEARCHES.map((s, i) => (
                      <TouchableOpacity key={i} style={styles.trendingChip} onPress={() => { setQuery(s); doSearch(s); }} testID={`trending-${i}`}>
                        <Text style={styles.trendingText}>🔥 {s}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              )}
            </View>
          }
          data={[]}
          renderItem={null}
          keyExtractor={() => 'x'}
        />
      ) : (
        <View style={styles.flex}>
          {loading ? (
            <View style={styles.loadingWrap} testID="search-loading">
              {[...Array(6)].map((_, i) => (
                <View key={i} style={styles.skeletonRow}>
                  <View style={styles.skeletonImg} />
                  <View style={styles.skeletonLines}>
                    <View style={styles.skeletonLine} />
                    <View style={[styles.skeletonLine, { width: '60%' }]} />
                    <View style={[styles.skeletonLine, { width: '40%' }]} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <>
              <View style={styles.resultsHeader} testID="results-header">
                <Text style={styles.resultsCount} testID="results-count">
                  {results.length} result{results.length !== 1 ? 's' : ''} for "<Text style={styles.queryText}>{query}</Text>"
                </Text>
              </View>

              <View style={styles.filterBar}>
                <TouchableOpacity
                  style={[styles.filterChip, activeFilters.primeOnly && styles.filterChipActive]}
                  onPress={() => setActiveFilters(p => ({ ...p, primeOnly: !p.primeOnly }))}
                  testID="prime-filter"
                >
                  <Text style={[styles.filterChipText, activeFilters.primeOnly && styles.filterChipTextActive]}>prime</Text>
                </TouchableOpacity>
                {SORT_OPTIONS.map(o => (
                  <TouchableOpacity
                    key={o.id}
                    style={[styles.filterChip, activeFilters.sort === o.id && styles.filterChipActive]}
                    onPress={() => setActiveFilters(p => ({ ...p, sort: o.id }))}
                    testID={`sort-${o.id}`}
                  >
                    <Text style={[styles.filterChipText, activeFilters.sort === o.id && styles.filterChipTextActive]}>{o.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {results.length === 0 ? (
                <EmptyState
                  icon="🔍"
                  title={`No results for "${query}"`}
                  subtitle="Try a different search term or browse our categories."
                  actionLabel="Browse All Products"
                  onAction={() => { setSearched(false); setQuery(''); }}
                  testID="search-empty-state"
                />
              ) : (
                <FlatList
                  data={results}
                  numColumns={2}
                  keyExtractor={i => i.id}
                  contentContainerStyle={styles.grid}
                  testID="search-results-list"
                  renderItem={({ item }) => (
                    <ProductCard
                      product={item}
                      onPress={() => navigation.navigate('ProductDetail', { product: item })}
                      testID={`search-result-${item.id}`}
                    />
                  )}
                />
              )}
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  header: { backgroundColor: COLORS.headerBg, flexDirection: 'row', alignItems: 'center', padding: SPACING.sm, paddingTop: SPACING.lg, gap: SPACING.sm },
  backBtn: { padding: SPACING.sm },
  backText: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '600' },
  searchWrap: { flex: 1 },
  groupLabel: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textSecondary, paddingHorizontal: SPACING.base, paddingTop: SPACING.lg, paddingBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  suggestionRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.base, paddingVertical: SPACING.md, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  suggestionIcon: { fontSize: 16, marginRight: SPACING.md },
  suggestionText: { flex: 1, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  removeIcon: { color: COLORS.textLight, fontSize: 14, padding: 4 },
  trendingWrap: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.base, gap: SPACING.sm, paddingBottom: SPACING.lg },
  trendingChip: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  trendingText: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary },
  loadingWrap: { padding: SPACING.base },
  skeletonRow: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: RADIUS.md, marginBottom: SPACING.sm, overflow: 'hidden' },
  skeletonImg: { width: 80, height: 80, backgroundColor: COLORS.border },
  skeletonLines: { flex: 1, padding: SPACING.sm, gap: 8, justifyContent: 'center' },
  skeletonLine: { height: 12, backgroundColor: COLORS.border, borderRadius: RADIUS.sm, width: '80%' },
  resultsHeader: { paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  resultsCount: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  queryText: { color: COLORS.textPrimary, fontWeight: '700' },
  filterBar: { flexDirection: 'row', paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm, gap: SPACING.sm, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border, flexWrap: 'wrap' },
  filterChip: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 5 },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, fontWeight: '600' },
  filterChipTextActive: { color: COLORS.black },
  grid: { padding: SPACING.sm },
});
