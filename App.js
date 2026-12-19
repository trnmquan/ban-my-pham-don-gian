import React from 'react';
import { StyleSheet } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/es/integration/react';
import { NavigationContainer } from '@react-navigation/native';
import { createTheme, ThemeProvider } from '@rneui/themed';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConfigureStore } from './redux/ConfigureStore';
import MainComponent from './components/MainComponent';
import LoadingComponent from './components/LoadingComponent';

const theme = createTheme({
  lightColors: {
    primary: '#C47A74',
    secondary: '#241E1D',
    background: '#FAF7F4',
    white: '#FFFFFF',
    greyOutline: '#E8DFDA',
  },
  components: {
    Button: {
      raised: false,
      radius: 12,
    },
    Input: {
      containerStyle: { paddingHorizontal: 0, marginBottom: 4 },
    },
  },
});

const { persistor, store } = ConfigureStore();

const navTheme = {
  dark: false,
  colors: {
    primary: '#C47A74',
    background: '#FAF7F4',
    card: '#FFFFFF',
    text: '#241E1D',
    border: '#E8DFDA',
    notification: '#C47A74',
  },
  fonts: StyleSheet.create({}),
};

export default class App extends React.Component {
  render() {
    return (
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate loading={<LoadingComponent />} persistor={persistor}>
            <ThemeProvider theme={theme}>
              <NavigationContainer theme={navTheme}>
                <StatusBar style="dark" />
                <MainComponent />
              </NavigationContainer>
            </ThemeProvider>
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    );
  }
}
