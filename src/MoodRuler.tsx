import { Annoyed, Frown, Laugh, Meh, Smile } from 'lucide-react';

export const moodLevels = [
  { label: 'Muito difícil', Icon: Frown },
  { label: 'Difícil', Icon: Annoyed },
  { label: 'Mais ou menos', Icon: Meh },
  { label: 'Bem', Icon: Smile },
  { label: 'Muito bem', Icon: Laugh },
];

// 1 a 5 a partir do rótulo; 0 quando nada foi escolhido.
export const moodLevelOf = (label: string) => moodLevels.findIndex(level => level.label === label) + 1;
export const moodDetail = (level: number) => `${moodLevels[level - 1].label} · ${level} de 5`;

export default function MoodRuler({ value, onChange }: { value: number; onChange: (level: number) => void }) {
  return <div className="mood-ruler" role="group" aria-label="Régua do humor">
    <div className="mood-ruler-scale">{moodLevels.map(({ label, Icon }, index) => {
      const level = index + 1;
      return <button key={label} type="button" aria-pressed={value === level} className={value === level ? 'selected' : ''} onClick={() => onChange(level)}>
        <Icon size={24} aria-hidden="true" /><strong>{level}</strong><small>{label}</small>
      </button>;
    })}</div>
    <div className="mood-ruler-track" aria-hidden="true" />
  </div>;
}
