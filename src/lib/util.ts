import { format, parseISO } from "date-fns";
import type { Produto, Status, Variacao } from "./tipos";

export const brl = (n: number) => (n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const dataBR = (iso?: string) => (iso ? format(parseISO(iso), "dd/MM/yyyy") : "");
export const horaBR = (iso?: string) => (iso ? format(parseISO(iso), "dd/MM/yyyy HH:mm") : "");
export const diaLocal = (iso: string) => format(parseISO(iso), "yyyy-MM-dd");
export const hojeISO = () => format(new Date(), "yyyy-MM-dd");
export const semAcento = (s: string) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export const soDigitos = (s: string) => (s || "").replace(/\D/g, "");
export const comDDI = (tel: string) => { const d = soDigitos(tel); return d.length > 11 && d.startsWith("55") ? d : "55" + d; };
export const waLink = (tel: string, msg: string) => `https://wa.me/${comDDI(tel)}?text=${encodeURIComponent(msg)}`;
export const numero = (s: string | number) => {
  if (typeof s === "number") return Number.isFinite(s) ? s : 0;
  const limpo = s.replace(/R\$|\s/g, "");
  const n = Number(limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo);
  return Number.isFinite(n) ? n : 0;
};

export const STATUS: { id: Status; nome: string; cls: string }[] = [
  { id: "aguardando_pagamento", nome: "Aguardando pagamento", cls: "bg-amber-100 text-amber-800" },
  { id: "pago", nome: "Pago", cls: "bg-emerald-100 text-emerald-800" },
  { id: "separando", nome: "Separando", cls: "bg-sky-100 text-sky-800" },
  { id: "enviado", nome: "Enviado", cls: "bg-violet-100 text-violet-800" },
  { id: "pronto_para_retirada", nome: "Pronto p/ retirada", cls: "bg-teal-100 text-teal-800" },
  { id: "entregue", nome: "Entregue", cls: "bg-stone-200 text-stone-700" },
  { id: "cancelado", nome: "Cancelado", cls: "bg-red-100 text-red-700" },
];
export const nomeStatus = (s: Status) => STATUS.find((x) => x.id === s)?.nome ?? s;

export function precoVigente(p: Produto) {
  if (p.preco_promocional && p.promocao_ate && p.promocao_ate >= hojeISO()) return { valor: p.preco_promocional, promo: true };
  return { valor: p.preco, promo: false };
}
export const estoqueLivre = (v: Variacao) => Math.max(0, v.estoque - v.reservado);
