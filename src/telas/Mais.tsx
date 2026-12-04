import { ChevronRight } from "lucide-react";
import { ITENS, type Tela } from "../components/Navegacao";
import { Titulo } from "../components/Ui";

export default function Mais({ ir }: { ir: (t: Tela) => void }) {
  const extras = ITENS.filter((i) => !["resumo", "pedidos", "produtos", "conversas"].includes(i.id));
  return (
    <div>
      <Titulo titulo="Mais opções" />
      <div className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        {extras.map(({ id, nome, Icon }) => (
          <button key={id} onClick={() => ir(id)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left text-sm hover:bg-stone-50">
            <Icon size={20} className="text-emerald-700" /><span className="flex-1">{nome}</span><ChevronRight size={18} className="text-stone-400" />
          </button>
        ))}
      </div>
    </div>
  );
}
