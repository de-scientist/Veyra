import Link from 'next/link';

import { JBLogo } from './JBLogo';
import { JBIcon } from './JBIcons';
import { departments } from '../lib/catalog';
import { JB_CONTACT_PHONE_DISPLAY, JB_CONTACT_PHONE_TEL } from '../lib/business-contact';
import { getCollections } from '../lib/storefront';

export async function Footer() {
  // Live collections; footer degrades to departments alone on API failure.
  // The authoritative JB contact number is the business-provided
  // +254 741 298268, shared with the utility header via lib/business-contact.
  const collections = await getCollections().catch(() => []);
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>
          <p className="brand brand--small site-footer__brand">
            <JBLogo variant="compact" alt="JB Mercantile" height={30} />
          </p>
          <p className="site-footer__tagline">Fashion • Footwear • Kitchen &amp; Home</p>
          <p>Everyday essentials for Kenya with transparent KES pricing and verified M-Pesa checkout.</p>
          <p className="site-footer__contact">
            <JBIcon name="phone" size={14} />
            <span className="visually-hidden">Call JB Mercantile on </span>
            <a href={JB_CONTACT_PHONE_TEL}>{JB_CONTACT_PHONE_DISPLAY}</a>
          </p>
        </div>
        <nav aria-label="Shop">
          <h4>Shop</h4>
          <ul>
            <li><Link href="/shop">All products</Link></li>
            <li><Link href="/categories">All categories</Link></li>
            {departments.map((department) => (
              <li key={department.slug}>
                <Link href={`/shop?department=${department.slug}`}>{department.name}</Link>
              </li>
            ))}
            {collections.slice(0, 2).map((collection) => (
              <li key={collection.slug}>
                <Link href={`/collections/${collection.slug}`}>{collection.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Customer service">
          <h4>Customer service</h4>
          <ul>
            <li><Link href="/faq">FAQ</Link></li>
            <li><Link href="/contact">Contact us</Link></li>
            <li><Link href="/shipping-policy">Shipping &amp; delivery</Link></li>
            <li><Link href="/returns-policy">Returns &amp; refunds</Link></li>
            <li><Link href="/account/orders">Orders &amp; tracking</Link></li>
          </ul>
        </nav>
        <nav aria-label="About and account">
          <h4>Company &amp; Account</h4>
          <ul>
            <li><Link href="/about">About JB Mercantile</Link></li>
            <li><Link href="/privacy-policy">Privacy policy</Link></li>
            <li><Link href="/terms-and-conditions">Terms &amp; conditions</Link></li>
            <li><Link href="/account">My account</Link></li>
            <li><Link href="/cart">Cart</Link></li>
          </ul>
        </nav>
      </div>
      <div className="site-footer__bottom">
        <div className="container site-footer__bottom-inner">
          <span>© {new Date().getFullYear()} JB Mercantile. All rights reserved.</span>
          <span>Kenya · KES pricing · Verified M-Pesa checkout</span>
        </div>
      </div>
    </footer>
  );
}
