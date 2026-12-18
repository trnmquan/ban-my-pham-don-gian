import React, { Component } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { connect } from 'react-redux';
import {
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import { Icon } from '@rneui/themed';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { logout } from '../redux/ActionCreators';
import { removeVietnameseTones } from '../shared/helpers';

/** CustomDrawerContent: avatar, ten nguoi dung, badge gio hang, nut Dang xuat. */
class CustomDrawerContent extends Component {
  handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc muốn đăng xuất khỏi tài khoản hiện tại?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: () => {
            this.props.logout();
            this.props.navigation.closeDrawer();
            this.props.navigation.navigate('ShopStack', { screen: 'Products' });
          },
        },
      ],
      { cancelable: true }
    );
  };

  render() {
    const { currentUser, cartCount, ...rest } = this.props;
    const displayName = currentUser
      ? currentUser.fullName || currentUser.username
      : 'Khách';
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'bottom']}>
        <DrawerContentScrollView {...rest} contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Image
              source={{
                uri: 'https://ui-avatars.com/api/?name=' +
                  encodeURIComponent(removeVietnameseTones(displayName) || 'Khach') +
                  '&background=C47A74&color=fff&size=128',
              }}
              style={styles.avatar}
            />
            <Text style={styles.name} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.subtitle}>
              {currentUser ? 'Thành viên Glamour Shop' : 'Đang duyệt với tư cách Khách'}
            </Text>
            <View style={styles.badgeRow}>
              <Icon name="shopping-cart" type="font-awesome" size={14} color="#C47A74" />
              <Text style={styles.badgeText}>{cartCount} món trong giỏ hàng</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <DrawerItemList {...rest} />
        </DrawerContentScrollView>
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={this.handleLogout}
            activeOpacity={0.8}
          >
            <Icon name="sign-out" type="font-awesome" size={16} color="#C47A74" />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>
          <Text style={styles.version}>Glamour Shop v1.0 — mock auth (demo)</Text>
        </View>
      </SafeAreaView>
    );
  }
}

const mapStateToProps = (state) => ({
  currentUser: state.auth.currentUser,
  cartCount: Array.isArray(state.cart)
    ? state.cart.reduce((sum, line) => sum + Number(line.quantity || 0), 0)
    : 0,
});

export default connect(mapStateToProps, { logout })(CustomDrawerContent);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { paddingTop: 8, paddingBottom: 8 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#F0E9E4' },
  name: { fontSize: 17, fontWeight: '800', color: '#241E1D', marginTop: 10 },
  subtitle: { fontSize: 12, color: '#8A7B76', marginTop: 3 },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: '#F6E7E3',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  badgeText: { color: '#C47A74', fontSize: 12, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#E8DFDA', marginHorizontal: 20, marginBottom: 6 },
  footer: { paddingHorizontal: 20, paddingBottom: 12, borderTopWidth: 1, borderTopColor: '#E8DFDA' },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  logoutText: { color: '#C47A74', fontSize: 15, fontWeight: '600' },
  version: { color: '#A89C97', fontSize: 10 },
});
