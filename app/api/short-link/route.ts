import { NextRequest, NextResponse } from 'next/server';
import { shopeeRequest } from '@/lib/shopee';

export async function POST(request: NextRequest) {
  try {
    const { originUrl, subIds = [] } = await request.json();
    if (typeof originUrl !== 'string') return NextResponse.json({ error: 'Informe a URL do produto.' }, { status: 400 });
    const parsed = new URL(originUrl);
    if (parsed.protocol !== 'https:' || !/shopee\./i.test(parsed.hostname)) return NextResponse.json({ error: 'Informe uma URL HTTPS válida da Shopee.' }, { status: 400 });
    const safeUrl = JSON.stringify(originUrl);
    const safeSubIds = JSON.stringify(Array.isArray(subIds) ? subIds.slice(0, 5).map(String) : []);
    const query = `mutation { generateShortLink(input: { originUrl: ${safeUrl}, subIds: ${safeSubIds} }) { shortLink } }`;
    const data = await shopeeRequest<{ generateShortLink: { shortLink: string } }>(query);
    return NextResponse.json({ shortLink: data.generateShortLink.shortLink });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Falha ao gerar link.' }, { status: 502 });
  }
}
