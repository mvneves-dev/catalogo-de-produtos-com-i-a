import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import type { Dados } from "../lib/dados";
import { Botao, Campo, Modal, inputCls } from "../components/Ui";
import { brl, comDDI, estoqueLivre, numero, precoVigente, soDigitos } from "../lib/util";
import { criarPedidoRetomavel } from "../lib/criarPedido";

type Linha = { variacao_id: string; quantidade: number };

export default function NovoPedido({ d, onFechar }: { d: Dados; onFechar: () => void }) {
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [tipo, setTipo] = useState<"entrega" | "retirada">("retirada");
  const [bairroId, setBairroId] = useState("");
  const [endereco, setEndereco] = useState("");
  const [forma, setForma] = useState<"pix" | "link" | "na_entrega">("pix");
  const [obs, setObs] = useState("");
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [prod, setProd] = useState("");
  const [vari, setVari] = useState("");
  const [qtd, setQtd] = useState("1");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const chave = useRef(`painel-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const [iniciado, setIniciado] = useState(false);

  const ativos = d.produtos.items.filter((p) => p.ativo).sort((a, b) => a.nome.localeCompare(b.nome));
  const vars = d.variacoes.items.filter((v) => v.produto_id === prod && estoqueLivre(v) > 0);
  const bairros = d.entrega.items.filter((e) => e.ativo && e.tipo === "entrega");
  const taxa = tipo === "entrega" ? bairros.find((b) => b.id === bairroId)?.taxa ?? 0 : 0;
  const det = linhas.map((l) => {
    const v = d.variacoes.items.find((x) => x.id === l.variacao_id)!;
    const p = d.produtos.items.find((x) => x.id === v.produto_id)!;
    return { ...l, v, p, preco: precoVigente(p).valor };
  });
  const subtotal = det.reduce((s, l) => s + l.preco * l.quantidade, 0);
  const minimo = d.loja?.pedido_minimo ?? 0;

  function adicionar() {
    const v = d.variacoes.items.find((x) => x.id === vari);
    const q = Math.floor(numero(qtd));
    if (!v || q < 1) return;
    const ja = linhas.find((l) => l.variacao_id === vari)?.quantidade ?? 0;
    if (ja + q > estoqueLivre(v)) { setErro(`Só há ${estoqueLivre(v)} em estoque desse tamanho.`); return; }
    setErro("");
    setLinhas(ja ? linhas.map((l) => (l.variacao_id === vari ? { ...l, quantidade: ja + q } : l)) : [...linhas, { variacao_id: vari, quantidade: q }]);
    setVari(""); setQtd("1");
  }

  async function salvar() {
    if (!nome.trim()) return setErro("Informe o nome do cliente.");
    if (!/^55\d{10,11}$/.test(comDDI(tel))) return setErro("Informe o WhatsApp com DDD.");
    if (!linhas.length) return setErro("Adicione pelo menos um item.");
    if (tipo === "entrega" && (!bairroId || !endereco.trim())) return setErro("Escolha o bairro e informe o endereço.");
    if (subtotal < minimo) return setErro(`Pedido mínimo é ${brl(minimo)}. Faltam ${brl(minimo - subtotal)}.`);
    setSalvando(true);
    setIniciado(true); setErro("");
    try {
      await criarPedidoRetomavel(d, { chave: chave.current, nome, telefone: comDDI(tel), tipo_entrega: tipo, endereco: tipo === "entrega" ? endereco : "Retirada na loja", taxa_entrega: taxa, forma_pagamento: forma, observacao: obs, linhas });
      onFechar();
    } catch (e) {
      setErro(`${e instanceof Error ? e.message : "Não foi possível salvar o pedido."} Tente concluir novamente: os itens já salvos não serão duplicados. Se sair, retome pelo pedido na lista.`);
      try { setIniciado((await d.pedidos.col.listar()).some((p: any) => p.rascunho_chave === chave.current)); } catch { /* mantém a tentativa protegida até reler a base */ }
      await d.recarregarTudo(); setSalvando(false);
    }
  }

  return (
    <Modal titulo="Novo pedido" onFechar={onFechar} largo>
      <fieldset disabled={salvando || iniciado} className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Campo rotulo="Nome do cliente"><input className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} /></Campo>
          <Campo rotulo="WhatsApp com DDD"><input className={inputCls} inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} placeholder="11 98765-4321" /></Campo>
          <Campo rotulo="Entrega ou retirada">
            <select className={inputCls} value={tipo} onChange={(e) => setTipo(e.target.value as "entrega" | "retirada")}><option value="retirada">Retirada na loja</option><option value="entrega">Entrega</option></select>
          </Campo>
          {tipo === "entrega" && (
            <>
              <Campo rotulo="Bairro"><select className={inputCls} value={bairroId} onChange={(e) => setBairroId(e.target.value)}><option value="">Escolha</option>{bairros.map((b) => <option key={b.id} value={b.id}>{b.bairro} ({brl(b.taxa)})</option>)}</select></Campo>
              <Campo rotulo="Endereço"><input className={inputCls} value={endereco} onChange={(e) => setEndereco(e.target.value)} /></Campo>
            </>
          )}
          <Campo rotulo="Pagamento"><select className={inputCls} value={forma} onChange={(e) => setForma(e.target.value as typeof forma)}><option value="pix">Pix</option><option value="link">Link de pagamento</option><option value="na_entrega">Na entrega</option></select></Campo>
          <Campo rotulo="Observação"><input className={inputCls} value={obs} onChange={(e) => setObs(e.target.value)} /></Campo>
        </div>
        <div className="space-y-3">
          <div className="space-y-2 rounded-xl bg-stone-50 p-3">
            <select className={inputCls} value={prod} onChange={(e) => { setProd(e.target.value); setVari(""); }}><option value="">Escolha o produto</option>{ativos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}</select>
            <div className="flex gap-2">
              <select className={inputCls} value={vari} onChange={(e) => setVari(e.target.value)}><option value="">Tamanho</option>{vars.map((v) => <option key={v.id} value={v.id}>{v.nome} ({estoqueLivre(v)})</option>)}</select>
              <input className={`${inputCls} w-20`} inputMode="numeric" value={qtd} onChange={(e) => setQtd(e.target.value)} />
            </div>
            <Botao tipo="sec" className="w-full" onClick={adicionar} disabled={!vari}>Adicionar item</Botao>
          </div>
          {det.length === 0 ? <p className="text-sm text-stone-500">Nenhum item ainda.</p> : det.map((l) => (
            <div key={l.variacao_id} className="flex items-center justify-between gap-2 text-sm">
              <span className="min-w-0 flex-1">{l.quantidade}x {l.p.nome} ({l.v.nome})</span><span>{brl(l.preco * l.quantidade)}</span>
              <button aria-label="Remover" className="flex h-11 w-11 items-center justify-center text-stone-400" onClick={() => setLinhas(linhas.filter((x) => x.variacao_id !== l.variacao_id))}><Trash2 size={16} /></button>
            </div>
          ))}
          <div className="space-y-1 border-t border-stone-200 pt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
            <div className="flex justify-between"><span>Entrega</span><span>{brl(taxa)}</span></div>
            <div className="flex justify-between text-base font-semibold"><span>Total</span><span>{brl(subtotal + taxa)}</span></div>
          </div>
        </div>
      </fieldset>
      {erro && <p className="mt-3 text-sm text-red-600">{erro}</p>}
      <div className="mt-4 flex justify-end gap-2"><Botao tipo="sec" onClick={onFechar}>Voltar</Botao><Botao onClick={salvar} disabled={salvando}>{salvando ? "Salvando..." : "Criar pedido"}</Botao></div>
    </Modal>
  );
}
