// Anexos do histórico. O arquivo fica no próprio aparelho (IndexedDB); a lista com nome e tipo fica no localStorage.
export type Attachment = { id: string; name: string; kind: string; date: string };

const dbName = 'acolher-anexos';
const storeName = 'arquivos';

function openDatabase(): Promise<IDBDatabase> {
 return new Promise((resolve, reject) => {
  const request = indexedDB.open(dbName, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(storeName);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
 });
}

async function withStore<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
 const db = await openDatabase();
 return new Promise((resolve, reject) => {
  const transaction = db.transaction(storeName, mode);
  const request = action(transaction.objectStore(storeName));
  transaction.oncomplete = () => { db.close(); resolve(request.result); };
  transaction.onerror = () => { db.close(); reject(transaction.error); };
 });
}

export const saveAttachmentFile = (id: string, file: Blob) => withStore('readwrite', store => store.put(file, id)).then(() => undefined);
export const loadAttachmentFile = (id: string) => withStore<Blob | undefined>('readonly', store => store.get(id));
export const deleteAttachmentFile = (id: string) => withStore('readwrite', store => store.delete(id)).then(() => undefined);

// Versões antigas guardavam só o nome do arquivo (string).
export const normalizeAttachments = (stored: (Attachment | string)[]): Attachment[] =>
 stored.map(item => typeof item === 'string' ? { id: `nome-${item}`, name: item, kind: 'Documento', date: '' } : item);
