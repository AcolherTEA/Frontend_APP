import { useState } from 'react';
import { ArrowLeft, Check, Info, Mail, MessageCircle, MessageSquare, TriangleAlert } from 'lucide-react';
import { contacts, type Entry } from './data';

export type NoticeChannel = 'whatsapp' | 'sms' | 'email';

type Props = {
  context: string;
  childName: string;
  selected: string[];
  toggle: (id: string) => void;
  onBack: () => void;
  onSend: (text: string, channel: NoticeChannel) => void;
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
export const noticeChannels = [
  { id: 'whatsapp', title: 'WhatsApp', subtitle: 'mensagem pronta', Icon: MessageCircle },
  { id: 'sms', title: 'SMS', subtitle: 'mensagem de texto', Icon: MessageSquare },
  { id: 'email', title: 'E-mail', subtitle: 'fica registrado', Icon: Mail },
] as const satisfies readonly { id: NoticeChannel; title: string; subtitle: string; Icon: typeof Mail }[];

// Abre o app de mensagens do aparelho com o texto pronto; lá a pessoa escolhe os contatos e envia.
export function openNotice(channel: NoticeChannel, text: string) {
  const body = encodeURIComponent(text);
  const link = document.createElement('a');
  link.href = channel === 'whatsapp' ? `https://wa.me/?text=${body}` : channel === 'sms' ? `sms:?&body=${body}` : `mailto:?subject=${encodeURIComponent('Acolher-TEA')}&body=${body}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.click();
}

export default function NotifyScreen(props: Props) {
  const [channel, setChannel] = useState<NoticeChannel>('whatsapp');
  const isIncident = props.context === 'Intercorrência';
  const preferences = props.context === 'Preferências';
  const time = props.entry?.time || new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const incidentDetail = `${props.incident}${props.incident === 'Febre' ? ` · ${props.temperature.toFixed(1).replace('.', ',')} °C` : ''}`;
  // A escola recebe só o essencial: com ela na lista, a mensagem vai sem detalhes e sem observação escrita.
  const essentialOnly = props.selected.includes('colegio');
  const event = isIncident ? `Intercorrência hoje: ${incidentDetail}.` : props.entry && !essentialOnly ? `Crise hoje às ${time}. ${props.entry.detail}.` : props.entry ? `Crise hoje às ${time}.` : `Crise agora, às ${time}.`;
  const observation = (isIncident ? props.note : props.entry?.note)?.trim();
  const text = [`Acolher-TEA · ${props.childName}`, event, essentialOnly ? '' : observation].filter(Boolean).join('\n');
  const channelTitle = noticeChannels.find(option => option.id === channel)!.title;

  return <div className="notify-screen">
    <header className="notify-heading">
      <button aria-label="Voltar" onClick={props.onBack}><ArrowLeft size={19} /></button>
      <h1>Quem deve saber?</h1>
    </header>

    <div className={`notify-event ${isIncident ? 'event-amber' : ''}`}>
      <TriangleAlert size={20} />
      <div><h2>{preferences ? 'Sua rede de cuidado' : isIncident ? 'Intercorrência de hoje' : `Crise de hoje, ${time}`}</h2>
        <p>{preferences ? `Pessoas que acompanham a ${props.childName}` : isIncident ? incidentDetail : props.entry ? props.entry.detail.split(' · ').slice(0, 2).join(' · ') : 'acontecendo agora'}</p>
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
          </button>;
        })}
      </div>
      {group.title === 'Escola' && <div className="notify-school-note"><Info size={15} /><p>A escola recebe só o essencial: houve crise, horário e o que ajuda a {props.childName}. <strong>Sem observação escrita e sem foto.</strong></p></div>}
    </section>)}

    {!preferences && <>
      <section className="notify-group">
        <h2 className="eyebrow">Como enviar</h2>
        <div className="notify-channels">{noticeChannels.map(({ id, title, subtitle, Icon }) => <button key={id} aria-pressed={channel === id} className={channel === id ? 'is-selected' : ''} onClick={() => setChannel(id)}>
          <Icon size={21} /><strong>{title}</strong><small>{subtitle}</small>
        </button>)}</div>
      </section>

      <section className="notify-group">
        <h2 className="eyebrow">O que eles vão receber</h2>
        <div className="notify-preview">
          <p className="notify-message">{text}</p>
          {essentialOnly && <p className="notify-reassurance">Com a escola na lista, a mensagem vai só com o essencial.</p>}
        </div>
      </section>
    </>}
    <div className="notify-warning"><Info size={16} /><p><strong>Isto não é serviço de emergência.</strong> Se houver risco agora, ligue 192 (SAMU) ou vá ao pronto-socorro.</p></div>
    {!preferences && <p className="notify-hint">O {channelTitle} abre com a mensagem pronta. Lá você escolhe os contatos e envia.</p>}

    <footer className="action-footer notify-footer">
      <button className="btn purple" disabled={!props.selected.length} onClick={() => props.onSend(text, channel)}>{preferences ? 'Salvar rede de cuidado' : `Avisar ${props.selected.length} ${props.selected.length === 1 ? 'pessoa' : 'pessoas'}`}</button>
      <button className="text-button" onClick={props.onBack}>Agora não</button>
    </footer>
  </div>;
}
