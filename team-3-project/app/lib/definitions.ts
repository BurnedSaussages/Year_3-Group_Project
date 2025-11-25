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
    reson: string,
    status: string,
}

export type ReviewReports = {
    reported_reply_id: number,
    reply_id: number,
    user_id: number,
    date_reported: number,
    status: string,
}

export type ReplyReports = {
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