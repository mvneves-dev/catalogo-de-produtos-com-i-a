import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Search } from "lucide-react";
import type { Dados } from "../lib/dados";
import type { Produto } from "../lib/tipos";
import { Botao, FotoProduto, Selo, Titulo, Vazio, inputCls } from "../components/Ui";
import { brl, dataBR, estoqueLivre, precoVigente, semAcento } from "../lib/util";
import ProdutoForm from "./ProdutoForm";

export default function Produtos({ d }: { d: Dados }) {
  const [busca, setBusca] = useState("");
  const [cat, setCat] = useState("");
  const [edit, setEdit] = useState<Produto | "novo" | null>(null);
  const lista = d.produtos.items
    .filter((p) => (!cat || p.categoria_id === cat) && semAcento(`${p.nome} ${p.codigo} ${p.apelidos}`).includes(semAcento(busca)))
    .sort((a, b) => a.nome.localeCompare(b.nome));
  const nomeCat = (id: string) => d.categorias.items.find((c) => c.id === id)?.nome ?? "-";
  const chips = (p: Produto) => d.variacoes.items.filter((v) => v.produto_id === p.id).map((v) => (
    <span key={v.id} className={`rounded-md px-2 py-0.5 text-xs ${estoqueLivre(v) === 0 ? "bg-red-50 text-red-600" : "bg-stone-100 text-stone-700"}`}>{v.nome}: {estoqueLivre(v)}</span>
  ));
  const total = (p: Produto) => d.variacoes.items.filter((v) => v.produto_id === p.id).reduce((s, v) => s + estoqueLivre(v), 0);
  const preco = (p: Produto) => {
    const v = precoVigente(p);
    return v.promo ? <><b className="text-emerald-700">{brl(v.valor)}</b> <s className="text-xs text-stone-400">{brl(p.preco)}</s><div className="text-xs text-stone-400">até {dataBR(p.promocao_ate)}</div></> : <b>{brl(p.preco)}</b>;
  };
  const alternar = (p: Produto) => d.produtos.atualizar(p.id, { ativo: !p.ativo });
  const Olho = ({ p }: { p: Produto }) => (
    <button aria-label={p.ativo ? "Esconder da vitrine" : "Mostrar na vitrine"} onClick={() => alternar(p)} className="flex h-11 w-11 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100">{p.ativo ? <Eye size={18} /> : <EyeOff size={18} />}</button>
  );

  return (
    <div>
      <Titulo titulo="Produtos" sub="A vitrine e a simulação de resposta usam os produtos ativos deste cadastro. Preço e estoque disponível são calculados localmente.">
        <Botao onClick={() => setEdit("novo")}><Plus size={18} />Novo produto</Botao>
      </Titulo>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-3.5 text-stone-400" /><input className={`${inputCls} pl-9`} placeholder="Buscar por nome, código ou apelido" value={busca} onChange={(e) => setBusca(e.target.value)} /></div>
        <select className={`${inputCls} sm:w-56`} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Todas as categorias</option>{d.categorias.items.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
      </div>
      {lista.length === 0 ? (
        <Vazio titulo="Nenhum produto encontrado" texto="Cadastre seu primeiro produto com nome, preço e variações. Apelidos ajudam a busca local a encontrar nomes alternativos." acao={<Botao onClick={() => setEdit("novo")}>Cadastrar produto</Botao>} />
      ) : (
        <>
          <div className="space-y-3 lg:hidden">
            {lista.map((p) => (
              <div key={p.id} className={`rounded-2xl border border-stone-200 bg-white p-3 ${p.ativo ? "" : "opacity-60"}`}>
                <div className="flex gap-3">
                  <FotoProduto produto={p} />
                  <div className="min-w-0 flex-1"><p className="truncate font-medium">{p.nome}</p><p className="text-xs text-stone-500">{p.codigo} · {nomeCat(p.categoria_id)}</p><div className="mt-1 text-sm">{preco(p)}</div></div>
                  <div className="flex"><Olho p={p} /><button aria-label="Editar" onClick={() => setEdit(p)} className="flex h-11 w-11 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100"><Pencil size={18} /></button></div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">{total(p) === 0 ? <Selo cls="bg-red-100 text-red-700">Esgotado</Selo> : chips(p)}</div>
              </div>
            ))}
          </div>
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white lg:block">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-left text-xs text-stone-500"><tr><th className="p-3">Produto</th><th>Categoria</th><th>Preço</th><th>Estoque livre por tamanho</th><th className="w-28" /></tr></thead>
              <tbody className="divide-y divide-stone-100">
                {lista.map((p) => (
                  <tr key={p.id} className={p.ativo ? "" : "opacity-60"}>
                    <td className="p-3"><div className="flex items-center gap-3"><FotoProduto produto={p} className="h-11 w-11" /><div><p className="font-medium">{p.nome}</p><p className="text-xs text-stone-500">{p.codigo}</p></div></div></td>
                    <td>{nomeCat(p.categoria_id)}</td><td>{preco(p)}</td>
                    <td><div className="flex flex-wrap gap-1">{total(p) === 0 ? <Selo cls="bg-red-100 text-red-700">Esgotado</Selo> : chips(p)}</div></td>
                    <td><div className="flex"><Olho p={p} /><button aria-label="Editar" onClick={() => setEdit(p)} className="flex h-11 w-11 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100"><Pencil size={18} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="mt-4 text-xs text-stone-400">Importar planilha CSV e escrever descrição com I.A ainda não estão disponíveis nesta versão: cadastre à mão, um produto por vez.</p>
      {edit && <ProdutoForm d={d} produto={edit === "novo" ? undefined : edit} onFechar={() => setEdit(null)} />}
    </div>
  );
}
