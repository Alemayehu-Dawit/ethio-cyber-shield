CREATE DATABASE IF NOT EXISTS ethio_cyber_platform
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ethio_cyber_platform;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(50) NOT NULL,
  content_body TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quizzes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  question_text TEXT NOT NULL,
  option_a VARCHAR(255) NOT NULL,
  option_b VARCHAR(255) NOT NULL,
  option_c VARCHAR(255) NOT NULL,
  option_d VARCHAR(255) NOT NULL,
  correct_option CHAR(1) NOT NULL,
  CONSTRAINT fk_quizzes_course
    FOREIGN KEY (course_id) REFERENCES courses(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quiz_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  quiz_id INT NOT NULL,
  score INT NOT NULL,
  completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_quiz_results_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_quiz_results_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS url_scans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  target_url TEXT NOT NULL,
  risk_score FLOAT NOT NULL,
  flags TEXT,
  scanned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_url_scans_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS threat_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
  reported_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_threat_reports_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
);

INSERT INTO courses (title, category, content_body) VALUES
(
  'Spotting Fake Telebirr & CBE Birr SMS Scams',
  'Mobile Money Safety',
  'Scammers often send urgent text messages or Telegram alerts claiming your mobile money account is blocked, suspended, or credited by mistake. Never share your PIN, OTP, or verification code, and always verify balances or notices directly inside your official app or USSD menu rather than clicking links in messages.'
),
(
  'Recognizing Fake Links & Typosquatting',
  'Phishing & URLs',
  'Attackers create lookalike web addresses using extra words, hyphens, or slight spelling changes that mimic trusted services. Always inspect the actual domain name before entering credentials, avoid HTTP-only login pages, and run suspicious links through the Threat Scanner first.'
),
(
  'Strong Passwords & Two-Factor Protection',
  'Account Security',
  'Reuse of simple passwords across email, social media, and financial accounts allows one breach to compromise multiple accounts. Use long, unique passphrases and enable two-factor or multi-factor authentication wherever supported.'
);

INSERT INTO quizzes (course_id, question_text, option_a, option_b, option_c, option_d, correct_option) VALUES
(
  1,
  'You receive an urgent message claiming your mobile wallet will be locked in 2 hours unless you enter your PIN on a link. What should you do?',
  'Click the link immediately and enter your PIN',
  'Reply with your PIN to verify your account',
  'Do not click the link; check official channels directly',
  'Forward your one-time code to the sender',
  'C'
),
(
  2,
  'Which sign most strongly suggests a web link may be a lookalike or phishing URL?',
  'It uses the official domain of the organization',
  'It adds urgent reward words and suspicious subdomains or spelling tricks',
  'You opened it from your own bookmarks',
  'It has no login or payment form',
  'B'
),
(
  3,
  'What is the safest password habit for everyday internet users?',
  'Use the same password on every website so it is easy to remember',
  'Use short numbers like your birth year',
  'Write your PIN on public chat groups',
  'Use unique passwords per account and enable extra verification',
  'D'
);
