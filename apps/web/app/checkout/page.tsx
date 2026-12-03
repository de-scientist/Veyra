import Link from 'next/link';
import type { Metadata } from 'next';

import { CheckoutPageClient } from '../../components/CheckoutPageClient';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return (
    <main className="container page-shell">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/cart">Cart</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Checkout</li>
        </ol>
      </nav>
      <CheckoutPageClient />
    </main>
  );
}
