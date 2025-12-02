export interface UserInfo {
    id: number;
    username: string;
    email: string;
    profile_picture?: string | null;
}

export interface ReturnUserInfo {
    success: boolean,
    user: UserInfo,
}

export interface UserStats {
    like_count: number;
    review_count: number;
}

export interface ReturnUserStats {
    success: boolean,
    stats: UserStats,
}