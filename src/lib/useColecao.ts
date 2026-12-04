import { useCallback, useEffect, useMemo, useState } from "react";
import { db } from "../nucleo";
import type { Base } from "./tipos";

let aoErro: (m: string) => void = () => {};
export const definirAoErro = (f: (m: string) => void) => { aoErro = f; };

export type Colecao<T> = {
  items: T[]; carregando: boolean; erro: string | null; recarregar: () => Promise<void>;
  criar: (d: any) => Promise<T | undefined>;
  atualizar: (id: string, d: any) => Promise<T | undefined>;
  remover: (id: string) => Promise<void>;
  col: any;
};

export function useColecao<T extends Base>(nome: string): Colecao<T> {
  const col = useMemo(() => db.colecao<T>(nome), [nome]);
  const [items, setItems] = useState<T[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    try { setItems(await col.listar()); setErro(null); }
    catch (falha) { setErro(falha instanceof Error ? falha.message : `Não foi possível carregar os dados (${nome}).`); }
    finally { setCarregando(false); }
  }, [col, nome]);

  useEffect(() => {
    void recarregar();
    return db.observar(() => { void recarregar(); }, nome);
  }, [nome, recarregar]);

  async function tentar<R>(fn: () => Promise<R>): Promise<R | undefined> {
    try { const r = await fn(); await recarregar(); return r; }
    catch (erro) {
      aoErro(erro instanceof Error ? erro.message : "Não foi possível salvar os dados.");
      return undefined;
    }
  }
  return {
    items, carregando, erro, recarregar, col,
    criar: (d) => tentar(() => col.criar(d as any) as Promise<T>),
    atualizar: (id, d) => tentar(() => col.atualizar(id, { ...d, exemplo: false } as any) as Promise<T>),
    remover: async (id) => { await tentar(() => col.remover(id)); },
  };
}
