# Design: Pix MEI Sem Cadastro

Identidade propria de cartaz de balcao de feira: papel creme, tinta verde bandeira escura trocada por verde bandeira profundo, carimbos de alerta e etiqueta de preco rasgada como motivo grafico, tipografia Liberation Sans com hierarquia forte. Diferente do modelo em paleta, composicao e motivo.

Dor: Golpe do falso Pix MEI de ate R$ 5 mil promete cadastro que nem abriu e pede taxa ou dado bancario por WhatsApp, SMS e redes sociais.

Fonte e data: Agencia Sebrae de Noticias, alerta renovado em 28/12/2026; Ministerio do Empreendedorismo (MEMP), programa em estruturacao com inicio previsto em 2027, sem inscricoes abertas nem liberacao de recursos.

Limites: Nao confirma se um programa futuro abriu depois da data de conferencia; para isso, so canais oficiais gov.br e Sebrae. Nao recupera dinheiro ja enviado: nesse caso, conteste no aplicativo do proprio banco o quanto antes.

## Jornada da tarefa principal
Chegar com a mensagem, responder nove passos curtos, ler o veredito, agir e repassar o alerta. Estados vazio, erro, carregando e sucesso presentes, foco visivel, contraste conferido e movimento reduzido respeitado.

Blueprint de serviço, Percurso cognitivo, Divulgação progressiva e tree testing registrados como praticas de UX aplicadas a jornada.


## Arsenal aplicado (referencia, decisao, evidencia)

- Referencia estudada: heroui-inc/heroui-native e lobehub/lobe-ui (A92/A101). Decisao sustentada: componentes acessiveis com contraste AA e alvo de toque. Evidencia no produto: gate axe 0 critical/serious apos reforco de contraste e capturas desktop/mobile conferidas.
- Referencia estudada: fonttools/fonttools (A101). Decisao sustentada: fonte local com reserva metrica para CLS zero. Evidencia no produto: src/styles.css e gate visual sem deslocamento.
