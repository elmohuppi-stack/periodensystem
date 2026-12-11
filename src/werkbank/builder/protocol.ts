/** Nachrichten zwischen der Seite und dem Worker der Szene „Bauen“ */
import type { Drawing } from '../../chemistry/builder';
import type { Folded } from '../../chemistry/ocl';

export type Request =
  | { id: number; type: 'analyze'; drawing: Drawing }
  | { id: number; type: 'parse'; smiles: string }
  | { id: number; type: 'tidy'; drawing: Drawing }
  | { id: number; type: 'fold'; drawing: Drawing }
  | { id: number; type: 'keys'; smiles: readonly string[] };

export type Response =
  | { id: number; type: 'analyze'; galleryId: string | null; smiles: string; key: string }
  | { id: number; type: 'parse'; drawing: Drawing | null }
  | { id: number; type: 'tidy'; drawing: Drawing }
  | { id: number; type: 'fold'; folded: Folded | null }
  | { id: number; type: 'keys'; keys: (string | null)[] }
  | { id: number; type: 'error'; message: string };

type Payload<T extends Request['type']> = Omit<Extract<Request, { type: T }>, 'id' | 'type'>;
type Answer<T extends Request['type']> = Extract<Response, { type: T }>;

let worker: Worker | null = null;
let next = 1;
const pending = new Map<number, (r: Response) => void>();

function ensure(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./ocl.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<Response>) => {
      const resolve = pending.get(event.data.id);
      pending.delete(event.data.id);
      resolve?.(event.data);
    };
  }
  return worker;
}

/** Eine Anfrage an den Worker; lädt ihn beim ersten Mal */
export function ask<T extends Request['type']>(type: T, payload: Payload<T>): Promise<Answer<T>> {
  const id = next;
  next += 1;
  return new Promise((resolve, reject) => {
    pending.set(id, (r) => {
      if (r.type === 'error') reject(new Error(r.message));
      else resolve(r as Answer<T>);
    });
    ensure().postMessage({ ...payload, type, id } as unknown as Request);
  });
}
