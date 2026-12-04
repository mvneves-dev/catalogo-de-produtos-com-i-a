import { useState } from "react";
import { Plus } from "lucide-react";
import type { Dados } from "../lib/dados";
import type { Pedido, Status } from "../lib/tipos";
import { Aviso, Botao, Selo, Titulo, Vazio } from "../components/Ui";
import { aplicarStatus } from "../lib/pedidos";
import { STATUS, brl, dataBR } from "../lib/util";
import PedidoDetalhe from "./PedidoDetalhe";
import NovoPedido from "./NovoPedido";

export default function Pedidos({ d }: { d: Dados }) {
  const [sel, setSel] = useState<string | null>(null);
  const [novo, setNovo] = useState(false);
  const [filtro, setFiltro] = useState<Status | "todos">("todos");
  const [arrastando, setArrastando] = useState<string | null>(null);
  const peds = [...d.pedidos.items].sort((a, b) => b.numero - a.numero);
  const nomeCli = (p: Pedido) => d.clientes.items.find((c) => c.id === p.cliente_id)?.nome ?? "Cliente";
  const conferir = peds.filter((p) => p.status === "aguardando_pagamento" && p.comprovante_recebido);
  const vencidos = peds.filter((p) => p.status === "aguardando_pagamento" && p.reservado_ate && new Date(p.reservado_ate) < new Date());

  async function cancelarVencidos() {
    for (const p of vencidos) await aplicarStatus(d, p, "cancelado");
  }

  const Card = ({ p }: { p: Pedido }) => (
    <button
      draggable onDragStart={() => setArrastando(p.id)} onClick={() => setSel(p.id)}
      className="w-full rounded-xl border border-stone-200 bg-white p-3 text-left shadow-sm hover:border-emerald-600"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">#{p.numero}</span><span className="text-xs text-stone-400">{dataBR(p.data)}</span>
      </div>
      <p className="mt-1 truncate text-sm text-stone-700">{nomeCli(p)}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm font-medium text-emerald-700">{brl(p.total)}</span>
        <span className="text-xs text-stone-500">{p.tipo_entrega === "entrega" ? "Entrega" : "Retirada"}</span>
      </div>
      {p.status === "aguardando_pagamento" && p.comprovante_recebido && <div className="mt-2"><Selo cls="bg-amber-100 text-amber-800">Conferir pagamento</Selo></div>}
    </button>
  );

  const aberto = peds.find((p) => p.id === sel);
  return (
    <div>
      <Titulo titulo="Pedidos" sub="Arraste o cartão para mudar o status (no celular, toque no pedido).">
        <Botao onClick={() => setNovo(true)}><Plus size={18} />Novo pedido</Botao>
      </Titulo>
      {conferir.length > 0 && <Aviso><b>Conferir pagamento:</b> {conferir.map((p) => `#${p.numero}`).join(", ")}. Veja o comprovante no WhatsApp e marque como pago dentro do pedido.</Aviso>}
      {vencidos.length > 0 && (
        <Aviso>
          {vencidos.length} pedido(s) com a reserva vencida. O cancelamento automático não roda aqui, então faça por este botão.
          <div className="mt-2"><Botao tipo="sec" onClick={cancelarVencidos}>Cancelar vencidos e devolver estoque</Botao></div>
        </Aviso>
      )}
      {d.pedidos.carregando ? null : peds.length === 0 ? (
        <Vazio titulo="Nenhum pedido ainda" texto="Quando um cliente fechar uma compra, ela aparece aqui. Você também pode registrar um pedido na mão." acao={<Botao onClick={() => setNovo(true)}>Novo pedido</Botao>} />
      ) : (
        <>
          <div className="lg:hidden">
            <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
              {[{ id: "todos", nome: "Todos" }, ...STATUS].map((s) => (
                <button key={s.id} onClick={() => setFiltro(s.id as Status | "todos")} className={`min-h-11 shrink-0 rounded-full px-4 text-sm ${filtro === s.id ? "bg-emerald-700 text-white" : "bg-white text-stone-700 ring-1 ring-stone-300"}`}>{s.nome}</button>
              ))}
            </div>
            <div className="space-y-3">
              {peds.filter((p) => filtro === "todos" || p.status === filtro).map((p) => (
                <div key={p.id}><Selo cls={STATUS.find((s) => s.id === p.status)!.cls}>{STATUS.find((s) => s.id === p.status)!.nome}</Selo><div className="mt-1"><Card p={p} /></div></div>
              ))}
            </div>
          </div>
          <div className="hidden gap-3 overflow-x-auto pb-3 lg:flex">
            {STATUS.map((s) => {
              const col = peds.filter((p) => p.status === s.id);
              return (
                <div
                  key={s.id} className="min-h-64 w-64 shrink-0 rounded-2xl bg-stone-100 p-3"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { const p = peds.find((x) => x.id === arrastando); if (p) aplicarStatus(d, p, s.id); setArrastando(null); }}
                >
                  <div className="mb-3 flex items-center justify-between"><Selo cls={s.cls}>{s.nome}</Selo><span className="text-xs text-stone-500">{col.length}</span></div>
                  <div className="space-y-2">{col.map((p) => <Card key={p.id} p={p} />)}</div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {aberto && <PedidoDetalhe d={d} pedido={aberto} onFechar={() => setSel(null)} />}
      {novo && <NovoPedido d={d} onFechar={() => setNovo(false)} />}
    </div>
  );
}
