import React, { useEffect, useState } from 'react';
import { MessageCircle, ShoppingBag, X, Check } from 'lucide-react';
import { Product, SiteContent } from '../types/boutique';
import {
  CATEGORY_LABELS,
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductModalProps {
  product: Product | null;
  siteContent: SiteContent;
  onClose: () => void;
  onAddToCart: (product: Product, size: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  siteContent,
  onClose,
  onAddToCart,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'One Size');
      setJustAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeSize = selectedSize || product.sizes[0] || 'One Size';
  const whatsappUrl = buildWhatsAppUrl(
    buildSingleProductWhatsAppMessage(product, activeSize, siteContent.brandName),
    siteContent.whatsappIntl
  );

  const handleAdd = () => {
    if (!product.inStock) return;
    onAddToCart(product, activeSize);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#141311]/75 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Modal dialog */}
      <div className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FAF7F2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#34302A] shadow-2xl grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 inline-flex items-center justify-center w-10 h-10 bg-[#FAF7F2]/90 dark:bg-[#141311]/90 text-[#141311] dark:text-[#F5EFE4] hover:bg-[#141311] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#141311] transition-colors cursor-pointer"
          aria-label="Close product details"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Visual column */}
        <div className="aspect-[3/4] md:aspect-auto md:min-h-[540px] bg-[#F1EBE0] dark:bg-[#1E1B17]">
          <ProductVisual product={product} />
        </div>

        {/* Contiguous purchase module */}
        <div className="flex flex-col justify-between p-6 sm:p-9 lg:p-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] tracking-[0.08em] uppercase text-[#686054] dark:text-[#A99F8F]">
              <span>{CATEGORY_LABELS[product.category]}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.sku}</span>
              {product.isNewArrival && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
                    New Arrival
                  </span>
                </>
              )}
            </div>

            <h2
              id="product-modal-title"
              className="mt-3 font-serif text-3xl sm:text-[34px] font-medium leading-[1.15] text-[#141311] dark:text-[#F5EFE4]"
            >
              {product.name}
            </h2>

            <p className="mt-3 text-[22px] font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
              {formatNaira(product.priceNgn)}
            </p>

            <div className="mt-5 pt-5 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
              <p className="text-[14px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6]">
                {product.description}
              </p>
              <p className="mt-3 text-[12.5px] leading-[1.6] text-[#686054] dark:text-[#A99F8F]">
                {product.craftsmanshipNote}
              </p>
            </div>

            {/* Color & availability */}
            <div className="mt-5 flex items-center justify-between text-[13px] text-[#3F3A32] dark:text-[#CFC6B6]">
              <span className="flex items-center gap-2">
                <span
                  className="inline-block w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/25"
                  style={{ backgroundColor: product.colorHex }}
                  aria-hidden="true"
                />
                <span>{product.colorName}</span>
              </span>
              <span
                className={
                  product.inStock
                    ? 'text-[#445C3E] dark:text-[#9FC993] font-medium'
                    : 'text-[#8C3B30] dark:text-[#E89B90] font-medium'
                }
              >
                {product.inStock ? 'In Stock' : 'Sold Out'}
              </span>
            </div>

            {/* Size Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[12px] tracking-[0.08em] uppercase text-[#686054] dark:text-[#A99F8F] font-medium">
                  Select Size
                </span>
                <span className="text-[12px] text-[#141311] dark:text-[#F5EFE4] font-medium">
                  {activeSize}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const isSelected = size === activeSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[54px] px-3.5 py-2.5 text-[12.5px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] border-[#141311] dark:border-[#C6A667]'
                          : 'bg-[#FAF7F2] dark:bg-[#1F1C18] text-[#24211D] dark:text-[#EAE2D3] border-[#D9CFC0] dark:border-[#3A352D] hover:border-[#141311] dark:hover:border-[#DFCCA2]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary actions */}
          <div className="mt-8 pt-6 border-t border-[#E5DCCB] dark:border-[#2E2A23] space-y-3">
            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className={`w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[13px] font-semibold tracking-[0.06em] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                justAdded
                  ? 'bg-[#8A6A2E] text-[#FAF7F2]'
                  : 'bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
                  {product.inStock ? 'Add to Bag' : 'Currently Sold Out'}
                </>
              )}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[13px] font-semibold tracking-[0.04em] border border-[#141311] dark:border-[#C6A667]/70 text-[#141311] dark:text-[#F5EFE4] hover:bg-[#F3EDE2] dark:hover:bg-[#24201B] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              Order This Piece on WhatsApp
            </a>

            <p className="text-[11.5px] text-center text-[#686054] dark:text-[#A99F8F] pt-1">
              Free Lagos delivery on orders of{' '}
              <span className="tabular-nums font-medium">
                {formatNaira(siteContent.freeLagosThresholdNgn)}
              </span>{' '}
              or above.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
