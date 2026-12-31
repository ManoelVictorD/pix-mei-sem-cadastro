// dados.js - fatos, fontes e validade do Pix MEI Sem Cadastro.
// Cada regra carrega fonte e data. validoAte e a marca de frescor:
// o teste de frescor FALHA quando a data passa, obrigando reconferir
// se o cadastro abriu antes de qualquer nova publicacao.
export const FRESCOR = { atualizadoEm: '2026-12-31', validoAte: '2027-01-31' };
export const PRAZOS = { contestacaoDias: 80 };
const SEBRAE = 'Agencia Sebrae de Noticias, alerta renovado em 28/12/2026: nao ha cadastro aberto para o Pix MEI, o programa esta em estruturacao e so comeca em 2027, e o governo federal nao cobra taxa para participar ou receber';
const MEMP = 'Ministerio do Empreendedorismo (MEMP), pagina oficial do Pix MEI consultada em 31/12/2026: sem inscricoes abertas nem liberacao de recursos; conferir so em gov.br e nos canais do Sebrae';
export const REGRAS = {
  semCadastro: { fonte: SEBRAE, dataFonte: '2026-12-28' },
  semTaxa: { fonte: SEBRAE + '; qualquer taxa de intermediacao ou tarifa de cadastro e tentativa de golpe', dataFonte: '2026-12-28' },
  dadoBancario: { fonte: SEBRAE + '; a orientacao e nao informar dados pessoais ou bancarios e nao clicar em links recebidos por mensagem', dataFonte: '2026-12-28' },
  canalOficial: { fonte: MEMP, dataFonte: '2026-12-31' },
  promessa: { fonte: 'Agencia Sebrae de Noticias (28/12/2026): criminosos mandam mensagens por WhatsApp, SMS ou redes sociais dizendo que o CNPJ tem direito a resgate ou credito a fundo perdido de ate R$ 5 mil', dataFonte: '2026-12-28' },
  contestacao: { fonte: 'Orientacao do Sebrae (28/12/2026) e do Banco Central sobre devolucao do Pix: quem pagou deve contestar de imediato no aplicativo do proprio banco, pelo extrato da transacao, para acionar o bloqueio cautelar da conta recebedora', dataFonte: '2026-12-28' },
  ameaca: { fonte: 'Agencia Sebrae de Noticias (28/12/2026): o mesmo alerta cita cobrancas falsas com cara de documento oficial, notificacao extrajudicial e ameaca de cancelar o CNPJ; o MEI nao e obrigado a se filiar a entidade e o recolhimento mensal e o DAS', dataFonte: '2026-12-28' },
};
export const OPCOES = {
  canal: ['whatsapp','sms','rede-social'],
  motivo: ['promessa-resgate','cobranca-taxa'],
  tipoProduto: ['pede-dado-bancario','pede-senha-ou-codigo','nao-pede-nada'],
  nota: ['link-oficial','link-estranho','sem-link'],
  embalagem: ['sem-pressa','com-urgencia','com-ameaca'],
  promessa: ['remetente-conhecido','remetente-desconhecido','nao-sei'],
  situacao: ['ainda-nao','ja-cliquei','ja-paguei'],
};
export const ROTULOS_OPCAO = {
  canal: { whatsapp:'WhatsApp', sms:'SMS', 'rede-social':'Rede social ou e-mail' },
  motivo: { 'promessa-resgate':'Promete resgate ou credito de ate R$ 5 mil', 'cobranca-taxa':'Cobra taxa, tarifa ou deposito para liberar' },
  tipoProduto: { 'pede-dado-bancario':'Pede dado bancario ou chave Pix', 'pede-senha-ou-codigo':'Pede senha ou codigo de confirmacao', 'nao-pede-nada':'Nao pede dado nenhum por enquanto' },
  nota: { 'link-oficial':'Link termina em gov.br', 'link-estranho':'Link com endereco estranho ou encurtado', 'sem-link':'Sem link, so texto ou numero para ligar' },
  embalagem: { 'sem-pressa':'Sem pressa nem ameaca', 'com-urgencia':'Com urgencia ou prazo curto', 'com-ameaca':'Com ameaca de cancelar o CNPJ' },
  promessa: { 'remetente-conhecido':'Remetente conhecido e conferido', 'remetente-desconhecido':'Numero ou perfil desconhecido', 'nao-sei':'Nao sei quem mandou' },
  situacao: { 'ainda-nao':'Ainda nao cliquei nem paguei', 'ja-cliquei':'Ja cliquei no link', 'ja-paguei':'Ja paguei ou informei dados' },
};
