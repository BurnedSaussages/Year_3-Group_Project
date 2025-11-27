// __tests__/navbar.test.tsx
import { render, screen } from '@testing-library/react';
import Header from '../components/header';
import * as nextNavigation from 'next/navigation';
import '@testing-library/jest-dom';

// Mock the Next.js router hooks
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}));

describe('Header component', () => {
  beforeEach(() => {
    // Reset mocks before each test
    (nextNavigation.useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
    });
    (nextNavigation.usePathname as jest.Mock).mockReturnValue('/');
  });

  const checkLinks = (expectedLinks: { name: string; href: string }[]) => {
    expectedLinks.forEach(({ name, href }) => {
      const link = screen.getByRole('link', { name });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', href);
    });
  };

  test('renders correct navbar for guest', () => {
    render(<Header role="guest" />);
    checkLinks([
      { name: 'Home page', href: '/' },
      { name: 'Games', href: '/games' },
      { name: 'About', href: '/about' },
      { name: 'Sign in to your account', href: '/login' },
    ]);
  });

  test('renders correct navbar for user', () => {
    render(<Header role="user" />);
    checkLinks([
      { name: 'Home page', href: '/' },
      { name: 'Your Games', href: '/favourites' },
      { name: 'Games', href: '/games' },
      { name: 'About', href: '/about' },
      { name: 'Account details', href: '/account' },
    ]);
  });

  test('renders correct navbar for admin', () => {
    render(<Header role="admin" />);
    checkLinks([
      { name: 'Admin', href: '/admin' },
      { name: 'Home page', href: '/' },
      { name: 'Your Games', href: '/favourites' },
      { name: 'Games', href: '/games' },
      { name: 'About', href: '/about' },
      { name: 'Account details', href: '/account' },
    ]);
  });
});
