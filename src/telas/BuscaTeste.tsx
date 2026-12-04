import { useState } from "react";
import { Search, Sparkles } from "lucide-react";
import type { Dados } from "../lib/dados";
import { buscar } from "../lib/busca";
import { brl, estoqueLivre, precoVigente } from "../lib/util";
import { FotoProduto, inputCls } from "../components/Ui";
import { ia } from "../nucleo";
import { roteiroDoCatalogo } from "../lib/roteiro";

export default function BuscaTeste({ d }: { d: Dados }) {
  const [q, setQ] = useState("");
  const [resposta, setResposta] = useState("");
  const [erroIa, setErroIa] = useState("");
  const [consultando, setConsultando] = useState(false);
  const res = q.trim().length > 1 ? buscar(q, d.produtos.items, d.categorias.items) : [];

  async function simularResposta() {
    setConsultando(true);
    setErroIa("");
    setResposta("");
    try {
      const texto = await ia.perguntar(q.trim(), {
        systemPrompt: roteiroDoCatalogo(d),
        maxTokens: 400,
        temperature: 0.2,
      });
      setResposta(texto);
    } catch (falha) {
      setErroIa(falha instanceof Error ? falha.message : "Não foi possível gerar uma resposta.");
    } finally {
      setConsultando(false);
    }
  }

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4">
      <h2 className="text-sm font-semibold">Testar busca e resposta</h2>
      <p className="mb-3 mt-1 text-xs text-stone-500">A busca local é determinística. Opcionalmente, simule uma resposta com o catálogo atual usando a API configurada em Integrações / API (menu lateral ou Mais).</p>
      <div className="relative"><Search size={16} className="absolute left-3 top-3.5 text-stone-400" /><input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="O que o cliente pediu?" /></div>
      <div className="mt-3 space-y-2">
        {q.trim().length > 1 && res.length === 0 && (
          <p className="rounded-lg bg-stone-50 p-3 text-sm text-stone-600">A busca local não encontrou produto correspondente. Categorias disponíveis: {d.categorias.items.map((c) => c.nome).join(", ") || "nenhuma cadastrada"}.</p>
        )}
        {res.map((p) => {
          const livres = d.variacoes.items.filter((v) => v.produto_id === p.id && estoqueLivre(v) > 0);
          return (
            <div key={p.id} className="flex items-center gap-3 rounded-lg bg-stone-50 p-2">
              <FotoProduto produto={p} className="h-12 w-12" />
              <p className="text-sm"><b>{p.nome}</b> ({p.codigo}) · {brl(precoVigente(p).valor)}<br /><span className="text-xs text-stone-500">{livres.length ? `Tamanhos: ${livres.map((v) => v.nome).join(", ")}` : "Sem variações com estoque livre"}</span></p>
            </div>
          );
        })}
      </div>
      <div className="mt-3">
        <button type="button" className="flex min-h-11 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white disabled:opacity-50" onClick={simularResposta} disabled={q.trim().length < 2 || consultando}>
          <Sparkles size={16} />{consultando ? "Consultando API..." : "Simular resposta via IA"}
        </button>
        <p className="mt-2 text-xs text-stone-500">Envia a pergunta e um retrato do catálogo ao provedor escolhido. A simulação não recebe nem envia mensagens do WhatsApp e não altera pedidos ou estoque.</p>
        {erroIa && <p role="alert" className="mt-2 text-sm text-red-700">{erroIa}</p>}
        {resposta && <p role="status" className="mt-2 whitespace-pre-wrap rounded-lg bg-emerald-50 p-3 text-sm text-stone-800">{resposta}</p>}
      </div>
    </section>
  );
}
