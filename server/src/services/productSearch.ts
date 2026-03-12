import axios from 'axios';

export interface ExternalProduct {
  externalId: string;
  name: string;
  brand?: string;
  description?: string;
  imageUrl?: string;
  productUrl?: string;
  source: string;
}

async function searchOpenFoodFacts(query: string): Promise<ExternalProduct[]> {
  try {
    const response = await axios.get('https://world.openfoodfacts.org/cgi/search.pl', {
      params: {
        search_terms: query,
        json: 1,
        page_size: 10,
        fields: 'id,product_name,brands,image_url,generic_name',
      },
      timeout: 5000,
    });

    const products = response.data?.products || [];
    return products
      .filter((p: Record<string, string>) => p.product_name)
      .map((p: Record<string, string>) => ({
        externalId: p.id || p._id,
        name: p.product_name,
        brand: p.brands?.split(',')[0]?.trim(),
        description: p.generic_name || undefined,
        imageUrl: p.image_url || undefined,
        productUrl: `https://world.openfoodfacts.org/product/${p.id || p._id}`,
        source: 'openfoodfacts',
      }))
      .slice(0, 8);
  } catch {
    return [];
  }
}

async function searchOpenBeautyFacts(query: string): Promise<ExternalProduct[]> {
  try {
    const response = await axios.get('https://world.openbeautyfacts.org/cgi/search.pl', {
      params: {
        search_terms: query,
        json: 1,
        page_size: 10,
        fields: 'id,product_name,brands,image_url',
      },
      timeout: 5000,
    });

    const products = response.data?.products || [];
    return products
      .filter((p: Record<string, string>) => p.product_name)
      .map((p: Record<string, string>) => ({
        externalId: p.id || p._id,
        name: p.product_name,
        brand: p.brands?.split(',')[0]?.trim(),
        imageUrl: p.image_url || undefined,
        productUrl: `https://world.openbeautyfacts.org/product/${p.id || p._id}`,
        source: 'openbeautyfacts',
      }))
      .slice(0, 8);
  } catch {
    return [];
  }
}

const FOOD_SLUGS = new Set([
  'food-dining', 'restaurants', 'grocery-pantry', 'snacks-beverages', 'coffee-tea',
]);

const BEAUTY_SLUGS = new Set([
  'beauty-personal-care', 'skincare', 'makeup', 'hair-care', 'body-care', 'fragrance',
]);

export async function searchExternalProducts(
  query: string,
  categorySlug?: string,
): Promise<ExternalProduct[]> {
  const isFood = categorySlug && FOOD_SLUGS.has(categorySlug);
  const isBeauty = categorySlug && BEAUTY_SLUGS.has(categorySlug);

  if (isBeauty) {
    return searchOpenBeautyFacts(query);
  }

  if (isFood || !categorySlug) {
    // Search food facts for food categories or when no category is specified
    const results = await searchOpenFoodFacts(query);
    if (results.length > 0 || isFood) return results;
  }

  return [];
}
