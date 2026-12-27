/**
 * Supabase returns at most 1,000 rows per request. This pages through a query until every row is loaded.
 * Usage: const rows = await fetchAllRows((from, to) => supabase.from('leads').select('*').range(from, to))
 */
export async function fetchAllRows<T = any>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>, size = 1000): Promise<T[]> {
  const all: T[] = []
  for (let from = 0; ; from += size) {
    const { data, error } = await page(from, from + size - 1)
    // "Requested range not satisfiable" = no rows past the end (count was an exact multiple of the page size)
    if (error && (error.code === 'PGRST103' || /range not satisfiable/i.test(String(error.message || '')))) break
    if (error) throw error
    all.push(...(data || []))
    if (!data || data.length < size) break
  }
  return all
}
