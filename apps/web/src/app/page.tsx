type Listing = {
  id: string;
  title: string;
  description: string;
  priceMinor: number;
  currency: string;
};

async function getListings(): Promise<Listing[]> {
  const response = await fetch('http://localhost:3001/catalog', {
    cache: 'no-store', // always get the latest products
  });
  if (!response.ok) throw new Error('Could not load products');
  return response.json();
}

export default async function Home() {
  const listings = await getListings();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-3xl font-bold">MarketHub</h1>

      {listings.length === 0 && <p>No products yet.</p>}

      <ul className="grid gap-4 sm:grid-cols-2">
        {listings.map((item) => (
          <li key={item.id} className="rounded-lg border p-4">
            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p>{item.description}</p>
            <p className="mt-2 font-bold">
              {item.currency} {(item.priceMinor / 100).toFixed(2)}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}