'use client';
import { useState, useEffect, useMemo } from 'react';
import { getProducts } from '@/lib/api';
import ProductCard from '@/components/ProductCard';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Page khulte hi products ek dafa load karo
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getProducts();
        if (!cancelled) setAllProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) {
          setError('Products load nahi ho sakay. Please dobara try karein.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    // URL se ?q=chair support
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setQuery(q);

    return () => {
      cancelled = true;
    };
  }, []);

  // Typing ke sath hi results update honge
  const results = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];

    return allProducts.filter((p) => {
      const variantText = (p.variants || [])
        .map((v) => `${v.name || ''} ${(v.options || []).join(' ')}`)
        .join(' ');

      const haystack = [p.name, p.description, p.category, p.tag, variantText]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      // Har word product text mein hona chahiye
      return words.every((w) => haystack.includes(w));
    });
  }, [query, allProducts]);

  const hasQuery = query.trim().length > 0;

  const handleSubmit = (e) => {
    e.preventDefault(); // results already live update ho rahe hain
  };

  return (
    <main className="max-w-6xl mx-auto px-8 py-16">
      <h1 className="font-display text-3xl mb-8">Search Products</h1>

      <form onSubmit={handleSubmit} className="flex gap-3 mb-10 max-w-xl">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for products..."
          className="flex-1 border border-black/10 rounded px-3 py-2.5 text-sm"
          autoFocus
        />
        <button type="submit" className="bg-ink text-white px-6 py-2.5 rounded font-medium">
          Search
        </button>
      </form>

      {loading && <p className="text-inksoft">Loading products...</p>}

      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && !hasQuery && (
        <p className="text-inksoft">Type something to search products.</p>
      )}

      {!loading && !error && hasQuery && results.length === 0 && (
        <p className="text-inksoft">
          No products found for &quot;{query.trim()}&quot;.
        </p>
      )}

      {!loading && !error && hasQuery && results.length > 0 && (
        <p className="text-inksoft text-sm mb-6">
          {results.length} result{results.length > 1 ? 's' : ''} found
        </p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {results.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </main>
  );
}