import { useRef, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { Dados } from "../lib/dados";
import type { Produto } from "../lib/tipos";
import { Botao, Campo, Confirmar, ICONES, Modal, NOMES_COR, FotoProduto, inputCls } from "../components/Ui";
import { numero } from "../lib/util";

type V = { id?: string; nome: string; estoque: number; reservado: number };

export default function ProdutoForm({ d, produto, onFechar }: { d: Dados; produto?: Produto; onFechar: () => void }) {
  const p = produto;
  const [f, setF] = useState({
    nome: p?.nome ?? "", codigo: p?.codigo ?? "", categoria_id: p?.categoria_id ?? d.categorias.items[0]?.id ?? "",
    descricao: p?.descricao ?? "", apelidos: p?.apelidos ?? "", preco: p ? String(p.preco).replace(".", ",") : "",
    promo: p?.preco_promocional ? String(p.preco_promocional).replace(".", ",") : "", ate: p?.promocao_ate ?? "",
    ativo: p?.ativo ?? true, cor: p?.cor ?? "rose", icone: p?.icone ?? "pacote", combina: p?.combina_com ?? [],
  });
  const [vars, setVars] = useState<V[]>(p ? d.variacoes.items.filter((v) => v.produto_id === p.id).map((v) => ({ id: v.id, nome: v.nome, estoque: v.estoque, reservado: v.reservado })) : []);
  const produtoId = useRef(p?.id);
  const [novaVar, setNovaVar] = useState("");
  const [erro, setErro] = useState("");
  const [apagando, setApagando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const set = (k: string, v: unknown) => setF((x) => ({ ...x, [k]: v }));

  async function salvar() {
    if (salvando) return;
    setErro("");
    if (!f.nome.trim()) return setErro("Dê um nome ao produto.");
    if (numero(f.preco) <= 0) return setErro("Informe o preço.");
    if (!f.codigo.trim()) return setErro("Informe um código curto, como SAN-01.");
    if (d.produtos.items.some((x) => x.id !== produtoId.current && x.codigo.toUpperCase() === f.codigo.trim().toUpperCase())) return setErro("Já existe um produto com esse código.");
    if (f.promo && numero(f.promo) >= numero(f.preco)) return setErro("O preço promocional precisa ser menor que o preço normal.");
    if (f.promo && !f.ate) return setErro("Informe até quando vale a promoção.");
    if (vars.some(v => v.estoque < v.reservado)) return setErro("O estoque não pode ser menor que a quantidade reservada em pedidos.");
    setSalvando(true);
    const dados = {
      nome: f.nome.trim(), codigo: f.codigo.trim().toUpperCase(), categoria_id: f.categoria_id, descricao: f.descricao, apelidos: f.apelidos,
      preco: numero(f.preco), preco_promocional: f.promo ? numero(f.promo) : 0, promocao_ate: f.promo ? f.ate : "",
      ativo: f.ativo, combina_com: f.combina, cor: f.cor, icone: f.icone, exemplo: false,
    };
    try {
      const salvo = produtoId.current ? await d.produtos.atualizar(produtoId.current, dados) : await d.produtos.criar(dados);
      if (!salvo) throw new Error("produto não salvo");
      produtoId.current = salvo.id;
      const antigos = d.variacoes.items.filter((v) => v.produto_id === salvo.id);
      for (const a of antigos) if (!vars.some((v) => v.id === a.id)) {
        if (a.reservado > 0) throw new Error("variação reservada");
        await d.variacoes.col.remover(a.id);
      }
      for (const v of vars) {
        if (v.id) await d.variacoes.col.atualizar(v.id, { nome: v.nome, estoque: v.estoque, exemplo: false });
        else {
          const criada = await d.variacoes.col.criar({ produto_id: salvo.id, nome: v.nome, estoque: v.estoque, reservado: 0 });
          setVars(atual => atual.map(x => x === v ? { ...x, id: criada.id } : x));
        }
      }
      await d.recarregarTudo();
      onFechar();
    } catch {
      setErro("Não foi possível concluir o cadastro. Parte dos dados pode ter sido salva. Seus ajustes continuam aqui; tente novamente para concluir.");
    } finally { setSalvando(false); }
  }
  async function apagar() {
    if (!p) return;
    if (d.variacoes.items.some(v => v.produto_id === p.id && v.reservado > 0)) { setErro("Este produto tem unidades reservadas. Resolva os pedidos antes de apagar."); setApagando(false); return; }
    for (const v of d.variacoes.items.filter((x) => x.produto_id === p.id)) await d.variacoes.col.remover(v.id);
    await d.produtos.remover(p.id);
    await d.variacoes.recarregar();
    onFechar();
  }
  const ajustar = (i: number, delta: number) => setVars(vars.map((v, j) => (j === i ? { ...v, estoque: Math.max(v.reservado, v.estoque + delta) } : v)));
  const outros = d.produtos.items.filter((x) => x.id !== p?.id);

  return (
    <Modal titulo={p ? "Editar produto" : "Novo produto"} onFechar={onFechar} largo>
      <fieldset disabled={salvando} className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <Campo rotulo="Nome"><input className={inputCls} value={f.nome} onChange={(e) => set("nome", e.target.value)} /></Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Código curto"><input className={inputCls} value={f.codigo} onChange={(e) => set("codigo", e.target.value)} placeholder="SAN-01" /></Campo>
            <Campo rotulo="Categoria"><select className={inputCls} value={f.categoria_id} onChange={(e) => set("categoria_id", e.target.value)}>{d.categorias.items.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></Campo>
          </div>
          <Campo rotulo="Descrição"><textarea className={inputCls} rows={2} value={f.descricao} onChange={(e) => set("descricao", e.target.value)} /></Campo>
          <Campo rotulo="Apelidos e erros comuns de escrita"><input className={inputCls} value={f.apelidos} onChange={(e) => set("apelidos", e.target.value)} placeholder="sandalia, rasteirinha, sandalha" /></Campo>
          <div className="grid grid-cols-3 gap-3">
            <Campo rotulo="Preço (R$)"><input className={inputCls} inputMode="decimal" value={f.preco} onChange={(e) => set("preco", e.target.value)} /></Campo>
            <Campo rotulo="Promoção (R$)"><input className={inputCls} inputMode="decimal" value={f.promo} onChange={(e) => set("promo", e.target.value)} /></Campo>
            <Campo rotulo="Vale até"><input type="date" className={inputCls} value={f.ate} onChange={(e) => set("ate", e.target.value)} /></Campo>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <FotoProduto produto={{ cor: f.cor, icone: f.icone }} />
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap gap-1">{NOMES_COR.map((c) => <button key={c} aria-label={c} onClick={() => set("cor", c)} className={`h-8 w-8 rounded-full border-2 ${f.cor === c ? "border-stone-900" : "border-transparent"}`}><FotoProduto produto={{ cor: c, icone: "pacote" }} className="h-full w-full rounded-full" /></button>)}</div>
              <select className={inputCls} value={f.icone} onChange={(e) => set("icone", e.target.value)}>{Object.entries(ICONES).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}</select>
            </div>
          </div>
          <p className="text-xs text-stone-400">Foto ilustrativa: neste ambiente não é possível enviar fotos reais.</p>
          <div>
            <p className="mb-1 text-xs font-medium text-stone-600">Tamanhos e estoque</p>
            <div className="space-y-2">
              {vars.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-16 truncate text-sm font-medium">{v.nome}</span>
                  <button aria-label="Menos" onClick={() => ajustar(i, -1)} className="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-300"><Minus size={16} /></button>
                  <input className={`${inputCls} w-16 text-center`} inputMode="numeric" value={v.estoque} onChange={(e) => setVars(vars.map((x, j) => (j === i ? { ...x, estoque: Math.max(x.reservado, Math.floor(numero(e.target.value))) } : x)))} />
                  <button aria-label="Mais" onClick={() => ajustar(i, 1)} className="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-300"><Plus size={16} /></button>
                  {v.reservado > 0 && <span className="text-xs text-amber-700">{v.reservado} reservado</span>}
                  <button aria-label="Remover tamanho" disabled={v.reservado > 0} title={v.reservado > 0 ? "Há unidades reservadas em pedidos" : "Remover tamanho"} onClick={() => setVars(vars.filter((_, j) => j !== i))} className="ml-auto flex h-11 w-11 items-center justify-center text-stone-400"><Trash2 size={16} /></button>
                </div>
              ))}
              <div className="flex gap-2">
                <input className={inputCls} placeholder="Novo tamanho ou cor (ex.: 38, M, Preto)" value={novaVar} onChange={(e) => setNovaVar(e.target.value)} />
                <Botao tipo="sec" onClick={() => { if (novaVar.trim() && !vars.some((v) => v.nome === novaVar.trim())) { setVars([...vars, { nome: novaVar.trim(), estoque: 0, reservado: 0 }]); setNovaVar(""); } }}>Adicionar</Botao>
              </div>
            </div>
          </div>
          {outros.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-medium text-stone-600">Combina com (referência para a equipe)</p>
              <div className="flex flex-wrap gap-1">{outros.map((o) => { const on = f.combina.includes(o.id); return <button key={o.id} onClick={() => set("combina", on ? f.combina.filter((x) => x !== o.id) : [...f.combina, o.id])} className={`min-h-11 rounded-full px-3 text-xs ${on ? "bg-emerald-700 text-white" : "bg-stone-100 text-stone-700"}`}>{o.nome}</button>; })}</div>
            </div>
          )}
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={f.ativo} onChange={(e) => set("ativo", e.target.checked)} />Ativo (aparece na vitrine, na busca e no roteiro do catálogo)</label>
        </div>
      </fieldset>
      {erro && <p role="alert" className="mt-3 text-sm text-red-600">{erro}</p>}
      <div className="mt-5 flex flex-wrap justify-between gap-2">
        {p ? <Botao tipo="fantasma" className="text-red-600" onClick={() => setApagando(true)}>Apagar produto</Botao> : <span />}
        <div className="flex gap-2"><Botao tipo="sec" onClick={onFechar}>Voltar</Botao><Botao onClick={salvar} disabled={salvando}>{salvando ? "Salvando..." : "Salvar"}</Botao></div>
      </div>
      {apagando && <Confirmar texto="Apagar este produto e os tamanhos dele? Pedidos antigos continuam, mas sem o nome do produto." onNao={() => setApagando(false)} onSim={apagar} />}
    </Modal>
  );
}
