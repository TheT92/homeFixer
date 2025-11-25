import React from 'react';
import AppNavigator from './navigation/AppNavigator';
import { PaperProvider, DefaultTheme } from 'react-native-paper';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#002FA7', // 修改主色调（Material Design 紫色）
    accent: '#002FA7',  // 强调色
    background: '#002FA7', // 背景色
    secondary: '#FF6B00', // 工人主题色
    tertiary: '#2E7D32', // 完成色
  },
  roundness: 1,
};

const App = () => (
  <PaperProvider theme={theme}>
    <AppNavigator />
  </PaperProvider>
);

export default App;
