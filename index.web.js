import { registerRootComponent } from 'expo';
import App from './App';

// Exclude native modules for web
if (typeof window !== 'undefined') {
  // Web-specific setup
  const { Platform } = require('react-native');
  Platform.OS = 'web';
}

registerRootComponent(App); 