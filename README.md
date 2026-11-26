# Hestia

Central de Facilities feita com Next.js, React e TypeScript. O projeto usa componentes separados para abertura e consulta de solicitações, tratamento do Facilities e calendário financeiro.

## Executar localmente

1. Instale o Node.js e o pnpm.
2. Na pasta do projeto, execute `pnpm install`.
3. Execute `pnpm dev` e abra `http://localhost:3000`.

Use `pnpm lint` para validar o código e `pnpm build` para gerar a versão de produção.

## Persistência nesta etapa

Solicitações e vencimentos ficam no `localStorage`; os anexos ficam no IndexedDB do navegador. Esses dados não são compartilhados entre dispositivos nem usuários. O acesso ao Facilities ainda é apenas demonstrativo, sem autenticação ou banco de dados no servidor.

## Organização

- `app/`: layout e rota principal do Next.js.
- `components/`: interface e fluxos da Central de Facilities.
- `lib/`: modelos, validação e persistência local.
