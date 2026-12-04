import { useState, type ReactNode } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Colecao } from "../lib/useColecao";
import { Botao, Campo, Carregando, Confirmar, Modal, Titulo, Vazio, inputCls } from "./Ui";

export type CampoDef = { k: string; rotulo: string; tipo?: "texto" | "numero" | "longo" | "bool" | "select"; opcoes?: [string, string][]; obrigatorio?: boolean };
type Item = { id: string; [k: string]: any };

export default function Crud({ titulo, sub, col, campos, colunas, padrao, vazio, ordenar }: {
  titulo: string; sub: string; col: Colecao<any>; campos: CampoDef[];
  colunas: { rotulo: string; ver: (i: Item) => ReactNode }[]; padrao: Record<string, any>;
  vazio: string; ordenar?: (a: Item, b: Item) => number;
}) {
  const [edit, setEdit] = useState<Item | "novo" | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [erro, setErro] = useState("");
  const [apagar, setApagar] = useState<Item | null>(null);
  const lista = ordenar ? [...col.items].sort(ordenar) : col.items;

  function abrir(i: Item | "novo") { setForm(i === "novo" ? { ...padrao } : { ...i }); setErro(""); setEdit(i); }
  async function salvar() {
    for (const c of campos) if (c.obrigatorio && !String(form[c.k] ?? "").trim()) return setErro(`Preencha: ${c.rotulo}.`);
    const dados: Record<string, any> = {};
    for (const c of campos) dados[c.k] = c.tipo === "numero" ? Number(String(form[c.k]).replace(",", ".")) || 0 : form[c.k];
    const ok = edit === "novo" ? await col.criar(dados) : await col.atualizar((edit as Item).id, dados);
    if (ok) setEdit(null);
  }

  return (
    <div>
      <Titulo titulo={titulo} sub={sub}><Botao onClick={() => abrir("novo")}><Plus size={18} />Adicionar</Botao></Titulo>
      {col.carregando ? <Carregando /> : lista.length === 0 ? <Vazio titulo="Nada cadastrado ainda" texto={vazio} acao={<Botao onClick={() => abrir("novo")}>Adicionar</Botao>} /> : (
        <>
          <div className="space-y-3 lg:hidden">
            {lista.map((i) => (
              <div key={i.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="font-medium">{colunas[0].ver(i)}</p>
                {colunas.slice(1).map((c) => <p key={c.rotulo} className="mt-1 text-sm text-stone-600"><span className="text-stone-400">{c.rotulo}: </span>{c.ver(i)}</p>)}
                <div className="mt-2 flex gap-2"><Botao tipo="sec" onClick={() => abrir(i)}><Pencil size={16} />Editar</Botao><Botao tipo="fantasma" className="text-red-600" onClick={() => setApagar(i)}><Trash2 size={16} />Apagar</Botao></div>
              </div>
            ))}
          </div>
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white lg:block">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-left text-xs text-stone-500"><tr>{colunas.map((c) => <th key={c.rotulo} className="p-3">{c.rotulo}</th>)}<th className="w-24" /></tr></thead>
              <tbody className="divide-y divide-stone-100">
                {lista.map((i) => (
                  <tr key={i.id}>{colunas.map((c) => <td key={c.rotulo} className="p-3 align-top">{c.ver(i)}</td>)}
                    <td><div className="flex"><button aria-label="Editar" onClick={() => abrir(i)} className="flex h-11 w-11 items-center justify-center text-stone-500"><Pencil size={16} /></button><button aria-label="Apagar" onClick={() => setApagar(i)} className="flex h-11 w-11 items-center justify-center text-stone-500"><Trash2 size={16} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {edit && (
        <Modal titulo={edit === "novo" ? "Adicionar" : "Editar"} onFechar={() => setEdit(null)}>
          <div className="space-y-3">
            {campos.map((c) => (
              <Campo key={c.k} rotulo={c.rotulo}>
                {c.tipo === "longo" ? <textarea className={inputCls} rows={3} value={form[c.k] ?? ""} onChange={(e) => setForm({ ...form, [c.k]: e.target.value })} />
                  : c.tipo === "bool" ? <span className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={!!form[c.k]} onChange={(e) => setForm({ ...form, [c.k]: e.target.checked })} />Sim</span>
                  : c.tipo === "select" ? <select className={inputCls} value={form[c.k]} onChange={(e) => setForm({ ...form, [c.k]: e.target.value })}>{c.opcoes!.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
                  : <input className={inputCls} inputMode={c.tipo === "numero" ? "decimal" : undefined} value={form[c.k] ?? ""} onChange={(e) => setForm({ ...form, [c.k]: e.target.value })} />}
              </Campo>
            ))}
            {erro && <p className="text-sm text-red-600">{erro}</p>}
            <div className="flex justify-end gap-2"><Botao tipo="sec" onClick={() => setEdit(null)}>Voltar</Botao><Botao onClick={salvar}>Salvar</Botao></div>
          </div>
        </Modal>
      )}
      {apagar && <Confirmar texto="Apagar este item? Não dá para desfazer." onNao={() => setApagar(null)} onSim={async () => { await col.remover(apagar.id); setApagar(null); }} />}
    </div>
  );
}
