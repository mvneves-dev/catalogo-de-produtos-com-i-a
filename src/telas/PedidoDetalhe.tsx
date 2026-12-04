import { useState } from "react";
import { MessageCircle, Printer } from "lucide-react";
import type { Dados } from "../lib/dados";
import type { Pedido, Status } from "../lib/tipos";
import { Botao, Confirmar, Modal, Selo, btn, inputCls } from "../components/Ui";
import { aplicarStatus, mensagemStatus } from "../lib/pedidos";
import { STATUS, brl, horaBR, waLink } from "../lib/util";
import { retomarPedido } from "../lib/criarPedido";

export default function PedidoDetalhe({ d, pedido: p, onFechar }: { d: Dados; pedido: Pedido; onFechar: () => void }) {
  const [cancelando, setCancelando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const cli = d.clientes.items.find((c) => c.id === p.cliente_id);
  const itens = d.itens.items.filter((i) => i.pedido_id === p.id).map((i) => ({
    ...i,
    produto: d.produtos.items.find((x) => x.id === i.produto_id)?.nome ?? "Produto removido",
    variacao: d.variacoes.items.find((x) => x.id === i.variacao_id)?.nome ?? "",
  }));
  const st = STATUS.find((s) => s.id === p.status)!;
  async function executar(fn: () => Promise<unknown>) {
    if (ocupado) return false;
    setOcupado(true); setErro("");
    try { await fn(); await d.recarregarTudo(); return true; }
    catch (e) { setErro(e instanceof Error ? e.message : "Não consegui concluir. Tente novamente para retomar sem repetir os ajustes."); await d.recarregarTudo(); return false; }
    finally { setOcupado(false); }
  }

  function imprimir() {
    const linhas = itens.map((i) => `<tr><td>${i.quantidade}x</td><td>${i.produto} (${i.variacao})</td><td>[ ]</td></tr>`).join("");
    const w = window.open("", "_blank");
    if (!w) { alert("O navegador bloqueou a janela de impressão."); return; }
    w.document.write(`<body style="font-family:sans-serif"><h2>Separação do pedido #${p.numero}</h2><p>${cli?.nome ?? ""} - ${cli?.telefone ?? ""}<br>${p.tipo_entrega === "entrega" ? p.endereco : "Retirada na loja"}</p><table cellpadding="6">${linhas}</table><p>Total: ${brl(p.total)}</p></body>`);
    w.document.close(); w.print();
  }

  return (
    <Modal titulo={`Pedido #${p.numero}`} onFechar={onFechar}>
      <div className="space-y-4 text-sm">
        <div className="flex items-center justify-between"><Selo cls={st.cls}>{st.nome}</Selo><span className="text-stone-500">{horaBR(p.data)} · {p.origem}</span></div>
        {p.cadastro_pendente && <div className="space-y-2 rounded-xl bg-amber-50 p-3"><p>Cadastro interrompido. Itens e reserva precisam ser concluídos antes de cobrar ou mudar o status.</p><Botao disabled={ocupado} onClick={() => executar(() => retomarPedido(d, p.id))}>Concluir cadastro e reserva</Botao></div>}
        {p.estoque_operacao && <div className="space-y-2 rounded-xl bg-amber-50 p-3"><p>Alteração de estoque pendente para {p.estoque_operacao.destino}. Retome os passos que faltam.</p><Botao disabled={ocupado} onClick={() => executar(() => aplicarStatus(d, p, p.estoque_operacao!.destino))}>Concluir alteração pendente</Botao></div>}
        {erro && <p role="alert" className="text-red-600">{erro}</p>}
        <section className="rounded-xl bg-stone-50 p-3">
          <p className="font-medium">{cli?.nome}</p>
          <p className="text-stone-500">{cli?.telefone}</p>
          <p className="mt-1">{p.tipo_entrega === "entrega" ? p.endereco : "Retirada na loja"}</p>
        </section>
        <section className="divide-y divide-stone-100 rounded-xl border border-stone-200">
          {itens.map((i) => (
            <div key={i.id} className="flex justify-between gap-2 p-3"><span>{i.quantidade}x {i.produto} ({i.variacao})</span><span>{brl(i.preco_unitario * i.quantidade)}</span></div>
          ))}
          <div className="flex justify-between p-3 text-stone-500"><span>Entrega</span><span>{brl(p.taxa_entrega)}</span></div>
          <div className="flex justify-between p-3 font-semibold"><span>Total</span><span>{brl(p.total)}</span></div>
        </section>
        <p className="text-stone-500">Pagamento: {p.forma_pagamento === "pix" ? "Pix" : p.forma_pagamento === "link" ? "Link" : "Na entrega"}{p.observacao ? ` · ${p.observacao}` : ""}</p>
        {p.status === "aguardando_pagamento" && !p.cadastro_pendente && !p.estoque_operacao && (
          <div className="space-y-2 rounded-xl bg-amber-50 p-3">
            <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={!!p.comprovante_recebido} onChange={(e) => d.pedidos.atualizar(p.id, { comprovante_recebido: e.target.checked })} />Comprovante recebido (entra na fila "Conferir pagamento")</label>
            <Botao disabled={ocupado} className="w-full" onClick={() => executar(() => aplicarStatus(d, p, "pago"))}>Conferi e está pago</Botao>
          </div>
        )}
        <label className="block space-y-1"><span className="text-xs font-medium text-stone-600">Mudar status</span>
          <select disabled={ocupado || p.cadastro_pendente || !!p.estoque_operacao} className={inputCls} value={p.status} onChange={(e) => executar(() => aplicarStatus(d, p, e.target.value as Status))}>
            {STATUS.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </select>
        </label>
        <div className="grid gap-2 sm:grid-cols-2">
          {cli && !cli.saiu && !cli.exemplo && !p.cadastro_pendente && !p.estoque_operacao && <a className={btn("sec")} target="_blank" rel="noreferrer" href={waLink(cli.telefone, mensagemStatus(p, d))}><MessageCircle size={18} />Avisar cliente no WhatsApp</a>}
          <Botao tipo="sec" onClick={imprimir}><Printer size={18} />Imprimir separação</Botao>
        </div>
        <p className="text-xs text-stone-400">O aviso ao cliente não sai sozinho: o botão abre o WhatsApp com a mensagem pronta e você aperta enviar.</p>
        {p.status !== "cancelado" && <Botao disabled={ocupado || p.cadastro_pendente || !!p.estoque_operacao} tipo="fantasma" className="w-full text-red-600" onClick={() => setCancelando(true)}>Cancelar pedido</Botao>}
      </div>
      {cancelando && <Confirmar texto="Cancelar este pedido e devolver o estoque?" sim="Cancelar pedido" onNao={() => setCancelando(false)} onSim={async () => { if (await executar(() => aplicarStatus(d, p, "cancelado"))) setCancelando(false); }} />}
    </Modal>
  );
}
