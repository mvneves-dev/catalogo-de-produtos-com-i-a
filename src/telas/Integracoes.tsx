import { useEffect, useState } from "react";
import { ia, lerConfiguracaoApi, salvarConfiguracaoApi, type ConfiguracaoApi } from "../nucleo";
import { Aviso, Botao, Campo, Titulo, inputCls } from "../components/Ui";

const PADRAO: ConfiguracaoApi = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
};

function mensagemErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : "Não foi possível concluir a operação.";
}

export default function Integracoes() {
  const [config, setConfig] = useState(PADRAO);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [testando, setTestando] = useState(false);

  useEffect(() => {
    try {
      setConfig(lerConfiguracaoApi());
    } catch (falha) {
      setErro(mensagemErro(falha));
    }
  }, []);

  function salvar() {
    setErro("");
    setSucesso("");
    try {
      salvarConfiguracaoApi(config);
      setConfig(lerConfiguracaoApi());
      setSucesso("Configuração salva neste navegador.");
    } catch (falha) {
      setErro(mensagemErro(falha));
    }
  }

  async function testar() {
    setTestando(true);
    setErro("");
    setSucesso("");
    try {
      salvarConfiguracaoApi(config);
      const resposta = await ia.perguntar(
        "Responda apenas: Conexão estabelecida.",
        { systemPrompt: "Esta é uma verificação de conexão. Siga literalmente a instrução do usuário." },
      );
      setSucesso(`A API respondeu: ${resposta}`);
    } catch (falha) {
      setErro(mensagemErro(falha));
    } finally {
      setTestando(false);
    }
  }

  return (
    <div>
      <Titulo titulo="Integrações / API" sub="Configure um provedor compatível com a API de chat da OpenAI. A chamada é usada apenas nos testes manuais desta aplicação." />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4">
          <Campo rotulo="Chave de API">
            <input
              className={inputCls}
              type="password"
              autoComplete="new-password"
              spellCheck={false}
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder="sk-..."
            />
          </Campo>
          <Campo rotulo="URL Base">
            <input className={inputCls} type="url" value={config.baseUrl} onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })} placeholder="https://api.openai.com/v1" />
          </Campo>
          <Campo rotulo="Modelo">
            <input className={inputCls} value={config.model} onChange={(e) => setConfig({ ...config, model: e.target.value })} placeholder="gpt-4o-mini" />
          </Campo>
          <div className="flex flex-wrap gap-2">
            <Botao onClick={salvar}>Salvar configuração</Botao>
            <Botao tipo="sec" onClick={testar} disabled={testando}>{testando ? "Testando..." : "Testar conexão"}</Botao>
          </div>
          {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
          {sucesso && <p role="status" className="text-sm text-emerald-700">{sucesso}</p>}
        </section>
        <div className="space-y-4">
          <Aviso>Uma chave configurada no navegador fica acessível a quem usar este perfil do navegador. Não use credenciais de produção em computadores compartilhados.</Aviso>
          <section className="rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-600">
            <h2 className="mb-2 font-semibold text-stone-900">Provedores</h2>
            <p>Use uma URL e um modelo compatíveis com o endpoint <code>/v1/chat/completions</code>. OpenAI, Groq, OpenRouter e servidores locais como Ollama podem ser configurados aqui.</p>
            <p className="mt-2">Para um servidor local sem chave, use uma URL com host <code>localhost</code> ou <code>127.0.0.1</code>. O servidor ainda precisa permitir conexões do navegador.</p>
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-600">
            <h2 className="mb-2 font-semibold text-stone-900">Limites deste projeto</h2>
            <p>A API é chamada somente quando você testa a conexão ou simula uma resposta na tela Conversas. Não há recebimento automático de mensagens, integração com WhatsApp/Shopify nem sincronização com serviços externos.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
