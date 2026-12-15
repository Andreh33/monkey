// Bound each libSQL response even when the full catalogue includes gallery URLs
// and descriptions. The primary key is unique even for simultaneous imports.
export async function allProductRows<T extends { id: string }>(
  read: (after: string | undefined, take: number) => Promise<T[]>,
) {
  const rows: T[] = [];
  const take = 500;
  for (;;) {
    const page = await read(rows.at(-1)?.id, take);
    rows.push(...page);
    if (page.length < take) return rows;
  }
}
