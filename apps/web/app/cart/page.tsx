import Link from 'next/link';
import type { Metadata } from 'next';

import { CartPageClient } from '../../components/CartPageClient';

export const metadata: Metadata = { title: 'Cart', robots: { index: false, follow: false } };

export default function CartPage() {
  return (
    <main className="container page-shell">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Cart</li>
        </ol>
      </nav>
      <CartPageClient />
    </main>
  );
}
