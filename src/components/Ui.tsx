import type { ButtonHTMLAttributes, ReactNode } from "react";
import { AlertTriangle, Footprints, Gem, Loader2, Package, Shirt, X } from "lucide-react";
import type { Produto } from "../lib/tipos";

const BTN = {
  primario: "bg-emerald-700 text-white hover:bg-emerald-800",
  sec: "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50",
  perigo: "bg-red-600 text-white hover:bg-red-700",
  fantasma: "text-stone-600 hover:bg-stone-100",
};
export const btn = (t: keyof typeof BTN = "primario") =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition disabled:opacity-50 ${BTN[t]}`;
export function Botao({ tipo = "primario", className = "", ...p }: { tipo?: keyof typeof BTN } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...p} className={`${btn(tipo)} ${className}`} />;
}
export const inputCls =
  "min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export function Campo({ rotulo, erro, children }: { rotulo: string; erro?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-stone-600">{rotulo}</span>
      {children}
      {erro && <span className="block text-xs text-red-600">{erro}</span>}
    </label>
  );
}

export function Titulo({ titulo, sub, children }: { titulo: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold text-stone-900 lg:text-2xl">{titulo}</h1>
        {sub && <p className="mt-0.5 max-w-2xl text-sm text-stone-500">{sub}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Modal({ titulo, onFechar, children, largo }: { titulo: string; onFechar: () => void; children: ReactNode; largo?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 lg:items-center" onClick={onFechar}>
      <div onClick={(e) => e.stopPropagation()} className={`max-h-[92dvh] w-full overflow-auto pb-[env(safe-area-inset-bottom)] rounded-t-2xl bg-white lg:rounded-2xl ${largo ? "lg:max-w-3xl" : "lg:max-w-xl"}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white px-5 py-3">
          <h2 className="font-semibold text-stone-900">{titulo}</h2>
          <button onClick={onFechar} aria-label="Fechar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100"><X size={20} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Confirmar({ texto, sim = "Apagar", onSim, onNao }: { texto: string; sim?: string; onSim: () => void; onNao: () => void }) {
  return (
    <Modal titulo="Confirmar" onFechar={onNao}>
      <p className="mb-5 text-sm text-stone-700">{texto}</p>
      <div className="flex justify-end gap-2">
        <Botao tipo="sec" onClick={onNao}>Voltar</Botao>
        <Botao tipo="perigo" onClick={onSim}>{sim}</Botao>
      </div>
    </Modal>
  );
}

export function Vazio({ titulo, texto, acao }: { titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
      <p className="font-medium text-stone-800">{titulo}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">{texto}</p>
      {acao && <div className="mt-4 flex justify-center">{acao}</div>}
    </div>
  );
}
export const Carregando = ({ texto = "Carregando..." }: { texto?: string }) => (
  <div className="flex items-center justify-center gap-2 p-10 text-sm text-stone-500"><Loader2 className="animate-spin" size={18} />{texto}</div>
);
export const Aviso = ({ children }: { children: ReactNode }) => (
  <div className="mb-4 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
    <AlertTriangle size={18} className="mt-0.5 shrink-0" /><div>{children}</div>
  </div>
);
export const Selo = ({ cls, children }: { cls: string; children: ReactNode }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>
);

const CORES: Record<string, string> = {
  rose: "from-rose-200 to-rose-400 text-rose-900", amber: "from-amber-200 to-amber-400 text-amber-900",
  sky: "from-sky-200 to-sky-400 text-sky-900", emerald: "from-emerald-200 to-emerald-400 text-emerald-900",
  violet: "from-violet-200 to-violet-400 text-violet-900", stone: "from-stone-300 to-stone-500 text-stone-900",
};
export const NOMES_COR = Object.keys(CORES);
export const ICONES: Record<string, { nome: string; Icon: typeof Package }> = {
  calcado: { nome: "Calçado", Icon: Footprints }, roupa: { nome: "Roupa", Icon: Shirt },
  acessorio: { nome: "Acessório", Icon: Gem }, pacote: { nome: "Outro", Icon: Package },
};
export function FotoProduto({ produto, className = "h-14 w-14" }: { produto: Pick<Produto, "cor" | "icone">; className?: string }) {
  const Icon = (ICONES[produto.icone] ?? ICONES.pacote).Icon;
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${CORES[produto.cor] ?? CORES.stone} ${className}`}>
      <Icon size={26} />
    </div>
  );
}
