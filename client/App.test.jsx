import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './auth.jsx';
import { ToastProvider } from './ui.jsx';
import { ItemCard, TypeBadge } from './item-ui.jsx';
import * as itemsApi from './items.js';

vi.mock('./items.js', () => ({
  listItems: vi.fn(),
  getItem: vi.fn(),
  createItem: vi.fn(),
  updateItem: vi.fn(),
  deleteItem: vi.fn(),
  resolveItem: vi.fn(),
  listMyItems: vi.fn(),
}));

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('FindIt client UI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    itemsApi.listItems.mockResolvedValue({
      items: [
        {
          _id: 'item-1',
          title: 'Navy canvas backpack',
          type: 'LOST',
          category: 'Bags',
          status: 'OPEN',
          location: { city: 'Pune', area: 'North Campus' },
          date: '2026-12-18T00:00:00.000Z',
        },
      ],
      pagination: { page: 1, limit: 12, total: 1, pages: 1 },
    });
  });

  it('renders home hero and recent reports from the API', async () => {
    renderApp('/');
    expect(screen.getByText(/Lost Something\?/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Navy canvas backpack')).toBeInTheDocument();
    });
  });

  it('redirects unauthenticated users from protected routes to login', async () => {
    renderApp('/dashboard');
    await waitFor(() => {
      expect(screen.getByText('Sign in to FindIt')).toBeInTheDocument();
    });
  });

  it('validates matching passwords on the registration form', async () => {
    renderApp('/register');
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Alex Rivera' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), { target: { value: 'different123' } });
    fireEvent.click(screen.getByRole('button', { name: /Create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('The passwords do not match.');
  });

  it('renders TypeBadge and ItemCard details cleanly', () => {
    render(
      <MemoryRouter>
        <TypeBadge type="FOUND" status="OPEN" />
        <ItemCard
          item={{
            _id: 'item-2',
            title: 'Silver keys',
            type: 'FOUND',
            category: 'Keys',
            status: 'RESOLVED',
            location: { city: 'Pune', area: 'Library' },
            date: '2026-12-18T00:00:00.000Z',
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('FOUND')).toBeInTheDocument();
    expect(screen.getByText('Resolved')).toBeInTheDocument();
    expect(screen.getByText('Silver keys')).toBeInTheDocument();
    expect(screen.getByText('Library, Pune')).toBeInTheDocument();
  });
});
