/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import intercept from './interceptor/index';

intercept();
AppRegistry.registerComponent(appName, () => App);
