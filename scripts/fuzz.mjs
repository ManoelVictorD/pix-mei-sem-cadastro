// fuzz.mjs - fuzzing das funcoes puras (baseline A46), seed fixo.
import { avaliar } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos as importar } from '../src/lib/store.js';
let seed = 20261231;
function aleatorio(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
const escolher=(l)=>l[Math.floor(aleatorio()*l.length)];
const ITERACOES=4000;
for(let i=0;i<ITERACOES;i++){
 const entrada={canal:escolher(['whatsapp','sms','rede-social','',null]),motivo:escolher(['promessa-resgate','cobranca-taxa','x']),
 tipoProduto:escolher(['pede-dado-bancario','pede-senha-ou-codigo','nao-pede-nada','']),dataBase:escolher(['2026-12-30','2026-12-28','2026-02-30','lixo',null]),
 nota:escolher(['link-oficial','link-estranho','sem-link','x']),embalagem:escolher(['sem-pressa','com-urgencia','com-ameaca','']),
 promessa:escolher(['remetente-conhecido','remetente-desconhecido','nao-sei','x']),situacao:escolher(['ainda-nao','ja-cliquei','ja-paguei','']),
 produto:escolher(['numero desconhecido','','<img onerror>','x'.repeat(80),null]),loja:escolher(['','R$ 5 mil',null]),
 essencial:aleatorio()>0.7,defeitoOculto:aleatorio()>0.6};
 const r=avaliar(entrada,'2026-12-31');
 if(r.ok){
  if(entrada.situacao==='ja-paguei'&&!r.blocoEscalada)throw new Error('invariante: ja pagou sem escalada');
  if(entrada.situacao!=='ja-paguei'&&r.blocoEscalada)throw new Error('invariante: escalada sem pagamento');
  if(r.cumpridos+r.atencoes+r.impeditivos+r.graves!==r.sinais.length)throw new Error('invariante: contadores');
  if(!r.textoPronto.includes('Sebrae'))throw new Error('invariante: texto pronto sem fonte');
 }
 normalizarEntrada(entrada);
 importar(JSON.stringify({app:'pix-mei-sem-cadastro',casos:[{entrada}]}));
 importar(escolher(['','lixo','{}','[]',null]));
}
console.log(`Fuzz OK: ${ITERACOES} iteracoes, invariantes mantidas.`);
