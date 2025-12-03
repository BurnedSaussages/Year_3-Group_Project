import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import GameDetailsContent from '@/components/games/details-page/gameDetailsContent';
import Reviews from '@/components/games/details-page/reviews';
import GameInfo from '@/components/games/details-page/gameInfo';
import Ratings from '@/components/games/details-page/ratings';
import Description from '@/components/games/details-page/description';
import TagsList from '@/components/games/details-page/tagsList';

// https://jestjs.io/docs/getting-started
// https://testing-library.com/docs/react-testing-library/intro

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: jest.fn() }),
    usePathname: () => '/games/1',
}));

// Mock voice commands hook
jest.mock('@/components/games/details-page/useVoiceCommands', () => ({
    useVoiceCommands: () => ({
        browserSupportsSpeechRecognition: true,
        listening: false
    })
}));

global.fetch = jest.fn();

describe('Game Details Page', () => {
    const mockGameData = {
        game_id: 1,
        title: 'A Blind Legend',
        developer: 'Dowino',
        description: 'An immersive audio action-adventure game designed for blind and visually impaired players.',
        date_released: '2024-01-01',
        date_added: '2024-01-01',
        thumbnail: 'blind-legend.png',
        apple_link: 'https://apps.apple.com/blind-legend',
        google_link: 'https://play.google.com/blind-legend',
        vision_accessible: true,
        hearing_accessible: false,
        speech_accessible: true,
        motor_accessible: true,
        cognitive_accessible: false,
        categories: 'Action, Adventure',
        vision_rating: 4.8,
        hearing_rating: null,
        speech_rating: 4.2,
        motor_rating: 3.9,
        cognitive_rating: null,
        overall_rating: 4.3,
        vision_review_count: 15,
        hearing_review_count: 0,
        speech_review_count: 10,
        motor_review_count: 8,
        cognitive_review_count: 0,
        total_review_count: 20,
        tags: ['Screen Reader Support', 'Audio-Only Gameplay', 'Voice Control']
    };

    beforeEach(() => {
        (global.fetch as jest.Mock).mockResolvedValue({
            ok: true,
            json: async () => mockGameData,
        });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // Page structure tests

    describe('Game Details Content', () => {
        test('renders all sections of game details page', async () => {
            render(<GameDetailsContent gameData={mockGameData} gameId="1" />);

            await waitFor(() => {
                // Should have all major sections
                expect(screen.getByText('A Blind Legend')).toBeInTheDocument();
                expect(screen.getByText(/description/i)).toBeInTheDocument();
                expect(screen.getByText(/user rating/i)).toBeInTheDocument();
                // Use getByRole for heading to avoid multiple matches
                expect(screen.getByRole('heading', { name: /reviews/i })).toBeInTheDocument();
            });
        });
    });

    // Game Info section tests

    describe('GameInfo Component', () => {
        test('displays game title, developer, and categories', () => {
            render(
                <GameInfo
                    title="A Blind Legend"
                    thumbnail="blind-legend.png"
                    developer="Dowino"
                    categories="Action, Adventure"
                    appleLink="https://apps.apple.com"
                    googleLink="https://play.google.com"
                    visionAccessible={true}
                    hearingAccessible={false}
                    speechAccessible={true}
                    motorAccessible={true}
                    cognitiveAccessible={false}
                />
            );

            expect(screen.getByText('A Blind Legend')).toBeInTheDocument();
            expect(screen.getByText(/Dowino/i)).toBeInTheDocument();
            expect(screen.getByText(/Action, Adventure/i)).toBeInTheDocument();
        });

        test('displays correct accessibility badges', () => {
            render(
                <GameInfo
                    title="Test Game"
                    thumbnail="test.png"
                    developer="Test Dev"
                    categories="Action"
                    appleLink={null}
                    googleLink={null}
                    visionAccessible={true}
                    hearingAccessible={false}
                    speechAccessible={true}
                    motorAccessible={false}
                    cognitiveAccessible={false}
                />
            );

            // Vision and Speech badges should be present (marked as accessible)
            expect(screen.getByText(/Vision/i)).toBeInTheDocument();
            expect(screen.getByText(/Speech/i)).toBeInTheDocument();
        });

        test('shows active store links when available', () => {
            render(
                <GameInfo
                    title="Test Game"
                    thumbnail="test.png"
                    developer="Test Dev"
                    categories="Action"
                    appleLink="https://apps.apple.com/test"
                    googleLink="https://play.google.com/test"
                    visionAccessible={true}
                    hearingAccessible={true}
                    speechAccessible={true}
                    motorAccessible={true}
                    cognitiveAccessible={true}
                />
            );

            const appStoreLink = screen.getByLabelText(/download on app store/i);
            const googlePlayLink = screen.getByLabelText(/get it on google play/i);

            expect(appStoreLink).toHaveAttribute('href', 'https://apps.apple.com/test');
            expect(googlePlayLink).toHaveAttribute('href', 'https://play.google.com/test');
            expect(appStoreLink).not.toHaveClass('disabled');
            expect(googlePlayLink).not.toHaveClass('disabled');
        });

        test('shows disabled store links when not available', () => {
            render(
                <GameInfo
                    title="Test Game"
                    thumbnail="test.png"
                    developer="Test Dev"
                    categories="Action"
                    appleLink={null}
                    googleLink={null}
                    visionAccessible={true}
                    hearingAccessible={true}
                    speechAccessible={true}
                    motorAccessible={true}
                    cognitiveAccessible={true}
                />
            );

            const appStoreLink = screen.getByLabelText(/app store not available/i);
            const googlePlayLink = screen.getByLabelText(/google play not available/i);

            expect(appStoreLink).toHaveAttribute('aria-disabled', 'true');
            expect(googlePlayLink).toHaveAttribute('aria-disabled', 'true');
        });
    });

    // Ratings section tests

    describe('Ratings Component', () => {
        test('displays overall rating correctly', () => {
            render(
                <Ratings
                    visionRating={4.5}
                    hearingRating={3.0}
                    speechRating={4.0}
                    motorRating={3.5}
                    cognitiveRating={4.2}
                    overallRating={3.8}
                    visionReviewCount={10}
                    hearingReviewCount={5}
                    speechReviewCount={8}
                    motorReviewCount={6}
                    cognitiveReviewCount={7}
                    totalReviewCount={20}
                />
            );

            const ratingElements = screen.getAllByText('3.8');
            expect(ratingElements.length).toBeGreaterThan(0);
            expect(screen.getByText('(20 reviews)')).toBeInTheDocument();
        });

        test('displays individual category ratings', () => {
            render(
                <Ratings
                    visionRating={4.5}
                    hearingRating={3.0}
                    speechRating={null}
                    motorRating={3.5}
                    cognitiveRating={null}
                    overallRating={3.7}
                    visionReviewCount={10}
                    hearingReviewCount={5}
                    speechReviewCount={0}
                    motorReviewCount={6}
                    cognitiveReviewCount={0}
                    totalReviewCount={15}
                />
            );

            // ALL ratings appear multiple times
            expect(screen.getAllByText('4.5').length).toBeGreaterThan(0); // Vision
            expect(screen.getAllByText('3.0').length).toBeGreaterThan(0); // Hearing
            expect(screen.getAllByText('3.5').length).toBeGreaterThan(0); // Motor

            // Null ratings show as '-'
            const dashSymbols = screen.getAllByText('-');
            expect(dashSymbols.length).toBeGreaterThanOrEqual(2); // Speech and Cognitive
        });

        test('shows review counts per category', () => {
            render(
                <Ratings
                    visionRating={4.5}
                    hearingRating={null}  // null rating
                    speechRating={4.0}
                    motorRating={3.5}
                    cognitiveRating={null}
                    overallRating={4.0}
                    visionReviewCount={10}
                    hearingReviewCount={0}  // 0 reviews for null rating
                    speechReviewCount={8}
                    motorReviewCount={6}
                    cognitiveReviewCount={0}
                    totalReviewCount={20}
                />
            );

            // Only check ratings that actually exist (not null)
            expect(screen.getAllByText('4.5').length).toBeGreaterThan(0); // Vision
            expect(screen.getAllByText('4.0').length).toBeGreaterThan(0); // Speech (and overall)
            expect(screen.getAllByText('3.5').length).toBeGreaterThan(0); // Motor

            // Check review counts
            expect(screen.getByText('(10 reviews)')).toBeInTheDocument(); // Vision
            expect(screen.getByText('(8 reviews)')).toBeInTheDocument();  // Speech
            expect(screen.getByText('(6 reviews)')).toBeInTheDocument();  // Motor
        });
    });

    // Description section tests

    describe('Description Component', () => {
        test('displays game description', () => {
            render(
                <Description description="This is a test game description with accessibility features." />
            );

            expect(screen.getByText(/test game description/i)).toBeInTheDocument();
        });
    });

    // Tags List section tests

    describe('TagsList Component', () => {
        test('displays all tags', () => {
            render(
                <TagsList tags={['Screen Reader Support', 'Voice Control', 'Audio-Only']} />
            );

            expect(screen.getByText('Screen Reader Support')).toBeInTheDocument();
            expect(screen.getByText('Voice Control')).toBeInTheDocument();
            expect(screen.getByText('Audio-Only')).toBeInTheDocument();
        });

        test('shows empty state when no tags', () => {
            render(<TagsList tags={[]} />);

            expect(screen.getByText(/no tags available/i)).toBeInTheDocument();
        });

    });

    // Reviews section tests

    describe('Reviews Component', () => {
        const mockReviewsResponse = {
            reviews: [
                {
                    review_id: 1,
                    user_id: 1,
                    username: 'Jerry',
                    profile_picture: '/profile-pictures/user1.png',
                    review_text: 'Excellent accessibility features! Works great with screen readers.',
                    created_at: '2024-12-01T10:00:00Z',
                    vision_rating: 5,
                    hearing_rating: 4,
                    speech_rating: null,
                    motor_rating: 5,
                    cognitive_rating: 4,
                    helpful_count: 12,
                    reply_count: 3,
                },
                {
                    review_id: 2,
                    user_id: 2,
                    username: 'Quacker',
                    profile_picture: '/profile-pictures/user2.png',
                    review_text: 'Good game but could use better motor controls.',
                    created_at: '2024-11-30T15:30:00Z',
                    vision_rating: 4,
                    hearing_rating: 5,
                    speech_rating: 4,
                    motor_rating: 3,
                    cognitive_rating: 5,
                    helpful_count: 8,
                    reply_count: 1,
                }
            ],
            total_count: 2
        };

        beforeEach(() => {
            (global.fetch as jest.Mock).mockResolvedValue({
                ok: true,
                json: async () => mockReviewsResponse,
            });
        });

        test('shows loading state initially', () => {
            render(<Reviews gameId="1" />);
            expect(screen.getByText(/loading reviews/i)).toBeInTheDocument();
        });

        test('fetches and displays reviews on mount', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText('Jerry')).toBeInTheDocument();
                expect(screen.getByText(/excellent accessibility features/i)).toBeInTheDocument();
                expect(screen.getByText('Quacker')).toBeInTheDocument();
                expect(screen.getByText(/good game but could use/i)).toBeInTheDocument();
            });
        });

        test('shows empty state when no reviews', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => ({ reviews: [], total_count: 0 }),
            });

            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText(/no reviews yet/i)).toBeInTheDocument();
                expect(screen.getByText(/be the first to review/i)).toBeInTheDocument();
            });
        });

        test('displays review count in header', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText(/reviews \(2\)/i)).toBeInTheDocument();
            });
        });

        test('expands rating details when "View Rating" clicked', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText('Jerry')).toBeInTheDocument();
            });

            const viewRatingButtons = screen.getAllByRole('button', { name: /view rating/i });
            fireEvent.click(viewRatingButtons[0]);

            await waitFor(() => {
                expect(screen.getByText(/vision:/i)).toBeInTheDocument();
                const ratingElements = screen.getAllByText(/5.0/);
                expect(ratingElements.length).toBeGreaterThan(0);
            });
        });

        test('collapses rating details when "Hide Rating" clicked', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText('Jerry')).toBeInTheDocument();
            });

            const viewRatingButton = screen.getAllByRole('button', { name: /view rating/i })[0];

            // Expand
            fireEvent.click(viewRatingButton);
            await waitFor(() => {
                expect(screen.getByText(/vision:/i)).toBeInTheDocument();
            });

            // Collapse
            const hideRatingButton = screen.getByRole('button', { name: /hide rating/i });
            fireEvent.click(hideRatingButton);

            await waitFor(() => {
                expect(screen.queryByText(/vision:/i)).not.toBeInTheDocument();
            });
        });

        test('opens sort dropdown when clicked', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText('Jerry')).toBeInTheDocument();
            });

            const sortButton = screen.getByRole('button', { name: /sort reviews by/i });
            fireEvent.click(sortButton);

            await waitFor(() => {
                expect(screen.getByText(/most helpful/i)).toBeInTheDocument();
                expect(screen.getByText(/highest vision rating/i)).toBeInTheDocument();
            });
        });

        test('sorts reviews when sort option selected', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText('Jerry')).toBeInTheDocument();
            });

            // Clear previous fetch calls
            (global.fetch as jest.Mock).mockClear();

            const sortButton = screen.getByRole('button', { name: /sort reviews by/i });
            fireEvent.click(sortButton);

            const helpfulOption = screen.getByText(/most helpful/i);
            fireEvent.click(helpfulOption);

            await waitFor(() => {
                // Check that fetch was called with helpful sort (ignore initial fetch)
                const calls = (global.fetch as jest.Mock).mock.calls;
                const sortCall = calls.find(call => call[0].includes('sort=helpful'));
                expect(sortCall).toBeDefined();
            });
        });

        test('loads more reviews when "Load More" clicked', async () => {
            const manyReviewsResponse = {
                reviews: [
                    { ...mockReviewsResponse.reviews[0], review_id: 10 },
                    { ...mockReviewsResponse.reviews[0], review_id: 11 },
                    { ...mockReviewsResponse.reviews[0], review_id: 12 }
                ],
                total_count: 10
            };

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => manyReviewsResponse,
            });

            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByRole('button', { name: /load more/i })).toBeInTheDocument();
            });

            const moreReviewsResponse = {
                reviews: [
                    { ...mockReviewsResponse.reviews[1], review_id: 20 },
                    { ...mockReviewsResponse.reviews[1], review_id: 21 },
                    { ...mockReviewsResponse.reviews[1], review_id: 22 }
                ],
                total_count: 10
            };

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => moreReviewsResponse,
            });

            // Clear previous calls
            (global.fetch as jest.Mock).mockClear();

            const loadMoreButton = screen.getByRole('button', { name: /load more/i });
            fireEvent.click(loadMoreButton);

            await waitFor(() => {
                const calls = (global.fetch as jest.Mock).mock.calls;
                const loadMoreCall = calls.find(call => call[0].includes('offset=3'));
                expect(loadMoreCall).toBeDefined();
            });
        });

        test('hides "Load More" button when all reviews loaded', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText('Jerry')).toBeInTheDocument();
            });

            // Should not show Load More since we have 2 reviews and total is 2
            expect(screen.queryByRole('button', { name: /load more/i })).not.toBeInTheDocument();
        });

        test('displays helpful count for each review', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText(/helpful \(12\)/i)).toBeInTheDocument();
                expect(screen.getByText(/helpful \(8\)/i)).toBeInTheDocument();
            });
        });

        test('shows reply count when review has replies', async () => {
            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText(/3 replies/i)).toBeInTheDocument();
                expect(screen.getByText(/1 reply/i)).toBeInTheDocument();
            });
        });

        test('fetches and displays replies when expanded', async () => {
            const mockRepliesResponse = {
                replies: [
                    {
                        review_reply_id: 1,
                        review_id: 1,
                        user_id: 3,
                        username: 'Tom',
                        profile_picture: '/profile-pictures/user3.png',
                        review_text: 'I agree! The voice control is fantastic.',
                        created_at: '2024-12-01T11:00:00Z',
                        likes: 5
                    }
                ],
                total_count: 1
            };

            render(<Reviews gameId="1" />);

            await waitFor(() => {
                expect(screen.getByText('Jerry')).toBeInTheDocument();
            });

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => mockRepliesResponse,
            });

            const viewRepliesButton = screen.getByRole('button', { name: /3 replies/i });
            fireEvent.click(viewRepliesButton);

            await waitFor(() => {
                expect(screen.getByText('Tom')).toBeInTheDocument();
                expect(screen.getByText(/i agree/i)).toBeInTheDocument();
            });
        });

    });
});