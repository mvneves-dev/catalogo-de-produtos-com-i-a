import { semAcento } from "./util";
import type { Categoria, Produto } from "./tipos";

function lev(a: string, b: string) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// Busca feita pelo código (não pela I.A): sem acento e tolerante a erro de escrita. No máximo 3.
export function buscar(termo: string, produtos: Produto[], categorias: Categoria[]): Produto[] {
  const toks = semAcento(termo).split(/[^a-z0-9]+/).filter((t) => t.length > 1);
  if (!toks.length) return [];
  return produtos
    .filter((p) => p.ativo)
    .map((p) => {
      const cat = categorias.find((c) => c.id === p.categoria_id)?.nome ?? "";
      const palavras = semAcento(`${p.nome} ${p.apelidos} ${p.descricao} ${cat} ${p.codigo}`).split(/[^a-z0-9]+/).filter(Boolean);
      let score = 0;
      for (const t of toks) {
        if (palavras.includes(t)) score += 3;
        else if (t.length >= 3 && palavras.some((w) => w.includes(t) || (w.length >= 4 && t.includes(w)))) score += 2;
        else if (t.length >= 4 && palavras.some((w) => Math.abs(w.length - t.length) <= 1 && lev(w, t) <= 1)) score += 1;
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.p);
}
