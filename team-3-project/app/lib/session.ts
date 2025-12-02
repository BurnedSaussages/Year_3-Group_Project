// app/lib/session.ts
// Single source of truth for the current user session (client-side)
// Works with your existing HTTP-only JWT cookie + /api/auth/me endpoint

import useSWR, { SWRResponse } from 'swr';

// Type of the user object returned by /api/auth/me
export type SessionUser = {
    id: number;
    username: string;
    email: string;
    role: string;
};

// Full session data (null = not logged in, undefined = still loading)
type Session = {
    user: SessionUser | null;
    isLoading: boolean;
    isError: boolean;
    mutate: () => Promise<void>;
};

/**
 * Custom hook – use it in any page or component
 *
 * const { user, isLoading } = useSession();
 *
 * - user === null      → not logged in
 * - user === undefined  → loading
 * - user === object    → logged in
 */
export function useSession(): Session {
    const fetcher = (url: string) =>
        fetch(url, { credentials: 'include' }).then((res) => {
            if (!res.ok) throw new Error('Not authenticated');
            return res.json();
        }).then(data => data.user as SessionUser);

    const { data, error, mutate, isLoading } = useSWR<SessionUser, Error>(
        '/api/auth/me',
        fetcher,
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: true,
            dedupingInterval: 60_000, // 1 minute
        }
    );

    return {
        user: error ? null : data ?? null,
        isLoading,
        isError: !!error,
        mutate: async () => {
            await mutate();
        },
    };
}

/**
 * Optional: Server-side helper for getServerSideProps / app directory server components
 */
export async function getServerSession(context: { req: { cookies: Record<string, string> } }): Promise<SessionUser | null> {
    const token = context.req.cookies.token;
    if (!token) return null;

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/auth/me`, {
            headers: { cookie: `token=${token}` },
        });

        if (!res.ok) return null;
        const data = await res.json();
        return data.user as SessionUser;
    } catch {
        return null;
    }
}