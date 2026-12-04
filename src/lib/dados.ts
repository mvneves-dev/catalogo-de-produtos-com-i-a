import { useEffect, useRef, useState } from "react";
import { useColecao } from "./useColecao";
import { semear } from "./exemplos";
import type {
  Categoria, Cliente, Conversa, Entrega, ItemPedido, Loja, Mensagem, Pedido, Produto, Resposta, SemResposta, Variacao,
} from "./tipos";

export function useDados() {
  const loja = useColecao<Loja>("loja");
  const categorias = useColecao<Categoria>("categorias");
  const produtos = useColecao<Produto>("produtos");
  const variacoes = useColecao<Variacao>("variacoes");
  const entrega = useColecao<Entrega>("entrega");
  const respostas = useColecao<Resposta>("respostas");
  const clientes = useColecao<Cliente>("clientes");
  const pedidos = useColecao<Pedido>("pedidos");
  const itens = useColecao<ItemPedido>("itens_pedido");
  const conversas = useColecao<Conversa>("conversas");
  const mensagens = useColecao<Mensagem>("mensagens");
  const semResposta = useColecao<SemResposta>("sem_resposta");

  const todas: any[] = [loja, categorias, produtos, variacoes, entrega, respostas, clientes, pedidos, itens, conversas, mensagens, semResposta];
  const carregando = todas.some((c) => c.carregando);
  const [erroSemeadura, setErroSemeadura] = useState<string | undefined>();
  const erro = erroSemeadura ?? (todas.find((c) => c.erro)?.erro as string | undefined);
  const [semeando, setSemeando] = useState(false);
  const feito = useRef(false);

  const recarregarTudo = async () => {
    await Promise.all(todas.map((c) => c.recarregar()));
    if (erroSemeadura) {
      feito.current = false;
      setErroSemeadura(undefined);
    }
  };

  useEffect(() => {
    if (carregando || erro || feito.current || loja.items.length > 0) return;
    feito.current = true;
    setSemeando(true);
    semear()
      .then(recarregarTudo)
      .catch((falha: unknown) => {
        setErroSemeadura(falha instanceof Error ? `Não foi possível preparar os dados iniciais: ${falha.message}` : "Não foi possível preparar os dados iniciais.");
      })
      .finally(() => setSemeando(false));
    // eslint-disable-next-line
  }, [carregando, erro, loja.items.length]);

  async function apagarExemplos() {
    // Lê o grafo atual: um pedido ou produto adaptado pode depender de exemplos.
    const cs = [categorias, produtos, variacoes, entrega, respostas, clientes, pedidos, itens, conversas, mensagens, semResposta];
    const listas: any[][] = await Promise.all(cs.map(c => c.col.listar()));
    const [, prods, vars, , , clis, peds, its, convs, msgs, perguntas] = listas;
    const manter = listas.map(ls => new Set<string>(ls.filter(i => !i.exemplo).map(i => i.id)));
    for (const it of its) if (manter[6].has(it.pedido_id)) manter[7].add(it.id);
    for (const it of its) if (manter[7].has(it.id)) { manter[1].add(it.produto_id); manter[2].add(it.variacao_id); }
    for (const v of vars) if (manter[2].has(v.id)) manter[1].add(v.produto_id);
    for (let n = 0; n < prods.length; n++) for (const p of prods) if (manter[1].has(p.id)) for (const id of p.combina_com ?? []) manter[1].add(id);
    for (const p of prods) if (manter[1].has(p.id)) manter[0].add(p.categoria_id);
    for (const v of vars) if (manter[1].has(v.produto_id)) manter[2].add(v.id);
    for (const p of peds) if (manter[6].has(p.id)) manter[5].add(p.cliente_id);
    const tels = new Set(convs.filter(c => manter[8].has(c.id)).map(c => c.telefone));
    for (const m of msgs) if (manter[9].has(m.id)) tels.add(m.telefone);
    for (const p of perguntas) if (manter[10].has(p.id)) tels.add(p.telefone);
    for (const c of convs) if (tels.has(c.telefone)) manter[8].add(c.id);
    for (const c of clis) if (tels.has(c.telefone)) manter[5].add(c.id);
    for (const m of msgs) if (tels.has(m.telefone)) manter[9].add(m.id);
    for (let n = 0; n < cs.length; n++) await Promise.all(listas[n].filter(i => i.exemplo && !manter[n].has(i.id)).map(i => cs[n].col.remover(i.id)));
    const l = loja.items[0];
    if (l?.exemplo) await loja.col.atualizar(l.id, { nome: "Minha loja", exemplo: false });
    await recarregarTudo();
  }

  return {
    loja: loja.items[0] as Loja | undefined, lojaCol: loja,
    categorias, produtos, variacoes, entrega, respostas, clientes, pedidos, itens, conversas, mensagens, semResposta,
    carregando, erro, semeando, recarregarTudo, apagarExemplos,
  };
}
export type Dados = ReturnType<typeof useDados>;
