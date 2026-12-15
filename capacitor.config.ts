import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.saju.apexsurge',
  appName: 'Apex Surge',
  webDir: 'dist',
  plugins: {
    CapacitorUpdater: {
      autoUpdate: 'off',
    },
    LocalNotifications: {
      iconColor: '#7C3AED',
    },
  },
};

export default config;
