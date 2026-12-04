import { useState } from "react";
import { MessageCircle } from "lucide-react";
import type { Dados } from "../lib/dados";
import { Aviso, FotoProduto, Selo, Titulo, Vazio, btn } from "../components/Ui";
import { brl, estoqueLivre, precoVigente, waLink } from "../lib/util";

export default function Vitrine({ d }: { d: Dados }) {
  const [cat, setCat] = useState("");
  const cats = [...d.categorias.items].sort((a, b) => a.ordem - b.ordem);
  const lista = d.produtos.items.filter((p) => p.ativo && (!cat || p.categoria_id === cat)).sort((a, b) => a.nome.localeCompare(b.nome));
  return (
    <div>
      <Titulo titulo="Vitrine" sub="É assim que seus clientes veem os produtos ativos, com os mesmos preços e estoque do cadastro." />
      <Aviso>Esta é a prévia da vitrine dentro do painel. Aqui não existe um endereço público na internet para compartilhar, então por enquanto mostre esta tela ou tire prints para divulgar.</Aviso>
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white">
        <header className="bg-gradient-to-r from-emerald-800 to-emerald-600 p-6 text-white">
          <h2 className="text-2xl font-semibold">{d.loja?.nome}</h2>
          <p className="mt-1 text-sm text-emerald-100">{d.loja?.horario_texto}</p>
        </header>
        <div className="flex gap-2 overflow-x-auto border-b border-stone-100 p-3">
          {[{ id: "", nome: "Tudo" }, ...cats].map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm ${cat === c.id ? "bg-emerald-700 text-white" : "bg-stone-100 text-stone-700"}`}>{c.nome}</button>
          ))}
        </div>
        <div className="p-4">
          {lista.length === 0 ? <Vazio titulo="Nenhum produto na vitrine" texto="Cadastre produtos e deixe-os ativos para eles aparecerem aqui." /> : (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {lista.map((p) => {
                const vs = d.variacoes.items.filter((v) => v.produto_id === p.id);
                const livres = vs.filter((v) => estoqueLivre(v) > 0);
                const preco = precoVigente(p);
                return (
                  <article key={p.id} className="flex flex-col rounded-2xl border border-stone-200 p-3">
                    <div className="relative"><FotoProduto produto={p} className="h-32 w-full" />{livres.length === 0 && <span className="absolute left-2 top-2"><Selo cls="bg-stone-900 text-white">Esgotado</Selo></span>}{preco.promo && livres.length > 0 && <span className="absolute left-2 top-2"><Selo cls="bg-red-600 text-white">Promoção</Selo></span>}</div>
                    <h3 className="mt-2 text-sm font-medium leading-tight">{p.nome}</h3>
                    <p className="mt-1 text-base font-semibold text-emerald-700">{brl(preco.valor)} {preco.promo && <s className="text-xs font-normal text-stone-400">{brl(p.preco)}</s>}</p>
                    <p className="mt-1 flex-1 text-xs text-stone-500">{livres.length ? `Tamanhos: ${livres.map((v) => v.nome).join(", ")}` : "Sem estoque no momento"}</p>
                    {livres.length > 0 && d.loja?.whatsapp_da_loja && (
                      <a className={`${btn()} mt-2 w-full text-xs`} target="_blank" rel="noreferrer" href={waLink(d.loja.whatsapp_da_loja, `Quero o ${p.nome} (código ${p.codigo})`)}><MessageCircle size={16} />Pedir pelo WhatsApp</a>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
