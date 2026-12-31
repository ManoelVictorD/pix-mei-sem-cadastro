import {describe,it,expect} from 'vitest';
import {avaliar} from '../src/lib/regras.js';
import {montarRelatorio} from '../src/lib/relatorio.js';
const base={canal:'whatsapp',motivo:'promessa-resgate',tipoProduto:'pede-dado-bancario',dataBase:'2026-12-30',nota:'link-estranho',embalagem:'com-urgencia',promessa:'remetente-desconhecido',situacao:'ainda-nao',produto:'numero desconhecido',loja:'R$ 5 mil',essencial:true,defeitoOculto:false};
describe('golden-completo.test.js dominio pix-mei',()=>{
 it('golden do golpe completo',()=>{const r=avaliar(base,'2026-12-31');expect(r.veredito).toBe('dentro-do-prazo');expect(r.pontos).toBeGreaterThanOrEqual(10);expect(r.listaConferencia.length).toBe(6);expect(r.roteiro.length).toBe(6);});
 it('relatorio carrega fonte e data',()=>{const txt=montarRelatorio(base,avaliar(base,'2026-12-31'));expect(txt).toContain('PIX MEI SEM CADASTRO');expect(txt).toContain('28/12/2026');expect(txt).not.toContain('troca');});
 it('mutacao de cada sinal muda pontos ou veredito',()=>{const r0=avaliar(base,'2026-12-31');
  for(const mud of [{tipoProduto:'nao-pede-nada'},{nota:'link-oficial'},{embalagem:'sem-pressa'},{promessa:'remetente-conhecido'},{essencial:false},{situacao:'ja-paguei'}]){
   const r=avaliar({...base,...mud},'2026-12-31');expect(r.pontos!==r0.pontos||r.veredito!==r0.veredito).toBe(true);}});
});
