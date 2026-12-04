import type { Dados } from "./dados";
import type { Pedido, Status } from "./tipos";
import { brl, nomeStatus } from "./util";
import { ajustarEstoque } from "./estoque";

// 0 = não segura estoque, 1 = reservado, 2 = estoque já baixado
export const grupo = (s: Status) => (s === "cancelado" ? 0 : s === "aguardando_pagamento" ? 1 : 2);
const efeito = (g: number, q: number) => (g === 0 ? [0, 0] : g === 1 ? [0, q] : [-q, 0]);
const ocupados = new Set<string>();

export async function aplicarStatus(d: Dados, pedido: Pedido, novo: Status) {
  if (ocupados.has(pedido.id)) throw new Error("Este pedido já está sendo atualizado.");
  ocupados.add(pedido.id);
  try {
    const atual = await d.pedidos.col.obter(pedido.id) as Pedido | null;
    if (!atual) throw new Error("Pedido não encontrado.");
    if (atual.cadastro_pendente) throw new Error("Conclua o cadastro e a reserva deste pedido antes de mudar o status.");
    if (!atual.estoque_operacao && atual.status === novo) return;
    let op = atual.estoque_operacao;
    if (op && op.destino !== novo) throw new Error(`Conclua primeiro a alteração pendente para ${nomeStatus(op.destino)}.`);
    if (!op) {
      const ajustes: Record<string, [number, number]> = {};
      const itens = await d.itens.col.listar();
      for (const it of itens.filter((i: any) => i.pedido_id === atual.id)) {
        const a = efeito(grupo(atual.status), it.quantidade), b = efeito(grupo(novo), it.quantidade);
        const aj = ajustes[it.variacao_id] ?? [0, 0];
        ajustes[it.variacao_id] = [aj[0] + b[0] - a[0], aj[1] + b[1] - a[1]];
      }
      op = { chave: `${atual.id}:${Date.now()}:${Math.random().toString(36).slice(2)}`, destino: novo,
        ajustes: Object.entries(ajustes).map(([variacao_id, [estoque, reservado]]) => ({ variacao_id, estoque, reservado })).filter(a => a.estoque || a.reservado),
        ...(grupo(novo) === 2 && !atual.pago_em ? { pago_em: new Date().toISOString() } : {}),
      };
      await d.pedidos.col.atualizar(atual.id, { estoque_operacao: op, exemplo: false });
    }
    await ajustarEstoque(d, op.chave, op.ajustes);
    await d.pedidos.col.atualizar(atual.id, { status: op.destino, ...(op.pago_em ? { pago_em: op.pago_em } : {}), estoque_operacao: null, exemplo: false });
    await d.recarregarTudo();
  } finally { ocupados.delete(pedido.id); }
}

export function mensagemStatus(p: Pedido, d: Dados) {
  const l = d.loja;
  const n = `#${p.numero}`;
  switch (p.status) {
    case "aguardando_pagamento":
      return `Olá! Seu pedido ${n} (${brl(p.total)}) está aguardando o pagamento. Chave Pix: ${l?.chave_pix} (${l?.nome_do_recebedor}). Pode enviar o comprovante por aqui.`;
    case "pago": return `Recebemos o pagamento do pedido ${n}. Já vamos separar!`;
    case "separando": return `Estamos separando o pedido ${n}.`;
    case "enviado": return `Seu pedido ${n} saiu para entrega.`;
    case "pronto_para_retirada": return `Seu pedido ${n} está pronto para retirada. ${l?.endereco} (${l?.horario_texto}).`;
    case "entregue": return `Pedido ${n} entregue. Obrigado pela compra!`;
    default: return `Seu pedido ${n} foi cancelado. Se quiser, é só chamar para refazer.`;
  }
}
export { nomeStatus };
