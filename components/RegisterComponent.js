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

import { register, checkUsernameExists } from '../redux/ActionCreators';

class RegisterComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      username: '',
      password: '',
      confirmPassword: '',
      fullName: '',
      phone: '',
      address: '',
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

  validate = () => {
    const { username, password, confirmPassword, fullName, phone } = this.state;
    if (!username.trim() || !password || !confirmPassword || !fullName.trim()) {
      return 'Vui lòng điền đầy đủ các thông tin bắt buộc.';
    }
    if (username.trim().length < 3) return 'Tên đăng nhập tối thiểu 3 ký tự.';
    if (password.length < 6) return 'Mật khẩu tối thiểu 6 ký tự.';
    if (password !== confirmPassword) return 'Mật khẩu xác nhận không khớp.';
    if (phone && !/^[0-9]{10}$/.test(phone.trim())) {
      return 'Số điện thoại phải gồm đúng 10 chữ số.';
    }
    return null;
  };

  handleRegister = async () => {
    const error = this.validate();
    if (error) {
      this.setState({ errMess: error });
      return;
    }
    this.setState({ submitting: true, errMess: '' });
    try {
      const exists = await checkUsernameExists(this.state.username.trim());
      if (exists) throw new Error('Tên đăng nhập đã tồn tại.');
      const user = await this.props.register({
        username: this.state.username.trim(),
        password: this.state.password,
        fullName: this.state.fullName.trim(),
        phone: this.state.phone.trim(),
        address: this.state.address.trim(),
      });
      if (!this.mounted) return;
      this.setState({ submitting: false });
      Alert.alert(
        'Đăng ký thành công',
        `Chào mừng ${user.fullName || user.username} đến với Glamour Shop!`,
        [
          {
            text: 'OK',
            onPress: () => {
              const parent = this.props.navigation.getParent
                ? this.props.navigation.getParent()
                : null;
              if (parent) parent.navigate('ShopStack', { screen: 'Products' });
            },
          },
        ]
      );
    } catch (e) {
      if (!this.mounted) return;
      this.setState({ submitting: false, errMess: e.message || 'Đăng ký thất bại.' });
    }
  };

  render() {
    const { errMess, submitting } = this.state;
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
          <Animatable.View animation="fadeInDown" duration={600}>
            <View style={styles.header}>
              <Icon name="user-plus" type="font-awesome" size={30} color="#C47A74" />
              <Text style={styles.title}>Tạo tài khoản</Text>
              <Text style={styles.subtitle}>Đăng ký để lưu đơn hàng và đặt hàng COD</Text>
            </View>
          </Animatable.View>

          <Animatable.View animation="fadeInUp" duration={700} delay={80}>
            <Card containerStyle={styles.card}>
              <Input
                placeholder="Tên đăng nhập (*)"
                value={this.state.username}
                onChangeText={(text) => this.setState({ username: text, errMess: '' })}
                leftIcon={{ type: 'font-awesome', name: 'user', color: '#C47A74' }}
                autoCapitalize="none"
              />
              <Input
                placeholder="Họ tên đầy đủ (*)"
                value={this.state.fullName}
                onChangeText={(text) => this.setState({ fullName: text, errMess: '' })}
                leftIcon={{ type: 'font-awesome', name: 'id-card', color: '#C47A74' }}
              />
              <Input
                placeholder="Số điện thoại"
                value={this.state.phone}
                onChangeText={(text) => this.setState({ phone: text, errMess: '' })}
                keyboardType="phone-pad"
                maxLength={10}
                leftIcon={{ type: 'font-awesome', name: 'phone', color: '#C47A74' }}
              />
              <Input
                placeholder="Địa chỉ"
                value={this.state.address}
                onChangeText={(text) => this.setState({ address: text, errMess: '' })}
                leftIcon={{ type: 'font-awesome', name: 'map-marker', color: '#C47A74' }}
              />
              <Input
                placeholder="Mật khẩu (*)"
                value={this.state.password}
                onChangeText={(text) => this.setState({ password: text, errMess: '' })}
                secureTextEntry
                leftIcon={{ type: 'font-awesome', name: 'lock', color: '#C47A74' }}
              />
              <Input
                placeholder="Xác nhận mật khẩu (*)"
                value={this.state.confirmPassword}
                onChangeText={(text) => this.setState({ confirmPassword: text, errMess: '' })}
                secureTextEntry
                leftIcon={{ type: 'font-awesome', name: 'lock', color: '#C47A74' }}
              />
              {errMess ? <Text style={styles.error}>{errMess}</Text> : null}
              <Button
                title={submitting ? 'Đang đăng ký...' : 'Đăng ký'}
                onPress={this.handleRegister}
                loading={submitting}
                buttonStyle={styles.primaryButton}
                titleStyle={styles.buttonTitle}
                containerStyle={styles.buttonContainer}
              />
              <TouchableOpacity
                style={styles.linkRow}
                onPress={() => this.props.navigation.navigate('Login')}
              >
                <Text style={styles.link}>Đã có tài khoản? Đăng nhập</Text>
              </TouchableOpacity>
            </Card>
          </Animatable.View>
          <Text style={styles.note}>
            Mock auth cho đồ án/demo — mật khẩu chỉ lưu trên json-server.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }
}

const mapDispatchToProps = { register };

export default connect(null, mapDispatchToProps)(RegisterComponent);

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FAF7F4' },
  container: { flexGrow: 1, paddingTop: 24, paddingBottom: 40, paddingHorizontal: 12 },
  header: { alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: '#241E1D', marginTop: 8 },
  subtitle: { fontSize: 13, color: '#8A7B76', marginTop: 4, textAlign: 'center' },
  card: {
    borderRadius: 18,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginHorizontal: 0,
    shadowColor: '#241E1D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  error: { color: '#C0392B', fontSize: 13, marginBottom: 8 },
  primaryButton: { backgroundColor: '#C47A74', height: 48, borderRadius: 12, marginTop: 10 },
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
  },
});
