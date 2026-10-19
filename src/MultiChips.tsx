import { Check } from 'lucide-react';

type Props = { items: string[]; value: string[]; onChange: (next: string[]) => void; exclusive?: string };

// Seleção múltipla. Uma opção "exclusiva" (ex.: "Não sei", "Nada mudou") limpa as outras e é limpa por elas.
export default function MultiChips({ items, value, onChange, exclusive }: Props) {
  const toggle = (item: string) => {
    if (value.includes(item)) return onChange(value.filter(current => current !== item));
    onChange(item === exclusive ? [item] : [...value.filter(current => current !== exclusive), item]);
  };
  return <div className="chips" role="group">{items.map(item => {
    const selected = value.includes(item);
    return <button key={item} type="button" aria-pressed={selected} className={`chip ${selected ? 'selected' : ''}`} onClick={() => toggle(item)}>{selected && <Check size={13} strokeWidth={3} />}{item}</button>;
  })}</div>;
}
