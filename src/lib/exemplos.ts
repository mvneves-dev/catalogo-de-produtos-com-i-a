import { db } from "../nucleo";
import { addDays, addHours, subDays } from "date-fns";

const c = (n: string) => db.colecao<any>(n);
const ex = { exemplo: true };

type Spec = [string, string, number, string, string, number, number, string, string, [string, number][]];
const PRODUTOS: Spec[] = [
  ["SAN-01", "Sandália Rasteira Bella", 0, "Sandália rasteira confortável, tiras macias.", "sandalia, rasteirinha, chinelo, sandalha", 129.9, 0, "rose", "calcado", [["35", 3], ["36", 5], ["37", 4], ["38", 2], ["39", 1]]],
  ["TEN-01", "Tênis Casual Branco", 0, "Tênis branco para o dia a dia.", "tenis, tênis branco, sapatenis", 189.9, 159.9, "sky", "calcado", [["36", 2], ["37", 3], ["38", 3], ["39", 2], ["40", 1]]],
  ["BOT-01", "Bota Cano Curto Preta", 0, "Bota de cano curto, salto médio.", "bota, botinha, coturno", 249.9, 0, "stone", "calcado", [["36", 0], ["37", 0], ["38", 0]]],
  ["CAM-01", "Camiseta Básica Algodão", 1, "Camiseta 100% algodão, várias cores.", "camisa, camiseta, blusa, tshirt", 59.9, 0, "amber", "roupa", [["P", 8], ["M", 10], ["G", 6], ["GG", 3]]],
  ["VES-01", "Vestido Floral Midi", 1, "Vestido midi estampado, tecido leve.", "vestido, vestidinho, floral", 139.9, 0, "violet", "roupa", [["P", 2], ["M", 3], ["G", 2]]],
  ["CAL-01", "Calça Jeans Skinny", 1, "Calça jeans com elastano.", "calca, jeans, skinny", 169.9, 0, "sky", "roupa", [["36", 2], ["38", 4], ["40", 3], ["42", 1]]],
  ["BOL-01", "Bolsa Tiracolo Caramelo", 2, "Bolsa média com alça regulável.", "bolsa, bolsinha, tiracolo", 119.9, 0, "amber", "acessorio", [["Único", 6]]],
  ["CIN-01", "Cinto Couro Clássico", 2, "Cinto de couro legítimo.", "cinto, cinta, couro", 79.9, 0, "stone", "acessorio", [["M", 5], ["G", 4]]],
];

export async function semear() {
  const agora = new Date();
  await c("loja").criar({
    nome: "Loja Exemplo", endereco: "Rua das Palmeiras, 120 - Centro", horario_texto: "Seg a Sex 9h às 18h, Sáb 9h às 13h",
    tom: "Simpático e direto, sem exagero de emojis", chave_pix: "loja@exemplo.com.br", nome_do_recebedor: "Loja Exemplo LTDA",
    prazo_reserva_horas: 2, pedido_minimo: 50, troca_e_devolucao: "Troca em até 7 dias com a etiqueta.",
    garantia: "30 dias contra defeito de fabricação.", whatsapp_da_loja: "5511999990000", numero_do_dono: "5511988887777",
    ia_ligada: false, ...ex,
  });
  const cats = await Promise.all(["Calçados", "Roupas", "Acessórios"].map((nome, i) => c("categorias").criar({ nome, ordem: i + 1, ...ex })));
  const reservas = new Set(["SAN-01|37", "BOL-01|Único"]);
  const vmap: Record<string, any> = {};
  const pmap: Record<string, any> = {};
  await Promise.all(PRODUTOS.map(async ([codigo, nome, ci, descricao, apelidos, preco, promo, cor, icone, vars]) => {
    const p = await c("produtos").criar({
      codigo, nome, categoria_id: cats[ci].id, descricao, apelidos, preco, preco_promocional: promo,
      promocao_ate: promo ? addDays(agora, 7).toISOString().slice(0, 10) : "", ativo: true, combina_com: [], cor, icone, ...ex,
    });
    pmap[codigo] = p;
    await Promise.all(vars.map(async ([vn, est]) => {
      vmap[`${codigo}|${vn}`] = await c("variacoes").criar({ produto_id: p.id, nome: vn, estoque: est, reservado: reservas.has(`${codigo}|${vn}`) ? 1 : 0, ...ex });
    }));
  }));
  await c("produtos").atualizar(pmap["SAN-01"].id, { combina_com: [pmap["BOL-01"].id] });
  await c("produtos").atualizar(pmap["TEN-01"].id, { combina_com: [pmap["CAM-01"].id] });

  await Promise.all([
    c("entrega").criar({ tipo: "entrega", bairro: "Centro", taxa: 8, prazo_texto: "Mesmo dia", ativo: true, ...ex }),
    c("entrega").criar({ tipo: "entrega", bairro: "Jardim das Flores", taxa: 12, prazo_texto: "1 dia útil", ativo: true, ...ex }),
    c("entrega").criar({ tipo: "retirada", bairro: "Na loja", taxa: 0, prazo_texto: "Pronto em 1 hora", ativo: true, ...ex }),
    ...[
      ["Como funciona a troca?", "Trocamos em até 7 dias, com a etiqueta e sem uso."],
      ["Tem garantia?", "Sim, 30 dias contra defeito de fabricação."],
      ["Qual o horário de funcionamento?", "Seg a Sex 9h às 18h, Sáb 9h às 13h."],
      ["Quais as formas de pagamento?", "Pix, link de pagamento ou na entrega."],
      ["Qual o prazo de entrega?", "No Centro é no mesmo dia. No Jardim das Flores, 1 dia útil."],
    ].map(([pergunta, resposta]) => c("respostas").criar({ pergunta, resposta, ...ex })),
  ]);

  const cl = await Promise.all([
    ["Ana Souza", "5511987654321", "Rua das Palmeiras, 120 - Centro", "Centro"],
    ["Carlos Lima", "5511976543210", "", ""],
    ["Marina Rocha", "5511965432109", "Av. Primavera, 45 - Jardim das Flores", "Jardim das Flores"],
  ].map(([nome, telefone, endereco, bairro]) => c("clientes").criar({ nome, telefone, endereco, bairro, saiu: false, ...ex })));

  const pedidos: [number, number, string, "entrega" | "retirada", number, [string, string, number, number][], Date][] = [
    [101, 0, "aguardando_pagamento", "entrega", 8, [["SAN-01", "37", 1, 129.9], ["BOL-01", "Único", 1, 119.9]], agora],
    [102, 1, "pago", "retirada", 0, [["TEN-01", "38", 1, 159.9], ["CAM-01", "M", 2, 59.9]], subDays(agora, 1)],
    [103, 2, "enviado", "entrega", 12, [["VES-01", "M", 1, 139.9]], subDays(agora, 2)],
  ];
  for (const [numero, ci, status, tipo, taxa, its, data] of pedidos) {
    const subtotal = Math.round(its.reduce((s, i) => s + i[2] * i[3], 0) * 100) / 100;
    const ped = await c("pedidos").criar({
      numero, cliente_id: cl[ci].id, status, tipo_entrega: tipo, endereco: tipo === "entrega" ? cl[ci].endereco : "Retirada na loja",
      taxa_entrega: taxa, subtotal, total: Math.round((subtotal + taxa) * 100) / 100, forma_pagamento: "pix", observacao: "",
      origem: numero === 102 ? "vitrine" : "whatsapp", data: data.toISOString(),
      pago_em: status === "aguardando_pagamento" ? "" : data.toISOString(),
      reservado_ate: status === "aguardando_pagamento" ? addHours(agora, 2).toISOString() : "",
      comprovante_recebido: status === "aguardando_pagamento", ...ex,
    });
    await Promise.all(its.map(([cod, vn, q, pu]) =>
      c("itens_pedido").criar({ pedido_id: ped.id, produto_id: pmap[cod].id, variacao_id: vmap[`${cod}|${vn}`].id, quantidade: q, preco_unitario: pu, ...ex })));
  }

  const msgs: [string, "entrada" | "saida", string][] = [
    ["5511987654321", "entrada", "Oi! Vocês têm sandália rasteira?"],
    ["5511987654321", "saida", "Temos sim! A Sandália Rasteira Bella (SAN-01) custa R$ 129,90. Números: 35 a 39."],
    ["5511987654321", "entrada", "Quero o 37 e uma bolsa pra combinar. Entrega no Centro."],
    ["5511955550000", "entrada", "Boa tarde, tem camiseta M?"],
    ["5511955550000", "saida", "Tem sim! Camiseta Básica Algodão (CAM-01), R$ 59,90, tamanho M disponível."],
    ["5511955550000", "entrada", "Vocês têm embalagem para presente?"],
  ];
  for (const [telefone, direcao, texto] of msgs) await c("mensagens").criar({ telefone, direcao, tipo: "texto", texto, ...ex });
  await Promise.all([
    c("conversas").criar({ telefone: "5511987654321", nome: "Ana Souza", carrinho: [], etapa: "aguardando_pagamento", humano_ate: "", sugestao_feita: true, ultima_mensagem_em: agora.toISOString(), ...ex }),
    c("conversas").criar({ telefone: "5511955550000", nome: "Joana (novo contato)", carrinho: [{ variacao_id: vmap["CAM-01|M"].id, quantidade: 1 }], etapa: "escolhendo", humano_ate: "", sugestao_feita: false, ultima_mensagem_em: subDays(agora, 0).toISOString(), ...ex }),
    c("sem_resposta").criar({ telefone: "5511955550000", pergunta: "Vocês têm embalagem para presente?", status: "aberta", ...ex }),
  ]);
}
