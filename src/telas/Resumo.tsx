import ProntidaoCatalogo from "../components/ProntidaoCatalogo";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { format, subDays } from "date-fns";
import type { Dados } from "../lib/dados";
import type { Tela } from "../components/Navegacao";
import { Aviso, Titulo } from "../components/Ui";
import { grupo } from "../lib/pedidos";
import { brl, diaLocal, hojeISO } from "../lib/util";

function Card({ rotulo, valor, sub }: { rotulo: string; valor: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <p className="text-xs text-stone-500">{rotulo}</p>
      <p className="mt-1 text-2xl font-semibold text-stone-900">{valor}</p>
      {sub && <p className="mt-0.5 text-xs text-stone-400">{sub}</p>}
    </div>
  );
}

export default function Resumo({ d, ir }: { d: Dados; ir: (t: Tela) => void }) {
  const peds = d.pedidos.items;
  const pagos = peds.filter((p) => grupo(p.status) === 2);
  const hoje = peds.filter((p) => diaLocal(p.data) === hojeISO());
  const vendidoHoje = pagos.filter((p) => diaLocal(p.data) === hojeISO()).reduce((s, p) => s + p.total, 0);
  const ticket = pagos.length ? pagos.reduce((s, p) => s + p.total, 0) / pagos.length : 0;
  const viraram = d.conversas.items.filter((c) => d.clientes.items.some((cl) => cl.telefone === c.telefone && peds.some((p) => p.cliente_id === cl.id))).length;
  const abertas = d.semResposta.items.filter((s) => s.status === "aberta").length;
  const conferir = peds.filter((p) => p.status === "aguardando_pagamento" && p.comprovante_recebido).length;

  const qtd: Record<string, number> = {};
  const ativos = new Set(peds.filter((p) => p.status !== "cancelado").map((p) => p.id));
  d.itens.items.filter((i) => ativos.has(i.pedido_id)).forEach((i) => { qtd[i.produto_id] = (qtd[i.produto_id] ?? 0) + i.quantidade; });
  const top = Object.entries(qtd).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id, q]) => ({ nome: d.produtos.items.find((p) => p.id === id)?.nome ?? "Produto removido", q }));

  const dias = Array.from({ length: 7 }, (_, i) => {
    const dia = subDays(new Date(), 6 - i);
    const k = format(dia, "yyyy-MM-dd");
    return { dia: format(dia, "dd/MM"), valor: pagos.filter((p) => diaLocal(p.data) === k).reduce((s, p) => s + p.total, 0) };
  });

  return (
    <div>
      <Titulo titulo={`Olá, ${d.loja?.nome}`} sub="Como está a loja hoje." />
      {d.loja?.exemplo && <Aviso>Você está vendo dados de exemplo. Quando quiser começar de verdade, vá em Configurações e toque em "Apagar dados de exemplo".</Aviso>}
      <ProntidaoCatalogo d={d} ir={ir} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card rotulo="Pedidos de hoje" valor={String(hoje.length)} />
        <Card rotulo="Vendido hoje (só pagos)" valor={brl(vendidoHoje)} />
        <Card rotulo="Ticket médio" valor={brl(ticket)} sub="pedidos pagos" />
        <Card rotulo="Conversas que viraram pedido" valor={`${viraram} de ${d.conversas.items.length}`} />
      </div>
      {(conferir > 0 || abertas > 0) && (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {conferir > 0 && <button onClick={() => ir("pedidos")} className="min-h-11 rounded-xl bg-amber-100 p-3 text-left text-sm font-medium text-amber-900">{conferir} pagamento(s) para conferir. Toque para abrir os pedidos.</button>}
          {abertas > 0 && <button onClick={() => ir("semresposta")} className="min-h-11 rounded-xl bg-sky-100 p-3 text-left text-sm font-medium text-sky-900">{abertas} pergunta(s) sem resposta. Toque para responder.</button>}
        </div>
      )}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-stone-200 bg-white p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">Vendas pagas nos últimos 7 dias</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dias}>
                <XAxis dataKey="dia" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => brl(v)} />
                <Bar dataKey="valor" fill="#047857" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="rounded-2xl border border-stone-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold">Produtos mais pedidos</h2>
          {top.length === 0 ? <p className="text-sm text-stone-500">Ainda não há pedidos.</p> : (
            <ol className="space-y-2">
              {top.map((t, i) => (
                <li key={t.nome} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate">{i + 1}. {t.nome}</span><span className="font-medium text-emerald-700">{t.q} un.</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
