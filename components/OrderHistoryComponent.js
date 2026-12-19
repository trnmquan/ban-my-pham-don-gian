import React, { Component } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { connect } from 'react-redux';
import { Card, Button, Icon } from '@rneui/themed';
import * as Animatable from 'react-native-animatable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchOrders } from '../redux/ActionCreators';
import { formatCurrency, formatDateTime } from '../shared/helpers';

const SafeOrders = ({ children }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, { paddingBottom: insets.bottom || 8 }]}>{children}</View>
  );
};

class OrderHistoryComponent extends Component {
  constructor(props) {
    super(props);
    this.state = { refreshing: false, selectedOrder: null };
  }

  componentDidMount() {
    this.mounted = true;
    this.requireLogin();
    this.focusUnsubscribe = this.props.navigation.addListener('focus', () => {
      if (this.animRef && this.animRef.fadeInUp) this.animRef.fadeInUp(500);
      this.requireLogin();
    });
  }

  componentWillUnmount() {
    this.mounted = false;
    if (this.focusUnsubscribe) this.focusUnsubscribe();
  }

  requireLogin = () => {
    if (!this.props.currentUser) {
      Alert.alert(
        'Cần đăng nhập',
        'Vui lòng đăng nhập để xem lịch sử đơn hàng.',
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
      return false;
    }
    this.props.fetchOrders();
    return true;
  };

  onRefresh = async () => {
    this.setState({ refreshing: true });
    await this.props.fetchOrders();
    if (!this.mounted) return;
    this.setState({ refreshing: false });
  };

  getMyOrders = () => {
    const user = this.props.currentUser;
    if (!user) return [];
    return (this.props.orders || [])
      .filter((o) => o && Number(o.userId) === Number(user.id))
      .slice()
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  };

  getItemCount = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];
    return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  };

  renderOrder = ({ item }) => {
    const order = item || {};
    return (
      <Animatable.View animation="fadeInUp" duration={500} style={styles.cardWrapper}>
        <Card containerStyle={styles.card}>
          <TouchableOpacity
            onPress={() => this.setState({ selectedOrder: order })}
            activeOpacity={0.8}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.orderCode}>
                {order.code ? `Mã: ${order.code}` : `Đơn #${order.id}`}
              </Text>
              <View style={styles.codBadge}>
                <Text style={styles.codBadgeText}>COD</Text>
              </View>
            </View>
            <Text style={styles.date}>{formatDateTime(order.createdAt)}</Text>
            <View style={styles.divider} />
            <View style={styles.rowBetween}>
              <View style={styles.statusBadge}>
                <Icon name="clock-o" type="font-awesome" size={11} color="#9B6B3F" />
                <Text style={styles.statusText}>{order.status || 'Chờ xác nhận'}</Text>
              </View>
              <Text style={styles.itemCount}>{this.getItemCount(order)} món</Text>
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalValue}>{formatCurrency(order.total)}</Text>
            </View>
            <Text style={styles.detailHint}>Chạm để xem chi tiết đơn hàng →</Text>
          </TouchableOpacity>
        </Card>
      </Animatable.View>
    );
  };

  renderDetailRow = (item, index) => {
    const line = item || {};
    return (
      <View key={String(line.id || index)} style={styles.detailItemRow}>
        <View style={styles.detailItemInfo}>
          <Text style={styles.detailItemName} numberOfLines={2}>
            {line.name || 'Sản phẩm'}
          </Text>
          <Text style={styles.detailItemMeta}>
            {formatCurrency(line.price)} × {Number(line.quantity || 0)}
          </Text>
        </View>
        <Text style={styles.detailItemTotal}>
          {formatCurrency(Number(line.price || 0) * Number(line.quantity || 0))}
        </Text>
      </View>
    );
  };

  render() {
    const orders = this.getMyOrders();
    const selected = this.state.selectedOrder;
    const items = selected && Array.isArray(selected.items) ? selected.items : [];

    return (
      <SafeOrders>
        {!this.props.currentUser ? (
          <View style={styles.guestBox}>
            <Icon name="user" type="font-awesome" size={36} color="#C9BDB7" />
            <Text style={styles.guestText}>Đăng nhập để xem lịch sử đơn hàng của bạn.</Text>
            <Button
              title="Đi đến đăng nhập"
              onPress={this.requireLogin}
              buttonStyle={styles.addButton}
            />
          </View>
        ) : (
          <Animatable.View ref={(ref) => (this.animRef = ref)} style={styles.flex}>
            <FlatList
              data={orders}
              keyExtractor={(item) => String(item.id)}
              renderItem={this.renderOrder}
              contentContainerStyle={styles.listContent}
              refreshControl={
                <RefreshControl
                  refreshing={this.state.refreshing}
                  onRefresh={this.onRefresh}
                  colors={['#C47A74']}
                  tintColor="#C47A74"
                />
              }
              ListHeaderComponent={
                <View style={styles.header}>
                  <Text style={styles.headerTitle}>Lịch sử đơn hàng</Text>
                  <Text style={styles.headerSub}>
                    Tất cả đơn đặt hàng COD của tài khoản bạn ({orders.length})
                  </Text>
                </View>
              }
              ListEmptyComponent={
                !this.props.isLoading ? (
                  <View style={styles.empty}>
                    <Icon name="shopping-bag" type="font-awesome" size={36} color="#C9BDB7" />
                    <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào.</Text>
                    <Text style={styles.emptySub}>Kéo xuống để làm mới danh sách.</Text>
                  </View>
                ) : null
              }
              ListFooterComponent={
                <Text style={styles.footerNote}>
                  Kéo xuống để làm mới · Dữ liệu đơn hàng được lưu trên json-server.
                </Text>
              }
            />
          </Animatable.View>
        )}

        <Modal
          visible={!!selected}
          animationType="slide"
          transparent
          onRequestClose={() => this.setState({ selectedOrder: null })}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={styles.backdrop}
              onPress={() => this.setState({ selectedOrder: null })}
            />
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  Chi tiết {selected && selected.code ? selected.code : 'đơn hàng'}
                </Text>
                <TouchableOpacity
                  onPress={() => this.setState({ selectedOrder: null })}
                  style={styles.closeButton}
                >
                  <Icon name="times" type="font-awesome" size={16} color="#6B605C" />
                </TouchableOpacity>
              </View>
              <ScrollView keyboardShouldPersistTaps="handled">
                {selected ? (
                  <React.Fragment>
                    <Text style={styles.date}>
                      Ngày đặt: {formatDateTime(selected.createdAt)}
                    </Text>
                    <View style={styles.codBadge}>
                      <Text style={styles.codBadgeText}>
                        Thanh toán tiền mặt khi nhận hàng (COD)
                      </Text>
                    </View>
                    <View style={styles.divider} />
                    <Text style={styles.sectionTitle}>Thông tin người nhận</Text>
                    <Text style={styles.detailText}>
                      Họ tên: {selected.customerName || '—'}
                    </Text>
                    <Text style={styles.detailText}>SĐT: {selected.phone || '—'}</Text>
                    <Text style={styles.detailText}>Địa chỉ: {selected.address || '—'}</Text>
                    <Text style={styles.detailText}>Ghi chú: {selected.note || 'Không có'}</Text>
                    <Text style={styles.detailText}>
                      Trạng thái: {selected.status || 'Chờ xác nhận'}
                    </Text>
                    <View style={styles.divider} />
                    <Text style={styles.sectionTitle}>Sản phẩm ({items.length})</Text>
                    {items.length === 0 ? (
                      <Text style={styles.detailText}>Không có sản phẩm.</Text>
                    ) : (
                      items.map(this.renderDetailRow)
                    )}
                    <View style={styles.divider} />
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Tạm tính</Text>
                      <Text style={styles.summaryValue}>
                        {formatCurrency(selected.subtotal)}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
                      <Text style={styles.summaryValue}>
                        {Number(selected.shippingFee) === 0
                          ? 'Miễn phí'
                          : formatCurrency(selected.shippingFee)}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.totalLabel}>Tổng cộng</Text>
                      <Text style={styles.totalValue}>
                        {formatCurrency(selected.total)}
                      </Text>
                    </View>
                  </React.Fragment>
                ) : null}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeOrders>
    );
  }
}

const mapStateToProps = (state) => ({
  orders: state.orders.orders,
  isLoading: state.orders.isLoading,
  currentUser: state.auth.currentUser,
});

export default connect(mapStateToProps, { fetchOrders })(OrderHistoryComponent);

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FAF7F4' },
  listContent: { paddingHorizontal: 12, paddingBottom: 40 },
  header: { marginTop: 12, marginBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#241E1D' },
  headerSub: { fontSize: 13, color: '#8A7B76', marginTop: 3 },
  cardWrapper: { marginBottom: 4 },
  card: {
    borderRadius: 16,
    borderWidth: 0,
    marginHorizontal: 0,
    padding: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#241E1D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderCode: { fontWeight: '800', fontSize: 15, color: '#241E1D' },
  codBadge: {
    backgroundColor: '#F6E7E3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  codBadgeText: { color: '#C47A74', fontSize: 11, fontWeight: '700' },
  date: { color: '#8A7B76', fontSize: 12, marginTop: 5 },
  divider: { height: 1, backgroundColor: '#E8DFDA', marginVertical: 10 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },
  statusText: { color: '#9B6B3F', fontSize: 12, fontWeight: '600' },
  itemCount: { color: '#6B605C', fontSize: 12 },
  totalLabel: { fontWeight: '700', color: '#241E1D', fontSize: 14 },
  totalValue: { fontWeight: '800', color: '#C47A74', fontSize: 17 },
  detailHint: { color: '#A89C97', fontSize: 11, marginTop: 8, textAlign: 'right' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontWeight: '700', color: '#6B605C', marginTop: 14 },
  emptySub: { color: '#A89C97', fontSize: 12, marginTop: 4 },
  footerNote: {
    textAlign: 'center',
    color: '#A89C97',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 18,
  },
  guestBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  guestText: { color: '#8A7B76', textAlign: 'center', lineHeight: 21, marginVertical: 16 },
  addButton: { backgroundColor: '#C47A74', borderRadius: 12, height: 44 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(36,30,29,0.4)' },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 30,
    maxHeight: '85%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#241E1D' },
  closeButton: { padding: 8 },
  sectionTitle: { fontWeight: '700', color: '#241E1D', fontSize: 14, marginBottom: 8 },
  detailText: { color: '#6B605C', fontSize: 13, lineHeight: 21 },
  detailItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E9E4',
  },
  detailItemInfo: { flex: 1, marginRight: 12 },
  detailItemName: { color: '#241E1D', fontSize: 13, fontWeight: '600' },
  detailItemMeta: { color: '#8A7B76', fontSize: 12, marginTop: 3 },
  detailItemTotal: { fontWeight: '700', color: '#241E1D', fontSize: 13 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { color: '#6B605C', fontSize: 14 },
  summaryValue: { color: '#241E1D', fontSize: 14, fontWeight: '600' },
});
