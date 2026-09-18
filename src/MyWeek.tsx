import { Award, CalendarDays, Check, ChevronRight, FileText, Flame, Heart, MessageCircle, Paperclip, Send, Users } from 'lucide-react';
import type { Entry } from './data';

type Props = { childName: string; entries: Entry[]; attachmentCount: number; noticeCount: number; go: (page: string) => void };

export default function MyWeek({ childName, entries, attachmentCount, noticeCount, go }: Props) {
  const observations = 40 + entries.filter(entry => entry.note?.trim()).length;
  const total = 75 + entries.length;
  return <div className="my-week">
    <header className="page-heading"><div><h1>Minha semana</h1><p>O cuidado que você está construindo, um dia de cada vez.</p></div><span className="week-heart"><Heart size={20} /></span></header>

    <section className="caregiver-week-card">
      <div className="caregiver-week-top"><div className="progress-ring"><strong>5<small>de 7 dias</small></strong></div><div><span className="eyebrow">Você esteve aqui</span><h2>Cada registro conta.</h2><p>Não precisa ser um dia fácil<br />para valer a pena guardar.</p></div></div>
      <div className="week-ruler" aria-label="Semana demonstrativa: cinco de sete dias com registro">{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((day, index) => <div key={index}><span>{day}</span><span className={index < 5 ? 'marked' : 'empty'} aria-label={`${['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'][index]}: ${index < 5 ? 'com registro' : 'sem registro'}`}>{index < 5 ? <Check size={15} /> : <span />}</span></div>)}</div>
      <p className="week-gentle">Se um dia ficou em branco, você pode recomeçar. Sem cobrança.</p>
    </section>

    <div className="stats-grid caregiver-stats"><div className="amber-soft"><Flame size={16} /><strong>13</strong><small>dias seguidos</small></div><div className="purple-soft"><FileText size={16} /><strong>{total}</strong><small>registros</small></div><div className="teal-soft"><MessageCircle size={16} /><strong>{observations}</strong><small>observações suas</small></div></div>

    <div className="caregiver-rule"><Heart size={19} /><p><strong>Dia ruim registrado conta igual a dia bom.</strong> Aqui só se mede o que você contornou — nunca como a {childName} estava.</p></div>

    <h2 className="eyebrow">O que você construiu</h2>
    <div className="caregiver-built">
      {[{ Icon: CalendarDays, label: 'Dias com registro', detail: 'um pouco da rotina guardada', count: '5 de 7' }, { Icon: MessageCircle, label: 'Observações', detail: 'o cuidado nas suas palavras', count: observations }, { Icon: Paperclip, label: 'Anexos', detail: 'documentos reunidos no histórico', count: 4 + attachmentCount }, { Icon: Send, label: 'Avisos simulados', detail: 'sua rede chamada para perto', count: noticeCount }].map(({ Icon, label, detail, count }) => <div className="built-row" key={label}><span><Icon size={18} /></span><div><h3>{label}</h3><p>{detail}</p></div><strong>{count}</strong></div>)}
    </div>

    <h2 className="eyebrow">Pequenos reconhecimentos</h2>
    <div className="caregiver-medals"><div><span className="amber-soft"><Award size={27} /></span><h3>Um dia de cada vez</h3><p>Você voltou para registrar.</p></div><div><span className="teal-soft"><MessageCircle size={25} /></span><h3>Nas suas palavras</h3><p>Você deu contexto à rotina.</p></div></div>
    <p className="week-gentle">Sem ranking ou medalhas por sintomas melhores. Registrar com sinceridade é o que importa.</p>

    <section className="caregiver-support"><span className="avatar white"><Heart size={23} /></span><h2>Quem cuida também precisa de cuidado.</h2><p>Você não precisa dar conta de tudo. Dividir uma tarefa ou pedir companhia também é cuidar.</p><button className="btn secondary" onClick={() => go('profile')}><Users size={17} /> Ver minha rede de apoio</button></section>
    <button className="list-row" onClick={() => go('consultation')}><FileText size={20} /><div><h3>Resumo para a consulta</h3><p>Os fatos registrados, reunidos em um lugar</p></div><ChevronRight size={18} /></button>
    <p className="week-demo">Protótipo: calendário e sequência ilustrativos. Contagens incluem o histórico demonstrativo.</p>
  </div>;
}

export function ConsultationSummary({ childName, entries, attachmentCount, go }: Pick<Props, 'childName' | 'entries' | 'attachmentCount' | 'go'>) {
  return <div className="consultation-summary"><header className="page-heading"><div><h1>Resumo para a consulta</h1><p>{childName} · registros deste protótipo</p></div></header><div className="soft-panel"><h2>O que foi registrado</h2><p className="muted">Contagens factuais para conversar com a equipe. A interpretação clínica fica com a médica.</p></div><div className="caregiver-built mt-5">{['Sono', 'Crise', 'Humor', 'Comida', 'Terapia', 'Intercorrência', 'Outro'].map(type => <div className="built-row" key={type}><div><h3>{type}</h3><p>registros no histórico local</p></div><strong>{entries.filter(entry => entry.type === type).length}</strong></div>)}<div className="built-row"><div><h3>Observações escritas</h3></div><strong>{entries.filter(entry => entry.note?.trim()).length}</strong></div><div className="built-row"><div><h3>Anexos adicionados</h3></div><strong>{attachmentCount}</strong></div></div><p className="week-gentle">Cada relato tem lugar aqui, mesmo quando o dia foi difícil.</p><button className="btn purple" onClick={() => go('history')}>Consultar os registros</button><button className="text-button" onClick={() => go('my-week')}>Ver a minha semana</button></div>;
}
