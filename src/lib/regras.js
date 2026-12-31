// regras.js - o motor de conferência do Pix MEI Sem Cadastro.
//
// Funções puras, sem DOM e sem rede: a entrada é o que a pessoa sabe
// do próprio caso (onde comprou, motivo, tipo do produto, data do
// recebimento, nota, embalagem, promessa da loja e situação) e a
// saída é o veredito regra por regra, o prazo calculado com a data
// limite, a lista de conferência, o roteiro e o texto pronto para
// pedir a troca, cada item com a fonte da regra. Nada aqui decide
// pela loja nem pelo Procon: quem confirma é a loja e, na recusa, o
// Procon da cidade.

import { REGRAS, OPCOES, PRAZOS } from './dados.js';

export const ROTULOS_VEREDITO = {
  'dentro-do-prazo': 'E GOLPE: NAO CLIQUE, NAO PAGUE, NAO INFORME DADO',
  'promessa-da-loja': 'JA PAGOU OU INFORMOU: CONTESTE NO BANCO AGORA',
  'acordo-com-a-loja': 'JA CLICOU: NAO INFORME NADA E PROTEJA A CONTA',
  'confira-o-prazo': 'SINAIS FORTES DE GOLPE: PARE E CONFIRA NO CANAL OFICIAL',
  'prazo-vencido': 'SEM SINAL DECISIVO: SO CONFIE NO CANAL OFICIAL',
};

// Data ISO válida de verdade (AAAA-MM-DD, dia existente no calendário,
// ano plausível). Data inventada por arquivo importado vira erro
// legível, nunca prazo absurdo.
export function dataValida(iso) {
  if (typeof iso !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (ano < 2000 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

// Dias entre duas datas ISO (AAAA-MM-DD), sem fuso: só o calendário.
export function diasEntre(deISO, ateISO) {
  if (!dataValida(deISO) || !dataValida(ateISO)) return null;
  const de = Date.parse(`${deISO}T00:00:00Z`);
  const ate = Date.parse(`${ateISO}T00:00:00Z`);
  return Math.round((ate - de) / 86400000);
}

// Soma dias corridos a uma data ISO. O dia do recebimento não entra
// na conta: recebimento em 19/12 mais 7 dias corridos limita em 26/12.
export function somarDias(iso, dias) {
  if (!dataValida(iso) || !Number.isInteger(dias)) return null;
  const d = new Date(Date.parse(`${iso}T00:00:00Z`) + dias * 86400000);
  return d.toISOString().slice(0, 10);
}

export function formatarData(iso) {
  if (!dataValida(iso)) return '';
  return iso.split('-').reverse().join('/');
}

// O prazo que vale para o caso, com limite mínimo e máximo quando o
// tipo do produto é incerto. Sem prazo legal (canal oficial, tamanho
// ou cor), dias vem null e quem manda é a promessa ou o acordo.
export function prazoAplicavel(entrada) {
  if (entrada.situacao === 'ja-paguei') {
    return { tipo:'contestacao', diasMin:PRAZOS.contestacaoDias, diasMax:PRAZOS.contestacaoDias,
      limiteMin:somarDias(entrada.dataBase,PRAZOS.contestacaoDias), limiteMax:somarDias(entrada.dataBase,PRAZOS.contestacaoDias),
      rotulo:'contestacao do Pix no aplicativo do banco: quanto antes, maior a chance de bloqueio cautelar' };
  }
  return { tipo:'sem-cadastro', diasMin:null, diasMax:null, limiteMin:null, limiteMax:null,
    rotulo:'sem cadastro aberto na data conferida (28/12/2026): nao existe prazo para resgatar' };
}
export function validarEntrada(entrada) {
  const erros=[];
  if (!entrada || typeof entrada!=='object') return ['Preencha a conferencia para ver o resultado.'];
  if (!OPCOES.canal.includes(entrada.canal)) erros.push('Conte por onde a mensagem chegou: WhatsApp, SMS ou rede social.');
  if (!OPCOES.motivo.includes(entrada.motivo)) erros.push('Conte o que a mensagem promete ou cobra.');
  if (!OPCOES.tipoProduto.includes(entrada.tipoProduto)) erros.push('Conte se a mensagem pede dado bancario, senha ou codigo.');
  if (!dataValida(entrada.dataBase)) erros.push('Informe a data em que a mensagem chegou, por exemplo 30/12/2026.');
  if (!OPCOES.nota.includes(entrada.nota)) erros.push('Conte como e o link da mensagem.');
  if (!OPCOES.embalagem.includes(entrada.embalagem)) erros.push('Conte se a mensagem tem pressa ou ameaca.');
  if (!OPCOES.promessa.includes(entrada.promessa)) erros.push('Conte se voce conhece quem mandou.');
  if (!OPCOES.situacao.includes(entrada.situacao)) erros.push('Conte se voce ja clicou ou ja pagou.');
  if (typeof entrada.produto!=='string'||entrada.produto.length>60) erros.push('O remetente deve ter ate 60 caracteres.');
  if (typeof entrada.loja!=='string'||entrada.loja.length>60) erros.push('O valor prometido deve ter ate 60 caracteres.');
  return erros;
}
function sinal(id,nivel,titulo,detalhe,regra){return{id,nivel,titulo,detalhe,fonte:regra.fonte,dataFonte:regra.dataFonte};}
export function avaliar(entrada, hojeISO='2026-12-31') {
  const erros=validarEntrada(entrada); if(erros.length) return {ok:false,erros};
  if (dataValida(hojeISO)&&diasEntre(entrada.dataBase,hojeISO)<0) return {ok:false,erros:['A data da mensagem esta no futuro. Confira a data e tente de novo.']};
  const prazo=prazoAplicavel(entrada); const decorridos=diasEntre(entrada.dataBase,hojeISO);
  const restantesMin=prazo.limiteMin?diasEntre(hojeISO,prazo.limiteMin):null;
  const restantesMax=prazo.limiteMax?diasEntre(hojeISO,prazo.limiteMax):null;
  const sinais=[]; let pontos=0;
  if (entrada.motivo==='promessa-resgate'){pontos+=3;sinais.push(sinal('regra','grave','Promessa de resgate sem cadastro aberto','Nao ha cadastro aberto para o Pix MEI e o programa so comeca em 2027. Mensagem prometendo resgate ou credito liberado hoje usa o nome de um programa que ainda nao comecou.',REGRAS.promessa));}
  else {pontos+=4;sinais.push(sinal('regra','grave','Taxa para liberar beneficio nao existe','O governo federal nao cobra taxa, deposito antecipado nem pagamento para cadastrar chave Pix como condicao para receber o Pix MEI. Cobranca assim e tentativa de golpe.',REGRAS.semTaxa));}
  if (entrada.tipoProduto==='pede-dado-bancario'){pontos+=4;sinais.push(sinal('dado','grave','Pedido de dado bancario ou chave Pix','A orientacao oficial e nao informar dados pessoais ou bancarios a quem mandou a mensagem. Dado bancario so se informa no aplicativo do proprio banco, aberto por voce.',REGRAS.dadoBancario));}
  else if (entrada.tipoProduto==='pede-senha-ou-codigo'){pontos+=5;sinais.push(sinal('dado','grave','Pedido de senha ou codigo: nunca informe','Senha e codigo de confirmacao nao se passam para ninguem, nem para quem diz ser do governo ou do banco. Quem pede isso quer entrar na sua conta.',REGRAS.dadoBancario));}
  else sinais.push(sinal('dado','atencao','Ainda nao pediu dado: o pedido costuma vir depois do clique','O golpe comeca com a promessa e pede dado ou taxa depois do clique no link. Nao clique para descobrir.',REGRAS.promessa));
  if (entrada.nota==='link-estranho'){pontos+=3;sinais.push(sinal('link','grave','Link fora do canal oficial','Confira qualquer informacao so nos canais oficiais do governo federal (gov.br) e do Sebrae, digitando o endereco voce mesmo. Link recebido por mensagem nao e canal oficial.',REGRAS.canalOficial));}
  else if (entrada.nota==='link-oficial') sinais.push(sinal('link','atencao','Link com cara de gov.br tambem se confere','Endereco parecido nao prova nada: feche a mensagem, digite gov.br voce mesmo e procure o programa la. Se nao estiver la, nao existe cadastro.',REGRAS.canalOficial));
  else {pontos+=1;sinais.push(sinal('link','atencao','Sem link: numero para ligar tambem pode ser falso','Nao ligue para numero da mensagem. Procure o Sebrae pelo 0800 570 0800 ou o site gov.br digitado por voce.',REGRAS.canalOficial));}
  if (entrada.embalagem==='com-urgencia'){pontos+=2;sinais.push(sinal('pressa','atencao','Urgencia e tecnica do golpe','Prazo curto para agir serve para voce nao conferir. Programa oficial nao some em uma hora: pare e confira no canal oficial.',REGRAS.promessa));}
  else if (entrada.embalagem==='com-ameaca'){pontos+=3;sinais.push(sinal('pressa','grave','Ameaca de cancelar o CNPJ e cobranca falsa conhecida','O alerta do Sebrae cita cobrancas falsas com ameaca de cancelar o CNPJ. O MEI nao e obrigado a se filiar a entidade e o recolhimento mensal e o DAS.',REGRAS.ameaca));}
  if (entrada.promessa==='remetente-desconhecido'){pontos+=2;sinais.push(sinal('remetente','atencao','Remetente desconhecido com logotipo copiado nao prova nada','Numero novo, perfil com nome e logo copiados e ate o seu CNPJ na mensagem nao provam origem oficial. Nome da empresa e CNPJ sao dados publicos.',REGRAS.promessa));}
  else if (entrada.promessa==='nao-sei'){pontos+=1;sinais.push(sinal('remetente','atencao','Remetente nao conferido','Antes de qualquer clique, confira quem mandou por um canal que voce ja conhece. Na duvida, trate como desconhecido.',REGRAS.canalOficial));}
  if (entrada.essencial===true){pontos+=3;sinais.push(sinal('pix','grave','Pediu Pix ou deposito antecipado','Governo nao pede Pix para liberar beneficio. Qualquer deposito antecipado e o golpe se completando: nao pague.',REGRAS.semTaxa));}
  if (entrada.defeitoOculto===true){pontos+=2;sinais.push(sinal('documento','grave','Documento com cara oficial nao prova cobranca','Notificacao extrajudicial, boleto e papel timbrado falso fazem parte do mesmo golpe citado pelo Sebrae. Confira a cobranca no Portal do Empreendedor, digitado por voce.',REGRAS.ameaca));}
  if (entrada.situacao==='ja-paguei') sinais.push(sinal('situacao','grave','Ja pagou: conteste agora no aplicativo do banco','Abra o aplicativo do seu banco, ache a transacao no extrato e conteste relatando o golpe, para acionar o bloqueio cautelar da conta que recebeu. Guarde prints, comprovante e protocolo. Troque senhas em outro aparelho.',REGRAS.contestacao));
  else if (entrada.situacao==='ja-cliquei') sinais.push(sinal('situacao','grave','Ja clicou: nao informe nada e feche a pagina','Nao baixe arquivo, nao instale aplicativo e nao informe dado nenhum. Se informou senha, troque em outro aparelho e avise o banco pelos canais oficiais.',REGRAS.dadoBancario));
  else sinais.push(sinal('situacao','ok','Ainda nao clicou: voce esta a tempo','Apague a mensagem ou guarde o print como prova, bloqueie o remetente e avise quem mais pode receber a mesma mensagem.',REGRAS.canalOficial));
  const graves=sinais.filter(s=>s.nivel==='grave').length, atencoes=sinais.filter(s=>s.nivel==='atencao').length;
  const impeditivos=0, cumpridos=sinais.filter(s=>s.nivel==='ok').length;
  let veredito;
  if (entrada.situacao==='ja-paguei') veredito='promessa-da-loja';
  else if (entrada.situacao==='ja-cliquei') veredito='acordo-com-a-loja';
  else if (pontos>=7) veredito='dentro-do-prazo';
  else if (pontos>=4) veredito='confira-o-prazo';
  else veredito='prazo-vencido';
  const listaConferencia=['Nao clicar no link nem baixar arquivo da mensagem','Nao pagar taxa, deposito ou Pix para liberar beneficio','Nao informar dado bancario, senha ou codigo de confirmacao','Conferir so em gov.br e nos canais do Sebrae, digitando o endereco voce mesmo','Guardar print da mensagem com numero e data, sem responder','Avisar familia, equipe e outros MEIs que podem receber a mesma mensagem'];
  const roteiro=['Pare: nao clique, nao pague e nao informe dado nenhum.','Confira no canal oficial: digite gov.br voce mesmo e procure Pix MEI; sem cadastro la, nao ha resgate.','Bloqueie e denuncie o remetente no aplicativo da mensagem.','Se ja pagou, conteste a transacao no aplicativo do seu banco agora e guarde o protocolo.','Se informou senha ou codigo, troque a senha em outro aparelho e avise o banco.','Repasse o texto pronto abaixo para quem pode cair no mesmo golpe.'];
  const alertas=['Ferramenta educativa, sem vinculo com Sebrae, governo ou banco. Ela nao confirma programa futuro: cadastro de verdade so vale anunciado em canal oficial.','Nunca informe senha ou codigo de confirmacao. Nenhum orgao pede isso por mensagem.','Nome da empresa e CNPJ na mensagem nao provam nada: sao dados publicos usados para dar credibilidade ao golpe.'];
  const blocoEscalada=entrada.situacao==='ja-paguei'?[
    {titulo:'Conteste no aplicativo do banco',detalhe:'No extrato, abra a transacao e conteste relatando o golpe para acionar o bloqueio cautelar da conta recebedora.',fonte:REGRAS.contestacao.fonte,dataFonte:REGRAS.contestacao.dataFonte},
    {titulo:'Guarde a prova',detalhe:'Print da mensagem, comprovante do pagamento, numero do remetente e protocolo da contestacao.',fonte:REGRAS.contestacao.fonte,dataFonte:REGRAS.contestacao.dataFonte},
    {titulo:'Troque senhas em outro aparelho',detalhe:'Se informou senha ou codigo, troque em aparelho limpo e revise sessoes e chaves Pix da conta.',fonte:REGRAS.dadoBancario.fonte,dataFonte:REGRAS.dadoBancario.dataFonte}]:null;
  const remetente=entrada.produto||'um numero desconhecido';
  const textoPronto=`Alerta: chegou mensagem de ${remetente} prometendo Pix MEI${entrada.loja?` de ${entrada.loja}`:''}. E golpe: nao ha cadastro aberto, o programa so comeca em 2027 e o governo nao cobra taxa nem pede dado bancario (Sebrae, 28/12/2026). Nao clique, nao pague e confira so em gov.br.`;
  return {ok:true,veredito,rotulo:ROTULOS_VEREDITO[veredito],sinais,cumpridos,atencoes,impeditivos,graves,pontos,
    prazo:{tipo:prazo.tipo,rotulo:prazo.rotulo,diasMin:prazo.diasMin,diasMax:prazo.diasMax,limiteMin:prazo.limiteMin,limiteMax:prazo.limiteMax,decorridos,restantesMin,restantesMax,vencido:restantesMax!==null&&restantesMax<0},
    listaConferencia,roteiro,alertas,blocoEscalada,textoPronto};
}
