import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = { appId: 'br.com.acolhertea.app', appName: 'Acolher-TEA', webDir: 'dist', android: { backgroundColor: '#ffffff' }, plugins: { LocalNotifications: { smallIcon: 'ic_stat_acolher', iconColor: '#7049E8' } } };
export default config;
