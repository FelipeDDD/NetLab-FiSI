# Continuidade entre escola e casa

**Passagem de 24/11/2026 · branch `main`.** O Modem Bridge agora tem variantes branca e grafite e contadores de tráfego por porta. O Packet Inspector e as animações do canvas têm filtros independentes. Em uma transmissão capturada, **Investigar percurso** abre o diagnóstico com saltos correlacionados e evidências de rota, ARP, NAT/PAT e firewall. Veja os guias do [Modem Bridge](modem-bridge.md) e da [inspeção de pacotes](packet-animation.md).

Os últimos ajustes destacam a transmissão selecionada no diagnóstico, distinguem requisições, respostas e erros ICMP e retiram os IDs internos dos enlaces da descrição. O Packet Inspector abre com filtros recolhidos, tem divisória redimensionável e alterna a prioridade com o Terminal Dock quando os painéis se sobrepõem.

**Publicação de 26/11/2026.** O navegador permite escolher um Host real em **+** e mantém uma guia por Host. No NAT/PAT, o Servidor Web está mais à direita e o cabo sai reto do Router Borda. O catálogo mostra o Modem branco em temas escuros e grafite em temas claros. [Guia do navegador](pc-browser.md)

**Revisão de 26/11/2026.** Tutoriais guiados tem um cabeçalho destacado abaixo de Prática de cálculo. Abas sem nome usam o título do tutorial quando há vínculo confirmado. **Novo plano** acompanha a última aba e fica na borda direita quando as abas precisam rolar. O estado recolhido acompanha a tentativa durante a sessão. A conclusão histórica do NAT/PAT aparece no menu junto do progresso da tentativa atual. O painel do Capítulo 6 usa rótulos acessíveis e ajuda visual no idioma ativo. [Guia NAT/PAT](progressive-nat-pat.md)

## Retomar em 27/11/2026

Atualize a `main` a partir de `origin/main` se o checkout permitir avanço direto.

1. Revisar o tutorial NAT/PAT em DE, EN e PT-BR. O painel, as dicas, as mensagens e a ilustração da regra já acompanham o idioma ativo. Na etapa 3, conferir com um aluno o HTTP de PC2 e a comparação das portas externas em **Firewall → Conntrack**. [Guia do tutorial](progressive-nat-pat.md)
2. Publicar a versão atualizada na Vercel após revisar a tradução. O formulário Tally já foi publicado e testado em desenvolvimento, e o ID já está configurado na Vercel. [Configuração do Tally](feedback-tally.md)

Para depois, revisar manualmente o diagnóstico com ICMP sem rota, NAT/PAT e terminal aberto.

**VLAN Trunk · fases 1 e 2A consolidadas.** A aba VLAN do Inspector do Switch configura cada porta em Access ou Trunk. Aplicar confirma a lista e a VLAN nativa juntas, com Undo/Redo. O campo opcional `trunks` preserva o formato v1. A [regressão da engine](../src/engine/vlanTrunk.test.ts) cobre as tags por enlace. O [roteiro Chromium](../scripts/vlan-inspector-review.mjs) cobre configuração pelo Inspector, tráfego, idiomas e F5. Execute `scripts/test-project-repository.mjs` com `NETLAB_VLAN_INSPECTOR_REVIEW=1`.

## Validação

**VLAN Trunk · fase 2B consolidada.** Os detalhes Ethernet do Packet Inspector mostram o VID do quadro capturado ou indicam que ele passou sem tag. O [roteiro Chromium](../scripts/vlan-packet-inspector-review.mjs) cobre os três saltos, filtros, idiomas, captura pausada e recepção bloqueada. Execute `scripts/test-project-repository.mjs` com `NETLAB_PACKET_VLAN_REVIEW=1`.

**Revisão manual de 04/12/2026.** Conferir VLANs 10 e 20 entre dois switches, a indicação de tag nos enlaces Access → Trunk → Access e o percurso da animação quando o switch de destino bloqueia a VLAN. A fase 2C, prevista para exibir o VID nas animações, segue pendente.

A tradução do NAT/PAT passou em 138 testes direcionados e 109 verificações em Chromium. O fluxo incluiu troca de idioma, Save/Load, F5, tentativa legada e PAT com duas conexões reais. TypeScript e build passaram.

A regressão Chromium do capítulo 6 verifica os controles compartilhados de movimentação, restauração, recolhimento, expansão e reinício ao alternar DE, EN e PT-BR durante a mesma tentativa. [Roteiro de revisão](../scripts/lpm-tutorial-review.mjs)

A suíte completa ainda sinaliza a falha conhecida de visibilidade de um salto ARP no Capítulo 4 (`staticRoutingPresentation.test.ts`), já reproduzida na base `58529f9`.
