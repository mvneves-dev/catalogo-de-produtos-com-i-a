import { useState } from "react";
import type { Dados } from "../lib/dados";
import type { Tela } from "./Navegacao";

export default function ProntidaoCatalogo({ d, ir }: { d: Dados; ir: (t: Tela) => void }) {
  const [filtro, setFiltro] = useState("estoque");
  const ativos = d.produtos.items.filter(p => p.ativo);
  const auditados = ativos.map(p => {
    const variantes = d.variacoes.items.filter(v => v.produto_id === p.id);
    const disponivel = variantes.reduce((s, v) => s + Math.max(0, v.estoque - v.reservado), 0);
    return { p, disponivel, semVariacao: variantes.length === 0, semDescricao: !(p.descricao || "").trim(), precoInvalido: !Number.isFinite(p.preco) || p.preco <= 0 };
  });
  const lista = auditados.filter(x => filtro === "estoque" ? x.disponivel <= 3 : filtro === "descricao" ? x.semDescricao : x.semVariacao || x.precoInvalido)
    .sort((a, b) => a.disponivel - b.disponivel);
  return <section className="my-5 border-y border-stone-200 py-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">O que falta para vender</h2><p className="text-sm text-stone-600">Confira o catálogo ativo antes de compartilhar a vitrine.</p></div><button type="button" onClick={() => ir("vitrine")} className="min-h-11 rounded-lg bg-stone-900 px-4 text-sm font-medium text-white">Ver minha vitrine</button></div>
    <div className="my-3 flex flex-wrap gap-2">{[["estoque", "Reposição · até 3 un."], ["descricao", "Sem descrição"], ["cadastro", "Preço ou variação pendente"]].map(([id, nome]) => <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} className={`min-h-11 rounded-lg px-3 text-sm ${filtro === id ? "bg-emerald-700 text-white" : "bg-stone-100 text-stone-700"}`}>{nome}</button>)}</div>
    <ul className="divide-y divide-stone-200">{lista.slice(0, 5).map(({ p, disponivel, semVariacao, precoInvalido }) => <li key={p.id}><button type="button" onClick={() => ir("produtos")} className="flex min-h-14 w-full flex-wrap items-center justify-between gap-2 py-3 text-left hover:bg-stone-100"><span><b>{p.nome}</b><span className="block text-xs text-stone-600">{p.codigo || "Sem código"} · revisar cadastro</span></span><span className="text-sm">{filtro === "estoque" ? `${disponivel} un. disponíveis` : filtro === "descricao" ? "Descreva uso, tamanho ou composição" : [semVariacao && "Sem variação", precoInvalido && "Confira o preço"].filter(Boolean).join(" · ")}</span></button></li>)}</ul>
    {!lista.length && <p className="py-3 text-sm text-stone-600">{ativos.length ? "Nenhum produto ativo com esta pendência." : "Cadastre seu primeiro produto e uma variação com estoque para montar a vitrine."}</p>}
    {lista.length > 5 && <p className="text-xs text-stone-600">Mostrando 5 de {lista.length}. Revise os demais na aba Produtos.</p>}
    <div className="mt-4 border-t border-stone-200 pt-4"><h3 className="font-medium">Preparar atendimento manual</h3><p className="my-2 text-sm text-stone-600">Revise o roteiro do catálogo nas Configurações. Os botões de WhatsApp abrem mensagens para revisão; o sistema não recebe nem responde mensagens automaticamente.</p><button type="button" onClick={() => ir("config")} className="min-h-11 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white">Revisar configurações e roteiro</button></div>
    <div className="mt-4 border-t border-stone-200 pt-4"><h3 className="font-medium">Integrações externas</h3><p className="my-2 max-w-2xl text-sm text-stone-600">O catálogo, os pedidos e o estoque são locais. Não há importação Shopify nem sincronização com WhatsApp. A simulação de resposta por IA é manual e opcional, configurada em Integrações / API.</p></div>
  </section>;
}
