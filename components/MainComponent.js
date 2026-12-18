import React, { Component } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { connect } from 'react-redux';
import { Icon } from '@rneui/themed';
import { useNavigation } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CustomDrawerContent from './CustomDrawerContent';
import ProductListComponent from './ProductListComponent';
import ProductDetailComponent from './ProductDetailComponent';
import CartComponent from './CartComponent';
import OrderHistoryComponent from './OrderHistoryComponent';
import LoginComponent from './LoginComponent';
import RegisterComponent from './RegisterComponent';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const baseScreenOptions = {
  headerStyle: { backgroundColor: '#FFFFFF', elevation: 2, shadowOpacity: 0.06 },
  headerTintColor: '#241E1D',
  headerTitleStyle: { fontWeight: '700', fontSize: 17 },
  headerTitleAlign: 'center',
};

/** Nút mở Drawer ở Header (dùng useNavigation trong một function component nho). */
function MenuButton() {
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      style={styles.menuButton}
      onPress={() => navigation.toggleDrawer()}
      activeOpacity={0.7}
    >
      <Icon name="bars" type="font-awesome" size={18} color="#241E1D" />
    </TouchableOpacity>
  );
}

// Các function component nhỏ dùng useNavigation để lấy navigation của screen hiện tại.
function HeaderCartButton({ cartCount }) {
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      style={styles.cartButton}
      onPress={() => {
        const parent = navigation.getParent ? navigation.getParent() : null;
        if (parent) parent.navigate('ShopStack', { screen: 'Cart' });
        else navigation.navigate('Cart');
      }}
      activeOpacity={0.7}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Icon name="shopping-cart" type="font-awesome" size={19} color="#C47A74" />
      {Number(cartCount) > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

/** SafeSpacer dung useSafeAreaInsets cho toan bo Drawer (tranh Dynamic Island). */
const SafeDrawerShell = ({ children }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, { paddingTop: insets.top }]}>{children}</View>
  );
};

class MainComponent extends Component {
  constructor(props) {
    super(props);
    this.state = { cartCount: 0 };
  }

  componentDidMount() {
    this.updateCartCount();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.cart !== this.props.cart) this.updateCartCount();
  }

  updateCartCount() {
    const count = Array.isArray(this.props.cart)
      ? this.props.cart.reduce((sum, line) => sum + Number(line.quantity || 0), 0)
      : 0;
    if (count !== this.state.cartCount) this.setState({ cartCount: count });
  }

  renderShopStack = () => (
    <Drawer.Screen name="ShopStack" options={{ title: 'Glamour Shop' }}>
      {() => (
        <Stack.Navigator
          screenOptions={{
            ...baseScreenOptions,
            headerLeft: () => <MenuButton />,
            headerRight: () => <HeaderCartButton cartCount={this.state.cartCount} />,
          }}
        >
          <Stack.Screen name="Products" options={{ title: 'Mỹ phẩm Glamour' }}>
            {(props) => <ProductListComponent {...props} />}
          </Stack.Screen>
          <Stack.Screen name="ProductDetail" options={{ title: 'Chi tiết sản phẩm' }}>
            {(props) => <ProductDetailComponent {...props} />}
          </Stack.Screen>
          <Stack.Screen name="Cart" options={{ title: 'Giỏ hàng' }}>
            {(props) => <CartComponent {...props} />}
          </Stack.Screen>
          <Stack.Screen name="OrderHistory" options={{ title: 'Lịch sử đơn hàng' }}>
            {(props) => <OrderHistoryComponent {...props} />}
          </Stack.Screen>
        </Stack.Navigator>
      )}
    </Drawer.Screen>
  );

  renderAuthStack = () => (
    <Drawer.Screen name="AuthStack" options={{ title: 'Tài khoản' }}>
      {() => (
        <Stack.Navigator screenOptions={baseScreenOptions}>
          <Stack.Screen name="Login" options={{ title: 'Đăng nhập' }}>
            {(props) => <LoginComponent {...props} />}
          </Stack.Screen>
          <Stack.Screen name="Register" options={{ title: 'Đăng ký' }}>
            {(props) => <RegisterComponent {...props} />}
          </Stack.Screen>
        </Stack.Navigator>
      )}
    </Drawer.Screen>
  );

  render() {
    return (
      <SafeDrawerShell>
        <Drawer.Navigator
          drawerContent={(props) => <CustomDrawerContent {...props} />}
          screenOptions={{
            drawerActiveTintColor: '#C47A74',
            drawerInactiveTintColor: '#6B605C',
            drawerLabelStyle: { fontSize: 15 },
            drawerStyle: { backgroundColor: '#FFFFFF', width: '82%' },
          }}
        >
          {this.renderShopStack()}
          {this.renderAuthStack()}
        </Drawer.Navigator>
      </SafeDrawerShell>
    );
  }
}

const mapStateToProps = (state) => ({ cart: state.cart });

export default connect(mapStateToProps)(MainComponent);

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FAF7F4' },
  menuButton: { paddingLeft: 16, paddingRight: 10, paddingVertical: 8 },
  cartButton: { paddingHorizontal: 16, paddingVertical: 8, position: 'relative' },
  badge: {
    position: 'absolute',
    right: 8,
    top: 2,
    backgroundColor: '#C47A74',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
});
