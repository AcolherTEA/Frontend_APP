import { useState } from 'react';
import { ArrowLeft, Bell, Check, Info, Mail, MessageCircle, TriangleAlert } from 'lucide-react';
import { contacts, type Entry } from './data';

type Props = {
  context: string;
  childName: string;
  selected: string[];
  toggle: (id: string) => void;
  onBack: () => void;
  onSend: () => void;
  incident: string;
  temperature: number;
  note: string;
  entry?: Entry;
};

const groups = [
  { title: 'Família', ids: ['pai', 'mae'] },
  { title: 'Equipe de saúde', ids: ['medica', 'psicologa', 'terapeuta'] },
  { title: 'Escola', ids: ['colegio'] },
];
const channels = [
  { id: 'app', title: 'No app', subtitle: 'chega na hora', Icon: Bell },
  { id: 'whatsapp', title: 'WhatsApp', subtitle: 'para quem preferir', Icon: MessageCircle },
  { id: 'email', title: 'E-mail', subtitle: 'fica registrado', Icon: Mail },
];

export default function NotifyScreen(props: Props) {
  const [delivery, setDelivery] = useState(['app', 'whatsapp']);
  const isIncident = props.context === 'Intercorrência';
  const preferences = props.context === 'Preferências';
  const time = props.entry?.time || '17:20';
  const incidentDetail = `${props.incident}${props.incident === 'Febre' ? ` · ${props.temperature.toFixed(1).replace('.', ',')} °C` : ''}`;
  const summary = isIncident
    ? `${incidentDetail}. ${props.note || 'Os detalhes serão compartilhados com as pessoas selecionadas.'}`
    : props.entry
      ? `Crise hoje às ${time}. ${props.entry.detail}. ${props.entry.note || ''}`
      : 'Crise hoje às 17:20, uns 15 minutos, intensidade 3 de 5. Gatilho: barulho na saída da escola. Manejo: colo, sem contenção.';

  return <div className="notify-screen">
    <header className="notify-heading">
      <button aria-label="Voltar" onClick={props.onBack}><ArrowLeft size={19} /></button>
      <h1>Quem deve saber?</h1>
    </header>

    <div className={`notify-event ${isIncident ? 'event-amber' : ''}`}>
      <TriangleAlert size={20} />
      <div><h2>{preferences ? 'Sua rede de cuidado' : isIncident ? 'Intercorrência de hoje' : `Crise de hoje, ${time}`}</h2>
        <p>{preferences ? `Pessoas que acompanham a ${props.childName}` : isIncident ? incidentDetail : '15 min · intensidade 3 de 5 · 3ª da semana'}</p>
      </div>
    </div>
    <p className="notify-description">Serve igual para intercorrência clínica — febre, queda, efeito de remédio. Você escolhe quem vê, sempre.</p>

    {groups.map(group => <section className="notify-group" key={group.title}>
      <h2 className="eyebrow">{group.title}</h2>
      <div className="notify-people">
        {group.ids.map(id => {
          const person = contacts.find(contact => contact.id === id)!;
          const active = props.selected.includes(id);
          return <button key={id} className={`notify-person ${active ? 'is-selected' : ''}`} aria-pressed={active} onClick={() => props.toggle(id)}>
            <span className="notify-checkbox">{active && <Check size={14} strokeWidth={3} />}</span>
            <span className={`notify-avatar ${group.title === 'Família' ? 'purple-soft' : group.title === 'Escola' ? 'amber-soft' : 'teal-soft'}`}>{person.initial}</span>
            <span className="notify-person-info"><strong>{person.name}</strong><small>{person.description}</small></span>
            <span className="notify-person-channel">{id === 'pai' ? <>app e<br />WhatsApp</> : id === 'mae' ? 'app' : id === 'medica' ? <>painel e<br />e-mail</> : 'e-mail'}</span>
          </button>;
        })}
      </div>
      {group.title === 'Escola' && <div className="notify-school-note"><Info size={15} /><p>A escola recebe só o essencial: houve crise, horário e o que ajuda a {props.childName}. <strong>Sem observação escrita e sem foto.</strong></p></div>}
    </section>)}

    <section className="notify-group">
      <h2 className="eyebrow">Como enviar</h2>
      <div className="notify-channels">{channels.map(({ id, title, subtitle, Icon }) => <button key={id} aria-pressed={delivery.includes(id)} className={delivery.includes(id) ? 'is-selected' : ''} onClick={() => setDelivery(values => values.includes(id) ? values.filter(value => value !== id) : [...values, id])}>
        <Icon size={21} /><strong>{title}</strong><small>{subtitle}</small>
      </button>)}</div>
    </section>

    <section className="notify-group">
      <h2 className="eyebrow">O que eles vão receber</h2>
      <div className="notify-preview">
        <p>{summary} {!isIncident && <strong className="notify-crisis-count">3ª crise desta semana.</strong>}</p>
        <div className="notify-tags"><span>observação incluída</span><span>sono das 3 últimas noites</span><span>doses da semana</span></div>
        <p className="notify-reassurance">Ninguém vai te ligar para perguntar o básico.</p>
      </div>
    </section>
    <div className="notify-warning"><Info size={16} /><p><strong>Isto não é serviço de emergência.</strong> Se houver risco agora, ligue 192 (SAMU) ou vá ao pronto-socorro.</p></div>
    <p className="notify-demo">Demonstração: nenhum aviso será enviado.</p>

    <footer className="action-footer notify-footer">
      <button className="btn purple" disabled={!props.selected.length || !delivery.length} onClick={props.onSend}>{preferences ? 'Salvar rede de cuidado' : `Avisar ${props.selected.length} ${props.selected.length === 1 ? 'pessoa' : 'pessoas'}`}</button>
      <button className="text-button" onClick={props.onBack}>Agora não</button>
    </footer>
  </div>;
}
