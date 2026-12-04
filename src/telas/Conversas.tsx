import { useRef, useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { addHours } from "date-fns";
import type { Dados } from "../lib/dados";
import { Aviso, Botao, Selo, Titulo, Vazio, inputCls } from "../components/Ui";
import { brl, estoqueLivre, horaBR, precoVigente, waLink } from "../lib/util";
import BuscaTeste from "./BuscaTeste";

export default function Conversas({ d }: { d: Dados }) {
  const [tel, setTel] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const registro = useRef<{ id: string; conversa: string; texto: string } | null>(null);
  const lista = [...d.conversas.items].sort((a, b) => b.ultima_mensagem_em.localeCompare(a.ultima_mensagem_em));
  const conv = lista.find((c) => c.telefone === tel);
  const humano = (c: { humano_ate: string }) => !!c.humano_ate && new Date(c.humano_ate) > new Date();
  const msgs = conv ? d.mensagens.items.filter((m) => m.telefone === conv.telefone).reverse() : [];
  const itens = (conv?.carrinho ?? []).map((l) => {
    const v = d.variacoes.items.find((x) => x.id === l.variacao_id);
    const p = d.produtos.items.find((x) => x.id === v?.produto_id);
    return { l, v, p };
  });

  async function enviar() {
    if (!conv || !texto.trim()) return;
    const cliente = d.clientes.items.find(c => c.telefone === conv.telefone);
    if (conv.exemplo || cliente?.saiu) { setErro("Conversa de exemplo ou cliente pediu para sair. Não abra uma mensagem para este contato."); return; }
    window.open(waLink(conv.telefone, texto), "_blank", "noopener,noreferrer");
  }
  async function confirmarEnvio() {
    if (!conv || !texto.trim() || salvando) return;
    setSalvando(true); setErro("");
    try {
      if (!registro.current) {
        const m = await d.mensagens.col.criar({ telefone: conv.telefone, direcao: "saida", tipo: "texto", texto, exemplo: false });
        registro.current = { id: m.id, conversa: conv.id, texto };
      }
      await d.conversas.col.atualizar(registro.current.conversa, { ultima_mensagem_em: new Date().toISOString(), exemplo: false });
      await d.recarregarTudo();
      registro.current = null; setTexto("");
    } catch { setErro("Não consegui concluir o registro. Seu texto foi mantido. Confirme novamente para salvar sem reenviar."); }
    finally { setSalvando(false); }
  }

  return (
    <div>
      <Titulo titulo="Conversas" sub="Registros locais de conversas e carrinhos para acompanhamento manual da equipe." />
      <Aviso>Esta aplicação não recebe mensagens automaticamente. Abra o WhatsApp para revisar e enviar uma resposta; confirme o envio apenas depois de fazê-lo para registrar no histórico local. A marcação da equipe também é apenas local.</Aviso>
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className={conv ? "hidden lg:block" : ""}>
          {lista.length === 0 ? <Vazio titulo="Nenhuma conversa ainda" texto="Mensagens externas não são importadas automaticamente para esta lista." /> : (
            <div className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white">
              {lista.map((c) => (
                <button key={c.id} disabled={salvando || !!registro.current} onClick={() => { setTel(c.telefone); setTexto(""); setErro(""); }} className={`flex min-h-16 w-full flex-col items-start justify-center px-4 py-2 text-left hover:bg-stone-50 ${tel === c.telefone ? "bg-emerald-50" : ""}`}>
                  <span className="flex w-full items-center justify-between gap-2"><b className="truncate text-sm">{c.nome || c.telefone}</b>{humano(c) ? <Selo cls="bg-amber-100 text-amber-800">Equipe</Selo> : <Selo cls="bg-stone-100 text-stone-600">Histórico</Selo>}</span>
                  <span className="text-xs text-stone-500">{c.telefone} · {horaBR(c.ultima_mensagem_em)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={conv ? "" : "lg:block"}>
          {conv ? (
            <section className="rounded-2xl border border-stone-200 bg-white p-4">
              <button className="mb-2 flex min-h-11 items-center gap-1 text-sm text-stone-500 lg:hidden" onClick={() => setTel(null)}><ArrowLeft size={16} />Voltar</button>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><p className="font-semibold">{conv.nome || conv.telefone}</p><p className="text-xs text-stone-500">Etapa registrada localmente: {conv.etapa}</p></div>
                {humano(conv)
                  ? <Botao tipo="sec" onClick={() => d.conversas.atualizar(conv.id, { humano_ate: "" })}>Remover marcação local</Botao>
                  : <Botao onClick={() => d.conversas.atualizar(conv.id, { humano_ate: addHours(new Date(), 2).toISOString() })}>Marcar equipe atendendo</Botao>}
              </div>
              <div className="my-4 max-h-80 space-y-2 overflow-auto rounded-xl bg-stone-50 p-3">
                {msgs.length === 0 ? <p className="text-sm text-stone-500">Sem mensagens.</p> : msgs.map((m) => (
                  <div key={m.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.direcao === "entrada" ? "bg-white" : "ml-auto bg-emerald-100"}`}>{m.texto}</div>
                ))}
              </div>
              <div className="mb-4 rounded-xl border border-stone-200 p-3 text-sm">
                <p className="mb-1 font-medium">Carrinho atual</p>
                {itens.length === 0 ? <p className="text-stone-500">Vazio.</p> : itens.map(({ l, v, p }) => (
                  <p key={l.variacao_id}>{l.quantidade}x {p?.nome ?? "Produto removido"} ({v?.nome}) · {p ? brl(precoVigente(p).valor * l.quantidade) : ""}{v && estoqueLivre(v) < l.quantidade ? " · sem estoque suficiente" : ""}</p>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <input disabled={salvando || !!registro.current} className={inputCls} placeholder="Escreva a resposta" value={texto} onChange={(e) => setTexto(e.target.value)} />
                <Botao onClick={enviar} disabled={!texto.trim() || salvando || !!registro.current}><Send size={16} />Responder no WhatsApp</Botao>
                <Botao tipo="sec" onClick={confirmarEnvio} disabled={!texto.trim() || salvando}>Confirmar resposta enviada</Botao>
              </div>
              {erro && <p className="mt-2 text-sm text-red-600">{erro}</p>}
            </section>
          ) : <BuscaTeste d={d} />}
        </div>
      </div>
      {conv && <div className="mt-4"><BuscaTeste d={d} /></div>}
    </div>
  );
}
