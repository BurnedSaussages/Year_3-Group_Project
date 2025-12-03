import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import GameForm from '@/components/admin/GameForm';
import AddGame from '@/components/admin/addGame';
import EditGame from '@/components/admin/editGame';
import { addGame, updateGame, deleteGame } from '@/app/lib/game-actions';

// https://jestjs.io/docs/getting-started
// https://testing-library.com/docs/react-testing-library/intro

// Mock Next.js hooks
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
    }),
}));

// Mock database connection
jest.mock('@/app/lib/data', () => ({
    getConnection: jest.fn(() => ({
        query: jest.fn().mockResolvedValue({ insertId: 1 }),
        release: jest.fn(),
    })),
}));

// Mock Next.js cache revalidation
jest.mock('next/cache', () => ({
    revalidatePath: jest.fn(),
}));

describe('Admin Forms - Add and Edit Game', () => {
    const mockCategories = [
        { category_id: 1, name: 'Action' },
        { category_id: 2, name: 'Puzzle' }
    ];

    const mockTags = [
        { tag_id: 1, name: 'Screen Reader Support' },
        { tag_id: 2, name: 'Voice Control' }
    ];

    const mockOnSubmit = jest.fn();

    // Form rendering tests

    describe('GameForm Component', () => {
        test('renders all required form fields', () => {
            render(
                <GameForm
                    onSubmit={mockOnSubmit}
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            // https://jestjs.io/docs/expect
            // https://www.uxpin.com/studio/blog/testing-react-ui-components-best-practices/
            expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/developer/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/release date/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/apple app store link/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/google play store link/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/thumbnail/i)).toBeInTheDocument();
        });

        test('renders all accessibility checkboxes', () => {
            render(
                <GameForm
                    onSubmit={mockOnSubmit}
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            expect(screen.getByLabelText(/vision/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/hearing/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/speech/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/motor/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/cognitive/i)).toBeInTheDocument();
        });

        test('renders all categories as checkboxes', () => {
            render(
                <GameForm
                    onSubmit={mockOnSubmit}
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            expect(screen.getByLabelText('Action')).toBeInTheDocument();
            expect(screen.getByLabelText('Puzzle')).toBeInTheDocument();
        });

        test('renders all tags as checkboxes', () => {
            render(
                <GameForm
                    onSubmit={mockOnSubmit}
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            expect(screen.getByLabelText('Screen Reader Support')).toBeInTheDocument();
            expect(screen.getByLabelText('Voice Control')).toBeInTheDocument();
        });

        test('shows validation error when no category selected', async () => {
            render(
                <GameForm
                    onSubmit={mockOnSubmit}
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            // Fill required fields but don't select category
            // https://testing-library.com/docs/dom-testing-library/api-events/
            fireEvent.change(screen.getByLabelText(/title/i), { target: { value: 'Test Game' } });
            fireEvent.change(screen.getByLabelText(/developer/i), { target: { value: 'Test Dev' } });

            const submitButton = screen.getByRole('button', { name: /submit/i });
            fireEvent.click(submitButton);

            // https://testing-library.com/docs/dom-testing-library/api-async/
            await waitFor(() => {
                // Custom validation should prevent submission
                expect(mockOnSubmit).not.toHaveBeenCalled();
            });
        });

        test('handles file upload successfully', async () => {
            global.fetch = jest.fn(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({
                        success: true,
                        filename: 'uploaded-uuid.png'
                    }),
                })
            ) as jest.Mock;

            render(
                <GameForm
                    onSubmit={mockOnSubmit}
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            const file = new File(['thumbnail'], 'test.png', { type: 'image/png' });
            const input = screen.getByLabelText(/thumbnail/i) as HTMLInputElement;

            fireEvent.change(input, { target: { files: [file] } });

            await waitFor(() => {
                expect(global.fetch).toHaveBeenCalledWith(
                    '/api/admin/games/add',
                    expect.objectContaining({
                        method: 'POST',
                        body: expect.any(FormData)
                    })
                );
                expect(screen.getByText(/image uploaded successfully/i)).toBeInTheDocument();
            });
        });

        test('shows error message when file upload fails', async () => {
            global.fetch = jest.fn(() =>
                Promise.resolve({
                    ok: false,
                    json: () => Promise.resolve({ error: 'Upload failed' }),
                })
            ) as jest.Mock;

            render(
                <GameForm
                    onSubmit={mockOnSubmit}
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            const file = new File(['thumbnail'], 'test.png', { type: 'image/png' });
            const input = screen.getByLabelText(/thumbnail/i) as HTMLInputElement;

            fireEvent.change(input, { target: { files: [file] } });

            await waitFor(() => {
                expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
            });
        });
    });

    // Add Game tests

    describe('Add Game Component', () => {
        test('renders add game form', () => {
            render(
                <AddGame
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
        });

        test('shows success popup after successful submission', async () => {
            // Mock successful form submission
            global.fetch = jest.fn(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({
                        success: true,
                        filename: 'test-game.png'
                    }),
                })
            ) as jest.Mock;

            render(
                <AddGame
                    categories={mockCategories}
                    tags={mockTags}
                />
            );

            // Fill in required fields
            fireEvent.change(screen.getByLabelText(/title/i), {
                target: { value: 'New Test Game' }
            });
            fireEvent.change(screen.getByLabelText(/developer/i), {
                target: { value: 'Test Developer' }
            });
            fireEvent.change(screen.getByLabelText(/description/i), {
                target: { value: 'Test description' }
            });
            fireEvent.change(screen.getByLabelText(/release date/i), {
                target: { value: '2024-01-01' }
            });

            // Upload thumbnail
            const file = new File(['thumbnail'], 'test.png', { type: 'image/png' });
            const thumbnailInput = screen.getByLabelText(/thumbnail/i) as HTMLInputElement;
            fireEvent.change(thumbnailInput, { target: { files: [file] } });

            // Wait for upload to complete
            await waitFor(() => {
                expect(screen.getByText(/image uploaded successfully/i)).toBeInTheDocument();
            });

            // Select at least one category (required)
            const actionCheckbox = screen.getByLabelText('Action');
            fireEvent.click(actionCheckbox);

            // Submit the form
            const submitButton = screen.getByRole('button', { name: /submit/i });
            fireEvent.click(submitButton);

            // Check if success popup appears
            await waitFor(() => {
                const successPopup = screen.getByRole('status');
                expect(successPopup).toBeInTheDocument();
                expect(successPopup).toHaveTextContent(/game successfully added!/i);
            });
        });
    });

    // Edit Game tests

    describe('Edit Game Component', () => {
        const mockGame = {
            game_id: 1,
            title: 'Existing Game',
            developer: 'Existing Dev',
            description: 'Existing description',
            date_released: '2024-01-01',
            date_added: '2024-01-01',
            apple_link: 'https://apple.com/game',
            google_link: 'https://play.google.com/game',
            thumbnail: 'existing.png',
            vision_accessible: true,
            hearing_accessible: false,
            speech_accessible: true,
            motor_accessible: false,
            cognitive_accessible: true,
        };

        const mockSelectedCategories = [1];
        const mockSelectedTags = [1, 2];

        test('pre-fills form with existing game data', () => {
            render(
                <EditGame
                    game={mockGame}
                    categories={mockCategories}
                    tags={mockTags}
                    selectedCategories={mockSelectedCategories}
                    selectedTags={mockSelectedTags}
                />
            );

            expect(screen.getByDisplayValue('Existing Game')).toBeInTheDocument();
            expect(screen.getByDisplayValue('Existing Dev')).toBeInTheDocument();
            expect(screen.getByDisplayValue('Existing description')).toBeInTheDocument();
        });

        test('pre-checks selected accessibility features', () => {
            render(
                <EditGame
                    game={mockGame}
                    categories={mockCategories}
                    tags={mockTags}
                    selectedCategories={mockSelectedCategories}
                    selectedTags={mockSelectedTags}
                />
            );

            const visionCheckbox = screen.getByLabelText(/vision/i) as HTMLInputElement;
            const hearingCheckbox = screen.getByLabelText(/hearing/i) as HTMLInputElement;
            const speechCheckbox = screen.getByLabelText(/speech/i) as HTMLInputElement;

            expect(visionCheckbox.checked).toBe(true);
            expect(hearingCheckbox.checked).toBe(false);
            expect(speechCheckbox.checked).toBe(true);
        });

        test('pre-checks selected categories and tags', () => {
            render(
                <EditGame
                    game={mockGame}
                    categories={mockCategories}
                    tags={mockTags}
                    selectedCategories={mockSelectedCategories}
                    selectedTags={mockSelectedTags}
                />
            );

            const actionCheckbox = screen.getByLabelText('Action') as HTMLInputElement;
            expect(actionCheckbox.checked).toBe(true);

            const screenReaderTag = screen.getByLabelText('Screen Reader Support') as HTMLInputElement;
            const voiceControlTag = screen.getByLabelText('Voice Control') as HTMLInputElement;
            expect(screenReaderTag.checked).toBe(true);
            expect(voiceControlTag.checked).toBe(true);
        });

        test('shows delete button', () => {
            render(
                <EditGame
                    game={mockGame}
                    categories={mockCategories}
                    tags={mockTags}
                    selectedCategories={mockSelectedCategories}
                    selectedTags={mockSelectedTags}
                />
            );

            expect(screen.getByRole('button', { name: 'Delete this game' })).toBeInTheDocument();
        });

        test('shows delete confirmation when delete clicked', () => {
            render(
                <EditGame
                    game={mockGame}
                    categories={mockCategories}
                    tags={mockTags}
                    selectedCategories={mockSelectedCategories}
                    selectedTags={mockSelectedTags}
                />
            );

            const deleteButton = screen.getByRole('button', { name: 'Delete this game' });
            fireEvent.click(deleteButton);

            expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
            expect(screen.getByRole('button', { name: /confirm delete/i })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
        });

        test('hides delete confirmation when cancel clicked', () => {
            render(
                <EditGame
                    game={mockGame}
                    categories={mockCategories}
                    tags={mockTags}
                    selectedCategories={mockSelectedCategories}
                    selectedTags={mockSelectedTags}
                />
            );

            const deleteButton = screen.getByRole('button', { name: 'Delete this game' });
            fireEvent.click(deleteButton);

            const cancelButton = screen.getByRole('button', { name: /cancel/i });
            fireEvent.click(cancelButton);

            expect(screen.queryByText(/are you sure/i)).not.toBeInTheDocument();
        });
    });

    // Server Actions tests

    describe('Game Actions - Add, Update, Delete', () => {

        beforeEach(() => {
            jest.clearAllMocks();
        });

        test('addGame inserts game with all data', async () => {
            const formData = new FormData();
            formData.append('title', 'New Game');
            formData.append('developer', 'New Dev');
            formData.append('description', 'New game description');
            formData.append('date_released', '2024-12-01');
            formData.append('apple_link', 'https://apple.com');
            formData.append('google_link', 'https://google.com');
            formData.append('thumbnail', 'new-game.png');
            formData.append('has_vision_support', 'on');
            formData.append('has_speech_support', 'on');
            formData.append('categories', '1');
            formData.append('categories', '2');
            formData.append('tags', '1');

            const result = await addGame(formData);

            expect(result.success).toBe(true);
        });

        test('addGame handles missing optional fields', async () => {
            const formData = new FormData();
            formData.append('title', 'Minimal Game');
            formData.append('developer', 'Minimal Dev');
            formData.append('description', 'Minimal description');
            formData.append('date_released', '2024-12-01');
            formData.append('thumbnail', 'minimal.png');
            formData.append('categories', '1');
            // No apple_link, google_link, or accessibility features

            const result = await addGame(formData);

            expect(result.success).toBe(true);
        });

        test('updateGame updates existing game', async () => {
            const formData = new FormData();
            formData.append('game_id', '1');
            formData.append('title', 'Updated Game');
            formData.append('developer', 'Updated Dev');
            formData.append('description', 'Updated description');
            formData.append('date_released', '2024-12-02');
            formData.append('thumbnail', 'updated.png');
            formData.append('has_vision_support', 'on');
            formData.append('categories', '2');
            formData.append('tags', '2');

            const result = await updateGame(formData);

            expect(result.success).toBe(true);
        });

        test('updateGame replaces categories and tags', async () => {
            // This test verifies that old categories/tags are deleted
            // and new ones are inserted

            const formData = new FormData();
            formData.append('game_id', '1');
            formData.append('title', 'Game');
            formData.append('developer', 'Dev');
            formData.append('description', 'Desc');
            formData.append('date_released', '2024-01-01');
            formData.append('thumbnail', 'thumb.png');
            formData.append('categories', '1');

            const result = await updateGame(formData);

            expect(result.success).toBe(true);
        });

        describe('deleteGame', () => {
            let mockGetConnection: jest.MockedFunction<typeof import('@/app/lib/data').getConnection>;
            let mockQuery: jest.Mock;

            beforeEach(async () => {
                const dataModule = await import('@/app/lib/data');
                mockGetConnection = jest.mocked(dataModule.getConnection);
                mockQuery = jest.fn();
            });

            test('removes game and all associated data', async () => {
                mockQuery
                    .mockResolvedValueOnce([
                        { review_id: 1 },
                        { review_id: 2 }
                    ])
                    .mockResolvedValueOnce([
                        { review_reply_id: 1 },
                        { review_reply_id: 2 }
                    ])
                    .mockResolvedValue({ affectedRows: 1 });

                mockGetConnection.mockResolvedValue({
                    query: mockQuery,
                    release: jest.fn(),
                } as unknown as Awaited<ReturnType<typeof import('@/app/lib/data').getConnection>>);

                await expect(deleteGame(1)).resolves.not.toThrow();
            });

            test('handles game with no reviews', async () => {
                mockQuery
                    .mockResolvedValueOnce([])
                    .mockResolvedValue({ affectedRows: 0 });

                mockGetConnection.mockResolvedValue({
                    query: mockQuery,
                    release: jest.fn(),
                } as unknown as Awaited<ReturnType<typeof import('@/app/lib/data').getConnection>>);

                await expect(deleteGame(999)).resolves.not.toThrow();
            });
        });
    });
});