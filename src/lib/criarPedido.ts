import { addHours } from "date-fns";
import type { Dados } from "./dados";
import type { Pedido } from "./tipos";
import { ajustarEstoque } from "./estoque";
import { comDDI, estoqueLivre, precoVigente } from "./util";

type Rascunho = {
  chave: string; nome: string; telefone: string; tipo_entrega: "entrega" | "retirada";
  endereco: string; taxa_entrega: number; forma_pagamento: "pix" | "link" | "na_entrega"; observacao: string;
  linhas: { variacao_id: string; quantidade: number }[];
};
const ocupados = new Set<string>();

export async function retomarPedido(d: Dados, id: string) {
  const p = await d.pedidos.col.obter(id) as Pedido | null;
  if (!p) throw new Error("Pedido não encontrado.");
  if (!p.cadastro_pendente) return p;
  if (!p.plano_inicial?.length) throw new Error("Confira os itens deste pedido antes de continuar.");
  for (const l of p.plano_inicial) {
    const existe = (await d.itens.col.listar()).some((it: any) => it.pedido_id === p.id && it.variacao_id === l.variacao_id);
    if (!existe) await d.itens.col.criar({ pedido_id: p.id, ...l, exemplo: false });
  }
  await ajustarEstoque(d, `${p.id}:reserva-inicial`, p.plano_inicial.map(l => ({ variacao_id: l.variacao_id, estoque: 0, reservado: l.quantidade })));
  const pronto = await d.pedidos.col.atualizar(p.id, { cadastro_pendente: false, exemplo: false });
  await d.recarregarTudo();
  return pronto;
}

export async function criarPedidoRetomavel(d: Dados, r: Rascunho) {
  if (ocupados.has(r.chave)) throw new Error("Este pedido já está sendo salvo.");
  ocupados.add(r.chave);
  try {
    const pedidos: Pedido[] = await d.pedidos.col.listar();
    const existente = pedidos.find(p => p.rascunho_chave === r.chave);
    if (existente) return await retomarPedido(d, existente.id);
    if (!r.linhas.length) throw new Error("Adicione pelo menos um item.");
    const [vars, produtos, clientes] = await Promise.all([d.variacoes.col.listar(), d.produtos.col.listar(), d.clientes.col.listar()]);
    const linhas = r.linhas.map(l => {
      const v = vars.find((v: any) => v.id === l.variacao_id);
      const p = produtos.find((p: any) => p.id === v?.produto_id);
      if (!v || !p?.ativo || !Number.isInteger(l.quantidade) || l.quantidade < 1 || estoqueLivre(v) < l.quantidade)
        throw new Error("O estoque mudou. Confira os itens antes de salvar.");
      const preco = precoVigente(p).valor;
      if (!(preco > 0)) throw new Error("Confira o preço do produto.");
      return { variacao_id: v.id, produto_id: p.id, quantidade: l.quantidade, preco_unitario: preco };
    });
    const subtotal = linhas.reduce((s, l) => s + l.quantidade * l.preco_unitario, 0);
    if (subtotal < (d.loja?.pedido_minimo ?? 0)) throw new Error("O pedido está abaixo do mínimo da loja.");
    const telefone = comDDI(r.telefone);
    let cli = clientes.find((c: any) => comDDI(c.telefone) === telefone);
    if (!cli) cli = await d.clientes.col.criar({ nome: r.nome.trim(), telefone, endereco: r.endereco, bairro: "", saiu: false, exemplo: false });
    const ped = await d.pedidos.col.criar({
      numero: Math.max(100, ...pedidos.map(p => p.numero)) + 1, cliente_id: cli.id, status: "aguardando_pagamento", tipo_entrega: r.tipo_entrega,
      endereco: r.endereco, taxa_entrega: r.taxa_entrega, subtotal, total: subtotal + r.taxa_entrega, forma_pagamento: r.forma_pagamento,
      observacao: r.observacao, origem: "painel", data: new Date().toISOString(), comprovante_recebido: false,
      reservado_ate: addHours(new Date(), d.loja?.prazo_reserva_horas ?? 2).toISOString(),
      rascunho_chave: r.chave, cadastro_pendente: true, plano_inicial: linhas, exemplo: false,
    });
    return await retomarPedido(d, ped.id);
  } finally { ocupados.delete(r.chave); }
}
