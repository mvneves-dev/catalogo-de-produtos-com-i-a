import { useState } from "react";
import type { Dados } from "../lib/dados";
import type { Loja } from "../lib/tipos";
import { Aviso, Botao, Campo, Confirmar, Titulo, btn, inputCls } from "../components/Ui";
import { numero, waLink } from "../lib/util";
import { roteiroDoCatalogo } from "../lib/roteiro";

const TEXTOS: [keyof Loja, string][] = [
  ["nome", "Nome da loja"], ["endereco", "Endereço"], ["horario_texto", "Horário de atendimento"], ["tom", "Como a loja fala (tom)"],
  ["chave_pix", "Chave Pix"], ["nome_do_recebedor", "Nome do recebedor do Pix"], ["whatsapp_da_loja", "WhatsApp da loja (com 55 e DDD)"],
  ["numero_do_dono", "WhatsApp do dono, para avisos"], ["troca_e_devolucao", "Troca e devolução"], ["garantia", "Garantia"],
];

export default function Config({ d }: { d: Dados }) {
  const l = d.loja!;
  const [f, setF] = useState<Record<string, any>>({ ...l, prazo_reserva_horas: String(l.prazo_reserva_horas), pedido_minimo: String(l.pedido_minimo) });
  const [salvo, setSalvo] = useState(false);
  const [apagando, setApagando] = useState(false);
  const [statusRoteiro, setStatusRoteiro] = useState("");
  const temExemplo = [d.produtos, d.pedidos, d.categorias, d.clientes].some((c) => c.items.some((i: any) => i.exemplo));

  async function salvar() {
    const ok = await d.lojaCol.atualizar(l.id, { ...Object.fromEntries(TEXTOS.map(([k]) => [k, f[k]])), prazo_reserva_horas: numero(f.prazo_reserva_horas) || 2, pedido_minimo: numero(f.pedido_minimo) });
    if (ok) { setSalvo(true); setTimeout(() => setSalvo(false), 2500); }
  }

  async function copiarRoteiro() {
    setStatusRoteiro("");
    try {
      await navigator.clipboard.writeText(roteiroDoCatalogo(d));
      setStatusRoteiro("Roteiro copiado. Revise as informações antes de usar em outro serviço.");
    } catch {
      setStatusRoteiro("Não foi possível acessar a área de transferência. Verifique a permissão do navegador.");
    }
  }

  return (
    <div>
      <Titulo titulo="Configurações" sub="Dados da loja usados nos pedidos, mensagens preparadas e roteiro do catálogo." />
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 lg:col-span-2">
          <div className="grid gap-3 lg:grid-cols-2">
            {TEXTOS.map(([k, r]) => <Campo key={k} rotulo={r}><input className={inputCls} value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Campo>)}
            <Campo rotulo="Prazo da reserva do estoque (horas)"><input className={inputCls} inputMode="numeric" value={f.prazo_reserva_horas} onChange={(e) => setF({ ...f, prazo_reserva_horas: e.target.value })} /></Campo>
            <Campo rotulo="Pedido mínimo (R$)"><input className={inputCls} inputMode="decimal" value={f.pedido_minimo} onChange={(e) => setF({ ...f, pedido_minimo: e.target.value })} /></Campo>
          </div>
          <div className="flex items-center gap-3"><Botao onClick={salvar}>Salvar</Botao>{salvo && <span className="text-sm text-emerald-700">Salvo!</span>}</div>
        </section>
        <div className="space-y-4">
          <section className="rounded-2xl border border-stone-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold">Roteiro do catálogo</h2>
            <p className="mb-3 text-xs text-stone-500">Gera um retrato textual dos produtos, condições e respostas cadastradas. Não configura nem conecta um atendente.</p>
            <Botao tipo="sec" onClick={copiarRoteiro}>Copiar roteiro para revisar</Botao>
            {statusRoteiro && <p role="status" className="mt-2 text-xs text-stone-600">{statusRoteiro}</p>}
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold">Testar envio</h2>
            <a className={`${btn("sec")} w-full`} target="_blank" rel="noreferrer" href={waLink(l.numero_do_dono, `Teste do sistema de ${l.nome}: o aviso de pedido chegaria assim.`)}>Abrir WhatsApp do dono com mensagem de teste</a>
          </section>
          {temExemplo && (
            <section className="rounded-2xl border border-red-200 bg-white p-4">
              <h2 className="mb-2 text-sm font-semibold">Dados de exemplo</h2>
              <p className="mb-3 text-xs text-stone-500">Apaga só o que veio de exemplo (produtos, pedidos, conversas). O que você cadastrou fica.</p>
              <Botao tipo="perigo" className="w-full" onClick={() => setApagando(true)}>Apagar dados de exemplo</Botao>
            </section>
          )}
        </div>
      </div>
      <div className="mt-4"><Aviso>WhatsApp, Shopify e outros canais não são conectados por esta aplicação. Os dados ficam neste navegador; o roteiro é um retrato que precisa ser revisado e atualizado manualmente.</Aviso></div>
      {apagando && <Confirmar texto="Apagar todos os dados de exemplo? Não dá para desfazer." onNao={() => setApagando(false)} onSim={async () => { await d.apagarExemplos(); setApagando(false); }} />}
    </div>
  );
}
