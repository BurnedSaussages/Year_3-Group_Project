USE project_database;

INSERT INTO users (username, email, password, role, profile_picture) VALUES
('Alice', 'alice@example.com', 'password123', 'USER', 'https://example.com/alice.jpg'),
('Bob', 'bob@example.com', 'password123', 'USER', 'https://example.com/bob.jpg'),
('Charlie', 'charlie@example.com', 'password123', 'ADMIN', 'https://example.com/charlie.jpg'),
('Diana', 'diana@example.com', 'password123', 'USER', 'https://example.com/diana.jpg'),
('Eve', 'eve@example.com', 'password123', 'USER', NULL);

INSERT INTO games (title, developer, description, date_released, apple_link, google_link, thumbnail, accessibility_description, cognitive_rating, hearing_rating, motor_rating, speech_rating, vision_rating) VALUES
('Super Fun Game', 'FunGames Inc.', 'A fun and engaging adventure game.', '2023-01-15', 'https://apple.com/superfungame', 'https://play.google.com/superfungame', 'https://example.com/superfungame.jpg', 'Easy navigation, colorblind mode available', 5, 4, 5, 3, 4),
('Puzzle Master', 'PuzzleWorks', 'Test your mind with challenging puzzles.', '2022-11-01', NULL, 'https://play.google.com/puzzlemaster', 'https://example.com/puzzlemaster.jpg', 'Hints available, adjustable difficulty', 4, 3, 2, 4, 3),
('Speed Racer', 'Racing Studios', 'High-speed racing game.', '2021-06-20', 'https://apple.com/speedracer', NULL, 'https://example.com/speedracer.jpg', 'Customizable controls, visual alerts', 3, 4, 5, 2, 3),
('Mystery Quest', 'Adventure Corp', 'Solve mysteries and uncover secrets.', '2020-09-10', NULL, NULL, 'https://example.com/mysteryquest.jpg', 'Narration support, readable fonts', 4, 5, 3, 4, 4);

INSERT INTO reviews (game_id, user_id, cognitive_rating, hearing_rating, motor_rating, speech_rating, vision_rating, review_text, likes) VALUES
(1, 1, 5, 4, 5, 3, 4, 'Amazing game! Very engaging and accessible.', 12),
(1, 2, 4, 3, 4, 2, 4, 'Pretty good, but could be easier for hearing-impaired users.', 8),
(2, 3, 4, 3, 2, 4, 3, 'Puzzles are challenging, liked it a lot.', 15),
(3, 4, 3, 4, 5, 2, 3, 'Fast-paced racing game, fun but a bit hard for motor-impaired players.', 5),
(4, 5, 4, 5, 3, 4, 4, 'Mystery Quest is fantastic! Very inclusive.', 9);

INSERT INTO favourites (game_id, user_id) VALUES
(1, 1),
(1, 2),
(2, 3),
(3, 4),
(4, 5);

INSERT INTO review_replies (review_id, user_id, review_text) VALUES
(1, 3, 'Totally agree, accessibility is top-notch!'),
(2, 4, 'Thanks for the feedback, we will improve hearing support.'),
(3, 1, 'Glad you enjoyed the puzzles!');

INSERT INTO reported_reviews (review_id, user_id, status) VALUES
(2, 5, 'PENDING'),
(4, 2, 'DISMISSED');

INSERT INTO reported_games (game_id, user_id, reason, status) VALUES
(3, 1, 'Contains inappropriate content', 'PENDING'),
(2, 4, 'Incorrect accessibility ratings', 'UPDATED');

INSERT INTO categories (name) VALUES
('Adventure'),
('Puzzle'),
('Racing'),
('Strategy'),
('Casual');

INSERT INTO game_categories (game_id, category_id) VALUES
(1, 1),
(2, 2),
(3, 3),
(4, 1),
(4, 4);

INSERT INTO tags (name) VALUES
('Multiplayer'),
('Singleplayer'),
('Family-friendly'),
('Challenging'),
('Relaxing');

INSERT INTO game_tags (game_id, tag_id) VALUES
(1, 1),
(1, 3),
(2, 2),
(2, 4),
(3, 2),
(3, 4),
(4, 2),
(4, 5);