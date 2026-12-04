import { FolderOpen, HelpCircle, LayoutDashboard, LifeBuoy, MessageCircle, MoreHorizontal, Settings, ShoppingBag, Store, Tag, Truck, MessageSquare, Plug } from "lucide-react";

export type Tela = "resumo" | "pedidos" | "produtos" | "vitrine" | "conversas" | "semresposta" | "respostas" | "entrega" | "categorias" | "config" | "integracoes" | "ajuda" | "mais";

export const ITENS: { id: Tela; nome: string; Icon: typeof Tag }[] = [
  { id: "resumo", nome: "Resumo", Icon: LayoutDashboard },
  { id: "pedidos", nome: "Pedidos", Icon: ShoppingBag },
  { id: "produtos", nome: "Produtos", Icon: Tag },
  { id: "vitrine", nome: "Vitrine", Icon: Store },
  { id: "conversas", nome: "Conversas", Icon: MessageCircle },
  { id: "semresposta", nome: "Sem resposta", Icon: HelpCircle },
  { id: "respostas", nome: "Respostas da loja", Icon: MessageSquare },
  { id: "entrega", nome: "Entrega", Icon: Truck },
  { id: "categorias", nome: "Categorias", Icon: FolderOpen },
  { id: "config", nome: "Configurações", Icon: Settings },
  { id: "integracoes", nome: "Integrações / API", Icon: Plug },
  { id: "ajuda", nome: "Ajuda", Icon: LifeBuoy },
];
const ABAS: Tela[] = ["resumo", "pedidos", "produtos", "conversas"];

export function Lateral({ tela, ir, nomeLoja }: { tela: Tela; ir: (t: Tela) => void; nomeLoja: string }) {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-stone-900 p-4 text-stone-200 lg:flex">
      <div className="mb-6 px-2">
        <p className="text-[11px] font-medium uppercase tracking-widest text-emerald-400">Catálogo com I.A</p>
        <p className="mt-1 truncate font-semibold text-white">{nomeLoja}</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-auto">
        {ITENS.map(({ id, nome, Icon }) => (
          <button key={id} onClick={() => ir(id)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm ${tela === id ? "bg-emerald-700 text-white" : "hover:bg-stone-800"}`}>
            <Icon size={18} />{nome}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export function Abas({ tela, ir }: { tela: Tela; ir: (t: Tela) => void }) {
  const lista = [...ABAS.map((id) => ITENS.find((i) => i.id === id)!), { id: "mais" as Tela, nome: "Mais", Icon: MoreHorizontal }];
  return (
    <nav className="fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)] z-40 flex border-t border-stone-200 bg-white lg:hidden">
      {lista.map(({ id, nome, Icon }) => {
        const ativo = tela === id || (id === "mais" && !ABAS.includes(tela));
        return (
          <button key={id} onClick={() => ir(id)} className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] ${ativo ? "text-emerald-700" : "text-stone-500"}`}>
            <Icon size={20} />{nome}
          </button>
        );
      })}
    </nav>
  );
}
