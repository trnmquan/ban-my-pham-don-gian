import React, { Component } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { connect } from 'react-redux';
import { Card, Input, Button, Icon } from '@rneui/themed';
import * as Animatable from 'react-native-animatable';
import { SwipeListView } from 'react-native-swipe-list-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  increaseCart,
  decreaseCart,
  removeFromCart,
  clearCart,
  placeOrder,
} from '../redux/ActionCreators';
import {
  formatCurrency,
  calcShippingFee,
  generateOrderCode,
} from '../shared/helpers';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400';

const SafeCart = ({ children }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, { paddingBottom: insets.bottom || 8 }]}>{children}</View>
  );
};

class CartComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      orderModalVisible: false,
      successModalVisible: false,
      placedOrder: null,
      fullName: '',
      phone: '',
      address: '',
      note: '',
      formError: '',
      submitting: false,
    };
  }

  componentDidMount() {
    this.mounted = true;
    const user = this.props.currentUser;
    if (user) {
      this.setState({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
    this.focusUnsubscribe = this.props.navigation.addListener('focus', () => {
      if (this.animRef && this.animRef.fadeInUp) this.animRef.fadeInUp(500);
    });
  }

  componentWillUnmount() {
    this.mounted = false;
    if (this.focusUnsubscribe) this.focusUnsubscribe();
  }

  getTotals = () => {
    const cart = Array.isArray(this.props.cart) ? this.props.cart : [];
    const subtotal = cart.reduce(
      (sum, line) => sum + Number(line.price || 0) * Number(line.quantity || 0),
      0
    );
    const itemsCount = cart.reduce((sum, line) => sum + Number(line.quantity || 0), 0);
    const shippingFee = calcShippingFee(subtotal);
    return { subtotal, shippingFee, total: subtotal + shippingFee, itemsCount };
  };

  confirmRemove = (id, name) => {
    Alert.alert(
      'Xóa sản phẩm',
      `Bạn muốn xóa "${name || 'sản phẩm này'}" khỏi giỏ hàng?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: () => this.props.removeFromCart(id) },
      ]
    );
  };

  confirmDecrease = (line) => {
    if (Number(line.quantity) <= 1) {
      this.confirmRemove(line.id, line.name);
    } else {
      this.props.decreaseCart(line.id);
    }
  };

  confirmClearAll = () => {
    Alert.alert('Xóa toàn bộ giỏ hàng?', 'Hành động này không thể hoàn tác.', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa tất cả', style: 'destructive', onPress: () => this.props.clearCart() },
    ]);
  };

  /** Khach co the co gio hang, nhung dat hang COD can dang nhap. */
  handleCheckout = () => {
    const cart = Array.isArray(this.props.cart) ? this.props.cart : [];
    if (cart.length === 0) {
      Alert.alert('Giỏ hàng trống', 'Hãy thêm sản phẩm trước khi đặt hàng.');
      return;
    }
    if (!this.props.currentUser) {
      Alert.alert(
        'Cần đăng nhập',
        'Vui lòng đăng nhập để đặt hàng COD. Giỏ hàng của bạn vẫn được giữ nguyên.',
        [
          { text: 'Để sau', style: 'cancel' },
          {
            text: 'Đăng nhập',
            onPress: () => {
              const parent = this.props.navigation.getParent
                ? this.props.navigation.getParent()
                : null;
              if (parent) parent.navigate('AuthStack', { screen: 'Login' });
            },
          },
        ]
      );
      return;
    }
    this.setState({ orderModalVisible: true, formError: '' });
  };

  validateForm = () => {
    const { fullName, phone, address } = this.state;
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      return 'Vui lòng điền họ tên, số điện thoại và địa chỉ nhận hàng.';
    }
    if (!/^[0-9]{10}$/.test(phone.trim())) {
      return 'Số điện thoại phải gồm đúng 10 chữ số (VD: 0901234567).';
    }
    return null;
  };

  handlePlaceOrder = async () => {
    const error = this.validateForm();
    if (error) {
      this.setState({ formError: error });
      return;
    }
    const { subtotal, shippingFee, total } = this.getTotals();
    const items = (this.props.cart || []).map((line) => ({
      id: Number(line.id),
      name: line.name,
      price: Number(line.price),
      quantity: Number(line.quantity),
      lineTotal: Number(line.price) * Number(line.quantity),
    }));
    const order = {
      userId: Number(this.props.currentUser.id),
      code: generateOrderCode(),
      customerName: this.state.fullName.trim(),
      phone: this.state.phone.trim(),
      address: this.state.address.trim(),
      note: this.state.note.trim(),
      items,
      subtotal,
      shippingFee,
      total,
      paymentMethod: 'COD',
      status: 'Chờ xác nhận',
      createdAt: new Date().toISOString(),
    };
    this.setState({ submitting: true, formError: '' });
    try {
      const saved = await this.props.placeOrder(order);
      if (!this.mounted) return;
      this.props.clearCart();
      this.setState({
        submitting: false,
        orderModalVisible: false,
        placedOrder: saved && saved.id ? saved : order,
        successModalVisible: true,
      });
    } catch (e) {
      if (!this.mounted) return;
      this.setState({
        submitting: false,
        formError: e.message || 'Đặt hàng thất bại. Kiểm tra máy chủ json-server?',
      });
    }
  };

  goOrderHistory = () => {
    this.setState({ successModalVisible: false, placedOrder: null });
    const parent = this.props.navigation.getParent ? this.props.navigation.getParent() : null;
    if (parent) parent.navigate('ShopStack', { screen: 'OrderHistory' });
  };

  renderHiddenItem = ({ item }) => (
    <View style={styles.rowBack}>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => this.confirmRemove(item.id, item.name)}
      >
        <Icon name="trash" type="font-awesome" size={18} color="#FFFFFF" />
        <Text style={styles.deleteText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  renderItem = ({ item }) => {
    const line = item || {};
    const imageUri = !line.image ? FALLBACK_IMAGE : line.image;
    return (
      <Animatable.View animation="fadeInRight" duration={500} style={styles.rowFrontWrap}>
        <Card containerStyle={styles.rowFront}>
          <Image source={{ uri: imageUri }} style={styles.thumb} resizeMode="cover" />
          <View style={styles.rowInfo}>
            <Text style={styles.itemName} numberOfLines={2}>
              {line.name || 'Sản phẩm'}
            </Text>
            <Text style={styles.itemPrice}>{formatCurrency(line.price)}</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => this.confirmDecrease(line)}
              >
                <Icon name="minus" type="font-awesome" size={12} color="#C47A74" />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{Number(line.quantity || 0)}</Text>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => this.props.increaseCart(line.id)}
              >
                <Icon name="plus" type="font-awesome" size={12} color="#C47A74" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.lineTotalWrap}>
            <Text style={styles.lineTotal}>
              {formatCurrency(Number(line.price || 0) * Number(line.quantity || 0))}
            </Text>
          </View>
        </Card>
      </Animatable.View>
    );
  };

  render() {
    const cart = Array.isArray(this.props.cart) ? this.props.cart : [];
    const { subtotal, shippingFee, total, itemsCount } = this.getTotals();
    const {
      orderModalVisible,
      successModalVisible,
      placedOrder,
      fullName,
      phone,
      address,
      note,
      formError,
      submitting,
    } = this.state;

    if (cart.length === 0) {
      return (
        <SafeCart>
          <Animatable.View animation="zoomIn" duration={600} style={styles.emptyContainer}>
            <Icon name="shopping-cart" type="font-awesome" size={48} color="#C9BDB7" />
            <Text style={styles.emptyTitle}>Giỏ hàng của bạn đang trống</Text>
            <Text style={styles.emptySub}>
              Thêm vài sản phẩm để bắt đầu hành trình chăm da nhé!
            </Text>
            <Button
              title="Quay về mua sắm"
              onPress={() => {
                const parent = this.props.navigation.getParent
                  ? this.props.navigation.getParent()
                  : null;
                if (parent) parent.navigate('ShopStack', { screen: 'Products' });
              }}
              buttonStyle={styles.addButton}
            />
          </Animatable.View>
        </SafeCart>
      );
    }

    return (
      <SafeCart>
        <Animatable.View ref={(ref) => (this.animRef = ref)} style={styles.flex}>
          <SwipeListView
            data={cart}
            keyExtractor={(item) => String(item.id)}
            renderItem={this.renderItem}
            renderHiddenItem={this.renderHiddenItem}
            rightOpenValue={-100}
            disableRightSwipe
            closeOnRowPress
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <Text style={styles.swipeHint}>Vuốt trái một món để thấy nút Delete màu đỏ</Text>
            }
          />

          <Animatable.View animation="fadeInUp" duration={600} style={styles.summary}>
            <Card containerStyle={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tạm tính ({itemsCount} món)</Text>
                <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
                <Text style={[styles.summaryValue, shippingFee === 0 && styles.freeShip]}>
                  {shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}
                </Text>
              </View>
              {shippingFee > 0 ? (
                <Text style={styles.shipNote}>Mua từ 500.000₫ để được miễn phí ship.</Text>
              ) : null}
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Tổng thanh toán</Text>
                <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
              </View>
              <Button
                title="Tiến hành đặt hàng (COD)"
                icon={{
                  name: 'money',
                  type: 'font-awesome',
                  color: '#FFFFFF',
                  size: 15,
                }}
                onPress={this.handleCheckout}
                buttonStyle={styles.addButton}
                titleStyle={styles.buttonTitle}
              />
              <TouchableOpacity onPress={this.confirmClearAll} style={styles.clearRow}>
                <Text style={styles.clearText}>Xóa toàn bộ giỏ hàng</Text>
              </TouchableOpacity>
            </Card>
          </Animatable.View>
        </Animatable.View>

        {/* Modal dat hang COD */}
        <Modal
          visible={orderModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => this.setState({ orderModalVisible: false })}
        >
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
          >
            <TouchableOpacity
              style={styles.backdrop}
              onPress={() => this.setState({ orderModalVisible: false })}
            />
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Thông tin giao hàng</Text>
              <ScrollView keyboardShouldPersistTaps="handled">
                <Input
                  placeholder="Họ tên người nhận (*)"
                  value={fullName}
                  onChangeText={(text) => this.setState({ fullName: text, formError: '' })}
                  leftIcon={{ type: 'font-awesome', name: 'user', color: '#C47A74' }}
                />
                <Input
                  placeholder="Số điện thoại (10 chữ số) (*)"
                  value={phone}
                  onChangeText={(text) => this.setState({ phone: text, formError: '' })}
                  keyboardType="phone-pad"
                  maxLength={10}
                  leftIcon={{ type: 'font-awesome', name: 'phone', color: '#C47A74' }}
                />
                <Input
                  placeholder="Địa chỉ nhận hàng (*)"
                  value={address}
                  onChangeText={(text) => this.setState({ address: text, formError: '' })}
                  leftIcon={{ type: 'font-awesome', name: 'map-marker', color: '#C47A74' }}
                />
                <Input
                  placeholder="Ghi chú (tùy chọn)"
                  value={note}
                  onChangeText={(text) => this.setState({ note: text })}
                  leftIcon={{ type: 'font-awesome', name: 'sticky-note', color: '#C47A74' }}
                />
                <View style={styles.codBox}>
                  <Icon name="money" type="font-awesome" size={16} color="#C47A74" />
                  <Text style={styles.codText}>
                    Thanh toán tiền mặt khi nhận hàng (COD)
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Tổng thanh toán</Text>
                  <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
                </View>
                {formError ? <Text style={styles.error}>{formError}</Text> : null}
              </ScrollView>
              <View style={styles.modalActions}>
                <Button
                  title="Hủy"
                  type="outline"
                  onPress={() => this.setState({ orderModalVisible: false })}
                  buttonStyle={styles.cancelButton}
                  titleStyle={{ color: '#6B605C' }}
                />
                <Button
                  title={submitting ? 'Đang gửi...' : 'Xác nhận đặt hàng'}
                  onPress={this.handlePlaceOrder}
                  loading={submitting}
                  disabled={submitting}
                  buttonStyle={styles.addButton}
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Modal dat hang thanh cong */}
        <Modal
          visible={successModalVisible}
          animationType="fade"
          transparent
          onRequestClose={this.goOrderHistory}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.backdrop} />
            <Animatable.View animation="zoomIn" duration={500} style={styles.successCard}>
              <Icon name="check-circle" type="font-awesome" size={48} color="#C47A74" />
              <Text style={styles.successTitle}>Đặt hàng thành công!</Text>
              <Text style={styles.successText}>
                Mã đơn hàng: {placedOrder ? placedOrder.code || String(placedOrder.id) : ''}
              </Text>
              <Text style={styles.successText}>Thanh toán khi nhận hàng (COD)</Text>
              <Text style={styles.successText}>
                Tổng tiền: {formatCurrency(placedOrder ? placedOrder.total : total)}
              </Text>
              <Button
                title="Xem lịch sử đơn hàng"
                onPress={this.goOrderHistory}
                buttonStyle={styles.addButton}
                containerStyle={styles.successButton}
              />
              <TouchableOpacity
                onPress={() => this.setState({ successModalVisible: false })}
                style={styles.closeRow}
              >
                <Text style={styles.retryText}>Đóng</Text>
              </TouchableOpacity>
            </Animatable.View>
          </View>
        </Modal>
      </SafeCart>
    );
  }
}

const mapStateToProps = (state) => ({
  cart: state.cart,
  currentUser: state.auth.currentUser,
});

export default connect(mapStateToProps, {
  increaseCart,
  decreaseCart,
  removeFromCart,
  clearCart,
  placeOrder,
})(CartComponent);

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FAF7F4' },
  listContent: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 8 },
  swipeHint: { fontSize: 11, color: '#A89C97', marginBottom: 8 },
  rowFrontWrap: { marginBottom: 8 },
  rowFront: {
    borderRadius: 14,
    borderWidth: 0,
    marginHorizontal: 0,
    padding: 10,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: { width: 66, height: 66, borderRadius: 10, backgroundColor: '#F0E9E4' },
  rowInfo: { flex: 1, marginLeft: 10 },
  itemName: { fontWeight: '700', color: '#241E1D', fontSize: 14 },
  itemPrice: { color: '#C47A74', fontSize: 13, marginTop: 3 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  qtyButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E8DFDA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { minWidth: 30, textAlign: 'center', fontWeight: '700', color: '#241E1D' },
  lineTotalWrap: { alignSelf: 'flex-end' },
  lineTotal: { fontWeight: '800', color: '#241E1D', fontSize: 13 },
  rowBack: {
    alignItems: 'center',
    backgroundColor: '#FDEDEC',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderRadius: 14,
    marginBottom: 8,
    paddingRight: 12,
  },
  deleteButton: {
    backgroundColor: '#D9534F',
    width: 88,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  deleteText: { color: '#FFFFFF', fontWeight: '700', marginTop: 3, fontSize: 12 },
  summary: { paddingHorizontal: 12, paddingTop: 4 },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 0,
    padding: 14,
    shadowColor: '#241E1D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { color: '#6B605C', fontSize: 14 },
  summaryValue: { color: '#241E1D', fontSize: 14, fontWeight: '600' },
  freeShip: { color: '#3E9C6C' },
  shipNote: { fontSize: 11, color: '#A89C97', marginBottom: 8 },
  divider: { height: 1, backgroundColor: '#E8DFDA', marginVertical: 8 },
  totalLabel: { fontWeight: '800', color: '#241E1D', fontSize: 16 },
  totalValue: { fontWeight: '800', color: '#C47A74', fontSize: 18 },
  addButton: { backgroundColor: '#C47A74', borderRadius: 12, height: 46 },
  buttonTitle: { fontWeight: '700', fontSize: 15 },
  clearRow: { alignSelf: 'center', paddingVertical: 12 },
  clearText: { color: '#A89C97', fontSize: 13 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyTitle: { fontSize: 19, fontWeight: '800', color: '#241E1D', marginTop: 16 },
  emptySub: { color: '#8A7B76', textAlign: 'center', lineHeight: 21, marginTop: 8, marginBottom: 20 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1, backgroundColor: 'rgba(36,30,29,0.4)' },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 28,
    maxHeight: '85%',
  },
  modalTitle: { fontSize: 19, fontWeight: '800', color: '#241E1D', marginBottom: 12 },
  codBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF7F4',
    borderRadius: 10,
    padding: 12,
    marginVertical: 10,
    gap: 8,
  },
  codText: { color: '#6B605C', fontSize: 13 },
  error: { color: '#C0392B', fontSize: 12, marginBottom: 8 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  cancelButton: { borderColor: '#E8DFDA', flex: 1, borderRadius: 12, height: 46 },
  successCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    marginHorizontal: 24,
    padding: 24,
    alignItems: 'center',
  },
  successTitle: { fontSize: 20, fontWeight: '800', color: '#241E1D', marginVertical: 14 },
  successText: { color: '#6B605C', fontSize: 14, lineHeight: 23 },
  successButton: { marginTop: 18, width: '100%' },
  closeRow: { paddingVertical: 14 },
  retryText: { color: '#C47A74', fontWeight: '700', fontSize: 13 },
});
