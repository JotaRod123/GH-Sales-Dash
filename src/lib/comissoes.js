// Regras de comissao por origem e forma de pagamento.
// Valores sao direitos totais; uma parcela futura nao significa dinheiro recebido.
export const FORMAS_PAGAMENTO = ['', 'Cartão de crédito', 'À vista', 'Boleto', 'Recorrência'];
export const isEvento = origem => String(origem || '').trim().toLowerCase() === 'evento';
export const isComissaoParcelada = venda => {
  const pagamento = venda.condicaoPagamento !== undefined ? venda.condicaoPagamento : (venda.condicao_pagamento || '');
  return pagamento === 'Boleto' || (isEvento(venda.origem) && pagamento === 'Recorrência');
};
// Alias de compatibilidade para qualquer componente que ainda use o nome antigo.
export const isParceladoEvento = isComissaoParcelada;
export const arredondar = valor => Math.round((Number(valor || 0) + Number.EPSILON) * 100) / 100;
export const seisMesesDepois = iso => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return null;
  const [ano, mes, dia] = iso.split('-').map(Number);
  const d = new Date(Date.UTC(ano, mes - 1 + 6, 1));
  const ultimo = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2,'0')}-${String(Math.min(dia, ultimo)).padStart(2,'0')}`;
};
export const calcularComissao = venda => {
  const valor = Number(venda.valor || 0);
  const percentual = isEvento(venda.origem) ? 1 : 2.5;
  const total = arredondar(valor * percentual / 100);
  const parcelada = isComissaoParcelada(venda);
  // Metade da comissão total, não metade do valor da venda.
  // A parcela imediata absorve eventual centavo de arredondamento.
  const futura = parcelada ? arredondar(total / 2) : 0;
  const imediata = arredondar(total - futura);
  const vencimento = parcelada ? seisMesesDepois(venda.dataVenda || venda.data_venda) : null;
  return {percentual,total,imediata,futura,vencimento,parcelada};
};
