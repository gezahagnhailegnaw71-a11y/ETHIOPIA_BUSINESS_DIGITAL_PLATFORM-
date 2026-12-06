
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { pool, testConnection } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET = process.env.JWT_SECRET;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// ======================================================
// UPLOAD DIRECTORY
// ======================================================

const uploadDirectory = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

app.use('/uploads', express.static(uploadDirectory));

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, uploadDirectory);
    },

    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const filename =
            Date.now() + '-' +
            Math.round(Math.random() * 1000000000) +
            extension;

        callback(null, filename);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, callback) => {
        const allowed = [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/gif'
        ];

        if (!allowed.includes(file.mimetype)) {
            return callback(
                new Error('Only JPG, PNG, WEBP and GIF images are allowed.')
            );
        }

        callback(null, true);
    }
});

// ======================================================
// GENERAL HELPERS
// ======================================================

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

function createToken(user) {
    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        SECRET || 'development-only-secret',
        {
            expiresIn: '7d'
        }
    );
}

function authenticate(req, res, next) {
    const authorization = req.headers.authorization || '';

    if (!authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Please log in first.'
        });
    }

    const token = authorization.substring(7);

    try {
        req.user = jwt.verify(
            token,
            SECRET || 'development-only-secret'
        );

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Your session has expired. Please log in again.'
        });
    }
}

function allowRoles(...allowedRoles) {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'You do not have permission to perform this action.'
            });
        }

        next();
    };
}

function requiredFields(body, fields) {
    return fields.filter(field =>
        body[field] === undefined ||
        body[field] === null ||
        String(body[field]).trim() === ''
    );
}

function validId(value) {
    return Number.isInteger(Number(value)) && Number(value) > 0;
}

// ======================================================
// HEALTH CHECK
// ======================================================

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'EBDP API is running.',
        application: 'Ethiopian Business Digital Platform'
    });
});

// ======================================================
// REGISTRATION
// ======================================================

app.post('/api/register', asyncHandler(async (req, res) => {
    const {
        full_name,
        username,
        email,
        country_code = '+251',
        phone,
        password,
        account_type = 'customer',

        business_name,
        category_id,
        region,
        city,
        kebele,
        detailed_address,
        description
    } = req.body;

    const missing = requiredFields(
        {
            full_name,
            username,
            email,
            phone,
            password
        },
        [
            'full_name',
            'username',
            'email',
            'phone',
            'password'
        ]
    );

    if (missing.length) {
        return res.status(400).json({
            message: 'Please complete all required account fields.'
        });
    }

    if (!['customer', 'provider'].includes(account_type)) {
        return res.status(400).json({
            message: 'Choose Customer or Business Owner.'
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            message: 'Enter a valid email address.'
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: 'Password must contain at least 8 characters.'
        });
    }

    if (account_type === 'provider') {
        const businessMissing = requiredFields(
            {
                business_name,
                category_id,
                region,
                city,
                detailed_address,
                description
            },
            [
                'business_name',
                'category_id',
                'region',
                'city',
                'detailed_address',
                'description'
            ]
        );

        if (businessMissing.length) {
            return res.status(400).json({
                message: 'Please complete all required business information.'
            });
        }

        if (!validId(category_id)) {
            return res.status(400).json({
                message: 'Please select a valid business category.'
            });
        }

        const [categories] = await pool.query(
            'SELECT id FROM categories WHERE id = ? AND is_active = 1',
            [category_id]
        );

        if (!categories.length) {
            return res.status(400).json({
                message: 'Selected category does not exist.'
            });
        }
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [userResult] = await connection.query(
            `INSERT INTO users
            (
                full_name,
                username,
                email,
                country_code,
                phone,
                password_hash,
                role
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                full_name.trim(),
                username.trim(),
                email.trim().toLowerCase(),
                country_code,
                phone.trim(),
                passwordHash,
                account_type
            ]
        );

        const userId = userResult.insertId;

        if (account_type === 'provider') {
            await connection.query(
                `INSERT INTO businesses
                (
                    owner_id,
                    category_id,
                    business_name,
                    description,
                    region,
                    city,
                    kebele,
                    detailed_address,
                    country_code,
                    phone,
                    email,
                    status,
                    is_verified
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0)`,
                [
                    userId,
                    category_id,
                    business_name.trim(),
                    description.trim(),
                    region.trim(),
                    city.trim(),
                    kebele || null,
                    detailed_address.trim(),
                    country_code,
                    phone.trim(),
                    email.trim().toLowerCase()
                ]
            );
        }

        await connection.commit();

        const user = {
            id: userId,
            full_name,
            username,
            email,
            role: account_type
        };

        res.status(201).json({
            success: true,
            message: account_type === 'provider'
                ? 'Your account was created. Your business is waiting for admin approval.'
                : 'Customer account created successfully.',
            token: createToken(user),
            user
        });

    } catch (error) {
        await connection.rollback();

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'This username or email is already registered.'
            });
        }

        throw error;

    } finally {
        connection.release();
    }
}));

// ======================================================
// LOGIN
// ======================================================

app.post('/api/login', asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: 'Enter your email and password.'
        });
    }

    const [users] = await pool.query(
        `SELECT
            id,
            full_name,
            username,
            email,
            password_hash,
            role,
            is_active
         FROM users
         WHERE email = ?`,
        [email.trim().toLowerCase()]
    );

    if (!users.length) {
        return res.status(401).json({
            message: 'Incorrect email or password.'
        });
    }

    const user = users[0];

    const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatches) {
        return res.status(401).json({
            message: 'Incorrect email or password.'
        });
    }

    if (!user.is_active) {
        return res.status(403).json({
            message: 'Your account is disabled. Contact the administrator.'
        });
    }

    const publicUser = {
        id: user.id,
        full_name: user.full_name,
        username: user.username,
        email: user.email,
        role: user.role
    };

    res.json({
        success: true,
        message: 'Login successful.',
        token: createToken(publicUser),
        user: publicUser
    });
}));

// ======================================================
// CURRENT USER PROFILE
// ======================================================

app.get('/api/me', authenticate, asyncHandler(async (req, res) => {
    const [users] = await pool.query(
        `SELECT
            id,
            full_name,
            username,
            email,
            country_code,
            phone,
            role,
            created_at
         FROM users
         WHERE id = ? AND is_active = 1`,
        [req.user.id]
    );

    if (!users.length) {
        return res.status(404).json({
            message: 'User account not found.'
        });
    }

    res.json(users[0]);
}));

app.put('/api/me', authenticate, asyncHandler(async (req, res) => {
    const {
        full_name,
        username,
        country_code,
        phone
    } = req.body;

    if (!full_name || !username || !phone) {
        return res.status(400).json({
            message: 'Name, username and phone are required.'
        });
    }

    try {
        await pool.query(
            `UPDATE users
             SET full_name = ?,
                 username = ?,
                 country_code = ?,
                 phone = ?
             WHERE id = ?`,
            [
                full_name.trim(),
                username.trim(),
                country_code || '+251',
                phone.trim(),
                req.user.id
            ]
        );

        res.json({
            message: 'Profile updated successfully.'
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'That username is already in use.'
            });
        }

        throw error;
    }
}));

// ======================================================
// CATEGORIES AND SUBCATEGORIES
// ======================================================

app.get('/api/categories', asyncHandler(async (req, res) => {
    const [categories] = await pool.query(
        `SELECT
            id,
            category_name,
            description,
            image_url,
            parent_id
         FROM categories
         WHERE is_active = 1
         ORDER BY parent_id IS NOT NULL, category_name`
    );

    res.json(categories);
}));

app.get('/api/categories/:id', asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).json({
            message: 'Invalid category ID.'
        });
    }

    const [categories] = await pool.query(
        `SELECT id, category_name, description, image_url, parent_id
         FROM categories
         WHERE id = ? AND is_active = 1`,
        [req.params.id]
    );

    if (!categories.length) {
        return res.status(404).json({
            message: 'Category not found.'
        });
    }

    const [subcategories] = await pool.query(
        `SELECT id, category_name, description, image_url, parent_id
         FROM categories
         WHERE parent_id = ? AND is_active = 1
         ORDER BY category_name`,
        [req.params.id]
    );

    res.json({
        category: categories[0],
        subcategories
    });
}));

// ======================================================
// PUBLIC BUSINESS SEARCH
// ======================================================

app.get('/api/businesses', asyncHandler(async (req, res) => {
    const {
        q = '',
        category = '',
        city = '',
        region = '',
        minPrice = '',
        maxPrice = ''
    } = req.query;

    let sql = `
        SELECT
            b.*,
            c.category_name,
            u.full_name AS owner_name,

            (
                SELECT ROUND(AVG(r.rating), 1)
                FROM reviews r
                WHERE r.business_id = b.id
            ) AS average_rating,

            (
                SELECT COUNT(*)
                FROM reviews r
                WHERE r.business_id = b.id
            ) AS review_count

        FROM businesses b

        JOIN categories c ON c.id = b.category_id
        JOIN users u ON u.id = b.owner_id

        WHERE b.status = 'approved'
          AND u.is_active = 1
          AND c.is_active = 1
    `;

    const values = [];

    if (q.trim()) {
        sql += `
            AND (
                b.business_name LIKE ?
                OR b.description LIKE ?
                OR c.category_name LIKE ?
                OR b.city LIKE ?
            )
        `;

        const searchValue = `%${q.trim()}%`;

        values.push(
            searchValue,
            searchValue,
            searchValue,
            searchValue
        );
    }

    if (category && validId(category)) {
        sql += `
            AND (
                b.category_id = ?
                OR b.category_id IN (
                    SELECT id FROM categories WHERE parent_id = ?
                )
            )
        `;

        values.push(category, category);
    }

    if (city.trim()) {
        sql += ' AND b.city LIKE ?';
        values.push(`%${city.trim()}%`);
    }

    if (region.trim()) {
        sql += ' AND b.region LIKE ?';
        values.push(`%${region.trim()}%`);
    }

    if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        sql += ' AND (b.min_price IS NULL OR b.min_price >= ?)';
        values.push(Number(minPrice));
    }

    if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        sql += ' AND (b.max_price IS NULL OR b.max_price <= ?)';
        values.push(Number(maxPrice));
    }

    sql += ' ORDER BY b.created_at DESC LIMIT 100';

    const [businesses] = await pool.query(sql, values);

    res.json(businesses);
}));

// ======================================================
// SINGLE BUSINESS DETAILS
// ======================================================

app.get('/api/businesses/:id', asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).json({
            message: 'Invalid business ID.'
        });
    }

    const [businesses] = await pool.query(
        `SELECT
            b.*,
            c.category_name,
            u.full_name AS owner_name,

            (
                SELECT ROUND(AVG(r.rating), 1)
                FROM reviews r
                WHERE r.business_id = b.id
            ) AS average_rating,

            (
                SELECT COUNT(*)
                FROM reviews r
                WHERE r.business_id = b.id
            ) AS review_count

         FROM businesses b

         JOIN categories c ON c.id = b.category_id
         JOIN users u ON u.id = b.owner_id

         WHERE b.id = ?
           AND b.status = 'approved'
           AND u.is_active = 1`,
        [req.params.id]
    );

    if (!businesses.length) {
        return res.status(404).json({
            message: 'Business not found or not approved.'
        });
    }

    const [images] = await pool.query(
        `SELECT id, image_url
         FROM business_images
         WHERE business_id = ?
         ORDER BY created_at DESC`,
        [req.params.id]
    );

    res.json({
        ...businesses[0],
        images
    });
}));

// ======================================================
// CREATE BUSINESS LISTING
// ======================================================

app.post(
    '/api/businesses',
    authenticate,
    allowRoles('provider', 'admin'),
    asyncHandler(async (req, res) => {
        const {
            category_id,
            business_name,
            description,
            region,
            city,
            kebele,
            detailed_address,
            country_code = '+251',
            phone,
            email,
            whatsapp,
            website,
            price_range,
            image_url
        } = req.body;

        const missing = requiredFields(
            {
                category_id,
                business_name,
                description,
                region,
                city,
                detailed_address,
                phone
            },
            [
                'category_id',
                'business_name',
                'description',
                'region',
                'city',
                'detailed_address',
                'phone'
            ]
        );

        if (missing.length || !validId(category_id)) {
            return res.status(400).json({
                message: 'Complete all required business fields.'
            });
        }

        const [categories] = await pool.query(
            'SELECT id FROM categories WHERE id = ? AND is_active = 1',
            [category_id]
        );

        if (!categories.length) {
            return res.status(400).json({
                message: 'Select a valid category.'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO businesses
            (
                owner_id,
                category_id,
                business_name,
                description,
                region,
                city,
                kebele,
                detailed_address,
                country_code,
                phone,
                email,
                whatsapp,
                website,
                price_range,
                image_url,
                status,
                is_verified
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0)`,
            [
                req.user.id,
                category_id,
                business_name,
                description,
                region,
                city,
                kebele || null,
                detailed_address,
                country_code,
                phone,
                email || null,
                whatsapp || null,
                website || null,
                price_range || null,
                image_url || null
            ]
        );

        res.status(201).json({
            message: 'Business submitted. Waiting for admin approval.',
            business_id: result.insertId
        });
    })
);

// ======================================================
// PROVIDER BUSINESS LIST
// ======================================================

app.get(
    '/api/provider/businesses',
    authenticate,
    allowRoles('provider', 'admin'),
    asyncHandler(async (req, res) => {
        const [businesses] = await pool.query(
            `SELECT
                b.*,
                c.category_name
             FROM businesses b
             JOIN categories c ON c.id = b.category_id
             WHERE b.owner_id = ?
             ORDER BY b.created_at DESC`,
            [req.user.id]
        );

        res.json(businesses);
    })
);

// ======================================================
// UPDATE OWN BUSINESS
// ======================================================

app.put(
    '/api/businesses/:id',
    authenticate,
    allowRoles('provider', 'admin'),
    asyncHandler(async (req, res) => {
        const fields = [
            'business_name',
            'description',
            'category_id',
            'region',
            'city',
            'kebele',
            'detailed_address',
            'country_code',
            'phone',
            'email',
            'whatsapp',
            'website',
            'price_range',
            'image_url'
        ];

        const sets = [];
        const values = [];

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                sets.push(`${field} = ?`);
                values.push(req.body[field]);
            }
        });

        if (!sets.length) {
            return res.status(400).json({
                message: 'No changes were provided.'
            });
        }

        sets.push("status = 'pending'");
        sets.push('is_verified = 0');

        values.push(req.params.id);

        let sql = `
            UPDATE businesses
            SET ${sets.join(', ')}
            WHERE id = ?
        `;

        if (req.user.role !== 'admin') {
            sql += ' AND owner_id = ?';
            values.push(req.user.id);
        }

        const [result] = await pool.query(sql, values);

        if (!result.affectedRows) {
            return res.status(404).json({
                message: 'Business not found or you do not own it.'
            });
        }

        res.json({
            message: 'Business updated and submitted for admin review.'
        });
    })
);

// ======================================================
// UPLOAD BUSINESS IMAGE
// ======================================================

app.post(
    '/api/businesses/:id/images',
    authenticate,
    allowRoles('provider', 'admin'),
    upload.single('image'),
    asyncHandler(async (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please select an image.'
            });
        }

        let sql = 'SELECT id FROM businesses WHERE id = ?';
        const values = [req.params.id];

        if (req.user.role !== 'admin') {
            sql += ' AND owner_id = ?';
            values.push(req.user.id);
        }

        const [businesses] = await pool.query(sql, values);

        if (!businesses.length) {
            fs.unlinkSync(req.file.path);

            return res.status(404).json({
                message: 'Business not found or not yours.'
            });
        }

        const imageUrl = `/uploads/${req.file.filename}`;

        await pool.query(
            `INSERT INTO business_images (business_id, image_url)
             VALUES (?, ?)`,
            [req.params.id, imageUrl]
        );

        res.status(201).json({
            message: 'Business image uploaded.',
            image_url: imageUrl
        });
    })
);

// ======================================================
// CUSTOMER BOOKING
// ======================================================

app.post(
    '/api/bookings',
    authenticate,
    allowRoles('customer'),
    asyncHandler(async (req, res) => {
        const {
            business_id,
            booking_date,
            booking_time,
            notes
        } = req.body;

        if (
            !business_id ||
            !booking_date ||
            !booking_time
        ) {
            return res.status(400).json({
                message: 'Choose a business, date and time.'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO bookings
            (
                customer_id,
                business_id,
                booking_date,
                booking_time,
                notes
            )
            SELECT ?, id, ?, ?, ?
            FROM businesses
            WHERE id = ?
              AND status = 'approved'`,
            [
                req.user.id,
                booking_date,
                booking_time,
                notes || null,
                business_id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: 'Approved business not found.'
            });
        }

        res.status(201).json({
            message: 'Your booking request has been sent.'
        });
    })
);

// ======================================================
// CUSTOMER BOOKINGS
// ======================================================

app.get(
    '/api/bookings',
    authenticate,
    allowRoles('customer'),
    asyncHandler(async (req, res) => {
        const [bookings] = await pool.query(
            `SELECT
                bk.*,
                b.business_name,
                b.phone,
                b.country_code,
                b.city
             FROM bookings bk
             JOIN businesses b ON b.id = bk.business_id
             WHERE bk.customer_id = ?
             ORDER BY bk.created_at DESC`,
            [req.user.id]
        );

        res.json(bookings);
    })
);

// ======================================================
// PROVIDER BOOKING REQUESTS
// ======================================================

app.get(
    '/api/provider/bookings',
    authenticate,
    allowRoles('provider', 'admin'),
    asyncHandler(async (req, res) => {
        const [bookings] = await pool.query(
            `SELECT
                bk.*,
                b.business_name,
                u.full_name AS customer_name,
                u.phone AS customer_phone,
                u.country_code AS customer_country_code
             FROM bookings bk
             JOIN businesses b ON b.id = bk.business_id
             JOIN users u ON u.id = bk.customer_id
             WHERE b.owner_id = ?
             ORDER BY bk.created_at DESC`,
            [req.user.id]
        );

        res.json(bookings);
    })
);

// ======================================================
// UPDATE BOOKING STATUS
// ======================================================

app.patch(
    '/api/bookings/:id/status',
    authenticate,
    allowRoles('provider', 'admin'),
    asyncHandler(async (req, res) => {
        const allowedStatuses = [
            'confirmed',
            'completed',
            'cancelled',
            'rejected'
        ];

        const { status } = req.body;

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid booking status.'
            });
        }

        let sql = `
            UPDATE bookings bk
            JOIN businesses b ON b.id = bk.business_id
            SET bk.status = ?
            WHERE bk.id = ?
        `;

        const values = [status, req.params.id];

        if (req.user.role !== 'admin') {
            sql += ' AND b.owner_id = ?';
            values.push(req.user.id);
        }

        const [result] = await pool.query(sql, values);

        if (!result.affectedRows) {
            return res.status(404).json({
                message: 'Booking not found or not yours.'
            });
        }

        res.json({
            message: 'Booking status updated.'
        });
    })
);

// ======================================================
// CUSTOMER REVIEWS
// ======================================================

app.post(
    '/api/reviews',
    authenticate,
    allowRoles('customer'),
    asyncHandler(async (req, res) => {
        const {
            business_id,
            rating,
            comment
        } = req.body;

        const stars = Number(rating);

        if (
            !validId(business_id) ||
            !Number.isInteger(stars) ||
            stars < 1 ||
            stars > 5
        ) {
            return res.status(400).json({
                message: 'Choose a rating between 1 and 5 stars.'
            });
        }

        const [businesses] = await pool.query(
            `SELECT id FROM businesses
             WHERE id = ? AND status = 'approved'`,
            [business_id]
        );

        if (!businesses.length) {
            return res.status(404).json({
                message: 'Business not found.'
            });
        }

        try {
            await pool.query(
                `INSERT INTO reviews
                (customer_id, business_id, rating, comment)
                VALUES (?, ?, ?, ?)`,
                [
                    req.user.id,
                    business_id,
                    stars,
                    comment || null
                ]
            );

            res.status(201).json({
                message: 'Your review was submitted successfully.'
            });

        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    message: 'You have already reviewed this business.'
                });
            }

            throw error;
        }
    })
);

// ======================================================
// READ BUSINESS REVIEWS
// ======================================================

app.get(
    '/api/reviews/:businessId',
    asyncHandler(async (req, res) => {
        const [reviews] = await pool.query(
            `SELECT
                rv.id,
                rv.rating,
                rv.comment,
                rv.created_at,
                u.full_name
             FROM reviews rv
             JOIN users u ON u.id = rv.customer_id
             WHERE rv.business_id = ?
             ORDER BY rv.created_at DESC`,
            [req.params.businessId]
        );

        res.json(reviews);
    })
);

// ======================================================
// CUSTOMER FAVORITES
// ======================================================

app.get(
    '/api/favorites',
    authenticate,
    allowRoles('customer'),
    asyncHandler(async (req, res) => {
        const [favorites] = await pool.query(
            `SELECT
                b.*,
                c.category_name
             FROM favorites f
             JOIN businesses b ON b.id = f.business_id
             JOIN categories c ON c.id = b.category_id
             WHERE f.user_id = ?
             ORDER BY f.created_at DESC`,
            [req.user.id]
        );

        res.json(favorites);
    })
);

app.post(
    '/api/favorites/:businessId',
    authenticate,
    allowRoles('customer'),
    asyncHandler(async (req, res) => {
        await pool.query(
            `INSERT IGNORE INTO favorites
            (user_id, business_id)
            SELECT ?, id
            FROM businesses
            WHERE id = ? AND status = 'approved'`,
            [req.user.id, req.params.businessId]
        );

        res.json({
            message: 'Business added to favorites.'
        });
    })
);

app.delete(
    '/api/favorites/:businessId',
    authenticate,
    allowRoles('customer'),
    asyncHandler(async (req, res) => {
        await pool.query(
            `DELETE FROM favorites
             WHERE user_id = ? AND business_id = ?`,
            [req.user.id, req.params.businessId]
        );

        res.json({
            message: 'Business removed from favorites.'
        });
    })
);

// ======================================================
// CONTACT FORM
// ======================================================

app.post('/api/contact', asyncHandler(async (req, res) => {
    const {
        full_name,
        email,
        phone,
        subject,
        message
    } = req.body;

    if (!full_name || !subject || !message) {
        return res.status(400).json({
            message: 'Enter your name, subject and message.'
        });
    }

    await pool.query(
        `INSERT INTO contact_messages
        (full_name, email, phone, subject, message)
        VALUES (?, ?, ?, ?, ?)`,
        [
            full_name,
            email || null,
            phone || null,
            subject,
            message
        ]
    );

    res.status(201).json({
        message: 'Your message was sent successfully.'
    });
}));

// ======================================================
// ADMIN DASHBOARD SUMMARY
// ======================================================

app.get(
    '/api/admin/summary',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const [[users]] = await pool.query(
            'SELECT COUNT(*) AS total FROM users'
        );

        const [[businesses]] = await pool.query(
            'SELECT COUNT(*) AS total FROM businesses'
        );

        const [[pending]] = await pool.query(
            "SELECT COUNT(*) AS total FROM businesses WHERE status = 'pending'"
        );

        const [[bookings]] = await pool.query(
            'SELECT COUNT(*) AS total FROM bookings'
        );

        const [[reviews]] = await pool.query(
            'SELECT COUNT(*) AS total FROM reviews'
        );

        res.json({
            users: users.total,
            businesses: businesses.total,
            pending: pending.total,
            bookings: bookings.total,
            reviews: reviews.total
        });
    })
);

// ======================================================
// ADMIN: ALL BUSINESSES
// ======================================================

app.get(
    '/api/admin/businesses',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const [businesses] = await pool.query(
            `SELECT
                b.*,
                c.category_name,
                u.full_name AS owner_name,
                u.email AS owner_email
             FROM businesses b
             JOIN categories c ON c.id = b.category_id
             JOIN users u ON u.id = b.owner_id
             ORDER BY b.created_at DESC`
        );

        res.json(businesses);
    })
);

// ======================================================
// ADMIN: APPROVE OR REJECT BUSINESS
// ======================================================

app.patch(
    '/api/admin/businesses/:id',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const { status } = req.body;

        if (!['approved', 'rejected', 'pending'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid business status.'
            });
        }

        const [result] = await pool.query(
            `UPDATE businesses
             SET status = ?,
                 is_verified = ?
             WHERE id = ?`,
            [
                status,
                status === 'approved' ? 1 : 0,
                req.params.id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: 'Business not found.'
            });
        }

        res.json({
            message: `Business ${status} successfully.`
        });
    })
);

// ======================================================
// ADMIN: USERS
// ======================================================

app.get(
    '/api/admin/users',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const [users] = await pool.query(
            `SELECT
                id,
                full_name,
                username,
                email,
                country_code,
                phone,
                role,
                is_active,
                created_at
             FROM users
             ORDER BY created_at DESC`
        );

        res.json(users);
    })
);

// ======================================================
// ADMIN: ENABLE OR DISABLE USER
// ======================================================

app.patch(
    '/api/admin/users/:id',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const isActive = Number(req.body.is_active);

        if (![0, 1].includes(isActive)) {
            return res.status(400).json({
                message: 'Invalid account status.'
            });
        }

        if (Number(req.params.id) === req.user.id && isActive === 0) {
            return res.status(400).json({
                message: 'You cannot disable your own admin account.'
            });
        }

        const [result] = await pool.query(
            'UPDATE users SET is_active = ? WHERE id = ?',
            [isActive, req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        res.json({
            message: isActive
                ? 'User account enabled.'
                : 'User account disabled.'
        });
    })
);

// ======================================================
// ADMIN: CATEGORY MANAGEMENT
// ======================================================

app.post(
    '/api/admin/categories',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const {
            category_name,
            description,
            image_url,
            parent_id
        } = req.body;

        if (!category_name) {
            return res.status(400).json({
                message: 'Category name is required.'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO categories
            (category_name, description, image_url, parent_id)
            VALUES (?, ?, ?, ?)`,
            [
                category_name.trim(),
                description || null,
                image_url || null,
                parent_id || null
            ]
        );

        res.status(201).json({
            message: 'Category created successfully.',
            category_id: result.insertId
        });
    })
);

app.put(
    '/api/admin/categories/:id',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const {
            category_name,
            description,
            image_url,
            parent_id,
            is_active
        } = req.body;

        await pool.query(
            `UPDATE categories
             SET category_name = ?,
                 description = ?,
                 image_url = ?,
                 parent_id = ?,
                 is_active = ?
             WHERE id = ?`,
            [
                category_name,
                description || null,
                image_url || null,
                parent_id || null,
                Number(is_active) === 0 ? 0 : 1,
                req.params.id
            ]
        );

        res.json({
            message: 'Category updated successfully.'
        });
    })
);

// ======================================================
// ADMIN: CONTACT MESSAGES
// ======================================================

app.get(
    '/api/admin/messages',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const [messages] = await pool.query(
            `SELECT *
             FROM contact_messages
             ORDER BY created_at DESC`
        );

        res.json(messages);
    })
);

app.patch(
    '/api/admin/messages/:id',
    authenticate,
    allowRoles('admin'),
    asyncHandler(async (req, res) => {
        const { status } = req.body;

        if (!['unread', 'read', 'replied'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid message status.'
            });
        }

        await pool.query(
            'UPDATE contact_messages SET status = ? WHERE id = ?',
            [status, req.params.id]
        );

        res.json({
            message: 'Contact message updated.'
        });
    })
);

// ======================================================
// NOT FOUND
// ======================================================

app.use((req, res) => {
    res.status(404).json({
        message: 'API route not found.',
        route: req.originalUrl
    });
});

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

app.use((error, req, res, next) => {
    console.error('EBDP ERROR:', error);

    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            message: 'This record already exists.'
        });
    }

    if (error.code === 'ER_NO_SUCH_TABLE') {
        return res.status(500).json({
            message: 'A required database table is missing. Check the database migration.'
        });
    }

    if (error.code === 'ER_BAD_FIELD_ERROR') {
        return res.status(500).json({
            message: 'A database column is missing. Check the database migration and table structure.'
        });
    }

    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            message: error.message
        });
    }

    if (error.message && error.message.includes('Only JPG')) {
        return res.status(400).json({
            message: error.message
        });
    }

    res.status(500).json({
        message: 'Server error. Check the backend terminal for details.'
    });
});

// ======================================================
// START SERVER
// ======================================================

async function startServer() {
    if (!SECRET) {
        console.warn(
            'WARNING: Set a strong JWT_SECRET in backend/.env'
        );
    }

    const connected = await testConnection();

    if (!connected) {
        console.error(
            'EBDP server stopped because the database connection failed.'
        );
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log('========================================');
        console.log('ETHIOPIAN BUSINESS DIGITAL PLATFORM');
        console.log(`Backend running: http://localhost:${PORT}`);
        console.log(`Health check: http://localhost:${PORT}/api/health`);
        console.log('========================================');
    });
}

startServer();
