'use client';

import { useId, useRef, useState } from 'react';

import { useModalFocus } from './a11y';
import { JBIcon } from './JBIcons';
import { PriceDisplay } from './PriceDisplay';
import { UIButton } from './ui/button';
import {
  JB_CONTACT_PHONE_BARE,
  JB_CONTACT_PHONE_DISPLAY,
  JB_CONTACT_PHONE_TEL,
  copyToClipboard,
} from '../lib/business-contact';
import type { Product } from '../lib/catalog';

type FallbackEnquiryDialogProps = {
  open: boolean;
  onClose: () => void;
  product: Pick<Product, 'id' | 'name' | 'price' | 'productType' | 'categoryName' | 'slug'>;
};

/**
 * Accessible availability enquiry dialog for local fallback catalogue items.
 *
 * Fallback catalogue products are visual previews rather than confirmed live
 * backend inventory. This dialog lets customers enquire directly with JB
 * Mercantile (phone, WhatsApp, or copying the product reference) without
 * creating false inventory or fake orders.
 */
export function FallbackEnquiryDialog({ open, onClose, product }: FallbackEnquiryDialogProps) {
  const titleId = useId();
  const descId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useModalFocus({ active: open, onClose, initialFocusRef: closeRef });
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const referenceCode = product.id.toUpperCase();
  const whatsappDigits = JB_CONTACT_PHONE_BARE.replace(/[^\d]/g, '');
  const enquiryText = `Hello JB Mercantile, I would like to check stock availability and sizes for "${product.name}" (Ref: ${referenceCode}, listed at KES ${product.price.toLocaleString('en-KE')}).`;
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(enquiryText)}`;

  async function handleCopy() {
    const ok = await copyToClipboard(`${product.name} — Ref: ${referenceCode} (KES ${product.price.toLocaleString('en-KE')})`);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }

  return (
    <div
      className="jb-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="jb-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <div className="jb-modal-dialog__header">
          <div>
            <p className="eyebrow">Catalogue Preview · Availability Enquiry</p>
            <h2 id={titleId}>{product.name}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="jb-modal-dialog__close"
            onClick={onClose}
            aria-label="Close availability enquiry dialog"
          >
            <JBIcon name="close" size={18} />
          </button>
        </div>

        <div className="jb-modal-dialog__body">
          <div className="jb-enquiry-summary">
            <span className="jb-enquiry-summary__price">
              <PriceDisplay price={product.price} />
            </span>
            <span className="jb-enquiry-summary__meta">
              Ref: {referenceCode}
              {product.productType ? ` · ${product.productType}` : ''}
            </span>
          </div>

          <p id={descId} className="muted-copy">
            This item is displayed from our visual product catalogue preview. Live online checkout is enabled once store
            inventory is synced. Reach JB Mercantile directly to confirm current availability, sizes, and delivery
            across Kenya.
          </p>

          <div className="jb-enquiry-actions">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="button jb-enquiry-actions__btn"
            >
              Enquire on WhatsApp
            </a>
            <a href={JB_CONTACT_PHONE_TEL} className="button button--secondary jb-enquiry-actions__btn">
              Call {JB_CONTACT_PHONE_DISPLAY}
            </a>
            <UIButton
              type="button"
              variant="secondary"
              size="md"
              className="jb-enquiry-actions__btn"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <JBIcon name="check" size={16} /> Reference copied
                </>
              ) : (
                'Copy product reference'
              )}
            </UIButton>
          </div>
        </div>
      </div>
    </div>
  );
}
