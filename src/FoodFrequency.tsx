// Questionário de frequência alimentar (QFA) resumido: em quantos dos últimos 7 dias cada grupo apareceu.
export const foodGroups = [
  { id: 'frutas', name: 'Frutas', example: 'banana, maçã, laranja, mamão' },
  { id: 'legumes', name: 'Legumes e verduras', example: 'cenoura, abobrinha, alface, brócolis' },
  { id: 'cereais', name: 'Arroz, massas, pães e tubérculos', example: 'arroz, macarrão, pão, batata, mandioca' },
  { id: 'feijao', name: 'Feijão e outras leguminosas', example: 'feijão, lentilha, grão-de-bico' },
  { id: 'carnes', name: 'Carnes, peixes e ovos', example: 'frango, carne, peixe, ovo' },
  { id: 'leite', name: 'Leite, queijo e iogurte', example: 'leite, queijo, iogurte' },
  { id: 'doces', name: 'Doces, bolos e chocolate', example: 'bolo, sorvete, bala, chocolate' },
  { id: 'salgados', name: 'Salgadinhos, biscoitos recheados e fast food', example: 'salgadinho de pacote, biscoito recheado, nuggets' },
  { id: 'bebidas', name: 'Refrigerantes e sucos de caixinha', example: 'refrigerante, suco em pó ou de caixinha' },
  { id: 'agua', name: 'Água', example: 'água pura, para beber' },
  { id: 'novos', name: 'Alimentos novos ou diferentes', example: 'algo que ela não costuma comer' },
];
export const frequencyOptions = ['Nenhum dia', '1 a 2 dias', '3 a 4 dias', '5 a 6 dias', 'Todos os dias'];
const shortLabels = ['0', '1–2', '3–4', '5–6', '7'];

// Índice de frequencyOptions por id de grupo; grupo sem chave ainda não foi respondido.
export type FfqAnswers = Record<string, number>;
export const ffqAnsweredCount = (value: FfqAnswers) => foodGroups.filter(group => value[group.id] !== undefined).length;
export const ffqComplete = (value: FfqAnswers) => ffqAnsweredCount(value) === foodGroups.length;

export default function FoodFrequency({ childName, value, onChange }: { childName: string; value: FfqAnswers; onChange: (next: FfqAnswers) => void }) {
  return <div className="ffq">
    <p className="muted">Nos últimos 7 dias, em quantos dias a {childName} comeu cada grupo? Uma estimativa já ajuda.</p>
    <p className="ffq-progress" role="status">{ffqAnsweredCount(value)} de {foodGroups.length} respondidos</p>
    {foodGroups.map(group => {
      const answer = value[group.id];
      return <div className="ffq-item" role="group" aria-labelledby={`ffq-${group.id}`} key={group.id}>
        <h3 id={`ffq-${group.id}`}>{group.name}</h3>
        <p>{group.example}</p>
        <div className="ffq-scale">{shortLabels.map((short, index) => <button key={short} type="button" aria-label={frequencyOptions[index]} aria-pressed={answer === index} className={answer === index ? 'selected' : ''} onClick={() => onChange({ ...value, [group.id]: index })}>{short}</button>)}</div>
        <small>{answer === undefined ? 'dias na semana · toque em uma opção' : frequencyOptions[answer]}</small>
      </div>;
    })}
  </div>;
}
