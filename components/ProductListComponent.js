import React, { Component } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { connect } from 'react-redux';
import { Card, Input, Button, Icon } from '@rneui/themed';
import * as Animatable from 'react-native-animatable';
import { Picker } from '@react-native-picker/picker';
import { ScrollView as ScrollViewVirtualized } from 'react-native-virtualized-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import LoadingComponent from './LoadingComponent';
import { fetchProducts, addToCart } from '../redux/ActionCreators';
import { formatCurrency, matchesSearch } from '../shared/helpers';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400';
const CATEGORIES = ['Tất cả', 'Serum', 'Sunscreen', 'Lipstick', 'Cleanser', 'Moisturizer'];

/** The san pham: anh co fallback, badge danh muc, nut them nhanh. */
class ProductCard extends Component {
  constructor(props) {
    super(props);
    this.state = { imageFailed: false };
  }

  render() {
    const { product, onPress, onAdd } = this.props;
    if (!product) return null;
    const uri = !this.state.imageFailed && product.image ? product.image : FALLBACK_IMAGE;
    return (
      <Animatable.View animation="fadeInRightBig" duration={700} style={styles.cardWrapper}>
        <Card containerStyle={styles.card}>
          <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
            <Image
              source={{ uri }}
              style={styles.image}
              resizeMode="cover"
              onError={() => this.setState({ imageFailed: true })}
            />
            <View style={styles.badgeCategory}>
              <Text style={styles.badgeCategoryText}>{product.category || 'Mỹ phẩm'}</Text>
            </View>
            <Text style={styles.brand}>{product.brand || 'Glamour'}</Text>
            <Text style={styles.name} numberOfLines={2}>
              {product.name || 'Sản phẩm'}
            </Text>
            <Text style={styles.price}>{formatCurrency(product.price)}</Text>
          </TouchableOpacity>
          <Button
            title="Thêm vào giỏ"
            icon={{ name: 'shopping-cart', type: 'font-awesome', color: '#FFFFFF', size: 14 }}
            onPress={onAdd}
            buttonStyle={styles.addButton}
            titleStyle={styles.addTitle}
          />
        </Card>
      </Animatable.View>
    );
  }
}

/** Dung useSafeAreaInsets ma van giu ProductList la class component. */
const SafeSpacer = ({ children }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, { paddingBottom: insets.bottom || 0 }]}>{children}</View>
  );
};

/** FlatList nam ben trong ScrollViewVirtualized de tranh canh bao nested scroll. */
class ProductsFlatList extends Component {
  render() {
    const { visible, renderItem, clearFilters } = this.props;
    return (
      <FlatList
        data={visible}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        scrollEnabled={false}
        ListEmptyComponent={
          <Animatable.View animation="fadeInUp" style={styles.empty}>
            <Icon name="search" type="font-awesome" size={30} color="#C9BDB7" />
            <Text style={styles.emptyText}>Không tìm thấy sản phẩm phù hợp.</Text>
            <Button
              title="Xóa bộ lọc"
              type="outline"
              onPress={clearFilters}
              buttonStyle={styles.emptyButton}
              titleStyle={{ color: '#C47A74' }}
            />
          </Animatable.View>
        }
        contentContainerStyle={styles.listContent}
      />
    );
  }
}

class ProductListComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      search: '',
      category: 'Tất cả',
      sort: 'default',
      refreshing: false,
    };
  }

  componentDidMount() {
    this.mounted = true;
    this.props.fetchProducts();
    this.focusUnsubscribe = this.props.navigation.addListener('focus', () => {
      if (this.listRef && this.listRef.zoomIn) this.listRef.zoomIn(500);
    });
  }

  componentWillUnmount() {
    this.mounted = false;
    if (this.focusUnsubscribe) this.focusUnsubscribe();
  }

  onRefresh = async () => {
    if (this.state.refreshing) return;
    this.setState({ refreshing: true });
    await this.props.fetchProducts();
    if (!this.mounted) return;
    this.setState({ refreshing: false });
    if (this.listRef && this.listRef.fadeInUp) this.listRef.fadeInUp(500);
  };

  handleAdd = (product) => {
    if (!product) return;
    this.props.addToCart(product, 1);
    Alert.alert(
      'Đã thêm vào giỏ hàng',
      `${product.name} (1 sản phẩm)`,
      [
        { text: 'Tiếp tục mua' },
        {
          text: 'Xem giỏ hàng',
          onPress: () => {
            const parent = this.props.navigation.getParent
              ? this.props.navigation.getParent()
              : null;
            if (parent) parent.navigate('ShopStack', { screen: 'Cart' });
            else this.props.navigation.navigate('Cart');
          },
        },
      ]
    );
  };

  getVisibleProducts = () => {
    const { products } = this.props;
    const { search, category, sort } = this.state;
    let list = Array.isArray(products) ? products.filter(Boolean) : [];
    list = list.filter((p) => matchesSearch(p, search));
    if (category !== 'Tất cả') list = list.filter((p) => p.category === category);
    if (sort === 'asc') list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'desc') list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    return list;
  };

  clearFilters = () => {
    this.setState({ search: '', category: 'Tất cả', sort: 'default' });
  };

  renderItem = ({ item }) => (
    <ProductCard
      product={item}
      onPress={() =>
        this.props.navigation.navigate('ProductDetail', { productId: Number(item.id) })
      }
      onAdd={() => this.handleAdd(item)}
    />
  );

  render() {
    const { isLoading, errMess, fromCache } = this.props;
    const { search, category, sort, refreshing } = this.state;

    if (isLoading && !fromCache) {
      return (
        <SafeSpacer>
          <LoadingComponent />
        </SafeSpacer>
      );
    }

    const visible = this.getVisibleProducts();
    const hasFilters = search !== '' || category !== 'Tất cả' || sort !== 'default';

    return (
      <SafeSpacer>
        <ScrollViewVirtualized
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={this.onRefresh}
              colors={['#C47A74']}
              tintColor="#C47A74"
              title="Đang làm mới..."
            />
          }
        >
          <Animatable.View ref={(ref) => (this.listRef = ref)} style={styles.inner}>
            <Animatable.View animation="fadeInDown" duration={600} style={styles.header}>
              <Text style={styles.headerTitle}>Mỹ phẩm Glamour</Text>
              <Text style={styles.headerSub}>Chăm da mỗi ngày, dịu dàng cùng bạn</Text>
            </Animatable.View>

            {errMess ? (
              <Animatable.View animation="fadeInUp" style={styles.banner}>
                <Icon name="exclamation-triangle" type="font-awesome" size={16} color="#9B6B3F" />
                <Text style={styles.bannerText}>{errMess}</Text>
                <TouchableOpacity onPress={this.onRefresh} style={styles.retryButton}>
                  <Text style={styles.retryText}>Thử lại</Text>
                </TouchableOpacity>
              </Animatable.View>
            ) : null}

            <Card containerStyle={styles.filterCard}>
              <Input
                placeholder="Tìm kiếm: chong nang, serum, son..."
                value={search}
                onChangeText={(text) => this.setState({ search: text })}
                leftIcon={{ type: 'font-awesome', name: 'search', color: '#C47A74' }}
                clearButtonMode="while-editing"
              />
              <View style={styles.pickerRow}>
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Danh mục</Text>
                  <Picker
                    selectedValue={category}
                    onValueChange={(value) => this.setState({ category: value })}
                    style={styles.picker}
                    itemStyle={styles.pickerItem}
                  >
                    {CATEGORIES.map((c) => (
                      <Picker.Item key={c} label={c} value={c} />
                    ))}
                  </Picker>
                </View>
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Sắp xếp giá</Text>
                  <Picker
                    selectedValue={sort}
                    onValueChange={(value) => this.setState({ sort: value })}
                    style={styles.picker}
                    itemStyle={styles.pickerItem}
                  >
                    <Picker.Item label="Mặc định" value="default" />
                    <Picker.Item label="Giá thấp → cao" value="asc" />
                    <Picker.Item label="Giá cao → thấp" value="desc" />
                  </Picker>
                </View>
              </View>
              {hasFilters ? (
                <TouchableOpacity onPress={this.clearFilters} style={styles.clearRow}>
                  <Text style={styles.clearText}>✕ Xóa bộ lọc</Text>
                </TouchableOpacity>
              ) : null}
            </Card>

            <ProductsFlatList
              visible={visible}
              renderItem={this.renderItem}
              clearFilters={this.clearFilters}
            />
            <Text style={styles.footerNote}>
              Chạm vào thẻ để xem chi tiết · Vuốt sản phẩm ở màn chi tiết để bình luận hoặc thêm nhanh.
            </Text>
          </Animatable.View>
        </ScrollViewVirtualized>
      </SafeSpacer>
    );
  }
}

const mapStateToProps = (state) => ({
  products: state.products.products,
  isLoading: state.products.isLoading,
  errMess: state.products.errMess,
  fromCache: state.products.fromCache,
});

export default connect(mapStateToProps, { fetchProducts, addToCart })(ProductListComponent);

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FAF7F4' },
  scrollContent: { paddingHorizontal: 12, paddingBottom: 24, flexGrow: 1 },
  inner: { flex: 1 },
  header: { marginTop: 14, marginBottom: 10 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#241E1D' },
  headerSub: { color: '#8A7B76', fontSize: 13, marginTop: 3 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E3',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    gap: 8,
  },
  bannerText: { flex: 1, color: '#9B6B3F', fontSize: 12 },
  retryButton: { paddingHorizontal: 8, paddingVertical: 4 },
  retryText: { color: '#C47A74', fontWeight: '700', fontSize: 13 },
  filterCard: {
    borderRadius: 16,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
    padding: 12,
    marginHorizontal: 0,
    marginBottom: 12,
  },
  pickerRow: { flexDirection: 'row', gap: 10 },
  pickerColumn: { flex: 1 },
  pickerLabel: { fontSize: 12, color: '#8A7B76', marginBottom: 2 },
  picker: {
    height: 50,
    width: '100%',
    color: '#241E1D',
    backgroundColor: '#FAF7F4',
    borderRadius: 8,
  },
  // itemStyle ro rang: tranh an chu tren iOS
  pickerItem: { height: 44, color: '#241E1D', fontSize: 15 },
  clearRow: { alignSelf: 'flex-start', paddingVertical: 8 },
  clearText: { color: '#C47A74', fontSize: 13, fontWeight: '600' },
  cardWrapper: { marginBottom: 2 },
  card: {
    borderRadius: 18,
    borderWidth: 0,
    marginHorizontal: 0,
    padding: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#241E1D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  image: { width: '100%', height: 170, borderRadius: 12, backgroundColor: '#F0E9E4' },
  badgeCategory: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#C47A74',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeCategoryText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  brand: { color: '#C47A74', fontSize: 12, fontWeight: '700', marginTop: 10 },
  name: { color: '#241E1D', fontSize: 16, fontWeight: '700', marginTop: 3 },
  price: { color: '#241E1D', fontSize: 17, fontWeight: '800', marginVertical: 8 },
  addButton: { backgroundColor: '#C47A74', borderRadius: 10, height: 40 },
  addTitle: { fontWeight: '700', fontSize: 14 },
  listContent: { paddingBottom: 4 },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { color: '#8A7B76', marginVertical: 12 },
  emptyButton: { borderColor: '#C47A74' },
  footerNote: {
    fontSize: 11,
    color: '#A89C97',
    textAlign: 'center',
    lineHeight: 17,
    paddingVertical: 18,
    paddingHorizontal: 10,
  },
});
