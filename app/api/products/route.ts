import { NextRequest, NextResponse } from 'next/server';
import { shopeeRequest } from '@/lib/shopee';

export const dynamic = 'force-dynamic';

const PRODUCT_QUERY = `query ProductOffers($keyword: String, $sortType: Int, $page: Int, $limit: Int) {
  productOfferV2(keyword: $keyword, sortType: $sortType, page: $page, limit: $limit) {
    nodes {
      itemId productName productLink offerLink imageUrl priceMin priceMax priceDiscountRate
      sales ratingStar commissionRate sellerCommissionRate shopeeCommissionRate commission
      shopId shopName shopType periodStartTime periodEndTime
    }
    pageInfo { page limit hasNextPage }
  }
}`;

type ShopeeProduct = {
  itemId: string | number; productName: string; productLink?: string; offerLink?: string; imageUrl?: string;
  priceMin?: string | number; priceMax?: string | number; priceDiscountRate?: number;
  sales?: number; ratingStar?: string | number; commissionRate?: string | number;
  commission?: string | number; shopName?: string; periodStartTime?: number; periodEndTime?: number;
};

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const keyword = params.get('q')?.trim() || null;
    const page = Math.max(1, Number(params.get('page') || 1));
    const limit = Math.min(50, Math.max(1, Number(params.get('limit') || 30)));
    const sort = params.get('sort') || 'sales';
    const sortType = sort === 'commission' ? 5 : sort === 'price_desc' ? 3 : sort === 'price_asc' ? 4 : sort === 'relevance' ? 1 : 2;
    const data = await shopeeRequest<{ productOfferV2: { nodes: ShopeeProduct[]; pageInfo: unknown } }>(PRODUCT_QUERY, { keyword, sortType, page, limit });
    const products = (data.productOfferV2?.nodes || []).map((p) => {
      const rate = Number(p.commissionRate || 0);
      const price = Number(p.priceMin || p.priceMax || 0);
      return {
        id: String(p.itemId), name: p.productName, productLink: p.productLink || '', offerLink: p.offerLink || '',
        image: p.imageUrl || '', price, priceMax: Number(p.priceMax || price),
        commissionRate: rate <= 1 ? rate * 100 : rate,
        commission: Number(p.commission || (price * rate)), sales: Number(p.sales || 0),
        rating: Number(p.ratingStar || 0), shop: p.shopName || 'Loja Shopee',
        discount: Number(p.priceDiscountRate || 0),
        offerEndsAt: p.periodEndTime ? new Date(p.periodEndTime * 1000).toISOString() : null,
      };
    });
    return NextResponse.json({ products, pageInfo: data.productOfferV2?.pageInfo || null, source: 'shopee' });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Falha ao consultar Shopee.' }, { status: 502 });
  }
}
