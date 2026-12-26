import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRouter } from '@/app/router';
import { CartProvider } from '@/features/cart/cart_context';

function renderApp(route = '/') {
  window.history.pushState({}, '', route);
  return render(
    <CartProvider>
      <AppRouter />
    </CartProvider>,
  );
}

describe('Kroma Coffee end-to-end flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('customizes a drink, applies KROMA10 promo, and completes checkout receipt', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: /quiet precision/i })).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    fireEvent.click(within(nav).getByRole('link', { name: 'Menu' }));
    expect(screen.getByRole('heading', { name: /cafe menu/i })).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('customize-obsidian-flat-white'));
    expect(screen.getByTestId('customize-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('size-large'));
    fireEvent.click(screen.getByTestId('extra-shot-checkbox'));
    expect(screen.getByTestId('customize-price')).toHaveTextContent('$7.65');

    fireEvent.click(screen.getByTestId('confirm-customize-btn'));
    expect(screen.getByTestId('cart-badge-count')).toHaveTextContent('1');

    fireEvent.click(screen.getByTestId('open-cart-btn'));
    expect(screen.getByTestId('cart-drawer')).toBeInTheDocument();

    fireEvent.change(screen.getByTestId('promo-input'), { target: { value: 'KROMA10' } });
    fireEvent.click(screen.getByTestId('apply-promo-btn'));
    expect(screen.getByText(/Active promo: KROMA10/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('proceed-checkout-btn'));
    fireEvent.change(screen.getByTestId('checkout-name-input'), { target: { value: 'Alex' } });
    fireEvent.click(screen.getByTestId('confirm-order-btn'));
    expect(screen.getByTestId('order-receipt')).toBeInTheDocument();
    expect(screen.getByText(/Prepared fresh for Alex/i)).toBeInTheDocument();
  });

  it('filters menu items and submits a table reservation', () => {
    renderApp('/menu');
    fireEvent.change(screen.getByTestId('menu-search'), { target: { value: 'no-such-drink' } });
    expect(screen.getByText(/no menu items match/i)).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    fireEvent.click(within(nav).getByRole('link', { name: 'Locations' }));
    fireEvent.change(screen.getByTestId('reserve-name-input'), { target: { value: 'Samira' } });
    fireEvent.click(screen.getByTestId('reserve-submit-btn'));
    expect(screen.getByTestId('reservation-confirmed')).toBeInTheDocument();
  });
});
