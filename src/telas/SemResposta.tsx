import { useState } from "react";
import type { Dados } from "../lib/dados";
import { Botao, Titulo, Vazio, btn, inputCls } from "../components/Ui";
import { waLink } from "../lib/util";

export default function SemResposta({ d }: { d: Dados }) {
  const [resp, setResp] = useState<Record<string, string>>({});
  const [nova, setNova] = useState("");
  const abertas = d.semResposta.items.filter((s) => s.status === "aberta");

  async function responder(id: string, pergunta: string) {
    const r = (resp[id] ?? "").trim();
    if (!r) return;
    await d.respostas.criar({ pergunta, resposta: r });
    await d.semResposta.atualizar(id, { status: "respondida" });
  }
  return (
    <div>
      <Titulo titulo="Sem resposta" sub="Registre manualmente perguntas recebidas e transforme respostas revisadas em referências da loja." />
      <div className="mb-4 flex gap-2">
        <input className={inputCls} placeholder="Registrar uma pergunta que você recebeu" value={nova} onChange={(e) => setNova(e.target.value)} />
        <Botao tipo="sec" disabled={!nova.trim()} onClick={async () => { await d.semResposta.criar({ telefone: "", pergunta: nova.trim(), status: "aberta" }); setNova(""); }}>Registrar</Botao>
      </div>
      {abertas.length === 0 ? <Vazio titulo="Tudo respondido" texto="Nenhuma pergunta local pendente." /> : (
        <div className="grid gap-3 lg:grid-cols-2">
          {abertas.map((s) => (
            <div key={s.id} className="space-y-2 rounded-2xl border border-stone-200 bg-white p-4">
              <p className="font-medium">"{s.pergunta}"</p>
              {s.telefone && <p className="text-xs text-stone-500">De {s.telefone}</p>}
              <textarea className={inputCls} rows={2} placeholder="Sua resposta" value={resp[s.id] ?? ""} onChange={(e) => setResp({ ...resp, [s.id]: e.target.value })} />
              <div className="flex flex-wrap gap-2">
                <Botao onClick={() => responder(s.id, s.pergunta)} disabled={!(resp[s.id] ?? "").trim()}>Salvar como resposta da loja</Botao>
                {s.telefone && (resp[s.id] ?? "").trim() && <a className={btn("sec")} target="_blank" rel="noreferrer" href={waLink(s.telefone, resp[s.id])}>Enviar ao cliente</a>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
