import { ShieldCheck } from "lucide-react";
import { Aviso, Titulo } from "../components/Ui";

const Bloco = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-stone-200 bg-white p-4">
    <h2 className="mb-2 font-semibold">{t}</h2><div className="space-y-2 text-sm text-stone-600">{children}</div>
  </section>
);

export default function Ajuda() {
  return (
    <div>
      <Titulo titulo="Ajuda" sub="Como o catálogo funciona e como cadastrar bem." />
      <div className="mb-4 rounded-2xl bg-emerald-900 p-5 text-white">
        <div className="mb-2 flex items-center gap-2 font-semibold"><ShieldCheck size={20} />A regra de ouro</div>
        <p className="text-sm text-emerald-50">Este é um painel local para organizar catálogo, estoque e pedidos. A equipe confirma preço e disponibilidade antes de fechar a venda. A busca é determinística; a simulação de resposta por IA é manual, opcional e usa um retrato do catálogo.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Bloco t="Como cadastrar bem">
          <p><b>Apelidos:</b> escreva os nomes que o cliente usa e os erros comuns ("sandália, sandalia, rasteirinha, sandalha"). É o que faz a busca achar o produto.</p>
          <p><b>Código curto:</b> como SAN-01. Na vitrine, o botão do WhatsApp manda o código e a venda segue sem confusão.</p>
          <p><b>Tamanhos e estoque:</b> cadastre cada tamanho ou cor com a quantidade real. O estoque livre é o estoque menos o que está reservado em pedidos aguardando pagamento.</p>
          <p><b>Fotos:</b> neste ambiente os produtos usam uma imagem ilustrativa. Em uma loja real, use fotos claras, com fundo limpo e luz natural.</p>
          <p><b>Respostas da loja:</b> troca, garantia, horário e pagamento. Elas entram no roteiro e na simulação manual de resposta por IA.</p>
        </Bloco>
        <Bloco t="O que funciona e o que é manual aqui">
          <p><b>Funciona localmente:</b> cadastro de produtos e categorias, estoque por variação, reservas vinculadas a pedidos, transições de status, resumo, vitrine, registros de conversa e busca tolerante a acentos e erros.</p>
          <p><b>Integração opcional:</b> configure um provedor compatível com OpenAI em Integrações / API (menu lateral ou Mais) para testar a conexão e simular uma resposta manual usando o roteiro atual.</p>
          <p><b>É feito à mão:</b> abrir links de WhatsApp, revisar e enviar mensagens, confirmar comprovantes de Pix, avisar clientes sobre mudanças de pedido e acompanhar reservas vencidas.</p>
          <p><b>Não está implementado:</b> recebimento ou envio automático de mensagens, conexão com Shopify, importação CSV, leitura de áudio/imagem e sincronização com servidor.</p>
        </Bloco>
        <Bloco t="Persistência e dados">
          <p>Os registros ficam no armazenamento local do navegador e são atualizados entre abas abertas da mesma aplicação. Não há backup remoto nem recuperação automática se os dados do navegador forem apagados.</p>
          <p>As credenciais de API configuradas no navegador ficam acessíveis a quem usar esse perfil. Não use chaves de produção em dispositivos compartilhados.</p>
        </Bloco>
        <Aviso>Dica: na tela Conversas, teste a busca local e, se configurou uma API, simule uma resposta. Os dados enviados à IA incluem a pergunta e um resumo do catálogo; não são enviados automaticamente a clientes.</Aviso>
      </div>
    </div>
  );
}
