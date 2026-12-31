import {describe,it,expect} from 'vitest';
import {avaliar,validarEntrada,prazoAplicavel,diasEntre,somarDias,dataValida,formatarData,ROTULOS_VEREDITO} from '../src/lib/regras.js';
const base={canal:'whatsapp',motivo:'promessa-resgate',tipoProduto:'pede-dado-bancario',dataBase:'2026-12-30',nota:'link-estranho',embalagem:'com-urgencia',promessa:'remetente-desconhecido',situacao:'ainda-nao',produto:'numero desconhecido',loja:'R$ 5 mil',essencial:true,defeitoOculto:false};
describe('regras do falso Pix MEI',()=>{
 it('promessa com taxa de dado e link estranho e golpe',()=>{const r=avaliar(base,'2026-12-31');expect(r.ok).toBe(true);expect(r.veredito).toBe('dentro-do-prazo');expect(r.rotulo).toContain('E GOLPE');expect(r.graves).toBeGreaterThanOrEqual(3);});
 it('cobranca de taxa sozinha ja e sinal grave',()=>{const r=avaliar({...base,motivo:'cobranca-taxa',tipoProduto:'nao-pede-nada',nota:'sem-link',embalagem:'sem-pressa',promessa:'nao-sei',essencial:false},'2026-12-31');expect(r.sinais.some(s=>s.titulo.includes('Taxa'))).toBe(true);});
 it('ja pagou manda contestar no banco com escalada',()=>{const r=avaliar({...base,situacao:'ja-paguei'},'2026-12-31');expect(r.veredito).toBe('promessa-da-loja');expect(r.blocoEscalada).toHaveLength(3);expect(r.prazo.tipo).toBe('contestacao');});
 it('ja clicou manda proteger a conta',()=>{expect(avaliar({...base,situacao:'ja-cliquei'},'2026-12-31').veredito).toBe('acordo-com-a-loja');});
 it('sem sinal decisivo orienta canal oficial',()=>{const r=avaliar({...base,motivo:'promessa-resgate',tipoProduto:'nao-pede-nada',nota:'link-oficial',embalagem:'sem-pressa',promessa:'remetente-conhecido',essencial:false},'2026-12-31');expect(['confira-o-prazo','prazo-vencido']).toContain(r.veredito);});
 it('entrada invalida e data futura viram erro legivel',()=>{expect(validarEntrada({}).length).toBeGreaterThan(3);expect(avaliar(base,'2026-12-01').ok).toBe(false);});
 it('datas puras',()=>{expect(dataValida('2026-02-30')).toBe(false);expect(diasEntre('2026-12-30','2026-12-31')).toBe(1);expect(somarDias('2026-12-30',2)).toBe('2027-01-01');expect(formatarData('2026-12-30')).toBe('30/12/2026');});
 it('prazo sem cadastro e rotulos completos',()=>{expect(prazoAplicavel(base).rotulo).toContain('sem cadastro aberto');expect(Object.keys(ROTULOS_VEREDITO)).toHaveLength(5);});
 it('texto pronto cita Sebrae e nao pede dado',()=>{const r=avaliar(base,'2026-12-31');expect(r.textoPronto).toContain('Sebrae');expect(r.textoPronto).toContain('E golpe');});
});
import {montarRelatorio} from '../src/lib/relatorio.js';
describe('relatorio com escalada',()=>{
 it('ja pagou gera bloco no relatorio',()=>{const e={...base,situacao:'ja-paguei'};const txt=montarRelatorio(e,avaliar(e,'2026-12-31'));expect(txt).toContain('Ja pagou: como contestar');expect(txt).toContain('Conteste no aplicativo');});
 it('relatorio vazio sem resultado',()=>{expect(montarRelatorio(base,{ok:false})).toBe('');});
});
describe('ramos por combinacao de opcoes',()=>{
 it('todas as opcoes fechadas avaliam sem excecao',()=>{
  for(const canal of ['whatsapp','sms','rede-social'])
  for(const motivo of ['promessa-resgate','cobranca-taxa'])
  for(const tipoProduto of ['pede-dado-bancario','pede-senha-ou-codigo','nao-pede-nada'])
  for(const nota of ['link-oficial','link-estranho','sem-link'])
  for(const embalagem of ['sem-pressa','com-urgencia','com-ameaca'])
  for(const promessa of ['remetente-conhecido','remetente-desconhecido','nao-sei'])
  for(const situacao of ['ainda-nao','ja-cliquei','ja-paguei']){
   const e={...base,canal,motivo,tipoProduto,nota,embalagem,promessa,situacao,essencial:canal==='sms',defeitoOculto:nota==='sem-link',produto:'',loja:''};
   const r=avaliar(e,'2026-12-31');expect(r.ok).toBe(true);expect(montarRelatorio(e,r).length).toBeGreaterThan(100);
  }});
});
describe('datas extremas',()=>{
 it('invalidas retornam null ou vazio',()=>{
  expect(dataValida(null)).toBe(false);expect(dataValida('1999-01-01')).toBe(false);
  expect(dataValida('2026-13-01')).toBe(false);expect(dataValida('2026-12-32')).toBe(false);
  expect(diasEntre('lixo','2026-12-31')).toBeNull();expect(somarDias('lixo',1)).toBeNull();
  expect(somarDias('2026-12-31',1.5)).toBeNull();expect(formatarData('lixo')).toBe('');
  expect(validarEntrada(null)).toHaveLength(1);
  expect(validarEntrada({...base,produto:'x'.repeat(61),loja:'x'.repeat(61)}).length).toBe(2);
 });
});
