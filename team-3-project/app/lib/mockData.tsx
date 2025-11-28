import { Categories, GameOverview, GameReports, Review, Tag, User } from "./definitions";

export const mockGames: GameOverview[] = [
    { game_id: 1, title: "Game A", developer: "Dev A", average_rating: 4, review_count: 5, date_released: "2023-01-01", date_added: "2023-01-02", apple_available: true, google_available: true, thumbnail: "", cognitive_accessible: true, hearing_accessible: true, motor_accessible: true, speech_accessible: true, vision_accessible: true, categories: "", tags: "" },
    { game_id: 2, title: "Game B", developer: "Dev B", average_rating: 3, review_count: 2, date_released: "2023-01-01", date_added: "2023-01-02", apple_available: true, google_available: true, thumbnail: "", cognitive_accessible: true, hearing_accessible: true, motor_accessible: true, speech_accessible: true, vision_accessible: true, categories: "", tags: "" },
];
  
export const mockUsers: User[] = [
    { user_id: 1, username: "User1", email: "u1@test.com", password: "pass", role: "ADMIN", profile_picture: "default.png" },
    { user_id: 2, username: "User2", email: "u2@test.com", password: "pass", role: "USER", profile_picture: "default.png" },
];
  
export const mockReports: GameReports[] = [
    { reported_game_id: 1, game_id: 1, user_id: 2, date_reported: 123, reason: "bug", status: "open" },
];
  
export const mockReviews: Review[] = [
    { review_id: 1, game_id: 1, user_id: 1, date_created: "2023-01-01", cognitive_rating: null, hearing_rating: null, motor_rating: null, speech_rating: null, vision_rating: null, review_text: null, likes: 10 },
    { review_id: 2, game_id: 2, user_id: 2, date_created: "2023-01-01", cognitive_rating: null, hearing_rating: null, motor_rating: null, speech_rating: null, vision_rating: null, review_text: null, likes: 5 },
];

export const mockCategories: Categories[] = [
    { category_id: 1, name: "Action", date_created: new Date("2023-01-01") },
    { category_id: 2, name: "Adventure", date_created: new Date("2023-01-02") },
];

export const mockTags: Tag[] = [
    { tag_id: 1, name: "Multiplayer", date_created: new Date("2023-01-01") },
    { tag_id: 2, name: "Singleplayer", date_created: new Date("2023-01-02") },
];

export const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];