import type { CapacitorConfig } from '@capacitor/cli';
// No celular não há o proxy /api: o build usa VITE_API_URL (ex.: http://10.0.2.2:8080 no emulador).
// Com a API de desenvolvimento em http, o WebView (https://localhost) precisa aceitar conteúdo misto; em produção use https.
const devHttpApi = (process.env.VITE_API_URL ?? '').startsWith('http://');
// adjustMarginsForEdgeToEdge: no Android 15 o app é desenhado por baixo das barras do sistema; 'auto' respeita a barra de status e a de navegação.
const config: CapacitorConfig = { appId: 'br.com.acolhertea.app', appName: 'Acolher-TEA', webDir: 'dist', android: { backgroundColor: '#ffffff', adjustMarginsForEdgeToEdge: 'auto', allowMixedContent: devHttpApi }, plugins: { LocalNotifications: { smallIcon: 'ic_stat_acolher', iconColor: '#7049E8' } } };
export default config;
