import React, { Component } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  PanResponder,
} from 'react-native';
import { connect } from 'react-redux';
import { Card, Input, Button, Icon } from '@rneui/themed';
import * as Animatable from 'react-native-animatable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import LoadingComponent from './LoadingComponent';
import { addToCart, fetchComments, addComment } from '../redux/ActionCreators';
import { formatCurrency, formatDateTime } from '../shared/helpers';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400';

const SafeDetail = ({ children }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, { paddingBottom: insets.bottom || 8 }]}>{children}</View>
  );
};

class ProductDetailComponent extends Component {
  constructor(props) {
    super(props);
    const productId = Number(
      (props.route && props.route.params && props.route.params.productId) ||
        (props.navigation && props.navigation.getParam
          ? props.navigation.getParam('productId')
          : 0)
    );
    this.state = {
      productId,
      quantity: 1,
      commentModalVisible: false,
      commentText: '',
      commentError: '',
      submittingComment: false,
      imageFailed: false,
    };
    // PanResponder: vuot phai -> mo comment; vuot trai -> them nhanh co xac nhan.
    this.panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, gesture) =>
        Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderRelease: (evt, gesture) => {
        if (gesture.dx > 150) {
          this.openCommentModal();
        } else if (gesture.dx < -150) {
          this.confirmQuickAdd();
        }
      },
    });
  }

  componentDidMount() {
    this.mounted = true;
    this.props.fetchComments();
    this.focusUnsubscribe = this.props.navigation.addListener('focus', () => {
      if (this.animRef && this.animRef.zoomIn) this.animRef.zoomIn(500);
    });
  }

  componentWillUnmount() {
    this.mounted = false;
    if (this.focusUnsubscribe) this.focusUnsubscribe();
    if (this.commentTimer) clearTimeout(this.commentTimer);
  }

  getProduct = () => {
    const id = Number(this.state.productId);
    return (this.props.products || []).find((p) => p && Number(p.id) === id);
  };

  getComments = () =>
    (this.props.comments || []).filter(
      (c) => c && Number(c.productId) === Number(this.state.productId)
    );

  openCommentModal = () => {
    this.setState({ commentModalVisible: true, commentError: '' });
  };

  closeCommentModal = () => {
    this.setState({ commentModalVisible: false, commentText: '', commentError: '' });
  };

  confirmQuickAdd = () => {
    const product = this.getProduct();
    if (!product) return;
    Alert.alert(
      'Thêm nhanh vào giỏ hàng',
      `Thêm 1 "${product.name}" vào giỏ hàng?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Thêm',
          onPress: () => {
            this.props.addToCart(product, 1);
            if (this.animRef && this.animRef.zoomIn) this.animRef.zoomIn(400);
            Alert.alert('Thành công', 'Đã thêm vào giỏ hàng.');
          },
        },
      ]
    );
  };

  addSelected = () => {
    const product = this.getProduct();
    if (!product) return;
    this.props.addToCart(product, this.state.quantity);
    Alert.alert('Thành công', `Đã thêm ${this.state.quantity} sản phẩm vào giỏ hàng.`);
  };

  changeQuantity = (delta) => {
    this.setState((prev) => ({ quantity: Math.max(1, prev.quantity + delta) }));
  };

  submitComment = async () => {
    const text = this.state.commentText.trim();
    if (!text) {
      this.setState({ commentError: 'Vui lòng nhập nội dung bình luận.' });
      return;
    }
    this.setState({ submittingComment: true, commentError: '' });
    try {
      const user = this.props.currentUser;
      await this.props.addComment({
        productId: Number(this.state.productId),
        author: user ? user.fullName || user.username : 'Khách',
        text,
        createdAt: new Date().toISOString(),
      });
      if (!this.mounted) return;
      this.setState({
        submittingComment: false,
        commentModalVisible: false,
        commentText: '',
      });
      Alert.alert('Cảm ơn bạn!', 'Bình luận đã được gửi.');
    } catch (e) {
      if (!this.mounted) return;
      this.setState({
        submittingComment: false,
        commentError: e.message || 'Gửi bình luận thất bại. Kiểm tra máy chủ?',
      });
    }
  };

  renderComment = ({ item }) => {
    const cmt = item || {};
    return (
      <Animatable.View animation="fadeInUp" duration={500} style={styles.commentItem}>
        <View style={styles.commentAvatar}>
          <Icon name="user" type="font-awesome" size={14} color="#C47A74" />
        </View>
        <View style={styles.commentBody}>
          <View style={styles.commentMeta}>
            <Text style={styles.commentAuthor}>{cmt.author || 'Khách'}</Text>
            <Text style={styles.commentDate}>{formatDateTime(cmt.createdAt)}</Text>
          </View>
          <Text style={styles.commentText}>{cmt.text}</Text>
        </View>
      </Animatable.View>
    );
  };

  render() {
    const product = this.getProduct();
    if (!product) {
      return (
        <SafeDetail>
          <LoadingComponent />
          <Text style={styles.notFound}>Không tìm thấy sản phẩm này.</Text>
        </SafeDetail>
      );
    }

    const comments = this.getComments();
    const uri = !this.state.imageFailed && product.image ? product.image : FALLBACK_IMAGE;

    return (
      <SafeDetail>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Animatable.View ref={(ref) => (this.animRef = ref)} style={styles.inner}>
            {/* PanResponder dat tren toan the thong tin san pham */}
            <View {...this.panResponder.panHandlers}>
              <ImageBackground
                source={{ uri }}
                style={styles.hero}
                resizeMode="cover"
                onError={() => this.setState({ imageFailed: true })}
              >
                <View style={styles.heroOverlay} />
                <View style={styles.heroBadge}>
                  <Text style={styles.heroBadgeText}>{product.category || 'Mỹ phẩm'}</Text>
                </View>
              </ImageBackground>

              <Card containerStyle={styles.infoCard}>
                <Text style={styles.brand}>{product.brand || 'Glamour'}</Text>
                <Text style={styles.name}>{product.name}</Text>
                <Text style={styles.price}>{formatCurrency(product.price)}</Text>
                <View style={styles.divider} />
                <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
                <Text style={styles.description}>
                  {product.description || 'Chưa có mô tả cho sản phẩm này.'}
                </Text>

                <Text style={styles.sectionTitle}>Số lượng</Text>
                <View style={styles.qtyRow}>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => this.changeQuantity(-1)}
                  >
                    <Icon name="minus" type="font-awesome" size={15} color="#C47A74" />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{this.state.quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => this.changeQuantity(1)}
                  >
                    <Icon name="plus" type="font-awesome" size={15} color="#C47A74" />
                  </TouchableOpacity>
                </View>
                <Button
                  title="Thêm vào giỏ hàng"
                  icon={{ name: 'shopping-cart', type: 'font-awesome', color: '#FFF', size: 15 }}
                  onPress={this.addSelected}
                  buttonStyle={styles.addButton}
                  titleStyle={styles.buttonTitle}
                />
                <Text style={styles.gestureHint}>
                  VuOt trai sang phai: mo binh luan · VuOt phai sang trai: them nhanh vao gio
                </Text>
              </Card>
            </View>

            <Card containerStyle={styles.commentCard}>
              <View style={styles.commentHeader}>
                <Text style={styles.sectionTitle}>Bình luận ({comments.length})</Text>
                <TouchableOpacity onPress={this.openCommentModal} style={styles.pencilButton}>
                  <Icon name="pencil" type="font-awesome" size={16} color="#C47A74" />
                </TouchableOpacity>
              </View>
              {comments.length === 0 ? (
                <Text style={styles.noComment}>
                  Chưa có bình luận. Hãy là người đầu tiên chia sẻ trải nghiệm!
                </Text>
              ) : (
                comments.map((cmt) => (
                  <React.Fragment key={String(cmt.id)}>
                    {this.renderComment({ item: cmt })}
                  </React.Fragment>
                ))
              )}
              <Button
                title="Viết bình luận"
                type="outline"
                onPress={this.openCommentModal}
                buttonStyle={styles.commentButton}
                titleStyle={{ color: '#C47A74' }}
              />
            </Card>
          </Animatable.View>
        </ScrollView>

        <Modal
          visible={this.state.commentModalVisible}
          animationType="slide"
          transparent
          onRequestClose={this.closeCommentModal}
        >
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <TouchableOpacity style={styles.backdrop} onPress={this.closeCommentModal} />
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Viết bình luận</Text>
              <Text style={styles.modalSub}>
                {this.props.currentUser
                  ? `Tên hiển thị: ${this.props.currentUser.fullName || this.props.currentUser.username}`
                  : 'Tên hiển thị: Khách'}
              </Text>
              <ScrollView keyboardShouldPersistTaps="handled">
                <Input
                  placeholder="Cảm nghĩ của bạn về sản phẩm..."
                  value={this.state.commentText}
                  onChangeText={(text) =>
                    this.setState({ commentText: text, commentError: '' })
                  }
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  containerStyle={styles.commentInputContainer}
                  inputStyle={styles.commentInput}
                />
                {this.state.commentError ? (
                  <Text style={styles.error}>{this.state.commentError}</Text>
                ) : null}
              </ScrollView>
              <View style={styles.modalActions}>
                <Button
                  title="Hủy"
                  type="outline"
                  onPress={this.closeCommentModal}
                  buttonStyle={styles.cancelButton}
                  titleStyle={{ color: '#6B605C' }}
                />
                <Button
                  title={this.state.submittingComment ? 'Đang gửi...' : 'Gửi bình luận'}
                  onPress={this.submitComment}
                  loading={this.state.submittingComment}
                  disabled={this.state.submittingComment}
                  buttonStyle={styles.addButton}
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </SafeDetail>
    );
  }
}

const mapStateToProps = (state) => ({
  products: state.products.products,
  comments: state.comments.comments,
  currentUser: state.auth.currentUser,
});

export default connect(mapStateToProps, {
  addToCart,
  fetchComments,
  addComment,
})(ProductDetailComponent);

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FAF7F4' },
  scroll: { paddingHorizontal: 12, paddingBottom: 28 },
  inner: { paddingTop: 12 },
  hero: { height: 240, borderRadius: 18, overflow: 'hidden', justifyContent: 'flex-end' },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(36,30,29,0.18)',
  },
  heroBadge: {
    alignSelf: 'flex-start',
    margin: 14,
    backgroundColor: '#C47A74',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  heroBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  infoCard: {
    borderRadius: 18,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 0,
    marginTop: 12,
    padding: 16,
    shadowColor: '#241E1D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  brand: { color: '#C47A74', fontWeight: '700', fontSize: 13 },
  name: { color: '#241E1D', fontWeight: '800', fontSize: 22, marginTop: 4 },
  price: { color: '#C47A74', fontWeight: '800', fontSize: 22, marginTop: 8 },
  divider: { height: 1, backgroundColor: '#E8DFDA', marginVertical: 14 },
  sectionTitle: { color: '#241E1D', fontWeight: '700', fontSize: 15, marginBottom: 8 },
  description: { color: '#6B605C', fontSize: 14, lineHeight: 22, marginBottom: 16 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  qtyButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8DFDA',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAF7F4',
  },
  qtyText: {
    minWidth: 44,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#241E1D',
  },
  addButton: { backgroundColor: '#C47A74', borderRadius: 12, height: 48 },
  buttonTitle: { fontWeight: '700', fontSize: 15 },
  gestureHint: {
    color: '#A89C97',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 12,
  },
  commentCard: {
    borderRadius: 18,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 0,
    marginTop: 12,
    padding: 16,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pencilButton: { padding: 8 },
  noComment: { color: '#8A7B76', fontSize: 13, lineHeight: 20, paddingVertical: 10 },
  commentItem: {
    flexDirection: 'row',
    backgroundColor: '#FAF7F4',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  commentAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F6E7E3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  commentBody: { flex: 1 },
  commentMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  commentAuthor: { fontWeight: '700', color: '#241E1D', fontSize: 13 },
  commentDate: { color: '#A89C97', fontSize: 10 },
  commentText: { color: '#6B605C', fontSize: 13, lineHeight: 19, marginTop: 5 },
  commentButton: { borderColor: '#C47A74', marginTop: 8, borderRadius: 12 },
  notFound: { textAlign: 'center', color: '#8A7B76', marginTop: 20 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1, backgroundColor: 'rgba(36,30,29,0.4)' },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 28,
    maxHeight: '75%',
  },
  modalTitle: { fontSize: 19, fontWeight: '800', color: '#241E1D' },
  modalSub: { fontSize: 12, color: '#8A7B76', marginTop: 4, marginBottom: 12 },
  commentInputContainer: { paddingHorizontal: 0, marginBottom: 8 },
  commentInput: {
    textAlignVertical: 'top',
    minHeight: 90,
    color: '#241E1D',
  },
  error: { color: '#C0392B', fontSize: 12, marginBottom: 8 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  cancelButton: {
    borderColor: '#E8DFDA',
    flex: 1,
    borderRadius: 12,
    height: 46,
  },
});
