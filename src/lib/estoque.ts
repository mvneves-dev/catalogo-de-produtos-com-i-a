import type { Dados } from "./dados";
import type { Pedido } from "./tipos";

export type Ajuste = { variacao_id: string; estoque: number; reservado: number };

/** O identificador e o saldo mudam juntos no documento da variação. Repetir não aplica o mesmo movimento. */
export async function ajustarEstoque(d: Dados, chave: string, ajustes: Ajuste[]) {
  if (!ajustes.length) return;
  // O estado final do pedido já impede repetição. Só operações interrompidas precisam do marcador.
  const pendentes = new Set<string>([chave]);
  const pedidos = await d.pedidos.col.listar() as Pedido[];
  for (const p of pedidos) {
    if (p.cadastro_pendente) pendentes.add(`${p.id}:reserva-inicial`);
    if (p.estoque_operacao) pendentes.add(p.estoque_operacao.chave);
  }
  for (const a of ajustes) {
    const v = await d.variacoes.col.obter(a.variacao_id);
    if (!v) throw new Error("Uma variação do pedido foi removida. Confira o cadastro antes de continuar.");
    if (v.movimentos_pedido?.includes(chave)) continue;
    const estoque = v.estoque + a.estoque;
    const reservado = v.reservado + a.reservado;
    if (estoque < 0 || reservado < 0 || estoque < reservado) throw new Error(`Estoque insuficiente ou reserva divergente para ${v.nome}. Confira antes de concluir.`);
    const movimentos = (v.movimentos_pedido ?? []).filter((m: string) => pendentes.has(m));
    await d.variacoes.col.atualizar(v.id, { estoque, reservado, movimentos_pedido: [...new Set([...movimentos, chave])], exemplo: false });
  }
}
