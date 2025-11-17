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
