import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

// Lembretes no celular. No Android são notificações locais do sistema; tocar em uma abre o app já com o popup
// correspondente (régua do humor ou lembrete de remédio). No navegador, o App mostra o aviso no topo da tela.
export type ReminderKind = 'mood' | 'medicine';
export type ReminderStatus = 'web' | 'granted' | 'denied';
export type ReminderPrefs = { mood: { on: boolean; time: string }; medicine: { on: boolean } };

export const defaultReminderPrefs: ReminderPrefs = { mood: { on: true, time: '19:30' }, medicine: { on: true } };
export const medicineTime = '20:00';

const channelId = 'acolher-lembretes';
const ids = { mood: 101, medicine: 102, later: 198, test: 199 };
const validTime = (time: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

export const canUseNative = () => Capacitor.isNativePlatform();

export function normalizeReminderPrefs(stored: Partial<ReminderPrefs> | null): ReminderPrefs {
  const mood = { ...defaultReminderPrefs.mood, ...stored?.mood };
  return { mood: { ...mood, time: validTime(mood.time) ? mood.time : defaultReminderPrefs.mood.time }, medicine: { ...defaultReminderPrefs.medicine, ...stored?.medicine } };
}

export function reminderContent(kind: ReminderKind, childName: string) {
  return kind === 'mood'
    ? { title: `Como a ${childName} está hoje?`, body: 'Toque para escolher na régua do humor.', largeBody: 'Toque para escolher na régua do humor:\n😞 muito difícil · 😕 difícil · 😐 mais ou menos · 🙂 bem · 😄 muito bem' }
    : { title: `Hora do remédio · ${medicineTime}`, body: 'Risperidona · 8 gotas, após o jantar. Toque para registrar.', largeBody: 'Risperidona · 8 gotas, após o jantar.\nToque para registrar que deu, ou que foi diferente.' };
}

async function ensurePermission(): Promise<ReminderStatus> {
  let { display } = await LocalNotifications.checkPermissions();
  if (display === 'prompt' || display === 'prompt-with-rationale') display = (await LocalNotifications.requestPermissions()).display;
  return display === 'granted' ? 'granted' : 'denied';
}

const ensureChannel = () => LocalNotifications.createChannel({ id: channelId, name: 'Lembretes do Acolher-TEA', description: 'Régua do humor e horário do remédio', importance: 4, visibility: 1, vibration: true });

// Reagenda os lembretes diários conforme as preferências. Chame depois do login e a cada mudança.
export async function syncReminders(prefs: ReminderPrefs, childName: string): Promise<ReminderStatus> {
  if (!canUseNative()) return 'web';
  try {
    const status = await ensurePermission();
    await LocalNotifications.cancel({ notifications: [{ id: ids.mood }, { id: ids.medicine }] });
    if (status !== 'granted') return status;
    await ensureChannel();
    const at = (time: string) => { const [hour, minute] = time.split(':').map(Number); return { on: { hour, minute }, repeats: true, allowWhileIdle: true }; };
    const notifications = [
      ...(prefs.mood.on ? [{ id: ids.mood, channelId, schedule: at(prefs.mood.time), extra: { kind: 'mood' }, ...reminderContent('mood', childName) }] : []),
      ...(prefs.medicine.on ? [{ id: ids.medicine, channelId, schedule: at(medicineTime), extra: { kind: 'medicine' }, ...reminderContent('medicine', childName) }] : []),
    ];
    if (notifications.length) await LocalNotifications.schedule({ notifications });
    return 'granted';
  } catch {
    return 'denied';
  }
}

async function scheduleOnce(id: number, kind: ReminderKind, childName: string, at: Date): Promise<ReminderStatus> {
  if (!canUseNative()) return 'web';
  try {
    const status = await ensurePermission();
    if (status !== 'granted') return status;
    await ensureChannel();
    await LocalNotifications.schedule({ notifications: [{ id, channelId, schedule: { at, allowWhileIdle: true }, extra: { kind }, ...reminderContent(kind, childName) }] });
    return 'granted';
  } catch {
    return 'denied';
  }
}

// Dispara o lembrete em 5 segundos para conferir, no próprio aparelho, como a notificação aparece.
export const scheduleTestReminder = (kind: ReminderKind, childName: string) => scheduleOnce(ids.test, kind, childName, new Date(Date.now() + 5000));

// "Lembrar de novo": repete o lembrete daqui a alguns minutos.
export const scheduleReminderLater = (kind: ReminderKind, childName: string, minutes: number) => scheduleOnce(ids.later, kind, childName, new Date(Date.now() + minutes * 60000));

// Chama o handler quando a pessoa toca na notificação (com o app aberto, em segundo plano ou fechado).
export function onReminderOpened(handler: (kind: ReminderKind) => void): () => void {
  if (!canUseNative()) return () => {};
  const listener = LocalNotifications.addListener('localNotificationActionPerformed', event => {
    const kind = event.notification.extra?.kind;
    if (kind === 'mood' || kind === 'medicine') handler(kind);
  });
  return () => { void listener.then(handle => handle.remove()); };
}
