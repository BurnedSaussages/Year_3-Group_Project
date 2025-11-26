DROP SCHEMA project_database;

CREATE SCHEMA IF NOT EXISTS project_database;

USE project_database;

# ####################################################################################################

DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS games;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS favourites;

DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS game_categories;
DROP TABLE IF EXISTS tags;
DROP TABLE IF EXISTS game_tags;

DROP TABLE IF EXISTS review_replies;
DROP TABLE IF EXISTS reported_reviews;
DROP TABLE IF EXISTS reported_reply;
DROP TABLE IF EXISTS reported_games;

DROP VIEW IF EXISTS game_overviews;

# ####################################################################################################

CREATE TABLE IF NOT EXISTS users(
    user_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    username TEXT NOT NULL,
    email TEXT NOT NULL,
    password TEXT NOT NULL,
    role ENUM('USER', 'ADMIN') DEFAULT 'USER',
    profile_picture TEXT
);

CREATE TABLE IF NOT EXISTS games(
    game_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    title TEXT NOT NULL,
    developer TEXT NOT NULL,
    description TEXT NOT NULL,
    date_released DATE NOT NULL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    apple_link TEXT,
    google_link TEXT,
    thumbnail TEXT,
    accessibility_description TEXT,
    cognitive_accessible BOOLEAN DEFAULT FALSE,
    hearing_accessible BOOLEAN DEFAULT FALSE,
    motor_accessible BOOLEAN DEFAULT FALSE,
    speech_accessible BOOLEAN DEFAULT FALSE,
    vision_accessible BOOLEAN DEFAULT FALSE,
    cognitive_rating INTEGER,
    hearing_rating INTEGER,
    motor_rating INTEGER,
    speech_rating INTEGER,
    vision_rating INTEGER
);

CREATE TABLE IF NOT EXISTS reviews(
    review_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    game_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    cognitive_rating INTEGER,
    hearing_rating INTEGER,
    motor_rating INTEGER,
    speech_rating INTEGER,
    vision_rating INTEGER,
    review_text TEXT,
    likes INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS favourites(
    favourite_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    game_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

# ####################################################################################################

CREATE TABLE IF NOT EXISTS review_replies(
    review_reply_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    review_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    review_text TEXT NOT NULL,
    likes INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS reported_reviews(
    reported_review_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    review_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    date_reported TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('PENDING', 'DISMISSED', 'REMOVED') DEFAULT 'PENDING'
);

CREATE TABLE IF NOT EXISTS reported_reply(
    reported_reply_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    reply_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    date_reported TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('PENDING', 'DISMISSED', 'REMOVED') DEFAULT 'PENDING'
);

CREATE TABLE IF NOT EXISTS reported_games(
    reported_game_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    game_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    date_reported TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reason TEXT NOT NULL,
    status ENUM('PENDING', 'DISMISSED', 'UPDATED') DEFAULT 'PENDING'
);

# ####################################################################################################

CREATE TABLE IF NOT EXISTS categories(
    category_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    name TEXT NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS game_categories(
    game_category_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    game_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS tags(
    tag_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    name TEXT NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS game_tags(
    game_tag_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    game_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL
);

# ####################################################################################################

CREATE VIEW IF NOT EXISTS game_overviews AS SELECT
    g.game_id AS game_id, g.title, g.developer,
    ROUND(((g.cognitive_rating + g.hearing_rating + g.motor_rating + g.speech_rating + g.vision_rating) / 5), 1) AS average_rating,
    (SELECT COUNT(*) FROM reviews WHERE reviews.game_id = g.game_id) AS review_count, g.date_released, g.date_added,
    IF(ISNULL(g.apple_link), false, true) AS apple_available, IF(ISNULL(g.google_link), false, true) AS google_available,
    g.thumbnail,
    g.cognitive_accessible, g.hearing_accessible, g.motor_accessible, g.speech_accessible, g.vision_accessible,
    (SELECT GROUP_CONCAT(c.name SEPARATOR ',') FROM categories c JOIN game_categories gc on c.category_id = gc.category_id WHERE gc.game_id=g.game_id) AS categories,
    (SELECT GROUP_CONCAT(t.name SEPARATOR ',') FROM tags t JOIN game_tags gt on t.tag_id = gt.tag_id WHERE gt.game_id=g.game_id) AS tags
FROM games g;

# ####################################################################################################

-- View to calculate average ratings and review counts per game
CREATE VIEW IF NOT EXISTS game_ratings_summary AS SELECT
    g.game_id,
    ROUND(AVG(r.vision_rating), 1) as avg_vision_rating,
    ROUND(AVG(r.hearing_rating), 1) as avg_hearing_rating,
    ROUND(AVG(r.speech_rating), 1) as avg_speech_rating,
    ROUND(AVG(r.motor_rating), 1) as avg_motor_rating,
    ROUND(AVG(r.cognitive_rating), 1) as avg_cognitive_rating,
    COUNT(r.vision_rating) as vision_review_count,
    COUNT(r.hearing_rating) as hearing_review_count,
    COUNT(r.speech_rating) as speech_review_count,
    COUNT(r.motor_rating) as motor_review_count,
    COUNT(r.cognitive_rating) as cognitive_review_count,
    COUNT(r.review_id) as total_review_count
FROM games g
         LEFT JOIN reviews r ON g.game_id = r.game_id
GROUP BY g.game_id;

# ####################################################################################################

-- View to combine reviews with user information and number of replies
CREATE VIEW review_details AS
SELECT
    r.review_id,
    r.game_id,
    r.user_id,
    r.review_text,
    r.date_created,
    r.cognitive_rating,
    r.hearing_rating,
    r.motor_rating,
    r.speech_rating,
    r.vision_rating,
    r.likes as helpful_count,
    u.username,
    u.profile_picture,
    (SELECT COUNT(*) FROM review_replies rr WHERE rr.review_id = r.review_id) as reply_count
FROM reviews r
         INNER JOIN users u ON r.user_id = u.user_id;

# ####################################################################################################

-- View for review replies with user information
CREATE VIEW review_reply_details AS
SELECT
    rr.review_reply_id,
    rr.review_id,
    rr.user_id,
    rr.review_text,
    rr.date_created,
    rr.likes,
    u.username,
    u.profile_picture
FROM review_replies rr
         INNER JOIN users u ON rr.user_id = u.user_id;