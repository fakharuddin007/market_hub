type Listing = { id: string; title: string; description: string; priceMinor: number; currency: string; images: { id: string }[] };
type Category = { id: string; name: string; slug: string };
type Catalog = { items: Listing[]; total: number; page: number; limit: number };

const API = 'http://localhost:3001';

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(API + path, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load ' + path);
  return response.json();
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const { q = '', category = '', page = '1' } = await searchParams;

  const query = new URLSearchParams({ page });
  if (q) query.set('q', q);
  if (category) query.set('category', category);

  const [catalog, categories] = await Promise.all([
    getJson<Catalog>(`/catalog?${query}`),
    getJson<Category[]>('/catalog/categories'),
  ]);

  const lastPage = Math.max(1, Math.ceil(catalog.total / catalog.limit));
  const pageLink = (n: number) => {
    const next = new URLSearchParams(query);
    next.set('page', String(n));
    return `/?${next}`;
  };

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-3xl font-bold">MarketHub</h1>

      <form className="mb-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search products" aria-label="Search products" className="flex-1 rounded border p-2" />
        <div className="relative">
          <select
            name="category"
            defaultValue={category}
            aria-label="Category"
            className="h-full appearance-none rounded border bg-background py-2 pl-3 pr-10"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
                <svg
            aria-hidden="true"
            viewBox="0 0 12 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="pointer-events-none absolute right-4 top-1/2 h-2 w-3 -translate-y-1/2"
          >
            <path d="M1 1.5l5 5 5-5" />
          </svg>
        </div>
        <button className="rounded border px-4 py-2 font-semibold">Search</button>
      </form>

      {catalog.items.length === 0 && <p>No products found.</p>}

      <ul className="grid gap-4 sm:grid-cols-2">
        {catalog.items.map((item) => (
          <li key={item.id} className="rounded-lg border p-4">
                        {item.images[0] && (
              <img
                src={`${API}/catalog/images/${item.images[0].id}`}
                alt={item.title}
                className="mb-3 aspect-square w-full rounded object-cover"
              />
            )}
            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p>{item.description}</p>
            <p className="mt-2 font-bold">{item.currency} {(item.priceMinor / 100).toFixed(2)}</p>
          </li>
        ))}
      </ul>

      <nav className="mt-6 flex items-center gap-4">
        {catalog.page > 1 && <a href={pageLink(catalog.page - 1)}>Previous</a>}
        <span>Page {catalog.page} of {lastPage}</span>
        {catalog.page < lastPage && <a href={pageLink(catalog.page + 1)}>Next</a>}
      </nav>
    </main>
  );
}