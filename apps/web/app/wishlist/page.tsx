import Link from 'next/link';
import type { Metadata } from 'next';

import { WishlistPageClient } from '../../components/WishlistPageClient';

export const metadata: Metadata = { title: 'Wishlist', robots: { index: false, follow: false } };

export default function WishlistPage() {
  return (
    <main className="container page-shell">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Wishlist</li>
        </ol>
      </nav>
      <WishlistPageClient />
    </main>
  );
}
