export type GameOverview = {
    game_id: number,
    title: string,
    developer: string,
    average_rating: number,
    review_count: number,
    date_released: string,
    date_added: string,
    apple_available: boolean,
    google_available: boolean,
    thumbnail: string,
    cognitive_accessible: boolean,
    hearing_accessible: boolean,
    motor_accessible: boolean,
    speech_accessible: boolean,
    vision_accessible: boolean,
    categories: string,
    tags: string
}

export interface GameDetails {
    game_id: number
    title: string
    developer: string
    description: string
    date_released: string
    date_added: string
    apple_link: string | null
    google_link: string | null
    thumbnail: string
    vision_accessible: boolean
    hearing_accessible: boolean
    speech_accessible: boolean
    motor_accessible: boolean
    cognitive_accessible: boolean
}

export interface GameDetailsWithRatings extends GameDetails {
    categories: string | null;
    vision_rating: number | null;
    hearing_rating: number | null;
    speech_rating: number | null;
    motor_rating: number | null;
    cognitive_rating: number | null;
    overall_rating: number | null;
    vision_review_count: number;
    hearing_review_count: number;
    speech_review_count: number;
    motor_review_count: number;
    cognitive_review_count: number;
    total_review_count: number;
    tags: string[];
}

export type Categories = {
    category_id: number,
    name: string,
    date_created: Date,
}

export type Tag = {
    tag_id: number,
    name: string,
    date_created: Date,
}

export type GameReports = {
    reported_game_id: number,
    game_id: number,
    user_id: number,
    date_reported: number,
    reason: string,
    status: string,
}

export type ReplyReports = {
    reported_reply_id: number,
    reply_id: number,
    user_id: number,
    date_reported: number,
    status: string,
}

export type ReviewReports = {
    reported_review_id: number,
    review_id: number,
    user_id: number,
    date_reported: number,
    status: string,
}

export type User = {
    user_id: number;
    username: string;
    email: string;
    password: string;
    role: string;
    profile_picture: string;
}

export type Review = {
    review_id: number;
    game_id: number;
    user_id: number;
    date_created: string;
    cognitive_rating: number | null;
    hearing_rating: number | null;
    motor_rating: number | null;
    speech_rating: number | null;
    vision_rating: number | null;
    review_text: string | null;
    likes: number;
}

export type ReviewReply = {
    review_reply_id: number;
    review_id: number;
    user_id: number;
    date_created: string;
    review_text: string;
    likes: number;
}
