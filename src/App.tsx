import { useEffect, useState } from "react";
import { Abas, Lateral, type Tela } from "./components/Navegacao";
import { Carregando, Botao } from "./components/Ui";
import { useDados } from "./lib/dados";
import { definirAoErro } from "./lib/useColecao";
import Resumo from "./telas/Resumo";
import Pedidos from "./telas/Pedidos";
import Produtos from "./telas/Produtos";
import Vitrine from "./telas/Vitrine";
import Conversas from "./telas/Conversas";
import SemResposta from "./telas/SemResposta";
import { Categorias, EntregaTela, Respostas } from "./telas/Cadastros";
import Config from "./telas/Config";
import Integracoes from "./telas/Integracoes";
import Ajuda from "./telas/Ajuda";
import Mais from "./telas/Mais";

export default function App() {
  const d = useDados();
  const [tela, setTela] = useState<Tela>("resumo");
  const [toast, setToast] = useState("");

  useEffect(() => {
    definirAoErro((m) => { setToast(m); setTimeout(() => setToast(""), 4000); });
  }, []);

  if (d.erro) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 p-6 text-center">
        <div className="space-y-3">
          <p className="font-medium text-stone-800">{d.erro}</p>
          <Botao onClick={() => d.recarregarTudo()}>Tentar de novo</Botao>
        </div>
      </main>
    );
  }
  if (d.carregando || d.semeando || !d.loja) {
    return <main className="flex min-h-screen items-center justify-center bg-stone-50"><Carregando texto={d.semeando ? "Preparando a Loja Exemplo..." : "Carregando..."} /></main>;
  }

  const telas: Record<Tela, JSX.Element> = {
    resumo: <Resumo d={d} ir={setTela} />,
    pedidos: <Pedidos d={d} />,
    produtos: <Produtos d={d} />,
    vitrine: <Vitrine d={d} />,
    conversas: <Conversas d={d} />,
    semresposta: <SemResposta d={d} />,
    respostas: <Respostas d={d} />,
    entrega: <EntregaTela d={d} />,
    categorias: <Categorias d={d} />,
    config: <Config d={d} />,
    integracoes: <Integracoes />,
    ajuda: <Ajuda />,
    mais: <Mais ir={setTela} />,
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Lateral tela={tela} ir={setTela} nomeLoja={d.loja.nome} />
      <main className="px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 lg:ml-60 lg:px-8 lg:pb-10 lg:pt-8">{telas[tela]}</main>
      <Abas tela={tela} ir={setTela} />
      {toast && <div className="fixed inset-x-4 bottom-20 z-[60] rounded-xl bg-red-600 p-3 text-center text-sm text-white shadow-lg lg:inset-x-auto lg:bottom-6 lg:right-6">{toast}</div>}
    </div>
  );
}
