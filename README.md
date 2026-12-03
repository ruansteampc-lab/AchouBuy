# AchouBuy IA

Painel Next.js para consultar ofertas da Shopee Affiliate Open API (Brasil), filtrar produtos e gerar links curtos de afiliado.

## Variáveis de ambiente na Vercel

Configure em Project Settings → Environment Variables:

- `SHOPEE_APP_ID`: seu App ID.
- `SHOPEE_SECRET`: seu App Secret (mantenha privado; nunca use variável `NEXT_PUBLIC_`).

Depois faça um novo deploy.

## Desenvolvimento local

1. Instale Node.js 20+.
2. `npm install`
3. Copie `.env.example` para `.env.local` e preencha as credenciais.
4. `npm run dev`

## Integração implementada

- `GET /api/products`: consulta `productOfferV2` com busca, paginação e ordenação.
- `POST /api/short-link`: chama `generateShortLink` e devolve o link curto.
- A assinatura SHA-256 é calculada no servidor sobre o corpo JSON exato enviado.
- O Secret nunca é enviado ao navegador.

## Observações

A API é GraphQL. Os campos e operações foram implementados a partir de exemplos públicos de integração da Shopee Affiliate Open API. A validação final depende de uma chamada autenticada com as credenciais da conta, pois permissões e schema efetivo podem variar. A API não fornece necessariamente data de publicação do produto; o Radar de Novidades deverá usar um histórico interno de primeira aparição, sem apresentar isso como data oficial de publicação.
