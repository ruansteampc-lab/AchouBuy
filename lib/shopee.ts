import { createHash } from 'crypto';

const ENDPOINT = 'https://open-api.affiliate.shopee.com.br/graphql';

export async function shopeeRequest<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const appId = process.env.SHOPEE_APP_ID;
  const secret = process.env.SHOPEE_SECRET;
  if (!appId || !secret) throw new Error('Configure SHOPEE_APP_ID e SHOPEE_SECRET nas variáveis de ambiente da Vercel.');

  // Assine exatamente o JSON que será enviado no corpo da requisição.
  const body = JSON.stringify({ query, variables });
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = createHash('sha256').update(appId + timestamp + body + secret).digest('hex');

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`,
    },
    body,
    cache: 'no-store',
  });

  const json = await response.json();
  if (!response.ok) throw new Error(`Shopee HTTP ${response.status}: ${JSON.stringify(json)}`);
  if (json.errors?.length) throw new Error(json.errors.map((e: { message?: string }) => e.message || 'Erro GraphQL').join('; '));
  return json.data as T;
}
