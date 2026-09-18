export type SleepAnswers = {
  nightWaking: boolean | null;
  wakingCount: string;
  resistance: boolean | null;
  nightmare: boolean | null;
};

export const emptySleepAnswers: SleepAnswers = { nightWaking: null, wakingCount: '', resistance: null, nightmare: null };
export function sleepAnswersComplete(value: SleepAnswers) {
  return value.nightWaking !== null && value.resistance !== null && value.nightmare !== null &&
    (!value.nightWaking || (/^\d+$/.test(value.wakingCount) && Number(value.wakingCount) > 0));
}

export default function SleepQuestions({ value, onChange }: { value: SleepAnswers; onChange: (next: SleepAnswers) => void }) {
  const question = (title: string, field: 'nightWaking' | 'resistance' | 'nightmare') => <fieldset className="sleep-question">
    <legend>{title}</legend>
    <div className="sleep-yes-no">{[true, false].map(answer => <button key={String(answer)} type="button" aria-pressed={value[field] === answer} className={value[field] === answer ? 'selected' : ''} onClick={() => onChange({ ...value, [field]: answer, ...(field === 'nightWaking' && !answer ? { wakingCount: '' } : {}) })}>{answer ? 'Sim' : 'Não'}</button>)}</div>
    {field === 'nightWaking' && value.nightWaking && <label className="sleep-count">Quantos despertares?<input type="number" min="1" step="1" inputMode="numeric" placeholder="Ex.: 2" value={value.wakingCount} onChange={event => onChange({ ...value, wakingCount: event.target.value })} /></label>}
  </fieldset>;
  return <div className="sleep-questions"><h2 className="question-title">Como foi o sono?</h2><p className="muted">Conte o que você observou nesta noite.</p>{question('Teve despertar noturno?', 'nightWaking')}{question('Teve resistência para dormir?', 'resistance')}{question('Teve pesadelo?', 'nightmare')}</div>;
}
