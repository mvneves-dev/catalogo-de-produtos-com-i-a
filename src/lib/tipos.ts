export type Base = { id: string; criado_em: string; atualizado_em: string };

export type Loja = Base & {
  nome: string; endereco: string; horario_texto: string; tom: string;
  chave_pix: string; nome_do_recebedor: string; prazo_reserva_horas: number;
  pedido_minimo: number; troca_e_devolucao: string; garantia: string;
  whatsapp_da_loja: string; numero_do_dono: string; ia_ligada: boolean; exemplo?: boolean;
};
export type Categoria = Base & { nome: string; ordem: number; exemplo?: boolean };
export type Produto = Base & {
  codigo: string; nome: string; categoria_id: string; descricao: string; apelidos: string;
  preco: number; preco_promocional?: number; promocao_ate?: string; ativo: boolean;
  combina_com: string[]; cor: string; icone: string; exemplo?: boolean;
};
export type Variacao = Base & { produto_id: string; nome: string; estoque: number; reservado: number; movimentos_pedido?: string[]; exemplo?: boolean };
export type Entrega = Base & { tipo: "entrega" | "retirada"; bairro: string; taxa: number; prazo_texto: string; ativo: boolean; exemplo?: boolean };
export type Resposta = Base & { pergunta: string; resposta: string; exemplo?: boolean };
export type Cliente = Base & { nome: string; telefone: string; endereco: string; bairro: string; saiu: boolean; exemplo?: boolean };

export type Status =
  | "aguardando_pagamento" | "pago" | "separando" | "enviado"
  | "pronto_para_retirada" | "entregue" | "cancelado";

export type Pedido = Base & {
  numero: number; cliente_id: string; status: Status; tipo_entrega: "entrega" | "retirada";
  endereco: string; taxa_entrega: number; subtotal: number; total: number;
  forma_pagamento: "pix" | "link" | "na_entrega"; link_pagamento?: string; pago_em?: string;
  reservado_ate?: string; observacao: string; origem: "whatsapp" | "vitrine" | "painel";
  data: string; comprovante_recebido?: boolean; exemplo?: boolean;
  rascunho_chave?: string; cadastro_pendente?: boolean;
  plano_inicial?: { variacao_id: string; produto_id: string; quantidade: number; preco_unitario: number }[];
  estoque_operacao?: { chave: string; destino: Status; pago_em?: string; ajustes: { variacao_id: string; estoque: number; reservado: number }[] } | null;
};
export type ItemPedido = Base & {
  pedido_id: string; produto_id: string; variacao_id: string; quantidade: number; preco_unitario: number; exemplo?: boolean;
};
export type Conversa = Base & {
  telefone: string; nome: string; carrinho: { variacao_id: string; quantidade: number }[];
  etapa: string; humano_ate: string; sugestao_feita: boolean; ultima_mensagem_em: string; exemplo?: boolean;
};
export type Mensagem = Base & { telefone: string; direcao: "entrada" | "saida"; tipo: "texto" | "imagem" | "audio"; texto: string; exemplo?: boolean };
export type SemResposta = Base & { telefone: string; pergunta: string; status: "aberta" | "respondida"; exemplo?: boolean };
