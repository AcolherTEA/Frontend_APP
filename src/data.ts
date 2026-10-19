export type Entry = { id: string; type: string; detail: string; time: string; note?: string };
export type Contact = { id: string; name: string; role: string; initial: string; color: string; description: string };
export const contacts: Contact[] = [
 { id: 'pai', name: 'Marcos', role: 'Pai', initial: 'M', color: 'purple', description: 'pai · cuidador' },
 { id: 'mae', name: 'Luana', role: 'Mãe', initial: 'L', color: 'purple', description: 'mãe · cuidadora' },
 { id: 'colegio', name: 'Colégio Aurora', role: 'Colégio', initial: 'CA', color: 'amber', description: 'coordenação pedagógica' },
 { id: 'medica', name: 'Dra. Helena Arruda', role: 'Médica', initial: 'H', color: 'teal', description: 'psiquiatra infantil' },
 { id: 'psicologa', name: 'Beatriz Nunes', role: 'Psicóloga', initial: 'B', color: 'teal', description: 'psicóloga' },
 { id: 'terapeuta', name: 'Camila Reis', role: 'Terapeuta', initial: 'C', color: 'teal', description: 'fonoaudióloga' },
];
export const initialEntries: Entry[] = [
 { id: '1', type: 'Sono', detail: '6h10 · qualidade 2 de 5 · 2 despertares · com pesadelo', time: '07:05', note: 'Acordou chorando por volta das 2h, uns 20 min para voltar a dormir.' },
 { id: '2', type: 'Crise', detail: '15 min · intensidade 3 de 5 · gatilho barulho · manejo no colo, sem contenção', time: '17:20' },
 { id: '3', type: 'Humor', detail: 'Difícil · 2 de 5', time: '21:40' },
];
// Semana ISO (ex.: 2026-W38), para saber se a pergunta e o questionário da semana já foram respondidos.
export function weekKey(date = new Date()) {
 const day = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
 day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
 const week = Math.ceil(((day.getTime() - Date.UTC(day.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
 return `${day.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}
export function readLocal<T>(key: string, fallback: T): T { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } }
export function saveLocal(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* The preview remains usable when storage is unavailable. */ } }
