
CREATE DATABASE IF NOT EXISTS ebdp_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE ebdp_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS businesses;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- USERS
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    username VARCHAR(60) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role ENUM('customer','provider','admin')
        NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CATEGORIES
CREATE TABLE categories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    parent_id BIGINT UNSIGNED NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_category_parent
    FOREIGN KEY (parent_id)
    REFERENCES categories(id)
    ON DELETE SET NULL
);

-- BUSINESSES
CREATE TABLE businesses (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT UNSIGNED NOT NULL,
    category_id BIGINT UNSIGNED NOT NULL,
    business_name VARCHAR(160) NOT NULL,
    description TEXT,
    location VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    email VARCHAR(120),
    price_range VARCHAR(100),
    image_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    status ENUM('pending','approved','rejected')
        DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (owner_id) REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE RESTRICT
);

-- BOOKINGS
CREATE TABLE bookings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT UNSIGNED NOT NULL,
    business_id BIGINT UNSIGNED NOT NULL,
    booking_date DATETIME NOT NULL,
    notes TEXT,
    status ENUM('pending','confirmed','completed','cancelled')
        DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (customer_id) REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (business_id) REFERENCES businesses(id)
        ON DELETE CASCADE
);

-- REVIEWS
CREATE TABLE reviews (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT UNSIGNED NOT NULL,
    business_id BIGINT UNSIGNED NOT NULL,
    rating TINYINT NOT NULL,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5),

    UNIQUE KEY unique_customer_review
        (customer_id, business_id),

    FOREIGN KEY (customer_id) REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (business_id) REFERENCES businesses(id)
        ON DELETE CASCADE
);

-- FAVORITES
CREATE TABLE favorites (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    business_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_favorite (user_id, business_id),

    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (business_id) REFERENCES businesses(id)
        ON DELETE CASCADE
);

-- SEVEN MAIN CATEGORIES
INSERT INTO categories
(category_name, description, image_url, parent_id)
VALUES
(
 'Technology & IT',
 'Computers, repair, software and IT services',
 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
 NULL
),
(
 'Home Services',
 'Home maintenance and professional home services',
 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800',
 NULL
),
(
 'Education & Printing',
 'Education, tutoring, printing and training',
 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800',
 NULL
),
(
 'Construction & Engineering',
 'Construction, building and engineering services',
 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800',
 NULL
),
(
 'Food & Hospitality',
 'Restaurants, hotels, cafes and catering',
 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
 NULL
),
(
 'Transport & Automotive',
 'Transport, vehicles and automotive services',
 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800',
 NULL
),
(
 'Shopping & Personal Services',
 'Shops, beauty, tailoring and personal services',
 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
 NULL
);

-- SUBCATEGORIES
INSERT INTO categories
(category_name, description, parent_id)
VALUES

('Computer Repair','Desktop and computer repair',
 (SELECT id FROM categories WHERE category_name='Technology & IT')),

('Laptop Repair','Laptop maintenance and repair',
 (SELECT id FROM categories WHERE category_name='Technology & IT')),

('Software Installation','Software installation and support',
 (SELECT id FROM categories WHERE category_name='Technology & IT')),

('Networking','Network installation and maintenance',
 (SELECT id FROM categories WHERE category_name='Technology & IT')),

('IT Support','Professional IT support',
 (SELECT id FROM categories WHERE category_name='Technology & IT')),

('Electrical Services','Electrical installation and repair',
 (SELECT id FROM categories WHERE category_name='Home Services')),

('Plumbing','Water and plumbing services',
 (SELECT id FROM categories WHERE category_name='Home Services')),

('Cleaning Services','Home and office cleaning',
 (SELECT id FROM categories WHERE category_name='Home Services')),

('Painting','Building and home painting',
 (SELECT id FROM categories WHERE category_name='Home Services')),

('Home Maintenance','General home maintenance',
 (SELECT id FROM categories WHERE category_name='Home Services')),

('Private Tutors','Private educational tutors',
 (SELECT id FROM categories WHERE category_name='Education & Printing')),

('Printing Services','Printing and document services',
 (SELECT id FROM categories WHERE category_name='Education & Printing')),

('Photocopy','Photocopy and document copying',
 (SELECT id FROM categories WHERE category_name='Education & Printing')),

('Graphic Design','Graphic and digital design',
 (SELECT id FROM categories WHERE category_name='Education & Printing')),

('Training Centers','Professional training',
 (SELECT id FROM categories WHERE category_name='Education & Printing')),

('Construction','Building and construction services',
 (SELECT id FROM categories WHERE category_name='Construction & Engineering')),

('Architecture','Architectural design',
 (SELECT id FROM categories WHERE category_name='Construction & Engineering')),

('Engineering Services','Professional engineering',
 (SELECT id FROM categories WHERE category_name='Construction & Engineering')),

('Contractors','Building contractors',
 (SELECT id FROM categories WHERE category_name='Construction & Engineering')),

('Restaurants','Restaurants and food services',
 (SELECT id FROM categories WHERE category_name='Food & Hospitality')),

('Hotels','Hotel and accommodation services',
 (SELECT id FROM categories WHERE category_name='Food & Hospitality')),

('Cafes','Coffee shops and cafes',
 (SELECT id FROM categories WHERE category_name='Food & Hospitality')),

('Catering','Food catering services',
 (SELECT id FROM categories WHERE category_name='Food & Hospitality')),

('Automotive','Vehicle services',
 (SELECT id FROM categories WHERE category_name='Transport & Automotive')),

('Car Repair','Vehicle repair and maintenance',
 (SELECT id FROM categories WHERE category_name='Transport & Automotive')),

('Taxi Services','Taxi and transportation',
 (SELECT id FROM categories WHERE category_name='Transport & Automotive')),

('Delivery Services','Delivery and courier services',
 (SELECT id FROM categories WHERE category_name='Transport & Automotive')),

('Shops','Retail shops and stores',
 (SELECT id FROM categories WHERE category_name='Shopping & Personal Services')),

('Tailoring','Clothing and tailoring',
 (SELECT id FROM categories WHERE category_name='Shopping & Personal Services')),

('Beauty Services','Beauty salons and personal care',
 (SELECT id FROM categories WHERE category_name='Shopping & Personal Services')),

('Photography','Photography services',
 (SELECT id FROM categories WHERE category_name='Shopping & Personal Services'));
