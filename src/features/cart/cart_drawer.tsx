import { ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/features/cart/cart_context';
import { CartCheckoutForm } from '@/features/cart/components/cart_checkout_form';
import { CartItemRow } from '@/features/cart/components/cart_item_row';
import { CartReceipt } from '@/features/cart/components/cart_receipt';
import { CartSummary } from '@/features/cart/components/cart_summary';

export function CartDrawer() {
  const {
    items, subtotal, discount, tax, total, promoCode, promoError,
    isOpen, lastOrder, closeCart, updateQuantity, removeItem,
    applyPromo, clearPromo, placeOrder, dismissReceipt,
  } = useCart();

  const [checkoutMode, setCheckoutMode] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close cart backdrop"
        onClick={closeCart}
        className="absolute inset-0 cursor-pointer bg-black/30 backdrop-blur-[2px]"
      />
      <aside
        data-testid="cart-drawer"
        aria-label="Shopping cart"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-black/10 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-black/8 pb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#111111]" aria-hidden="true" />
            <h2 className="font-[var(--font-display)] text-xl font-medium text-[#111111]">
              Your Order
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={closeCart}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-black/10 text-[#111111] transition hover:bg-[#f5f5f5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {lastOrder ? (
          <CartReceipt
            order={lastOrder}
            onDone={() => {
              dismissReceipt();
              setCheckoutMode(false);
              closeCart();
            }}
          />
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-base font-semibold text-[#111111]">Your cart is empty</p>
            <p className="mt-1 text-sm text-[#737373]">
              Add espresso drinks or single-origin beans to start an order.
            </p>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto py-4">
              {items.map((item) => (
                <CartItemRow key={item.key} item={item} onUpdateQty={updateQuantity} onRemove={removeItem} />
              ))}
            </ul>

            {checkoutMode ? (
              <CartCheckoutForm
                total={total}
                onCancel={() => setCheckoutMode(false)}
                onSubmit={(name, mode, notes) => {
                  placeOrder(name, mode, notes);
                  setCheckoutMode(false);
                }}
              />
            ) : (
              <CartSummary
                subtotal={subtotal}
                discount={discount}
                tax={tax}
                total={total}
                promoCode={promoCode}
                promoError={promoError}
                onApplyPromo={applyPromo}
                onClearPromo={clearPromo}
                onCheckout={() => setCheckoutMode(true)}
              />
            )}
          </>
        )}
      </aside>
    </div>
  );
}
