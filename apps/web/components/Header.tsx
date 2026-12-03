'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

import { AccountMenu, AccountMenuSkeleton } from './AccountMenu';
import { JBIcon } from './JBIcons';
import { JBLogo } from './JBLogo';
import { SearchBar } from './SearchBar';
import { ThemeToggle } from './ThemeProvider';
import { Sheet } from './ui/sheet';
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink } from './ui/navigation-menu';
import {
  JB_CONTACT_PHONE_DISPLAY,
  JB_CONTACT_PHONE_TEL,
  JB_DELIVERY_MESSAGE,
  JB_DELIVERY_MESSAGE_SHORT,
} from '../lib/business-contact';
import { can } from '../lib/admin-api';
import { departments } from '../lib/catalog';
import { useSession } from '../lib/session';
import {
  CART_UPDATED_EVENT,
  WISHLIST_UPDATED_EVENT,
  getCart,
  getUnreadCount,
  getWishlist,
} from '../lib/shopping-api';
import { getNavCategories, getNavCollections, type NavCategory } from '../lib/storefront-client';

/**
 * Seed-verified fallback: `weekend-edit` ships in `prisma/seed.catalogue.ts`.
 * The header prefers the first live collection and only falls back here when
 * the catalogue API is unreachable — never a dead link.
 */
const COLLECTIONS_FALLBACK_HREF = '/collections/weekend-edit';

export function Header() {
  const { status, session } = useSession();
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchToggleRef = useRef<HTMLButtonElement>(null);
  // Live catalogue categories (grouped under the static department pillars).
  // Navigation degrades to department links alone if the fetch fails.
  const [navCategories, setNavCategories] = useState<NavCategory[]>([]);
  // Live collections for the Collections destination (fallback above).
  const [collectionsHref, setCollectionsHref] = useState(COLLECTIONS_FALLBACK_HREF);

  useEffect(() => {
    let mounted = true;
    getNavCategories().then((categories) => {
      if (mounted) setNavCategories(categories);
    }).catch(() => undefined);
    getNavCollections().then((collections) => {
      if (mounted && collections.length > 0 && collections[0]) {
        setCollectionsHref(`/collections/${collections[0].slug}`);
      }
    }).catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  // Cart count revalidates from the authoritative backend cart on mount,
  // on session change (login/logout triggers server-side guest→user merge),
  // and whenever any component reports a cart mutation via CART_UPDATED_EVENT.
  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      getCart().then((cart) => {
        if (mounted) setCartCount(cart.itemCount);
      }).catch(() => undefined);
    };
    refresh();
    window.addEventListener(CART_UPDATED_EVENT, refresh);
    return () => {
      mounted = false;
      window.removeEventListener(CART_UPDATED_EVENT, refresh);
    };
  }, [status]);

  // Wishlist count follows the same backend-authoritative pattern so cards,
  // PDP, and the navbar stay in sync without a reload.
  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      getWishlist().then((wishlist) => {
        if (mounted) setWishlistCount(wishlist.items.length);
      }).catch(() => undefined);
    };
    refresh();
    window.addEventListener(WISHLIST_UPDATED_EVENT, refresh);
    return () => {
      mounted = false;
      window.removeEventListener(WISHLIST_UPDATED_EVENT, refresh);
    };
  }, [status]);

  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      getUnreadCount().then((result) => {
        if (mounted) setUnreadCount(result.unreadCount);
      }).catch(() => undefined);
    };
    refresh();
    const interval = setInterval(refresh, 60000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // Close the inline search panel and mobile drawer after navigation.
  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchOpen(false);
        searchToggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  const departmentCategories = (pillar: string) =>
    navCategories.filter((category) => category.pillar === pillar && category.parentSlug === pillar);

  return (
    <>
      <div className="utility-bar" role="region" aria-label="Store information">
        <div className="container utility-bar__inner">
          <div className="utility-bar__group">
            <a
              className="utility-bar__link utility-bar__link--phone"
              href={JB_CONTACT_PHONE_TEL}
              aria-label={`Call JB Mercantile on ${JB_CONTACT_PHONE_DISPLAY}`}
            >
              <JBIcon name="phone" size={14} />
              <span>{JB_CONTACT_PHONE_DISPLAY}</span>
            </a>
            <span className="utility-bar__divider" aria-hidden="true" />
            <span className="utility-bar__item">
              <JBIcon name="truck" size={14} />
              <span className="utility-bar__delivery-full">{JB_DELIVERY_MESSAGE}</span>
              <span className="utility-bar__delivery-short">{JB_DELIVERY_MESSAGE_SHORT}</span>
            </span>
          </div>
          <div className="utility-bar__group utility-bar__group--desktop">
            <span className="utility-bar__item utility-bar__item--desktop">
              <JBIcon name="lock" size={14} />
              Secure M-Pesa payments
            </span>
            <span className="utility-bar__divider utility-bar__item--desktop" aria-hidden="true" />
            <Link href="/shop" className="utility-bar__link utility-bar__link--desktop">
              Shop new arrivals
            </Link>
          </div>
        </div>
      </div>
      <header className="site-header">
        <div className="container site-header__inner">
          <div className="site-header__start">
            <button
              type="button"
              className="header-menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="jb-mobile-nav"
              aria-label="Open navigation menu"
              onClick={() => setMenuOpen(true)}
            >
              <JBIcon name="menu" size={20} />
            </button>

            <Link href="/" className="brand" aria-label="JB Mercantile home">
              <JBLogo variant="compact" alt="" />
            </Link>
          </div>

          <HeaderDeptNav
            pathname={pathname}
            navCategories={navCategories}
            departmentCategories={departmentCategories}
            collectionsHref={collectionsHref}
          />

          <div className="header-actions">
            {/* Single primary search control: expanding panel (mobile uses the drawer link). */}
            <button
              ref={searchToggleRef}
              type="button"
              className={`header-action-btn${searchOpen ? ' is-active' : ''}`}
              aria-expanded={searchOpen}
              aria-controls="jb-header-search"
              aria-label={searchOpen ? 'Close search' : 'Search products'}
              onClick={() => setSearchOpen((v) => !v)}
            >
              <JBIcon name={searchOpen ? 'close' : 'search'} />
              <span className="header-label">Search</span>
            </button>
            {status === 'authenticated' && session ? (
              <AccountMenu session={session} />
            ) : status === 'loading' ? (
              <AccountMenuSkeleton />
            ) : (
              <Link
                href="/login"
                className={`header-action-link${pathname === '/login' ? ' is-active' : ''}`}
                aria-current={pathname === '/login' ? 'page' : undefined}
                aria-label="Sign in to JB Mercantile"
              >
                <JBIcon name="user" />
                <span className="header-label">Sign in</span>
              </Link>
            )}
            <Link
              href="/account/notifications"
              className={`header-action-link header-action--desktop-only${pathname === '/account/notifications' ? ' is-active' : ''}`}
              aria-current={pathname === '/account/notifications' ? 'page' : undefined}
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            >
              <JBIcon name="bell" />
              <span className="header-label header-label--wide">Notifications</span>
              {unreadCount ? <span className="header-count">{unreadCount}</span> : null}
            </Link>
            <Link
              href="/wishlist"
              className={`header-action-link header-action--tablet-up${pathname === '/wishlist' ? ' is-active' : ''}`}
              aria-current={pathname === '/wishlist' ? 'page' : undefined}
              aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} saved` : ''}`}
            >
              <JBIcon name="heart" />
              <span className="header-label header-label--wide">Wishlist</span>
              {wishlistCount ? <span className="header-count">{wishlistCount}</span> : null}
            </Link>
            <Link
              href="/cart"
              className={`header-action-link header-action-link--cart${pathname === '/cart' ? ' is-active' : ''}`}
              aria-current={pathname === '/cart' ? 'page' : undefined}
              aria-label={`Shopping cart${cartCount ? `, ${cartCount} items` : ''}`}
            >
              <JBIcon name="cart" />
              <span className="header-label">Cart</span>
              {cartCount ? <span className="header-count">{cartCount}</span> : null}
            </Link>
            <div className="header-action--desktop-only">
              <ThemeToggle compact />
            </div>
          </div>
        </div>
        {searchOpen ? (
          <div className="header-search-panel">
            <div className="container header-search-panel__inner" id="jb-header-search">
              <SearchBar autoFocus />
            </div>
          </div>
        ) : null}
      </header>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} label="Site navigation" className="mobile-drawer">
        <div id="jb-mobile-nav" className="mobile-drawer__shell">
          <div className="mobile-drawer__header">
            <Link href="/" className="brand" aria-label="JB Mercantile home" onClick={() => setMenuOpen(false)}>
              <JBLogo variant="compact" alt="" height={26} />
            </Link>
            <button
              type="button"
              className="header-menu-toggle header-menu-toggle--visible"
              aria-label="Close navigation menu"
              onClick={() => setMenuOpen(false)}
            >
              <JBIcon name="close" size={20} />
            </button>
          </div>
          <nav aria-label="Mobile navigation" className="mobile-drawer__nav">
            <div className="mobile-drawer__section">
              <Link
                href="/search"
                className="mobile-drawer__search-link"
                aria-current={pathname === '/search' ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <JBIcon name="search" size={18} />
                <span>Search JB Mercantile…</span>
              </Link>
            </div>

            <div className="mobile-drawer__section">
              <p className="mobile-drawer__section-title">Shop</p>
              <Link
                href="/shop"
                className={pathname === '/shop' ? 'is-active' : undefined}
                aria-current={pathname === '/shop' ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                Shop all products
              </Link>
              {departments.map((department) => (
                <details key={department.slug} className="mobile-drawer__details">
                  <summary className="mobile-drawer__summary">
                    <span>{department.name}</span>
                    <JBIcon name="chevron" size={16} />
                  </summary>
                  <div className="mobile-drawer__sublist">
                    <Link href={`/shop?department=${department.slug}`} onClick={() => setMenuOpen(false)}>
                      All {department.name}
                    </Link>
                    {departmentCategories(department.slug).map((category) => (
                      <Link key={category.slug} href={`/categories/${category.slug}`} onClick={() => setMenuOpen(false)}>
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </details>
              ))}
              <Link
                href={collectionsHref as Route}
                className={pathname?.startsWith('/collections') ? 'is-active' : undefined}
                aria-current={pathname?.startsWith('/collections') ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                Collections
              </Link>
              <Link
                href="/categories"
                className={pathname === '/categories' ? 'is-active' : undefined}
                aria-current={pathname === '/categories' ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                All Categories
              </Link>
            </div>

            <div className="mobile-drawer__section">
              <p className="mobile-drawer__section-title">Account &amp; Shopping</p>
              {status === 'authenticated' && session ? (
                <>
                  <Link href="/account" onClick={() => setMenuOpen(false)}>My Account</Link>
                  <Link href="/account/orders" onClick={() => setMenuOpen(false)}>Orders</Link>
                  <Link href="/account/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
                  {can('dashboard.read', session.roles) ? (
                    <Link href="/admin/dashboard" onClick={() => setMenuOpen(false)}>Admin Dashboard</Link>
                  ) : null}
                </>
              ) : status === 'loading' ? (
                <span className="mobile-nav__loading" role="status" aria-label="Loading account">
                  Loading account…
                </span>
              ) : (
                <Link href="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>
              )}
              <Link href="/account/notifications" onClick={() => setMenuOpen(false)}>
                <span>Notifications</span>
                {unreadCount ? <span className="header-count">{unreadCount}</span> : null}
              </Link>
              <Link href="/wishlist" onClick={() => setMenuOpen(false)}>
                <span>Wishlist</span>
                {wishlistCount ? <span className="header-count">{wishlistCount}</span> : null}
              </Link>
              <Link href="/cart" onClick={() => setMenuOpen(false)}>
                <span>Cart</span>
                {cartCount ? <span className="header-count">{cartCount}</span> : null}
              </Link>
            </div>

            <div className="mobile-drawer__section">
              <p className="mobile-drawer__section-title">Customer Support</p>
              <Link href="/faq" onClick={() => setMenuOpen(false)}>FAQ &amp; Help</Link>
              <Link href="/contact" onClick={() => setMenuOpen(false)}>Contact Us</Link>
              <a
                href={JB_CONTACT_PHONE_TEL}
                className="mobile-drawer__phone-card"
                aria-label={`Call JB Mercantile on ${JB_CONTACT_PHONE_DISPLAY}`}
              >
                <JBIcon name="phone" size={16} />
                <span>Call {JB_CONTACT_PHONE_DISPLAY}</span>
              </a>
            </div>

            <div className="mobile-drawer__footer">
              <span className="eyebrow">Appearance</span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      </Sheet>
    </>
  );
}

/**
 * Department navigation with active states. The active department is read from
 * the query string in an effect (see above) so static prerendering is unaffected.
 */
function HeaderDeptNav({
  pathname,
  navCategories,
  departmentCategories,
  collectionsHref,
}: {
  pathname: string | null;
  navCategories: NavCategory[];
  departmentCategories: (pillar: string) => NavCategory[];
  collectionsHref: string;
}) {
  const [megaOpen, setMegaOpen] = useState(false);
  const megaRef = useRef<HTMLLIElement>(null);
  // The active department reads `?department=` client-side in an effect: the
  // router query hook (even inside Suspense) breaks this app's static
  // prerender from the root layout, while the query string is only ever a
  // progressive enhancement for active-link styling.
  const [activeDept, setActiveDept] = useState<string | null>(null);

  useEffect(() => {
    const read = () => {
      try {
        setActiveDept(new URLSearchParams(window.location.search).get('department'));
      } catch {
        setActiveDept(null);
      }
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [pathname]);

  const onShop = pathname === '/shop';
  // A category page also lights up its department pillar.
  const categorySlug = pathname?.startsWith('/categories/') ? pathname.split('/')[2] : null;
  const categoryPillar = categorySlug ? navCategories.find((c) => c.slug === categorySlug)?.pillar : null;
  const isDeptActive = (slug: string) =>
    (onShop && activeDept === slug) || categoryPillar === slug;
  const collectionsActive = pathname?.startsWith('/collections') ?? false;

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMegaOpen(false);
        (megaRef.current?.querySelector('button') as HTMLElement | null)?.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(event.target as Node)) setMegaOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [megaOpen]);

  // The mega menu closes on navigation (pathname change unmounts nothing here,
  // so close explicitly when the route moves).
  useEffect(() => {
    setMegaOpen(false);
  }, [pathname]);

  return (
    <NavigationMenu label="Main navigation" className="main-nav">
      <li className="nav-item" ref={megaRef}>
        <button
          type="button"
          className={`nav-shop-trigger${megaOpen ? ' is-open' : ''}`}
          aria-expanded={megaOpen}
          aria-haspopup="true"
          onClick={() => setMegaOpen((v) => !v)}
        >
          <span>Shop</span>
          <span className="nav-shop-trigger__chevron" aria-hidden="true">
            <JBIcon name="chevron" size={14} />
          </span>
        </button>
        {megaOpen ? (
          <div className="mega-menu" role="menu" aria-label="Shop departments">
            <div className="mega-menu__grid">
              {departments.map((department) => (
                <div key={department.slug} className="mega-menu__dept">
                  <h3>
                    <Link href={`/shop?department=${department.slug}`} role="menuitem" onClick={() => setMegaOpen(false)}>
                      {department.name}
                    </Link>
                  </h3>
                  <p>{department.tagline}</p>
                  <ul>
                    {departmentCategories(department.slug).map((category) => (
                      <li key={category.slug}>
                        <Link href={`/categories/${category.slug}`} role="menuitem" onClick={() => setMegaOpen(false)}>
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mega-menu__footer">
              <Link href="/shop" role="menuitem" onClick={() => setMegaOpen(false)}>
                <span>Browse all products</span>
                <JBIcon name="arrow-right" size={15} />
              </Link>
              <Link href="/categories" role="menuitem" onClick={() => setMegaOpen(false)}>
                <span>View all categories</span>
              </Link>
            </div>
          </div>
        ) : null}
      </li>
      {departments.map((department) => (
        <NavigationMenuItem key={department.slug}>
          <NavigationMenuLink href={`/shop?department=${department.slug}`} active={isDeptActive(department.slug)}>
            {department.name}
          </NavigationMenuLink>
        </NavigationMenuItem>
      ))}
      <NavigationMenuItem>
        <NavigationMenuLink href={collectionsHref} active={collectionsActive}>
          Collections
        </NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenu>
  );
}
