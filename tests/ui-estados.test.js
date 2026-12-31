// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {montarResultado,montarVazio,montarErro,montarSalvos,montarCarregando} from '../src/ui.js';
import {avaliar} from '../src/lib/regras.js';
const base={canal:'whatsapp',motivo:'promessa-resgate',tipoProduto:'pede-dado-bancario',dataBase:'2026-12-30',nota:'link-estranho',embalagem:'com-urgencia',promessa:'remetente-desconhecido',situacao:'ainda-nao',produto:'numero desconhecido',loja:'R$ 5 mil',essencial:true,defeitoOculto:false};
describe('estados da interface (A95)',()=>{
 it('golpe: cartao, sinais e texto pronto',()=>{const n=montarResultado(document,base,avaliar(base,'2026-12-31'));expect(n.dataset.estado).toBe('sucesso');expect(n.textContent).toContain('E GOLPE');expect(n.textContent).toContain('Sebrae');expect(n.querySelector('.bloco-escalada')).toBeNull();});
 it('ja pagou mostra escalada; ja clicou protege',()=>{const p=montarResultado(document,base,avaliar({...base,situacao:'ja-paguei'},'2026-12-31'));expect(p.textContent).toContain('CONTESTE NO BANCO');const c=montarResultado(document,base,avaliar({...base,situacao:'ja-cliquei'},'2026-12-31'));expect(c.textContent).toContain('JA CLICOU');});
 it('vazio, erro, carregando e salvos',()=>{expect(montarVazio(document).dataset.estado).toBe('vazio');expect(montarErro(document,['x']).textContent).toContain('x');expect(montarCarregando(document).dataset.estado).toBe('carregando');expect(montarSalvos(document,[]).textContent.length).toBeGreaterThan(0);});
});
describe('cobertura de salvos e relatorio',()=>{
 it('salvos com callbacks',()=>{let aberto=null,apagado=null;const caso={id:'1',rotulo:'Mensagem: x'};const n=montarSalvos(document,[caso],{onAbrir:(c)=>{aberto=c;},onApagar:(c)=>{apagado=c;}});const botoes=n.querySelectorAll('button');botoes[0].click();botoes[1].click();expect(aberto).toBe(caso);expect(apagado).toBe(caso);});
});
describe('vereditos na interface',()=>{
 it('confira e sem sinal decisivo',()=>{
  const confira={...base,tipoProduto:'nao-pede-nada',nota:'sem-link',embalagem:'sem-pressa',promessa:'remetente-conhecido',essencial:false};
  expect(montarResultado(document,confira,avaliar(confira,'2026-12-31')).textContent).toContain('SINAIS FORTES');
  const leve={...base,tipoProduto:'nao-pede-nada',nota:'link-oficial',embalagem:'sem-pressa',promessa:'remetente-conhecido',essencial:false};
  expect(montarResultado(document,leve,avaliar(leve,'2026-12-31')).textContent).toContain('SEM SINAL DECISIVO');
 });
});
describe('acoes do resultado',()=>{
 it('botoes chamam callbacks',()=>{let cliques=0;const n=montarResultado(document,base,avaliar(base,'2026-12-31'),{onSalvar:()=>{cliques++;},onCopiar:()=>{cliques++;},onImprimir:()=>{cliques++;}});n.querySelectorAll('button').forEach(b=>b.click());expect(cliques).toBeGreaterThan(0);});
});
