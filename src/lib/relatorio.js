// relatorio.js - resumo em texto puro da conferência, para copiar,
// imprimir ou guardar. Texto puro de propósito: cola em qualquer
// lugar sem carregar formatação nem script.

import { FRESCOR, ROTULOS_OPCAO } from './dados.js';
import { formatarData } from './regras.js';

const NIVEL = { grave: 'ESCALE', impeditivo: 'NÃO COBRE', atencao: 'CONFERIR', ok: 'A SEU FAVOR' };

export function montarRelatorio(entrada, resultado) {
  if (!resultado?.ok) return '';
  const linhas = [
    'PIX MEI SEM CADASTRO - resumo da conferencia',
    `Veredito: ${resultado.rotulo}`,
    `Remetente: ${entrada.produto || 'não informado'}`,
    `Valor prometido: ${entrada.loja || 'não informada'}`,
    `Por onde chegou: ${ROTULOS_OPCAO.canal[entrada.canal]}`,
    `O que promete ou cobra: ${ROTULOS_OPCAO.motivo[entrada.motivo]}`,
    `Pedido de dado: ${ROTULOS_OPCAO.tipoProduto[entrada.tipoProduto]}`,
    `Data da mensagem: ${formatarData(entrada.dataBase)} (${resultado.prazo.decorridos} dia(s) decorridos)`,
    `Situacao do cadastro: ${resultado.prazo.rotulo}${resultado.prazo.limiteMin ? `, limite em ${formatarData(resultado.prazo.limiteMin)}` : ''}`,
    `Link: ${ROTULOS_OPCAO.nota[entrada.nota]}`,
    `Pressa ou ameaca: ${ROTULOS_OPCAO.embalagem[entrada.embalagem]}`,
    `Remetente: ${ROTULOS_OPCAO.promessa[entrada.promessa]}`,
    `Voce ja clicou ou pagou: ${ROTULOS_OPCAO.situacao[entrada.situacao]}`,
    '',
    'Regra por regra:',
  ];
  for (const s of resultado.sinais) {
    linhas.push(`- [${NIVEL[s.nivel]}] ${s.titulo}: ${s.detalhe} [${s.fonte}; conferido em ${formatarData(s.dataFonte)}]`);
  }
  linhas.push('', 'Lista de conferencia agora:');
  for (const item of resultado.listaConferencia) linhas.push(`- ${item}`);
  linhas.push('', 'Texto pronto para alertar:', resultado.textoPronto);
  linhas.push('', 'Roteiro:');
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  if (resultado.blocoEscalada) {
    linhas.push('', 'Ja pagou: como contestar:');
    for (const p of resultado.blocoEscalada) linhas.push(`- ${p.titulo}: ${p.detalhe}`);
  }
  linhas.push(
    '',
    'Alertas:',
    ...resultado.alertas.map((a) => `- ${a}`),
    '',
    `Ferramenta educativa, sem vinculo com Sebrae, governo ou banco. Nunca pede senha ou CPF. Fatos conferidos em ${formatarData(FRESCOR.atualizadoEm)}, com alerta do Sebrae de 28/12/2026.`,
  );
  return linhas.join('\n');
}
