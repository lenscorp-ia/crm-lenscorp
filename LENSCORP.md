# CRM LensCorp (fork do Twenty)

> Regras do fork. Carregado pelo `CLAUDE.md` do upstream via `@LENSCORP.md`. As regras do upstream no `CLAUDE.md` continuam valendo para o código.

Este repositório é um fork de `twentyhq/twenty`, usado como CRM interno da LensCorp.
Hospedagem: Railway, projeto `CRM-Lenscorp` (serviços `twenty-server`, `twenty-worker`, Postgres, Redis, bucket `twenty-files`).
Versão em produção: `v2.46.0` com customizações (imagem `ghcr.io/lenscorp-ia/crm-lenscorp:v2.46.0`).
Base do código neste fork: tag `twenty/v2.46.0`. O upstream já está na `v2.56.1`; atualizar em etapas.
As tags de release do upstream seguem o padrão `twenty/vX.Y.Z`.
URL: https://twenty-server-production-66417.up.railway.app

## Remotes
- `origin`   → fork da LensCorp (é para cá que fazemos push)
- `upstream` → https://github.com/twentyhq/twenty (só leitura, fonte das atualizações)

## Regra principal: mexer o mínimo possível no core
O Twenty lança versões com frequência. Cada alteração no código deles vira conflito na próxima atualização.

Ordem de preferência para qualquer mudança:
1. **Interface do Twenty** (objetos, campos, views, workflows, permissões): resolver por lá, sem código.
2. **API / webhooks**: integrações (WhatsApp, Meta Ads, formulários de site) ficam em um serviço separado, fora deste repo, consumindo a API REST/GraphQL do Twenty.
3. **Código do core**: só quando não houver alternativa.

Quando precisar alterar o core:
- Commits pequenos e isolados, prefixados com `[lenscorp]` na mensagem.
- Registrar cada alteração na seção "Customizações no core" abaixo (arquivo + motivo).
- Não refatorar nem reformatar código do upstream que não tem relação com a mudança.

## Atualizar a partir do upstream
1. Fazer backup do banco antes (pg_dump do Postgres do Railway).
2. `git fetch upstream --tags`
3. Criar branch: `git checkout -b update/<versao> main`
4. `git merge twenty/<versao>` (ex.: `twenty/v2.46.0`). Preferir tags estáveis, nunca `main` do upstream.
5. Resolver conflitos preservando as customizações listadas abaixo.
6. Rodar build e testes localmente antes de abrir PR para `main`.
7. As migrations do banco rodam sozinhas quando o `twenty-server` sobe (o worker tem `DISABLE_DB_MIGRATIONS=true`).

## Ambiente local
- Seguir o guia oficial de setup local para contribuidores: https://docs.twenty.com (Developers → Local Setup).
- Nunca usar o banco de produção do Railway localmente.

## Segredos
- `ENCRYPTION_KEY` fica só nas variáveis do Railway. Nunca commitar `.env`.
- Perder a `ENCRYPTION_KEY` = perder acesso a todos os segredos salvos no banco (tokens OAuth etc.).

## Customizações no core
<!-- Liste aqui cada alteração feita no código do Twenty -->
- `CLAUDE.md`: linha `@LENSCORP.md` adicionada no topo para carregar estas regras. Em conflito de merge, manter a versão do upstream e reinserir essa linha.
- **Tema visual (modelo de referência)**: cores claras do sistema alinhadas ao modelo enviado pelo dono. Azul-céu na escala `blue` (`packages/twenty-ui/design-tokens/color/blue.ts`), cinza frio na escala `gray` (`design-tokens/color/gray.ts`), fundo da página em `gray4` (`packages/twenty-front/src/modules/app/components/DefaultLayout.tsx`), cabeçalho da página em `gray4` (`packages/twenty-front/src/modules/ui/layout/page/components/PageHeader.tsx`), cartão principal das páginas em `gray4` (`packages/twenty-front/src/modules/ui/layout/page/components/PageCardLayout.tsx`), Kanban no layout do modelo (pasta `packages/twenty-front/src/modules/object-record/record-board/`): colunas de 236px (`constants/RecordBoardColumnWidth.ts`) em `gray5` com 12px entre elas e cantos de 20px, com o cabeçalho (`RecordBoardColumnHeader.tsx`, linha de 50px em `components/RecordBoardHeader.tsx`) e o corpo (`RecordBoardColumn.tsx`) formando uma peça só e sem bordas entre colunas (`components/RecordBoardColumns.tsx`); título da coluna com bolinha na cor da etapa, nome em 15px seminegrito e contagem em fonte mono; coluna vazia com caixa tracejada em volta do "+ Novo" (`RecordBoardColumnCardsContainer.tsx`, botão sem fundo em `RecordBoardColumnNewRecordButton.tsx`); card com avatar redondo de 40px à esquerda (`record-board-card/components/RecordBoardCardAvatar.tsx` e `RecordBoardCard.tsx`), nome em 15px sem o ícone pequeno (`RecordBoardCardHeader.tsx`) e campos sem recuo próprio (`RecordBoardCardBody.tsx`). Cartões em branco com cantos de 16px, sem borda visível e sombra leve (`packages/twenty-front/src/modules/object-record/record-card/components/RecordCard.tsx`, compartilhado com o cartão do calendário) e item ativo da sidebar em azul claro (`packages/twenty-front/src/modules/ui/navigation/navigation-drawer/components/NavigationDrawerItem.tsx`), com altura de item de 36px e cantos de 16px no item ativo (a cor `accent4` já corresponde ao azul `#DDEFFC` do modelo). A sidebar em branco fica no `StyledNavigationDrawerWrapper` do mesmo `DefaultLayout.tsx`. Títulos de grupo da sidebar em `font.color.tertiary`, 12px e peso médio (`NavigationDrawerSectionTitle.tsx`). Barra superior (`PageHeader.tsx` e `PageCardHeader.tsx`, usada nas listagens e no Kanban): nome do workspace como breadcrumb antes do título e nome e avatar do usuário logado à direita, como no modelo. Os dois componentes visuais estão em `PageHeaderWorkspaceAndUser.tsx`. Título da página no `PageCardHeader.tsx` em `font.size.lg` (painel lateral mantém `md`), com o fundo do cabeçalho em `gray4`, igual ao `PageHeader.tsx`. Título da página do painel (`StandalonePageHeader.tsx`) em `font.size.xl` via `isLargeTitle`. Janela do registro no layout do modelo: ao abrir um registro pelo painel lateral (clique no card do Kanban ou na linha da tabela), o painel vira uma janela grande sobre a página, com fundo escurecido, cantos de 24px e 12px de margem, começando logo depois da sidebar (`packages/twenty-front/src/modules/side-panel/components/SidePanelForDesktop.tsx`, atributo `data-record-window`; o cabeçalho é marcado com `data-side-panel-top-bar` em `SidePanelTopBar.tsx`). Dentro dela a primeira aba fica fixa à esquerda em `gray4`, como na página cheia do registro (`page-layout/hooks/usePageLayoutRenderableTabs.ts` passa `isInSidePanel: false`; o painel esquerdo é marcado com `data-page-layout-left-panel` em `page-layout/components/PageLayoutLeftPanel.tsx`), e as outras abas ficam à direita. A coluna fixa tem 360px (`page-layout/constants/PageLayoutLeftPanelContainerWidth.ts`, também vale para a página cheia). Outros conteúdos do painel (busca, IA, fluxos) continuam no painel lateral normal. Os arquivos `theme-light.css` e `themeCssVariables.ts` são gerados: regenerar com `npx nx generateTokens twenty-ui` após mudar os tokens. A escala `blue9` nova também aparece no modo escuro (`ThemeDark.ts`, `theme-dark.css`), porque o gerador a usa como acento. Em conflito de merge, manter estes valores.
- **Ação de workflow "Send WhatsApp"** (`SEND_WHATSAPP`, menu Núcleo, ao lado de Send Email). Motivo: disparar modelo de WhatsApp para o lead direto do fluxo de trabalho, sem expor a chave do serviço dentro do workflow. O servidor chama `POST /whatsapp/api/send-template` do `lenscorp-meta-leads` (o envio em si continua fora deste repo). Modelada sobre `SEND_CHAT_MESSAGE`. Em conflito de merge, preservar as linhas do `SEND_WHATSAPP`:
  - `twenty-shared`: `workflow/types/WorkflowActionType.ts`, `workflow/schemas/workflow-action-schema.ts`, `workflow/index.ts`, novos `workflow/schemas/send-whatsapp-action-schema.ts` e `send-whatsapp-action-settings-schema.ts`.
  - `twenty-server`: `engine/core-modules/twenty-config/config-variables.ts` (variáveis `WHATSAPP_SERVICE_URL` e `WHATSAPP_SERVICE_KEY`), `modules/workflow/workflow-executor/factories/workflow-action.factory.ts`, `workflow-executor.module.ts`, `workflow-actions/types/workflow-action.type.ts`, `workflow-actions/types/workflow-action-settings.type.ts`, `modules/workflow/workflow-builder/workflow-version-step/workflow-version-step-operations.workspace-service.ts` e a pasta nova `workflow-actions/send-whatsapp/`.
  - `twenty-front`: `modules/workflow/types/Workflow.ts`, `workflow-variables/utils/generate/computeStepOutputSchema.ts`, `workflow-steps/components/WorkflowStepDetail.tsx`, `WorkflowRunStepNodeDetail.tsx`, `workflow-actions/constants/CoreActions.ts`, `utils/getActionIcon.ts`, `getActionIconColorOrThrow.ts`, `getActionIconStrokeOrThrow.ts`, `generated/graphql.ts` (valor do enum, ajuste manual), e os novos `constants/actions/SendWhatsappAction.ts` e `send-whatsapp-action/`.
  - Variáveis no Railway (`twenty-server` e `twenty-worker`): `WHATSAPP_SERVICE_URL` (ex.: `https://meta-leads-production-f9af.up.railway.app`) e `WHATSAPP_SERVICE_KEY` (o mesmo valor de `WHATSAPP_ONBOARDING_KEY` do `lenscorp-meta-leads`).
  - Só funciona com a imagem própria (ver item abaixo); a imagem oficial `twentycrm/twenty` não tem essa ação.
- **Imagem própria** (`.github/workflows/lenscorp-docker-image.yaml`). Motivo: gerar a imagem com as customizações acima. Roda ao enviar uma tag `lenscorp/vX.Y.Z` e publica `ghcr.io/lenscorp-ia/crm-lenscorp:vX.Y.Z` (alvo `twenty` do Dockerfile oficial). `twenty-server` e `twenty-worker` no Railway usam essa imagem no lugar de `twentycrm/twenty`. Ao atualizar o upstream, criar a tag nova no commit do merge.
- **Card do Kanban colorido com WhatsApp não lido**. Motivo: destacar no funil o lead que mandou mensagem ainda não lida. O card fica avermelhado, com faixa à esquerda, quando o campo personalizado `statusWhatsapp` (SELECT "WhatsApp", mantido pelo `lenscorp-meta-leads`) vale `NAO_LIDA`. O Twenty só busca campos visíveis no card, então o campo "WhatsApp" precisa estar ativo na visualização Kanban. Arquivos (`twenty-front/src/modules/object-record/`): `record-board/record-board-card/components/RecordBoardCard.tsx` (atributo `data-whatsapp-unread`), `record-card/components/RecordCard.tsx` (estilo desse atributo) e o novo `record-board/record-board-card/utils/isWhatsappUnreadRecord.ts`.
