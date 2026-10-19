import { Info, Pill, Smile } from 'lucide-react';
import { medicineTime, type ReminderKind, type ReminderPrefs, type ReminderStatus } from './reminders';

type Props = { prefs: ReminderPrefs; onChange: (next: ReminderPrefs) => void; status: ReminderStatus; onTest: (kind: ReminderKind) => void };

const statusText: Record<ReminderStatus, string> = {
  web: 'No navegador os lembretes são simulados. No aplicativo Android eles chegam como notificação do sistema.',
  granted: 'Notificações permitidas neste aparelho.',
  denied: 'As notificações estão bloqueadas. Permita em Configurações do Android › Apps › Acolher-TEA › Notificações.',
};

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (next: boolean) => void }) {
  return <label className="toggle-label reminder-switch"><input type="checkbox" checked={on} onChange={event => onChange(event.target.checked)} /><span className="toggle" /><span className="sr-only">{label}</span>{on ? 'Ligado' : 'Desligado'}</label>;
}

export default function ReminderSettings({ prefs, onChange, status, onTest }: Props) {
  return <div className="reminder-settings">
    <div className="info-card teal-soft"><Info size={18} /><p>{statusText[status]}</p></div>

    <section className="reminder-card">
      <div className="reminder-card-top"><span className="reminder-icon purple-soft"><Smile size={20} /></span><div><h3>Régua do humor</h3><p>Ao tocar na notificação, abre um popup para escolher como o dia foi.</p></div></div>
      <div className="reminder-card-row">
        <label className="reminder-time">Todo dia às<input type="time" value={prefs.mood.time} onChange={event => event.target.value && onChange({ ...prefs, mood: { ...prefs.mood, time: event.target.value } })} /></label>
        <Switch label="Lembrete da régua do humor" on={prefs.mood.on} onChange={on => onChange({ ...prefs, mood: { ...prefs.mood, on } })} />
      </div>
      <button className="btn secondary" onClick={() => onTest('mood')}>Testar régua do humor</button>
    </section>

    <section className="reminder-card">
      <div className="reminder-card-top"><span className="reminder-icon blue-soft"><Pill size={20} /></span><div><h3>Lembrete de remédio</h3><p>Risperidona · 8 gotas. O popup deixa registrar se deu, se foi diferente ou se não deu.</p></div></div>
      <div className="reminder-card-row">
        <p className="reminder-time">Todo dia às <strong>{medicineTime}</strong><small>horário da receita</small></p>
        <Switch label="Lembrete de remédio" on={prefs.medicine.on} onChange={on => onChange({ ...prefs, medicine: { on } })} />
      </div>
      <button className="btn secondary" onClick={() => onTest('medicine')}>Testar lembrete de remédio</button>
    </section>

    <p className="week-demo">O teste chega em cerca de 5 segundos no Android. No navegador, aparece uma notificação simulada no topo da tela.</p>
  </div>;
}
