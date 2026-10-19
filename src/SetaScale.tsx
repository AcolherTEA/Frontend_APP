// Escala funcional de comportamento SETA: Sensorial, Escape, Tangível, Atenção.
export type SetaKey = 'sensorial' | 'escape' | 'tangivel' | 'atencao';
export type SetaLevel = 0 | 1 | 2;
export type SetaAnswers = Record<SetaKey, SetaLevel>;

export const emptySeta: SetaAnswers = { sensorial: 0, escape: 0, tangivel: 0, atencao: 0 };

const setaFunctions: { key: SetaKey; letter: string; name: string; hint: string }[] = [
  { key: 'sensorial', letter: 'S', name: 'Sensorial', hint: 'Parecia fazer pela sensação em si: mexer o corpo, cobrir os ouvidos, buscar ou fugir de um estímulo.' },
  { key: 'escape', letter: 'E', name: 'Escape', hint: 'Parecia querer sair ou evitar algo: uma tarefa, um pedido, um lugar, uma mudança.' },
  { key: 'tangivel', letter: 'T', name: 'Tangível', hint: 'Parecia querer algo: um objeto, um alimento, uma atividade.' },
  { key: 'atencao', letter: 'A', name: 'Atenção', hint: 'Parecia querer a atenção, o colo ou a companhia de alguém.' },
];
const levels = ['Não', 'Um pouco', 'Muito'];

// Rascunhos antigos não têm a escala; completa o que faltar com "Não".
export function normalizeSeta(value?: Partial<SetaAnswers> | null): SetaAnswers {
  return { ...emptySeta, ...(value || {}) };
}

export function setaSummary(value: SetaAnswers) {
  const marked = setaFunctions.filter(fn => value[fn.key] > 0).map(fn => `${fn.name.toLowerCase()} (${levels[value[fn.key]].toLowerCase()})`);
  return marked.length ? marked.join(', ') : 'nenhuma função marcada';
}

export default function SetaScale({ value, onChange }: { value: SetaAnswers; onChange: (next: SetaAnswers) => void }) {
  return <div className="seta-scale">
    <h2 className="question-title">O que a crise parecia buscar?</h2>
    <p className="muted">Escala funcional de comportamento (SETA). Marque só o que se aplica; o resto fica em “Não”. É a sua percepção, e a equipe ajuda a interpretar.</p>
    {setaFunctions.map(fn => <div className="seta-question" role="group" aria-labelledby={`seta-${fn.key}`} key={fn.key}>
      <div className="seta-head"><span className="seta-letter" aria-hidden="true">{fn.letter}</span><div><h3 id={`seta-${fn.key}`}>{fn.name}</h3><p>{fn.hint}</p></div></div>
      <div className="seta-levels">{levels.map((label, level) => <button key={label} type="button" aria-pressed={value[fn.key] === level} className={value[fn.key] === level ? 'selected' : ''} onClick={() => onChange({ ...value, [fn.key]: level as SetaLevel })}>{label}</button>)}</div>
    </div>)}
  </div>;
}
