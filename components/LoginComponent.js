import React, { Component } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Input, Button, Icon } from '@rneui/themed';
import { connect } from 'react-redux';
import * as Animatable from 'react-native-animatable';

import { login } from '../redux/ActionCreators';

class LoginComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      username: '',
      password: '',
      showPassword: false,
      errMess: '',
      submitting: false,
    };
  }

  componentDidMount() {
    this.mounted = true;
  }

  componentWillUnmount() {
    this.mounted = false;
  }

  goShop = () => {
    const parent = this.props.navigation.getParent
      ? this.props.navigation.getParent()
      : null;
    if (parent) parent.navigate('ShopStack', { screen: 'Products' });
  };

  handleLogin = async () => {
    const { username, password } = this.state;
    if (!username.trim() || !password.trim()) {
      this.setState({ errMess: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' });
      return;
    }
    if (username.trim().length < 3) {
      this.setState({ errMess: 'Tên đăng nhập tối thiểu 3 ký tự.' });
      return;
    }
    if (password.length < 6) {
      this.setState({ errMess: 'Mật khẩu tối thiểu 6 ký tự.' });
      return;
    }
    this.setState({ submitting: true, errMess: '' });
    try {
      const user = await this.props.login(username.trim(), password);
      if (!this.mounted) return;
      this.setState({ submitting: false });
      Alert.alert(
        'Đăng nhập thành công',
        `Xin chào ${user.fullName || user.username}!`,
        [{ text: 'OK', onPress: this.goShop }]
      );
    } catch (error) {
      if (!this.mounted) return;
      this.setState({ submitting: false, errMess: error.message || 'Đăng nhập thất bại.' });
    }
  };

  fillDemo = () => {
    this.setState({ username: 'demo', password: '123456', errMess: '' });
  };

  render() {
    const { username, password, showPassword, errMess, submitting } = this.state;
    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animatable.View animation="fadeInDown" duration={600} style={styles.brand}>
            <Icon name="heart" type="font-awesome" size={34} color="#C47A74" />
            <Text style={styles.brandName}>Glamour Shop</Text>
            <Text style={styles.brandSub}>Chào mừng bạn quay trở lại</Text>
          </Animatable.View>

          <Animatable.View animation="fadeInUp" duration={700} delay={100}>
            <Card containerStyle={styles.card}>
              <Input
                placeholder="Tên đăng nhập"
                value={username}
                onChangeText={(text) => this.setState({ username: text, errMess: '' })}
                leftIcon={{ type: 'font-awesome', name: 'user', color: '#C47A74' }}
                autoCapitalize="none"
              />
              <Input
                placeholder="Mật khẩu"
                value={password}
                onChangeText={(text) => this.setState({ password: text, errMess: '' })}
                leftIcon={{ type: 'font-awesome', name: 'lock', color: '#C47A74' }}
                rightIcon={{
                  type: 'font-awesome',
                  name: showPassword ? 'eye-slash' : 'eye',
                  color: '#A89C97',
                  onPress: () => this.setState({ showPassword: !showPassword }),
                }}
                secureTextEntry={!showPassword}
                onSubmitEditing={this.handleLogin}
              />
              {errMess ? <Text style={styles.error}>{errMess}</Text> : null}
              <Button
                title={submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
                onPress={this.handleLogin}
                loading={submitting}
                buttonStyle={styles.primaryButton}
                titleStyle={styles.buttonTitle}
                containerStyle={styles.buttonContainer}
              />
              <TouchableOpacity
                style={styles.linkRow}
                onPress={() => this.props.navigation.navigate('Register')}
              >
                <Text style={styles.link}>Chưa có tài khoản? Đăng ký ngay</Text>
              </TouchableOpacity>
            </Card>
          </Animatable.View>

          <Animatable.View animation="zoomIn" duration={700} delay={200}>
            <Card containerStyle={styles.demoCard}>
              <Text style={styles.demoTitle}>Tài khoản demo</Text>
              <Text style={styles.demoText}>Username: demo</Text>
              <Text style={styles.demoText}>Password: 123456</Text>
              <Button
                title="Điền thông tin demo"
                type="outline"
                onPress={this.fillDemo}
                buttonStyle={styles.outlineButton}
                titleStyle={{ color: '#C47A74' }}
              />
            </Card>
          </Animatable.View>
          <Text style={styles.note}>
            Mock auth cho đồ án/demo — mật khẩu chỉ lưu trên json-server, không dùng cho production.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }
}

export default connect(null, { login })(LoginComponent);

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FAF7F4' },
  container: { flexGrow: 1, paddingTop: 36, paddingBottom: 40, paddingHorizontal: 12 },
  brand: { alignItems: 'center', marginBottom: 18 },
  brandName: { fontSize: 26, fontWeight: '800', color: '#241E1D', marginTop: 8 },
  brandSub: { fontSize: 14, color: '#8A7B76', marginTop: 4 },
  card: {
    borderRadius: 18,
    borderWidth: 0,
    padding: 16,
    marginHorizontal: 0,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#241E1D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  demoCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8DFDA',
    padding: 14,
    marginHorizontal: 0,
    backgroundColor: '#FFFFFF',
  },
  demoTitle: { fontWeight: '700', color: '#C47A74', marginBottom: 6 },
  demoText: { color: '#6B605C', fontSize: 14, lineHeight: 22 },
  error: { color: '#C0392B', fontSize: 13, marginBottom: 8 },
  primaryButton: { backgroundColor: '#C47A74', height: 48, borderRadius: 12, marginTop: 8 },
  outlineButton: { borderColor: '#C47A74', height: 40, marginTop: 10 },
  buttonTitle: { fontWeight: '700', fontSize: 16 },
  buttonContainer: { borderRadius: 12 },
  linkRow: { alignSelf: 'center', paddingVertical: 14 },
  link: { color: '#C47A74', fontWeight: '600' },
  note: {
    textAlign: 'center',
    color: '#A89C97',
    fontSize: 11,
    lineHeight: 17,
    paddingHorizontal: 20,
    marginTop: 10,
  },
});
