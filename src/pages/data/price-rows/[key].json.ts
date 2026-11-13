// Static rows files of the price calculator: /data/price-rows/all.json plus one per country with rows.
// An unpinned or country-only PriceCalculator does not inline its rows (they made the HTML over 2 MB);
// src/scripts/price-calc.ts fetches the file named in the page's model.rowsSrc instead. Same rows as the
// page by construction: both read calculatorRows() and rowsForKey() (src/components/tools/price-data.ts).
// Not a page: no sitemap entry, and robots.txt is unchanged.
import type { APIRoute, GetStaticPaths } from 'astro';
import { calculatorRows, rowsBody } from '@/components/tools/price-data';
import { rowsForKey, rowsKeys } from '@/components/tools/price-rows';

export const getStaticPaths = (async () => {
  const { all } = await calculatorRows();
  return rowsKeys(all).map((key) => ({ params: { key } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const { all } = await calculatorRows();
  return new Response(rowsBody(rowsForKey(all, String(params.key))), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
