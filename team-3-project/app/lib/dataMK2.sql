USE project_database;

INSERT INTO users (user_id, username, email, password, role, profile_picture) VALUES
(1, 'alice123', 'alice@example.com', 'Password1!', 'ADMIN', NULL),
(2, 'bob_the_gamer', 'bob@example.com', 'GamerBob2025', 'USER', NULL),
(3, 'carol89', 'carol@example.com', 'CarolPass99', 'USER', NULL),
(4, 'daveplays', 'dave@example.com', 'DaveRocks!42', 'USER', NULL),
(5, 'eve_the_dev', 'eve@example.com', 'EveDev#2025', 'USER', NULL),
(6, 'frankie', 'frank@example.com', 'Frank!321', 'USER', NULL),
(7, 'grace_gamer', 'grace@example.com', 'GraceWins77', 'USER', NULL),
(8, 'henry_h', 'henry@example.com', 'HenRy-88', 'USER', NULL),
(9, 'isa_plays', 'isabel@example.com', 'IsaPlay$55', 'USER', NULL),
(10, 'jack_the_quick', 'jack@example.com', 'QuickJack!9', 'USER', NULL);


INSERT INTO games (title, developer, description, date_released, apple_link, google_link, thumbnail, accessibility_description, cognitive_rating, hearing_rating, motor_rating, speech_rating, vision_rating) VALUES
('A Blind Legend', 'Dowino', 'An audio action-adventure where you play as a blind knight.', '2023-02-12', 'https://apple.com/a_blind_legend', 'https://play.google.com/a_blind_legend', 'A Blind Legend', 'Visual Impairment', 3, 2, 4, 1, 5),
('Blind Arcade', 'Audiogames Inc.', 'A collection of mini audio-based games for accessibility.', '2022-11-05', 'https://apple.com/blind_arcade', 'https://play.google.com/blind_arcade', 'Blind Arcade', 'Visual Impairment', 2, 3, 4, 1, 5),
('Blind Drive', 'Mobility Games', 'Driving game fully adapted with audio cues and haptics.', '2023-01-20', 'https://apple.com/blind_drive', 'https://play.google.com/blind_drive', 'Blind Drive', 'Visual Impairment', 4, 2, 5, 1, 5),
('Strategy Pro', 'ProGames', 'Audio-enhanced strategy game for all players.', '2023-03-11', 'https://apple.com/strategy_pro', 'https://play.google.com/strategy_pro', 'Strategy Pro', 'Visual Impairment', 3, 2, 4, 1, 5),
('Word Wizard', 'Brainy Games', 'Word puzzle game designed for screen readers.', '2023-04-02', 'https://apple.com/word_wizard', 'https://play.google.com/word_wizard', 'Word Wizard', 'Visual Impairment', 4, 2, 3, 1, 5),
('Speed Racer', 'FastTrack Games', 'Racing game with haptic feedback for accessibility.', '2023-05-15', 'https://apple.com/speed_racer', 'https://play.google.com/speed_racer', 'Speed Racer', 'Visual Impairment', 3, 2, 5, 1, 5),
('Visual Quest', 'AdventureWorks', 'Adventure game rich with subtitles and audio cues.', '2023-02-28', 'https://apple.com/visual_quest', 'https://play.google.com/visual_quest', 'Visual Quest', 'Hearing Impairment', 2, 5, 3, 1, 1),
('Action Hero', 'Hero Studios', 'Fast-paced game with visual sound cues.', '2023-01-10', 'https://apple.com/action_hero', 'https://play.google.com/action_hero', 'Action Hero', 'Hearing Impairment', 3, 5, 4, 1, 1),
('RPG Master', 'Epic Games', 'Role-playing game with sign language support.', '2023-03-22', 'https://apple.com/rpg_master', 'https://play.google.com/rpg_master', 'RPG Master', 'Hearing Impairment', 2, 5, 3, 1, 1),
('Sports Arena', 'ActivePlay', 'Sports game with vibration feedback.', '2023-04-18', 'https://apple.com/sports_arena', 'https://play.google.com/sports_arena', 'Sports Arena', 'Hearing Impairment', 3, 5, 4, 2, 1),
('Chefs Delux', 'Culinary Games', 'Cooking game with accessible visual and audio cues.', '2023-05-01', 'https://apple.com/chefs_delux', 'https://play.google.com/chefs_delux', 'Chefs Delux', 'Hearing Impairment', 3, 5, 3, 2, 1),
('Match Magic', 'PuzzleWorks', 'Pattern-based matching game designed for accessibility.', '2023-02-14', 'https://apple.com/match_magic', 'https://play.google.com/match_magic', 'Match Magic', 'Hearing Impairment', 4, 5, 2, 2, 1),
('One Touch', 'Touch Games', 'Single tap gameplay for easy accessibility.', '2023-03-30', 'https://apple.com/one_touch', 'https://play.google.com/one_touch', 'One Touch', 'Mobility Impairment', 3, 2, 5, 1, 1),
('Voice Command', 'Vocal Games', 'Hands-free strategy game controlled by voice commands.', '2023-01-25', 'https://apple.com/voice_command', 'https://play.google.com/voice_command', 'Voice Command', 'Mobility Impairment', 3, 2, 5, 1, 1),
('Eye Control', 'VisionTech', 'Eye-tracking game for hands-free accessibility.', '2023-04-05', 'https://apple.com/eye_control', 'https://play.google.com/eye_control', 'Eye Control', 'Mobility Impairment', 4, 2, 5, 1, 1),
('Switch Play', 'Adaptive Games', 'Switch-accessible game designed for inclusive gameplay.', '2023-02-19', 'https://apple.com/switch_play', 'https://play.google.com/switch_play', 'Switch Play', 'Mobility Impairment', 3, 2, 5, 1, 1),
('Head Motion', 'MotionTech', 'Game controlled using head movements for hands-free play.', '2023-03-08', 'https://apple.com/head_motion', 'https://play.google.com/head_motion', 'Head Motion', 'Mobility Impairment', 4, 2, 5, 1, 1),
('Slow Puzzle', 'PuzzleEase', 'Pauseable puzzle game for relaxed and accessible gameplay.', '2023-01-30', 'https://apple.com/slow_puzzle', 'https://play.google.com/slow_puzzle', 'Slow Puzzle', 'Mobility Impairment', 5, 2, 3, 1, 1),
('Simple Memory', 'Mind Games', 'Memory training game with clear instructions for cognitive support.', '2023-02-15', 'https://apple.com/simple_memory', 'https://play.google.com/simple_memory', 'Simple Memory', 'Cognitive Impairment', 5, 1, 2, 1, 1),
('Guided Play', 'CognitiveSoft', 'Step-by-step guidance game for cognitive accessibility.', '2023-03-10', 'https://apple.com/guided_play', 'https://play.google.com/guided_play', 'Guided Play', 'Cognitive Impairment', 4, 1, 2, 1, 1),
('Pattern Pro', 'BrainTrain', 'Cognitive training game based on pattern recognition.', '2023-04-12', 'https://apple.com/pattern_pro', 'https://play.google.com/pattern_pro', 'Pattern Pro', 'Cognitive Impairment', 5, 1, 2, 1, 1),
('Calm Mind', 'Relax Games', 'Relaxing game designed to reduce stress and improve focus.', '2023-05-06', 'https://apple.com/calm_mind', 'https://play.google.com/calm_mind', 'Calm Mind', 'Cognitive Impairment', 5, 1, 2, 1, 1),
('Daily Tasks', 'HabitSoft', 'Routine building game designed for cognitive support.', '2023-01-18', 'https://apple.com/daily_tasks', 'https://play.google.com/daily_tasks', 'Daily Tasks', 'Cognitive Impairment', 4, 1, 2, 1, 1),
('Focus Friend', 'Focus Games', 'Attention training game for cognitive enhancement.', '2023-02-22', 'https://apple.com/focus_friend', 'https://play.google.com/focus_friend', 'Focus Friend', 'Cognitive Impairment', 5, 1, 2, 1, 1),
('Shrek Memory', 'Mind Games', 'Memory training game with clear instructions for cognitive support.', '2023-03-12', 'https://apple.com/simple_memory2', 'https://play.google.com/simple_memory2', 'shrek', 'Speech Impairment', 5, 1, 2, 1, 1),
('Shrek Play', 'CognitiveSoft', 'Step-by-step guidance game for cognitive accessibility.', '2023-04-02', 'https://apple.com/guided_play2', 'https://play.google.com/guided_play2', 'shrek', 'Speech Impairment', 4, 1, 2, 1, 1),
('Shrek Pro', 'BrainTrain', 'Cognitive training game based on pattern recognition.', '2023-05-01', 'https://apple.com/pattern_pro2', 'https://play.google.com/pattern_pro2', 'shrek', 'Speech Impairment', 5, 1, 2, 1, 1),
('Shrek Mind', 'Relax Games', 'Relaxing game designed to reduce stress and improve focus.', '2023-01-28', 'https://apple.com/calm_mind2', 'https://play.google.com/calm_mind2', 'shrek', 'Speech Impairment', 5, 1, 2, 1, 1),
('Shrek Tasks', 'HabitSoft', 'Routine building game designed for cognitive support.', '2023-02-16', 'https://apple.com/daily_tasks2', 'https://play.google.com/daily_tasks2', 'shrek', 'Speech Impairment', 4, 1, 2, 1, 1),
('Shrek Friend', 'Focus Games', 'Attention training game for cognitive enhancement.', '2023-03-20', 'https://apple.com/focus_friend2', 'https://play.google.com/focus_friend2', 'shrek', 'Speech Impairment', 5, 1, 2, 1, 1);

INSERT INTO reviews (game_id, user_id, date_created, cognitive_rating, hearing_rating, motor_rating, speech_rating, vision_rating, review_text, likes) VALUES
(0, 5, NOW(), 2, 2, 2, 1, 2, 'This game is absolutely incredible for someone with visual impairments. The audio cues are perfectly designed and the storyline is engaging.', 2),
(0, 6, NOW(), 4, 3, 3, 2, 4, 'Great accessibility features! The haptic feedback really helps with navigation.', 0),
(0, 7, NOW(), 3, 4, 2, 1, 3, 'Don''t like this game, too many paid features', 0),
(1, 8, NOW(), 4, 4, 3, 2, 4, 'Perfect collection of audio games. So much fun!', 1),
(1, 9, NOW(), 3, 4, 3, 2, 3, 'Some games are too short, but overall great for accessibility.', 0),
(2, 10, NOW(), 4, 4, 4, 2, 4, 'Immersive driving experience with excellent audio cues.', 3),
(2, 2, NOW(), 4, 3, 4, 2, 4, 'Haptic feedback is amazing! Really helps me play without sight.', 1),
(2, 3, NOW(), 4, 4, 3, 2, 4, 'Controls could be improved, but overall solid game.', 0),
(3, 4, NOW(), 4, 4, 3, 2, 4, 'Fun strategy game. Audio cues help a lot for planning moves.', 2),
(3, 5, NOW(), 4, 4, 3, 2, 4, 'Excellent accessibility. Perfect for audio-based gaming.', 1),
(4, 6, NOW(), 4, 4, 3, 2, 4, 'Great for vocabulary training and accessibility!', 0),
(4, 7, NOW(), 4, 4, 3, 2, 4, 'Some puzzles are too difficult without hints.', 0),
(5, 8, NOW(), 4, 4, 4, 2, 4, 'Awesome racing game with haptic feedback.', 2),
(5, 9, NOW(), 4, 4, 3, 2, 4, 'Controls are tricky at first, but very fun!', 1),
(6, 1, NOW(), 4, 4, 3, 2, 4, 'Amazing adventure game with subtitles and audio cues.', 1),
(6, 2, NOW(), 4, 4, 3, 2, 4, 'Great accessibility options for hearing-impaired players.', 0),
(7, 3, NOW(), 4, 4, 3, 2, 4, 'Fast-paced and engaging. Love the audio cues.', 2),
(7, 4, NOW(), 4, 4, 3, 2, 4, 'Could use more tutorials for beginners.', 1),
(8, 5, NOW(), 4, 4, 3, 2, 4, 'Sign language support is fantastic! Loved the storyline.', 3),
(8, 6, NOW(), 4, 4, 3, 2, 4, 'Great role-playing experience with accessible design.', 1),
(9, 7, NOW(), 4, 4, 3, 2, 4, 'Vibration feedback makes sports games so much fun!', 2),
(9, 8, NOW(), 4, 4, 3, 2, 4, 'Good multiplayer options, very accessible.', 1),
(10, 9, NOW(), 4, 4, 3, 2, 4, 'Fun cooking challenges! Accessibility is great.', 1),
(10, 10, NOW(), 4, 4, 3, 2, 4, 'Some recipes are too complex for beginners.', 0),
(11, 1, NOW(), 4, 4, 3, 2, 4, 'Great game for cognitive training and fun challenges.', 2),
(11, 2, NOW(), 4, 4, 3, 2, 4, 'Sometimes too fast-paced for my liking.', 0),
(12, 3, NOW(), 4, 4, 3, 2, 4, 'Simple and fun! Perfect for quick sessions.', 1),
(12, 4, NOW(), 4, 4, 3, 2, 4, 'Easy to play, but can get repetitive.', 0),
(13, 5, NOW(), 4, 4, 3, 2, 4, 'Voice control works perfectly! Highly recommended.', 2),
(13, 6, NOW(), 4, 4, 3, 2, 4, 'Sometimes misinterprets commands, but still fun.', 1),
(14, 7, NOW(), 4, 4, 3, 2, 4, 'Eye-tracking works surprisingly well!', 1),
(14, 8, NOW(), 4, 4, 3, 2, 4, 'Takes time to get used to, but fun once you master it.', 0),
(15, 9, NOW(), 4, 4, 3, 2, 4, 'Works great with my switch controller. Very accessible!', 2),
(15, 10, NOW(), 4, 4, 3, 2, 4, 'Some levels could be more challenging.', 0),
(16, 1, NOW(), 4, 4, 3, 2, 4, 'Head motion control is smooth and responsive!', 2),
(16, 2, NOW(), 4, 4, 3, 2, 4, 'Fun game, but takes practice to get used to controls.', 1),
(17, 3, NOW(), 4, 4, 3, 2, 4, 'Nice slow-paced puzzles for focused thinking.', 1),
(17, 4, NOW(), 4, 4, 3, 2, 4, 'Great for taking your time without pressure.', 0),
(18, 5, NOW(), 4, 4, 3, 2, 4, 'Helps improve memory while being simple to use.', 2),
(18, 6, NOW(), 4, 4, 3, 2, 4, 'Some levels are too easy, but overall fun.', 0),
(19, 7, NOW(), 4, 4, 3, 2, 4, 'Perfect for beginners who need clear instructions.', 1),
(19, 8, NOW(), 4, 4, 3, 2, 4, 'Very helpful guidance but could be more challenging.', 0),
(20, 9, NOW(), 4, 4, 3, 2, 4, 'Excellent for cognitive training and focus.', 2),
(20, 10, NOW(), 4, 4, 3, 2, 4, 'Challenging but rewarding.', 0),
(21, 1, NOW(), 4, 4, 3, 2, 4, 'Soothing gameplay. Great for relaxing after work.', 2),
(21, 2, NOW(), 4, 4, 3, 2, 4, 'Relaxing but could use more variety.', 0),
(22, 3, NOW(), 4, 4, 3, 2, 4, 'Helps me structure my day in a fun way!', 1),
(22, 4, NOW(), 4, 4, 3, 2, 4, 'Good for daily practice but some tasks are repetitive.', 0),
(23, 5, NOW(), 4, 4, 3, 2, 4, 'Excellent game to improve concentration!', 2),
(23, 6, NOW(), 4, 4, 3, 2, 4, 'Challenging and engaging.', 0),
(24, 7, NOW(), 4, 4, 3, 2, 4, 'Helps improve memory while being simple to use.', 2),
(24, 8, NOW(), 4, 4, 3, 2, 4, 'Some levels are too easy, but overall fun.', 0),
(25, 9, NOW(), 4, 4, 3, 2, 4, 'Perfect for beginners who need clear instructions.', 1),
(25, 10, NOW(), 4, 4, 3, 2, 4, 'Very helpful guidance but could be more challenging.', 0),
(26, 1, NOW(), 4, 4, 3, 2, 4, 'Excellent for cognitive training and focus.', 2),
(26, 2, NOW(), 4, 4, 3, 2, 4, 'Challenging but rewarding.', 0),
(27, 3, NOW(), 4, 4, 3, 2, 4, 'Soothing gameplay. Great for relaxing after work.', 2),
(27, 4, NOW(), 4, 4, 3, 2, 4, 'Relaxing but could use more variety.', 0),
(28, 5, NOW(), 1, 1, 1, 1, 1, 'Helps me structure my day in a fun way!', 1),
(28, 6, NOW(), 1, 1, 1, 1, 1, 'Good for daily practice but some tasks are repetitive.', 0),
(29, 7, NOW(), 1, 1, 1, 1, 1, 'Excellent game to improve concentration!', 2),
(29, 8, NOW(), 1, 1, 1, 1, 1, 'Challenging and engaging.', 1);


INSERT INTO favourites (game_id, user_id, date_added) VALUES
(0, 1, NOW()),
(2, 1, NOW()),
(5, 1, NOW()),
(7, 1, NOW()),
(10, 1, NOW()),
(14, 1, NOW()),
(18, 1, NOW()),
(21, 1, NOW()),
(1, 2, NOW()),
(3, 2, NOW()),
(6, 2, NOW()),
(9, 2, NOW()),
(13, 2, NOW()),
(4, 3, NOW()),
(7, 3, NOW()),
(12, 3, NOW()),
(2, 4, NOW()),
(5, 4, NOW()),
(8, 4, NOW()),
(15, 4, NOW()),
(0, 5, NOW()),
(3, 5, NOW()),
(6, 5, NOW()),
(11, 5, NOW()),
(1, 6, NOW()),
(4, 6, NOW()),
(9, 6, NOW()),
(16, 6, NOW()),
(5, 7, NOW()),
(7, 7, NOW()),
(13, 7, NOW()),
(8, 8, NOW()),
(12, 8, NOW()),
(17, 8, NOW()),
(0, 9, NOW()),
(6, 9, NOW()),
(10, 9, NOW()),
(19, 9, NOW()),
(2, 10, NOW()),
(5, 10, NOW()),
(8, 10, NOW()),
(20, 10, NOW());


-- ---------- Reported Reviews ----------
INSERT INTO reported_reviews (review_id, user_id, date_reported, status) VALUES
(0, 2, NOW(), 'PENDING'),
(5, 3, NOW(), 'DISMISSED'),
(10, 1, NOW(), 'DISMISSED'),
(15, 4, NOW(), 'PENDING'),
(20, 6, NOW(), 'DISMISSED'),
(25, 7, NOW(), 'PENDING');

-- ---------- Reported Replies ----------
INSERT INTO reported_reply (reply_id, user_id, date_reported, status) VALUES
(0, 3, NOW(), 'PENDING'),
(4, 2, NOW(), 'DISMISSED'),
(7, 5, NOW(), 'DISMISSED'),
(10, 1, NOW(), 'PENDING'),
(14, 6, NOW(), 'DISMISSED'),
(18, 7, NOW(), 'PENDING');

-- ---------- Reported Games ----------
INSERT INTO reported_games (game_id, user_id, date_reported, reason, status) VALUES
(0, 2, NOW(), 'Contains inappropriate language', 'PENDING'),
(2, 5, NOW(), 'Glitches make it unplayable', 'UPDATED'),
(5, 1, NOW(), 'Accessibility features not working properly', 'PENDING'),
(8, 3, NOW(), 'Inaccurate game description', 'DISMISSED'),
(10, 4, NOW(), 'Too many ads', 'PENDING'),
(13, 6, NOW(), 'Bug in tutorial level', 'UPDATED');


INSERT INTO categories (name) VALUES
('Adventure'),
('Puzzle'),
('Racing'),
('Strategy'),
('Casual');

INSERT INTO tags (name) VALUES
('Multiplayer'),
('Singleplayer'),
('Family-friendly'),
('Challenging'),
('Relaxing');

-- ---------- Additional Game Categories ----------
INSERT INTO game_categories (game_id, category_id) VALUES
(0, 1),  -- Adventure
(0, 2),  -- Puzzle
(1, 4),  -- Strategy
(2, 1),  -- Adventure
(2, 3),  -- Racing
(3, 3),  -- Racing
(5, 2),  -- Puzzle
(5, 5),  -- Casual
(6, 1),  -- Adventure
(6, 4),  -- Strategy
(7, 3),  -- Racing
(7, 5),  -- Casual
(8, 2),  -- Puzzle
(8, 4),  -- Strategy
(9, 5),  -- Casual
(10, 2), -- Puzzle
(10, 5), -- Casual
(11, 2), -- Puzzle
(12, 1), -- Adventure
(13, 4), -- Strategy
(14, 5), -- Casual
(15, 1), -- Adventure
(16, 5), -- Casual
(17, 2), -- Puzzle
(18, 2), -- Puzzle
(19, 5), -- Casual
(20, 2), -- Puzzle
(21, 5), -- Casual
(22, 5), -- Casual
(23, 2), -- Puzzle
(24, 2), -- Puzzle
(25, 5), -- Casual
(26, 2), -- Puzzle
(27, 5), -- Casual
(28, 1), -- Adventure
(29, 2); -- Puzzle

-- ---------- Additional Game Tags ----------
INSERT INTO game_tags (game_id, tag_id) VALUES
(0, 2), -- Singleplayer
(0, 5), -- Relaxing
(1, 4), -- Challenging
(2, 1), -- Multiplayer
(2, 3), -- Family-friendly
(3, 3), -- Family-friendly
(5, 1), -- Multiplayer
(5, 5), -- Relaxing
(6, 2), -- Singleplayer
(6, 4), -- Challenging
(7, 1), -- Multiplayer
(7, 3), -- Family-friendly
(8, 2), -- Singleplayer
(8, 4), -- Challenging
(9, 3), -- Family-friendly
(9, 5), -- Relaxing
(10, 1), -- Multiplayer
(10, 4), -- Challenging
(11, 2), -- Singleplayer
(12, 3), -- Family-friendly
(13, 4), -- Challenging
(14, 5), -- Relaxing
(15, 1), -- Multiplayer
(16, 2), -- Singleplayer
(17, 4), -- Challenging
(18, 5), -- Relaxing
(19, 1), -- Multiplayer
(20, 2), -- Singleplayer
(21, 5), -- Relaxing
(22, 3), -- Family-friendly
(23, 4), -- Challenging
(24, 5), -- Relaxing
(25, 1), -- Multiplayer
(26, 2), -- Singleplayer
(27, 3), -- Family-friendly
(28, 4), -- Challenging
(29, 5); -- Relaxing
