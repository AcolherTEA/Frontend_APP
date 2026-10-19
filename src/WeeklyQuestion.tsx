import MultiChips from './MultiChips';

// A pergunta única da semana. Para trocar a pergunta, edite só este arquivo.
export const weeklyQuestion = (childName: string) => `Nesta semana, mudou alguma coisa na rotina da ${childName}?`;
export const weeklyOptions = ['Medicação', 'Escola', 'Terapias', 'Sono e horários', 'Alimentação', 'Saúde', 'Família e casa', 'Nada mudou'];
export const weeklyNoChange = 'Nada mudou';
export const weeklyDetail = (changes: string[]) => `Pergunta da semana · ${changes.includes(weeklyNoChange) ? 'nada mudou na rotina' : `mudou: ${changes.map(change => change.toLowerCase()).join(', ')}`}`;

type Props = { childName: string; changes: string[]; onChanges: (next: string[]) => void; note: string; onNote: (next: string) => void };

export default function WeeklyQuestion({ childName, changes, onChanges, note, onNote }: Props) {
  return <div className="weekly-question">
    <h2 className="question-title">{weeklyQuestion(childName)}</h2>
    <p className="muted">Escolha tudo o que se aplica. É uma só pergunta por semana e ajuda a equipe a entender os registros.</p>
    <MultiChips items={weeklyOptions} value={changes} onChange={onChanges} exclusive={weeklyNoChange} />
    <label>Quer contar mais? <span className="optional">opcional</span><textarea value={note} onChange={event => onNote(event.target.value)} placeholder="O que mudou, desde quando e como foi…" /></label>
  </div>;
}
