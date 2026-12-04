import type { Dados } from "../lib/dados";
import Crud from "../components/Crud";
import { Selo } from "../components/Ui";
import { brl } from "../lib/util";

export const Categorias = ({ d }: { d: Dados }) => (
  <Crud
    titulo="Categorias" sub="Agrupam os produtos na vitrine e ajudam a revisar resultados da busca local."
    col={d.categorias} padrao={{ nome: "", ordem: d.categorias.items.length + 1 }} ordenar={(a, b) => a.ordem - b.ordem}
    vazio="Crie categorias como Calçados, Roupas ou Doces."
    campos={[{ k: "nome", rotulo: "Nome", obrigatorio: true }, { k: "ordem", rotulo: "Ordem de exibição", tipo: "numero" }]}
    colunas={[{ rotulo: "Nome", ver: (i) => i.nome }, { rotulo: "Ordem", ver: (i) => i.ordem }]}
  />
);

export const EntregaTela = ({ d }: { d: Dados }) => (
  <Crud
    titulo="Entrega e retirada" sub="Bairros atendidos e taxa de cada um. Use estes dados no roteiro e confirme as condições com a equipe."
    col={d.entrega} padrao={{ tipo: "entrega", bairro: "", taxa: 0, prazo_texto: "", ativo: true }}
    vazio="Cadastre os bairros que você atende e a taxa de cada um."
    campos={[
      { k: "tipo", rotulo: "Tipo", tipo: "select", opcoes: [["entrega", "Entrega"], ["retirada", "Retirada"]] },
      { k: "bairro", rotulo: "Bairro (ou nome do ponto de retirada)", obrigatorio: true },
      { k: "taxa", rotulo: "Taxa (R$)", tipo: "numero" }, { k: "prazo_texto", rotulo: "Prazo (ex.: 1 dia útil)" },
      { k: "ativo", rotulo: "Ativo", tipo: "bool" },
    ]}
    colunas={[
      { rotulo: "Bairro", ver: (i) => i.bairro }, { rotulo: "Tipo", ver: (i) => (i.tipo === "entrega" ? "Entrega" : "Retirada") },
      { rotulo: "Taxa", ver: (i) => (i.taxa ? brl(i.taxa) : "Grátis") }, { rotulo: "Prazo", ver: (i) => i.prazo_texto },
      { rotulo: "Situação", ver: (i) => (i.ativo ? <Selo cls="bg-emerald-100 text-emerald-800">Ativo</Selo> : <Selo cls="bg-stone-200 text-stone-600">Pausado</Selo>) },
    ]}
  />
);

export const Respostas = ({ d }: { d: Dados }) => (
  <Crud
    titulo="Respostas da loja" sub="Perguntas e respostas usadas no roteiro do catálogo e na simulação manual por IA."
    col={d.respostas} padrao={{ pergunta: "", resposta: "" }}
    vazio="Cadastre as dúvidas mais comuns dos seus clientes com a resposta certa."
    campos={[{ k: "pergunta", rotulo: "Pergunta", obrigatorio: true }, { k: "resposta", rotulo: "Resposta", tipo: "longo", obrigatorio: true }]}
    colunas={[{ rotulo: "Pergunta", ver: (i) => i.pergunta }, { rotulo: "Resposta", ver: (i) => i.resposta }]}
  />
);
