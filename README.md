# radar-oportunidades
Radar Oficial — inteligência comercial para fornecedores do governo.

## Medição

A landing compartilha a propriedade GA4 do site de planos. A tag carrega apenas no domínio público, sem sinais do Google nem personalização de anúncios. DNT e GPC desativam a medição na landing. A URL de medição usa a canônica e parâmetros de campanha de uma lista fechada. Os eventos próprios não incluem o texto pesquisado.

- radar_demo registra a escolha de um caso ou aba.
- radar_copia registra a cópia bem-sucedida. radar_copia_manual indica que o navegador selecionou o texto para cópia manual.
- radar_fonte registra a abertura de uma fonte.
- radar_planos registra o clique para ver planos.
- radar_plugin registra a saída para o diretório do ChatGPT. Esse evento não confirma instalação.

No GA4, filtre o caminho da página e campanha de sessão. Os parâmetros segmento, versao, posicao e pesquisa são categóricos. Para acompanhar a campanha de e-mail, filtre piloto_dez26 e o conteúdo manual do anúncio da sessão. A sequência esperada é page_view na landing, radar_planos, page_view em /planos, begin_checkout no envio do formulário e purchase após cobrança positiva no Stripe. Confirme assinaturas e estornos no Stripe. A ausência de eventos pode indicar bloqueio da tag.

Execute node tests/medicao.cjs para testar sem criar tráfego na propriedade.
