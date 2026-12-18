import React, { PureComponent } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';

export default class LoadingComponent extends PureComponent {
  render() {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#C47A74" />
        <Text style={styles.text}>Đang tải Glamour Shop...</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF7F4' },
  text: { marginTop: 12, color: '#8A7B76', fontSize: 14 },
});
