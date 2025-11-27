import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import Header from '../components/header';

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
  }),
  usePathname: () => '/',
}));

jest.mock('react-speech-recognition', () => ({
  useSpeechRecognition: () => ({
    browserSupportsSpeechRecognition: false,
    transcript: '',
    listening: false,
  }),
  default: {
    startListening: jest.fn(),
  },
}));

describe('Header component', () => {
  it('renders the logo text', () => {
    render(<Header />);

    const logoText = screen.getByText('Access Play');

    expect(logoText).toBeInTheDocument();
  });

  it('renders navigation links for admin', () => {
    render(<Header />);

    const adminLink = screen.getByText('Admin');
    expect(adminLink).toBeInTheDocument();

    const aboutLink = screen.getByText('About');
    expect(aboutLink).toBeInTheDocument();
  });
});
