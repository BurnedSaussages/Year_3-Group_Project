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