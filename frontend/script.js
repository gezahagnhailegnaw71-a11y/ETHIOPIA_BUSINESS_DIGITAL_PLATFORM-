
/* ============================================================
   ETHIOPIAN BUSINESS DIGITAL PLATFORM (EBDP)
   Main JavaScript - Full Updated Integrated Version
   File: frontend/script.js

   Features:
   - Navigation
   - Registration and Login
   - Default Admin Account
   - Business Listings
   - Search and Filters
   - Business Details
   - Favorites
   - Booking
   - Reviews
   - Contact Messages
   - Customer Dashboard
   - Provider Dashboard
   - Admin Dashboard
   - Admin Business Management
   - Admin User Management
   - Admin Booking Management
   - Admin Review Management
   - Admin Reports
   - Admin Settings

   IMPORTANT:
   This version uses browser localStorage for demonstration.
   It is not a secure production authentication system.

   DEFAULT ADMIN:
   Username: Admin
   Password: admin123
============================================================ */

"use strict";


/* ============================================================
   1. CONFIGURATION AND STORAGE
============================================================ */

const EBDP = {
    storage: {
        user: "ebdp_user",
        users: "ebdp_users",
        businesses: "ebdp_businesses",
        favorites: "ebdp_favorites",
        bookings: "ebdp_bookings",
        reviews: "ebdp_reviews",
        messages: "ebdp_messages",
        reports: "ebdp_reports",
        settings: "ebdp_settings"
    },

    categories: [
        "Computer Repair",
        "Electrical",
        "Plumbing",
        "Printing",
        "Education",
        "Construction",
        "Technology",
        "Automotive",
        "Beauty",
        "Cleaning",
        "Transport",
        "Other"
    ],

    currentPage: 1,
    pageSize: 9
};


/* ============================================================
   2. GENERAL STORAGE FUNCTIONS
============================================================ */

function getData(key, fallback = []) {
    try {
        const value = localStorage.getItem(key);

        if (value === null) {
            return fallback;
        }

        return JSON.parse(value);
    } catch (error) {
        console.error("Storage read error:", key, error);
        return fallback;
    }
}


function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error("Storage save error:", key, error);
        alert("Unable to save data. Your browser storage may be full.");
        return false;
    }
}


function getUser() {
    return getData(EBDP.storage.user, null);
}


function getUsers() {
    return getData(EBDP.storage.users, []);
}


function getBusinesses() {
    return getData(EBDP.storage.businesses, []);
}


function getBookings() {
    return getData(EBDP.storage.bookings, []);
}


function getReviews() {
    return getData(EBDP.storage.reviews, []);
}


function getFavorites() {
    return getData(EBDP.storage.favorites, []);
}


function getMessages() {
    return getData(EBDP.storage.messages, []);
}


function getReports() {
    return getData(EBDP.storage.reports, []);
}


function saveBusinesses(items) {
    return saveData(EBDP.storage.businesses, items);
}


function saveBookings(items) {
    return saveData(EBDP.storage.bookings, items);
}


function saveReviews(items) {
    return saveData(EBDP.storage.reviews, items);
}


function generateId(prefix = "item") {
    return prefix + "_" + Date.now() + "_" +
        Math.random().toString(36).slice(2, 8);
}


function getElement(id) {
    return document.getElementById(id);
}


function setText(id, value) {
    const element = getElement(id);

    if (element) {
        element.textContent = value ?? "";
    }
}


function setHTML(id, value) {
    const element = getElement(id);

    if (element) {
        element.innerHTML = value ?? "";
    }
}


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


function formatDate(value) {
    if (!value) return "Not provided";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return escapeHTML(value);
    }

    return date.toLocaleDateString();
}


function getParameter(name) {
    return new URLSearchParams(window.location.search).get(name);
}


function showMessage(id, message, type = "info") {
    const element = getElement(id);

    if (!element) return;

    element.textContent = message;
    element.className = "form-message " + type;
    element.style.display = "block";
}


function redirect(url) {
    window.location.href = url;
}


function normalize(value) {
    return String(value ?? "").trim().toLowerCase();
}


function money(value) {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
        return "Price not specified";
    }

    return amount.toLocaleString() + " ETB";
}


function getBusinessById(id) {
    return getBusinesses().find(
        business => String(business.id) === String(id)
    );
}


function getBusinessIdFromURL() {
    return getParameter("businessId") || getParameter("id");
}


function currentUserIs(role) {
    const user = getUser();

    return Boolean(user && user.role === role);
}


/* ============================================================
   3. INITIAL DATA
============================================================ */

function initializeData() {
    if (!localStorage.getItem(EBDP.storage.users)) {
        saveData(EBDP.storage.users, []);
    }

    if (!localStorage.getItem(EBDP.storage.businesses)) {
        const sampleBusinesses = [
            {
                id: "business_1001",
                name: "Debre Berhan Computer Center",
                category: "Computer Repair",
                description: "Computer repair, software installation and technical support.",
                services: "Computer repair, laptop maintenance, software installation",
                phone: "+251911000001",
                email: "computer@example.com",
                city: "Debre Berhan",
                address: "Main Road, Debre Berhan",
                price: 500,
                hours: "Monday - Saturday, 8:00 AM - 6:00 PM",
                mapLocation: "",
                image: "",
                ownerId: "sample_provider",
                ownerName: "Sample Provider",
                status: "approved",
                verified: true,
                rating: 4.8,
                reviewCount: 0,
                createdAt: new Date().toISOString()
            },
            {
                id: "business_1002",
                name: "Abebe Electrical Services",
                category: "Electrical",
                description: "Professional residential and commercial electrical services.",
                services: "Electrical installation, wiring, maintenance",
                phone: "+251911000002",
                email: "electrical@example.com",
                city: "Debre Berhan",
                address: "Near Main Market, Debre Berhan",
                price: 350,
                hours: "Monday - Saturday, 8:00 AM - 5:00 PM",
                mapLocation: "",
                image: "",
                ownerId: "sample_provider",
                ownerName: "Sample Provider",
                status: "approved",
                verified: true,
                rating: 4.5,
                reviewCount: 0,
                createdAt: new Date().toISOString()
            },
            {
                id: "business_1003",
                name: "Modern Printing Shop",
                category: "Printing",
                description: "Printing, photocopy, document preparation and graphic design.",
                services: "Printing, photocopy, scanning, graphic design",
                phone: "+251911000003",
                email: "printing@example.com",
                city: "Addis Ababa",
                address: "City Center, Addis Ababa",
                price: 10,
                hours: "Monday - Saturday, 8:00 AM - 7:00 PM",
                mapLocation: "",
                image: "",
                ownerId: "sample_provider",
                ownerName: "Sample Provider",
                status: "approved",
                verified: false,
                rating: 4.2,
                reviewCount: 0,
                createdAt: new Date().toISOString()
            },
            {
                id: "business_1004",
                name: "Reliable Plumbing Services",
                category: "Plumbing",
                description: "Water pipe installation, repair and plumbing maintenance.",
                services: "Pipe repair, water installation, plumbing maintenance",
                phone: "+251911000004",
                email: "plumbing@example.com",
                city: "Debre Berhan",
                address: "Residential Area, Debre Berhan",
                price: 400,
                hours: "Monday - Saturday",
                mapLocation: "",
                image: "",
                ownerId: "sample_provider",
                ownerName: "Sample Provider",
                status: "approved",
                verified: false,
                rating: 4.0,
                reviewCount: 0,
                createdAt: new Date().toISOString()
            },
            {
                id: "business_1005",
                name: "Bright Future Tutors",
                category: "Education",
                description: "Private tutoring and academic support for students.",
                services: "Mathematics, English, Physics, Chemistry",
                phone: "+251911000005",
                email: "tutors@example.com",
                city: "Debre Berhan",
                address: "Education Area, Debre Berhan",
                price: 250,
                hours: "By appointment",
                mapLocation: "",
                image: "",
                ownerId: "sample_provider",
                ownerName: "Sample Provider",
                status: "approved",
                verified: true,
                rating: 4.7,
                reviewCount: 0,
                createdAt: new Date().toISOString()
            }
        ];

        saveBusinesses(sampleBusinesses);
    }

    const storageKeys = [
        EBDP.storage.favorites,
        EBDP.storage.bookings,
        EBDP.storage.reviews,
        EBDP.storage.messages,
        EBDP.storage.reports
    ];

    storageKeys.forEach(key => {
        if (!localStorage.getItem(key)) {
            saveData(key, []);
        }
    });

    if (!localStorage.getItem(EBDP.storage.settings)) {
        saveData(EBDP.storage.settings, {
            platformName: "Ethiopian Business Digital Platform",
            platformEmail: "",
            platformPhone: "",
            platformDescription:
                "Connecting local businesses, service providers and customers across Ethiopia."
        });
    }

    updateBusinessRatings();
}


/* ============================================================
   4. DEFAULT ADMIN ACCOUNT
============================================================ */

function initializeAdminAccount() {
    const users = getUsers();

    let admin = users.find(user =>
        user.id === "admin-default" ||
        normalize(user.username) === "admin"
    );

    if (!admin) {
        admin = {
            id: "admin-default",
            name: "Administrator",
            username: "Admin",
            email: "admin@ebdp.local",
            phone: "",
            role: "admin",
            city: "Debre Berhan",
            password: "admin123",
            createdAt: new Date().toISOString()
        };

        users.push(admin);
    } else {
        admin.username = "Admin";
        admin.name = "Administrator";
        admin.role = "admin";
        admin.password = "admin123";
        admin.email = admin.email || "admin@ebdp.local";
        admin.city = admin.city || "Debre Berhan";
    }

    saveData(EBDP.storage.users, users);

    setText("adminAccountUsername", "Admin");
    setText("adminAccountPassword", "admin123");
}


/* ============================================================
   5. NAVIGATION AND FOOTER
============================================================ */

function initializeNavigation() {
    const menuButton = getElement("menuToggle");
    const navigation = getElement("mainNav");

    if (menuButton && navigation && !menuButton.dataset.connected) {
        menuButton.dataset.connected = "true";

        menuButton.addEventListener("click", () => {
            navigation.classList.toggle("active");
        });
    }

    setText("year", new Date().getFullYear());

    const currentFile = window.location.pathname.split("/").pop() ||
        "index.html";

    document.querySelectorAll(".main-nav a").forEach(link => {
        const href = link.getAttribute("href");

        if (href === currentFile) {
            link.classList.add("active");
        }
    });
}


/* ============================================================
   6. AUTHENTICATION - REGISTRATION
============================================================ */

function initializeRegistration() {
    const form = getElement("registerForm");

    if (!form || form.dataset.connected) return;

    form.dataset.connected = "true";

    const showPassword = getElement("showRegisterPassword");
    const password = getElement("registerPassword");

    if (showPassword && password) {
        showPassword.addEventListener("change", () => {
            password.type = showPassword.checked ? "text" : "password";
        });
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = getElement("registerName")?.value.trim();
        const email = normalize(getElement("registerEmail")?.value);
        const phone = getElement("registerPhone")?.value.trim();
        const role = getElement("registerRole")?.value;
        const city = getElement("registerCity")?.value.trim();
        const newPassword = getElement("registerPassword")?.value;
        const confirmPassword = getElement("confirmPassword")?.value;
        const terms = getElement("registerTerms")?.checked;

        if (!name || !email || !phone || !role || !newPassword) {
            showMessage(
                "registerMessage",
                "Please complete all required fields.",
                "error"
            );
            return;
        }

        if (!["customer", "provider"].includes(role)) {
            showMessage(
                "registerMessage",
                "Please select a valid account type.",
                "error"
            );
            return;
        }

        if (newPassword.length < 6) {
            showMessage(
                "registerMessage",
                "Password must contain at least 6 characters.",
                "error"
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage(
                "registerMessage",
                "Passwords do not match.",
                "error"
            );
            return;
        }

        if (!terms) {
            showMessage(
                "registerMessage",
                "Please accept the terms and conditions.",
                "error"
            );
            return;
        }

        const users = getUsers();

        if (users.some(user =>
            normalize(user.email) === email ||
            normalize(user.phone) === normalize(phone)
        )) {
            showMessage(
                "registerMessage",
                "This email or phone number is already registered.",
                "error"
            );
            return;
        }

        const user = {
            id: generateId("user"),
            name,
            username: "",
            email,
            phone,
            role,
            city,
            password: newPassword,
            createdAt: new Date().toISOString()
        };

        users.push(user);

        if (!saveData(EBDP.storage.users, users)) return;

        showMessage(
            "registerMessage",
            "Registration successful. You can now log in.",
            "success"
        );

        form.reset();
    });
}


/* ============================================================
   7. AUTHENTICATION - LOGIN
   Supports:
   - Username
   - Email
   - Phone number
============================================================ */

function initializeLogin() {
    const form = getElement("loginForm");

    if (!form || form.dataset.connected) return;

    form.dataset.connected = "true";

    const showPassword = getElement("showLoginPassword");
    const password = getElement("loginPassword");

    if (showPassword && password) {
        showPassword.addEventListener("change", () => {
            password.type = showPassword.checked ? "text" : "password";
        });
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const identifier = normalize(
            getElement("loginIdentifier")?.value
        );

        const passwordValue =
            getElement("loginPassword")?.value;

        if (!identifier || !passwordValue) {
            showMessage(
                "loginMessage",
                "Enter your username, email or phone and password.",
                "error"
            );
            return;
        }

        const users = getUsers();

        const user = users.find(item =>
            normalize(item.username) === identifier ||
            normalize(item.email) === identifier ||
            normalize(item.phone) === identifier
        );

        if (!user || user.password !== passwordValue) {
            showMessage(
                "loginMessage",
                "Incorrect username or password.",
                "error"
            );
            return;
        }

        const sessionUser = {
            id: user.id,
            name: user.name,
            username: user.username || "",
            email: user.email,
            phone: user.phone,
            role: user.role,
            city: user.city
        };

        if (!saveData(EBDP.storage.user, sessionUser)) {
            showMessage(
                "loginMessage",
                "Unable to create login session.",
                "error"
            );
            return;
        }

        showMessage(
            "loginMessage",
            "Login successful. Redirecting...",
            "success"
        );

        if (user.role === "admin") {
            redirect("admin-dashboard.html");
        } else if (user.role === "provider") {
            redirect("provider-dashboard.html");
        } else {
            redirect("customer-dashboard.html");
        }
    });
}


/* ============================================================
   8. LOGOUT
============================================================ */

function logout() {
    localStorage.removeItem(EBDP.storage.user);
    redirect("login.html");
}


function initializeLogoutButtons() {
    ["customerLogout", "providerLogout", "adminLogout"].forEach(id => {
        const button = getElement(id);

        if (button && !button.dataset.connected) {
            button.dataset.connected = "true";
            button.addEventListener("click", logout);
        }
    });
}


/* ============================================================
   9. AUTHORIZATION HELPERS
============================================================ */

function requireLogin(role = null) {
    const user = getUser();

    if (!user) {
        alert("Please log in first.");
        redirect("login.html");
        return false;
    }

    if (role && user.role !== role && user.role !== "admin") {
        alert("You do not have permission to access this page.");
        redirect("index.html");
        return false;
    }

    return true;
}


/* ============================================================
   10. BUSINESS CARD
============================================================ */

function businessCardHTML(business) {
    const image = business.image
        ? `<img class="business-image" src="${escapeHTML(business.image)}" alt="${escapeHTML(business.name)}">`
        : `<div class="business-image business-image-placeholder" role="img" aria-label="Business image unavailable"></div>`;

    const verified = business.verified
        ? `<span class="verified-badge">✓ Verified</span>`
        : "";

    const favorite = getFavorites().includes(business.id);

    return `
        <article class="business-card">
            ${image}

            <div class="business-card-content">
                <span class="business-badge">${escapeHTML(business.category)}</span>
                ${verified}

                <h3>
                    <a href="business.html?id=${encodeURIComponent(business.id)}">
                        ${escapeHTML(business.name)}
                    </a>
                </h3>

                <p>${escapeHTML(business.description || "")}</p>

                <div class="business-card-meta">
                    <span>📍 ${escapeHTML(business.city || "Ethiopia")}</span>
                    <span>⭐ ${Number(business.rating || 0).toFixed(1)}</span>
                    <span>${money(business.price)}</span>
                </div>

                <div class="business-card-actions">
                    <a class="button button-primary"
                       href="business.html?id=${encodeURIComponent(business.id)}">
                       View Details
                    </a>

                    <button type="button"
                            class="favorite-toggle"
                            data-favorite-id="${escapeHTML(business.id)}"
                            aria-label="Toggle favorite">
                        ${favorite ? "♥" : "♡"}
                    </button>
                </div>
            </div>
        </article>
    `;
}


function renderBusinessCards(containerId, businesses) {
    const container = getElement(containerId);

    if (!container) return;

    if (!businesses.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No businesses found</h3>
                <p>Try another search or category.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = businesses.map(businessCardHTML).join("");
}


function getApprovedBusinesses() {
    return getBusinesses().filter(
        business => business.status === "approved"
    );
}


/* ============================================================
   11. HOMEPAGE
============================================================ */

function initializeHomePage() {
    if (!getElement("homeCategories") && !getElement("homeBusinesses")) {
        return;
    }

    const categoriesContainer = getElement("homeCategories");

    if (categoriesContainer) {
        categoriesContainer.innerHTML = EBDP.categories.map(category => `
            <a href="category.html?category=${encodeURIComponent(category)}"
               class="category-card">
                <div class="category-icon">◆</div>
                <h3>${escapeHTML(category)}</h3>
                <p>Explore ${escapeHTML(category)} services</p>
            </a>
        `).join("");
    }

    const businesses = getApprovedBusinesses()
        .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
        .slice(0, 6);

    renderBusinessCards("homeBusinesses", businesses);
}


/* ============================================================
   12. CATEGORIES PAGE
============================================================ */

function initializeCategoriesPage() {
    const container = getElement("categoriesList") ||
        getElement("allCategories");

    if (!container) return;

    container.innerHTML = EBDP.categories.map(category => `
        <a class="category-card"
           href="category.html?category=${encodeURIComponent(category)}">
            <div class="category-icon">◆</div>
            <h3>${escapeHTML(category)}</h3>
            <p>Find service providers</p>
        </a>
    `).join("");
}


/* ============================================================
   13. CATEGORY DETAILS PAGE
============================================================ */

function initializeCategoryPage() {
    if (!getElement("categoryBusinesses")) return;

    const category = getParameter("category") || "Other";

    setText("categoryTitle", category);
    setText("categoryName", category);
    setText("categoryIcon", "◆");
    setText(
        "categoryDescription",
        "Find trusted providers and services in this category."
    );

    const info = getElement("categoryInfo");

    if (info) {
        info.textContent =
            "Browse available businesses in " + category + ".";
    }

    const searchLink = getElement("categorySearchLink");

    if (searchLink) {
        searchLink.href =
            "search.html?category=" + encodeURIComponent(category);
    }

    const businesses = getApprovedBusinesses().filter(
        business => normalize(business.category) === normalize(category)
    );

    renderBusinessCards("categoryBusinesses", businesses);
}


/* ============================================================
   14. SEARCH PAGE
============================================================ */

function initializeSearchPage() {
    const form = getElement("searchForm");
    const filterForm = getElement("businessFilterForm");

    if (!getElement("searchResults") && !form && !filterForm) return;

    const searchInput = getElement("searchInput");
    const cityInput = getElement("cityInput");

    if (searchInput && getParameter("q")) {
        searchInput.value = getParameter("q");
    }

    if (cityInput && getParameter("city")) {
        cityInput.value = getParameter("city");
    }

    const categoryFilter = getElement("categoryFilter");

    if (categoryFilter && getParameter("category")) {
        categoryFilter.value = getParameter("category");
    }

    if (form && !form.dataset.connected) {
        form.dataset.connected = "true";

        form.addEventListener("submit", event => {
            event.preventDefault();
            EBDP.currentPage = 1;
            renderSearchResults();
        });
    }

    if (filterForm && !filterForm.dataset.connected) {
        filterForm.dataset.connected = "true";

        filterForm.addEventListener("submit", event => {
            event.preventDefault();
            EBDP.currentPage = 1;
            renderSearchResults();
        });

        filterForm.addEventListener("change", () => {
            EBDP.currentPage = 1;
            renderSearchResults();
        });
    }

    renderSearchResults();
}


function renderSearchResults() {
    const container = getElement("searchResults");

    if (!container) return;

    const query = normalize(getElement("searchInput")?.value);

    const city = normalize(
        getElement("locationFilter")?.value ||
        getElement("cityInput")?.value
    );

    const category = normalize(getElement("categoryFilter")?.value);
    const minPrice = Number(getElement("minPrice")?.value || 0);

    const maxPriceValue = getElement("maxPrice")?.value;
    const maxPrice = maxPriceValue === "" ||
        maxPriceValue === undefined
        ? Infinity
        : Number(maxPriceValue);

    const sort = getElement("sortFilter")?.value || "recommended";

    let results = getApprovedBusinesses().filter(business => {
        const searchable = normalize([
            business.name,
            business.category,
            business.description,
            business.services,
            business.city,
            business.address
        ].join(" "));

        const matchesQuery = !query || searchable.includes(query);
        const matchesCity = !city ||
            normalize(business.city).includes(city);

        const matchesCategory = !category ||
            normalize(business.category) === category;

        const price = Number(business.price || 0);

        const matchesMin = !minPrice || price >= minPrice;
        const matchesMax = !maxPriceValue || price <= maxPrice;

        return matchesQuery &&
            matchesCity &&
            matchesCategory &&
            matchesMin &&
            matchesMax;
    });

    if (sort === "price-low") {
        results.sort((a, b) =>
            Number(a.price || 0) - Number(b.price || 0)
        );
    } else if (sort === "price-high") {
        results.sort((a, b) =>
            Number(b.price || 0) - Number(a.price || 0)
        );
    } else if (sort === "rating") {
        results.sort((a, b) =>
            Number(b.rating || 0) - Number(a.rating || 0)
        );
    } else {
        results.sort((a, b) =>
            Number(b.verified) - Number(a.verified)
        );
    }

    const totalPages = Math.max(
        1,
        Math.ceil(results.length / EBDP.pageSize)
    );

    EBDP.currentPage = Math.min(EBDP.currentPage, totalPages);

    const start = (EBDP.currentPage - 1) * EBDP.pageSize;
    const pageResults = results.slice(
        start,
        start + EBDP.pageSize
    );

    renderBusinessCards("searchResults", pageResults);

    setText("searchResultCount", results.length + " businesses found");
    setText("searchResultsCount", results.length + " businesses found");

    setText("currentPage", EBDP.currentPage);
    setText("searchCurrentPage", EBDP.currentPage);

    const previous = getElement("previousPage");
    const next = getElement("nextPage");

    if (previous) {
        previous.disabled = EBDP.currentPage <= 1;
    }

    if (next) {
        next.disabled = EBDP.currentPage >= totalPages;
    }

    if (previous && !previous.dataset.connected) {
        previous.dataset.connected = "true";

        previous.addEventListener("click", () => {
            if (EBDP.currentPage > 1) {
                EBDP.currentPage--;
                renderSearchResults();
            }
        });
    }

    if (next && !next.dataset.connected) {
        next.dataset.connected = "true";

        next.addEventListener("click", () => {
            if (EBDP.currentPage < totalPages) {
                EBDP.currentPage++;
                renderSearchResults();
            }
        });
    }
}


/* ============================================================
   15. BUSINESS DETAILS PAGE
============================================================ */

function initializeBusinessDetails() {
    const container = getElement("businessDetails");

    if (!container) return;

    const id = getBusinessIdFromURL();
    const business = getBusinessById(id);

    if (!business || business.status !== "approved") {
        container.classList.add("hidden");

        const notFound = getElement("businessNotFound");

        if (notFound) {
            notFound.classList.remove("hidden");
            notFound.textContent =
                "Business not found or not yet approved.";
        }

        return;
    }

    container.classList.remove("hidden");

    setText("businessName", business.name);
    setText("businessCategory", business.category);
    setText("businessLocation", business.city);
    setText("businessDescription", business.description);
    setText("businessAddress", business.address);
    setText("businessPhone", business.phone);
    setText("businessEmail", business.email);
    setText("businessHours", business.hours);
    setText("businessPrice", money(business.price));
    setText("businessRating", Number(business.rating || 0).toFixed(1));
    setText("businessReviewCount", business.reviewCount || 0);
    setText("businessOwner", business.ownerName || "Business Provider");

    setText(
        "businessVerified",
        business.verified ? "✓ Verified Business" : "Not verified"
    );

    const image = getElement("businessImage");

    if (image) {
        image.src = business.image || "";
        image.alt = business.name;
        image.hidden = !business.image;
    }

    const phoneLink = getElement("callBusiness");

    if (phoneLink) {
        phoneLink.href = business.phone
            ? "tel:" + business.phone
            : "#";
    }

    const emailLink = getElement("emailBusiness");

    if (emailLink) {
        emailLink.href = business.email
            ? "mailto:" + business.email
            : "#";
    }

    const mapLink = getElement("businessMapLink");

    if (mapLink) {
        mapLink.href = business.mapLocation || "#";
        mapLink.target = business.mapLocation ? "_blank" : "_self";
        mapLink.rel = "noopener noreferrer";
    }

    const bookingLink = getElement("bookBusiness");

    if (bookingLink) {
        bookingLink.href = "booking.html?businessId=" +
            encodeURIComponent(business.id);
    }

    const reviewLink = getElement("writeReviewLink");

    if (reviewLink) {
        reviewLink.href = "reviews.html?businessId=" +
            encodeURIComponent(business.id);
    }

    const allReviewsLink = getElement("allReviewsLink");

    if (allReviewsLink) {
        allReviewsLink.href = "reviews.html?businessId=" +
            encodeURIComponent(business.id);
    }

    const providerLink = getElement("providerProfileLink");

    if (providerLink) {
        providerLink.href = "provider-dashboard.html";
    }

    const favoriteButton = getElement("favoriteBusiness");

    if (favoriteButton) {
        favoriteButton.dataset.favoriteId = business.id;
        updateFavoriteButton(favoriteButton, business.id);
    }

    const services = getElement("businessServices");

    if (services) {
        const list = String(business.services || "")
            .split(",")
            .map(item => item.trim())
            .filter(Boolean);

        services.innerHTML = list.map(item =>
            `<span class="business-service-tag">${escapeHTML(item)}</span>`
        ).join("");
    }

    renderBusinessReviews(business.id);
    renderRelatedBusinesses(business);
}


function renderBusinessReviews(businessId) {
    const container = getElement("businessReviews");

    if (!container) return;

    const reviews = getReviews().filter(
        review => String(review.businessId) === String(businessId)
    );

    if (!reviews.length) {
        container.innerHTML = "<p>No reviews yet.</p>";
        return;
    }

    container.innerHTML = reviews.map(review => `
        <article class="review-card">
            <div class="review-header">
                <strong>${escapeHTML(review.reviewerName)}</strong>
                <span class="review-stars">${"★".repeat(Number(review.rating || 0))}</span>
            </div>
            <h3>${escapeHTML(review.title)}</h3>
            <p>${escapeHTML(review.comment)}</p>
            <small class="review-meta">${formatDate(review.createdAt)}</small>
        </article>
    `).join("");
}


function renderRelatedBusinesses(currentBusiness) {
    const related = getApprovedBusinesses()
        .filter(business =>
            business.id !== currentBusiness.id &&
            business.category === currentBusiness.category
        )
        .slice(0, 3);

    renderBusinessCards("relatedBusinesses", related);
}


/* ============================================================
   16. FAVORITES
============================================================ */

function updateFavoriteButton(button, businessId) {
    const favorites = getFavorites();

    button.textContent = favorites.includes(businessId)
        ? "♥"
        : "♡";
}


function toggleFavorite(businessId) {
    const user = getUser();

    if (!user) {
        alert("Please log in to save favorite businesses.");
        redirect("login.html");
        return;
    }

    let favorites = getFavorites();

    if (favorites.includes(businessId)) {
        favorites = favorites.filter(id => id !== businessId);
    } else {
        favorites.push(businessId);
    }

    saveData(EBDP.storage.favorites, favorites);

    initializeFavorites();
    initializeHomePage();
    initializeSearchFavoriteButtons();
}


function initializeSearchFavoriteButtons() {
    document.querySelectorAll("[data-favorite-id]").forEach(button => {
        updateFavoriteButton(button, button.dataset.favoriteId);
    });
}


function initializeFavorites() {
    if (!getElement("favoritesList")) return;

    const search = getElement("favoriteSearch");
    const category = getElement("favoriteCategory");
    const sort = getElement("favoriteSort");
    const clear = getElement("clearFavorites");

    [search, category, sort].forEach(input => {
        if (input && !input.dataset.connected) {
            input.dataset.connected = "true";
            input.addEventListener("input", renderFavorites);
            input.addEventListener("change", renderFavorites);
        }
    });

    if (clear && !clear.dataset.connected) {
        clear.dataset.connected = "true";

        clear.addEventListener("click", () => {
            if (!confirm("Remove all favorite businesses?")) return;

            saveData(EBDP.storage.favorites, []);
            renderFavorites();
        });
    }

    renderFavorites();
}


function renderFavorites() {
    const favorites = getFavorites();

    const search = normalize(getElement("favoriteSearch")?.value);
    const category = normalize(getElement("favoriteCategory")?.value);
    const sort = getElement("favoriteSort")?.value;

    let businesses = getBusinesses().filter(
        business => favorites.includes(business.id)
    );

    if (search) {
        businesses = businesses.filter(business =>
            normalize(business.name + " " + business.city).includes(search)
        );
    }

    if (category) {
        businesses = businesses.filter(
            business => normalize(business.category) === category
        );
    }

    if (sort === "name") {
        businesses.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === "rating") {
        businesses.sort((a, b) =>
            Number(b.rating || 0) - Number(a.rating || 0)
        );
    }

    renderBusinessCards("favoritesList", businesses);

    setText("favoritesCount", favorites.length);

    const categoryCount = new Set(
        businesses.map(business => business.category)
    ).size;

    const locationCount = new Set(
        businesses.map(business => business.city)
    ).size;

    setText("favoriteCategoriesCount", categoryCount);
    setText("favoriteLocationsCount", locationCount);
}


/* ============================================================
   17. ADD BUSINESS
============================================================ */

function initializeAddBusiness() {
    const form = getElement("addBusinessForm");

    if (!form || form.dataset.connected) return;

    form.dataset.connected = "true";

    const user = getUser();

    if (!user || !["provider", "admin"].includes(user.role)) {
        alert("Please log in using a provider account before adding a business.");
        redirect("login.html");
        return;
    }

    const imageInput = getElement("businessImage");
    const preview = getElement("businessPreviewImage");

    if (imageInput && preview) {
        imageInput.addEventListener("change", () => {
            const file = imageInput.files?.[0];

            if (!file) {
                preview.src = "";
                preview.hidden = true;
                return;
            }

            if (!file.type.startsWith("image/")) {
                showMessage(
                    "addBusinessMessage",
                    "Please select an image file.",
                    "error"
                );

                imageInput.value = "";
                return;
            }

            const reader = new FileReader();

            reader.onload = () => {
                preview.src = reader.result;
                preview.hidden = false;
            };

            reader.readAsDataURL(file);
        });
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = getElement("businessName")?.value.trim();
        const category = getElement("businessCategory")?.value;
        const description = getElement("businessDescription")?.value.trim();
        const services = getElement("businessServices")?.value.trim();
        const phone = getElement("businessPhone")?.value.trim();
        const email = getElement("businessEmail")?.value.trim();
        const city = getElement("businessCity")?.value.trim();
        const address = getElement("businessAddress")?.value.trim();
        const price = Number(getElement("businessPrice")?.value || 0);
        const hours = getElement("businessHours")?.value.trim();
        const mapLocation = getElement("businessMapLocation")?.value.trim();
        const terms = getElement("businessTerms")?.checked;

        if (!name || !category || !description || !services ||
            !phone || !city || !address) {
            showMessage(
                "addBusinessMessage",
                "Complete all required business fields.",
                "error"
            );
            return;
        }

        if (!terms) {
            showMessage(
                "addBusinessMessage",
                "Please confirm your business information.",
                "error"
            );
            return;
        }

        const image = preview && !preview.hidden ? preview.src : "";

        const business = {
            id: generateId("business"),
            name,
            category,
            description,
            services,
            phone,
            email,
            city,
            address,
            price,
            hours,
            mapLocation,
            image,
            ownerId: user.id,
            ownerName: user.name,
            status: "pending",
            verified: false,
            rating: 0,
            reviewCount: 0,
            createdAt: new Date().toISOString()
        };

        const businesses = getBusinesses();
        businesses.push(business);

        if (!saveBusinesses(businesses)) return;

        showMessage(
            "addBusinessMessage",
            "Business submitted successfully. It is waiting for admin approval.",
            "success"
        );

        form.reset();

        if (preview) {
            preview.src = "";
            preview.hidden = true;
        }
    });
}


/* ============================================================
   18. BOOKING PAGE
============================================================ */

function initializeBooking() {
    const form = getElement("bookingForm");

    if (!form || form.dataset.connected) return;

    form.dataset.connected = "true";

    const businessId = getBusinessIdFromURL();
    const business = getBusinessById(businessId);

    if (business) {
        setText("bookingBusinessName", business.name);
        setText("summaryBusiness", business.name);

        const hiddenId = getElement("bookingBusinessId");

        if (hiddenId) hiddenId.value = business.id;

        const location = getElement("bookingLocation");

        if (location && !location.value) {
            location.value = business.city || "";
        }

        const service = getElement("bookingService");

        if (service && !service.value) {
            service.value = business.category || "";
        }

        setText("summaryLocation", business.city || "Not selected");
    }

    const user = getUser();

    if (user) {
        if (getElement("customerName")) {
            getElement("customerName").value = user.name || "";
        }

        if (getElement("customerPhone")) {
            getElement("customerPhone").value = user.phone || "";
        }

        if (getElement("customerEmail")) {
            getElement("customerEmail").value = user.email || "";
        }
    }

    const dateInput = getElement("bookingDate");

    if (dateInput) {
        dateInput.min = new Date().toISOString().split("T")[0];
    }

    [
        "bookingService",
        "bookingDate",
        "bookingTime",
        "bookingLocation"
    ].forEach(id => {
        const element = getElement(id);

        if (element) {
            element.addEventListener("change", updateBookingSummary);
        }
    });

    updateBookingSummary();

    form.addEventListener("submit", event => {
        event.preventDefault();

        const customer = getUser();

        if (!customer) {
            showMessage(
                "bookingMessageStatus",
                "Please log in before making a booking.",
                "error"
            );
            return;
        }

        const selectedBusinessId =
            getElement("bookingBusinessId")?.value;

        const selectedBusiness =
            getBusinessById(selectedBusinessId);

        if (!selectedBusiness ||
            selectedBusiness.status !== "approved") {
            showMessage(
                "bookingMessageStatus",
                "Please select a valid approved business.",
                "error"
            );
            return;
        }

        const name = getElement("customerName")?.value.trim();
        const phone = getElement("customerPhone")?.value.trim();
        const email = getElement("customerEmail")?.value.trim();
        const service = getElement("bookingService")?.value.trim();
        const date = getElement("bookingDate")?.value;
        const time = getElement("bookingTime")?.value;
        const location = getElement("bookingLocation")?.value.trim();
        const message = getElement("bookingMessage")?.value.trim();
        const terms = getElement("bookingTerms")?.checked;

        if (!name || !phone || !service || !date ||
            !time || !location) {
            showMessage(
                "bookingMessageStatus",
                "Please complete all required booking fields.",
                "error"
            );
            return;
        }

        if (!terms) {
            showMessage(
                "bookingMessageStatus",
                "Please accept the booking terms.",
                "error"
            );
            return;
        }

        if (date < new Date().toISOString().split("T")[0]) {
            showMessage(
                "bookingMessageStatus",
                "Please select a future date.",
                "error"
            );
            return;
        }

        const booking = {
            id: generateId("booking"),
            businessId: selectedBusiness.id,
            businessName: selectedBusiness.name,
            customerId: customer.id,
            customerName: name,
            customerPhone: phone,
            customerEmail: email,
            providerId: selectedBusiness.ownerId,
            service,
            date,
            time,
            location,
            message,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        const bookings = getBookings();
        bookings.push(booking);

        if (!saveBookings(bookings)) return;

        showMessage(
            "bookingMessageStatus",
            "Booking request submitted successfully.",
            "success"
        );

        form.reset();

        if (getElement("bookingBusinessId")) {
            getElement("bookingBusinessId").value =
                selectedBusiness.id;
        }

        setText("bookingBusinessName", selectedBusiness.name);
        updateBookingSummary();
    });
}


function updateBookingSummary() {
    setText(
        "summaryBusiness",
        getElement("bookingBusinessName")?.textContent ||
        "Selected business"
    );

    setText(
        "summaryService",
        getElement("bookingService")?.value || "Not selected"
    );

    setText(
        "summaryDate",
        getElement("bookingDate")?.value || "Not selected"
    );

    setText(
        "summaryTime",
        getElement("bookingTime")?.value || "Not selected"
    );

    setText(
        "summaryLocation",
        getElement("bookingLocation")?.value || "Not selected"
    );
}


/* ============================================================
   19. REVIEWS
============================================================ */

function initializeReviews() {
    const form = getElement("reviewForm");

    if (!form) {
        renderReviewSummary(getBusinessIdFromURL());
        return;
    }

    if (form.dataset.connected) return;

    form.dataset.connected = "true";

    const selectedBusinessId = getBusinessIdFromURL();
    const businessSelect = getElement("reviewBusinessSelect");
    const hiddenId = getElement("reviewBusinessId");

    if (businessSelect) {
        const businesses = getApprovedBusinesses();

        businessSelect.innerHTML =
            '<option value="">Select a business</option>' +
            businesses.map(business => `
                <option value="${escapeHTML(business.id)}">
                    ${escapeHTML(business.name)}
                </option>
            `).join("");

        if (selectedBusinessId) {
            businessSelect.value = selectedBusinessId;
        }

        businessSelect.addEventListener("change", () => {
            if (hiddenId) {
                hiddenId.value = businessSelect.value;
            }

            renderReviewSummary(businessSelect.value);
        });
    }

    if (hiddenId && selectedBusinessId) {
        hiddenId.value = selectedBusinessId;
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const user = getUser();

        if (!user) {
            showMessage(
                "reviewMessage",
                "Please log in before submitting a review.",
                "error"
            );
            return;
        }

        const businessId =
            hiddenId?.value || businessSelect?.value;

        const business = getBusinessById(businessId);

        const rating = Number(getElement("reviewRating")?.value);
        const title = getElement("reviewTitle")?.value.trim();
        const comment = getElement("reviewComment")?.value.trim();
        const terms = getElement("reviewTerms")?.checked;

        if (!business || business.status !== "approved") {
            showMessage(
                "reviewMessage",
                "Please select an approved business.",
                "error"
            );
            return;
        }

        if (!rating || rating < 1 || rating > 5 ||
            !title || !comment) {
            showMessage(
                "reviewMessage",
                "Enter a valid rating, title and review.",
                "error"
            );
            return;
        }

        if (!terms) {
            showMessage(
                "reviewMessage",
                "Please confirm your review.",
                "error"
            );
            return;
        }

        const reviews = getReviews();

        const alreadyReviewed = reviews.some(review =>
            review.customerId === user.id &&
            review.businessId === business.id
        );

        if (alreadyReviewed) {
            showMessage(
                "reviewMessage",
                "You have already reviewed this business.",
                "error"
            );
            return;
        }

        reviews.push({
            id: generateId("review"),
            businessId: business.id,
            businessName: business.name,
            customerId: user.id,
            reviewerName: user.name,
            rating,
            title,
            comment,
            createdAt: new Date().toISOString()
        });

        if (!saveReviews(reviews)) return;

        updateBusinessRatings();

        showMessage(
            "reviewMessage",
            "Thank you. Your review has been submitted.",
            "success"
        );

        form.reset();

        if (hiddenId) {
            hiddenId.value = "";
        }

        renderReviewSummary(business.id);
    });

    renderReviewSummary(selectedBusinessId);
    initializeReviewSorting();
}


function updateBusinessRatings() {
    const businesses = getBusinesses();
    const reviews = getReviews();

    businesses.forEach(business => {
        const businessReviews = reviews.filter(
            review => review.businessId === business.id
        );

        business.reviewCount = businessReviews.length;

        if (businessReviews.length) {
            const total = businessReviews.reduce(
                (sum, review) =>
                    sum + Number(review.rating || 0),
                0
            );

            business.rating = Number(
                (total / businessReviews.length).toFixed(1)
            );
        } else if (!business.rating) {
            business.rating = 0;
        }
    });

    saveBusinesses(businesses);
}


function renderReviewSummary(businessId = null) {
    const reviews = getReviews().filter(review =>
        !businessId ||
        String(review.businessId) === String(businessId)
    );

    const total = reviews.length;

    const average = total
        ? reviews.reduce(
            (sum, review) =>
                sum + Number(review.rating || 0),
            0
        ) / total
        : 0;

    setText("averageRating", average.toFixed(1));
    setText("totalReviews", total);
    setText("averageStars", "★".repeat(Math.round(average)));

    for (let rating = 1; rating <= 5; rating++) {
        const count = reviews.filter(
            review => Number(review.rating) === rating
        ).length;

        setText("rating" + rating + "Count", count);

        const progress = getElement(
            "rating" + rating + "Progress"
        );

        if (progress) {
            const width = total ? (count / total) * 100 : 0;

            if (progress.tagName === "SPAN") {
                progress.style.width = width + "%";
            } else {
                let bar = progress.querySelector("span");

                if (!bar) {
                    bar = document.createElement("span");
                    progress.appendChild(bar);
                }

                bar.style.width = width + "%";
            }
        }
    }

    renderReviewsList(businessId);
}


function renderReviewsList(businessId = null) {
    const container = getElement("reviewsList");

    if (!container) return;

    const sort = getElement("reviewSort")?.value || "newest";

    let reviews = getReviews().filter(review =>
        !businessId ||
        String(review.businessId) === String(businessId)
    );

    if (sort === "highest") {
        reviews.sort((a, b) => b.rating - a.rating);
    } else if (sort === "lowest") {
        reviews.sort((a, b) => a.rating - b.rating);
    } else {
        reviews.sort(
            (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
        );
    }

    if (!reviews.length) {
        container.innerHTML = "<p>No reviews found.</p>";
        return;
    }

    container.innerHTML = reviews.map(review => `
        <article class="review-card">
            <div class="review-header">
                <strong>${escapeHTML(review.reviewerName)}</strong>
                <span class="review-stars">${"★".repeat(Number(review.rating || 0))}</span>
            </div>

            <h3>${escapeHTML(review.title)}</h3>
            <p>${escapeHTML(review.comment)}</p>

            <small class="review-meta">
                ${escapeHTML(review.businessName || "")}
                · ${formatDate(review.createdAt)}
            </small>
        </article>
    `).join("");
}


function initializeReviewSorting() {
    const select = getElement("reviewSort");

    if (select && !select.dataset.connected) {
        select.dataset.connected = "true";

        select.addEventListener("change", () => {
            renderReviewsList(getBusinessIdFromURL());
        });
    }
}


/* ============================================================
   20. CONTACT FORM
============================================================ */

function initializeContactForm() {
    const form = getElement("contactForm");

    if (!form || form.dataset.connected) return;

    form.dataset.connected = "true";

    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = getElement("contactName")?.value.trim();
        const email = getElement("contactEmail")?.value.trim();
        const phone = getElement("contactPhone")?.value.trim();
        const subject = getElement("contactSubject")?.value;
        const message = getElement("contactMessage")?.value.trim();
        const privacy = getElement("contactPrivacy")?.checked;

        if (!name || !email || !subject || !message) {
            showMessage(
                "contactFormMessage",
                "Please complete all required fields.",
                "error"
            );
            return;
        }

        if (!privacy) {
            showMessage(
                "contactFormMessage",
                "Please accept the privacy confirmation.",
                "error"
            );
            return;
        }

        const messages = getMessages();

        messages.push({
            id: generateId("message"),
            name,
            email,
            phone,
            subject,
            message,
            status: "new",
            createdAt: new Date().toISOString()
        });

        if (!saveData(EBDP.storage.messages, messages)) return;

        showMessage(
            "contactFormMessage",
            "Your message has been saved in this browser demo.",
            "success"
        );

        form.reset();
    });
}


/* ============================================================
   21. CUSTOMER DASHBOARD
============================================================ */

function initializeCustomerDashboard() {
    if (!getElement("customerBookingsList")) return;

    if (!requireLogin("customer")) return;

    const user = getUser();

    setText("customerName", user.name);
    setText("customerEmail", user.email);
    setText("customerPhone", user.phone);

    const avatar = getElement("customerAvatar");

    if (avatar) {
        avatar.textContent =
            (user.name || "C").charAt(0).toUpperCase();
    }

    renderCustomerDashboard();
}


function renderCustomerDashboard() {
    const user = getUser();

    if (!user) return;

    const bookings = getBookings().filter(
        booking => booking.customerId === user.id
    );

    const pending = bookings.filter(
        booking => booking.status === "pending"
    );

    const reviews = getReviews().filter(
        review => review.customerId === user.id
    );

    const favorites = getFavorites();

    setText("customerTotalBookings", bookings.length);
    setText("customerPendingBookings", pending.length);
    setText("customerFavoriteCount", favorites.length);
    setText("customerReviewCount", reviews.length);

    const bookingContainer = getElement("customerBookingsList");

    if (bookingContainer) {
        bookingContainer.innerHTML = bookings.length
            ? bookings.map(booking => `
                <tr>
                    <td>${escapeHTML(booking.businessName)}</td>
                    <td>${escapeHTML(booking.service)}</td>
                    <td>${formatDate(booking.date)}</td>
                    <td>${escapeHTML(booking.time)}</td>
                    <td>${escapeHTML(booking.location)}</td>
                    <td>
                        <span class="status-badge status-${escapeHTML(booking.status)}">
                            ${escapeHTML(booking.status)}
                        </span>
                    </td>
                    <td>
                        ${booking.status === "pending"
                            ? `<button class="button button-danger button-small"
                                data-cancel-booking="${escapeHTML(booking.id)}">
                                Cancel
                               </button>`
                            : "—"}
                    </td>
                </tr>
            `).join("")
            : '<tr><td colspan="7">You have no bookings yet.</td></tr>';
    }

    const favoriteBusinesses = getBusinesses().filter(
        business => favorites.includes(business.id)
    );

    renderBusinessCards(
        "customerFavoritesList",
        favoriteBusinesses
    );

    const reviewContainer = getElement("customerReviewsList");

    if (reviewContainer) {
        reviewContainer.innerHTML = reviews.length
            ? reviews.map(review => `
                <article class="review-card">
                    <strong>${escapeHTML(review.businessName)}</strong>
                    <span class="review-stars">${"★".repeat(Number(review.rating || 0))}</span>
                    <h3>${escapeHTML(review.title)}</h3>
                    <p>${escapeHTML(review.comment)}</p>
                    <small>${formatDate(review.createdAt)}</small>
                </article>
            `).join("")
            : "<p>You have not submitted any reviews yet.</p>";
    }
}


/* ============================================================
   22. PROVIDER DASHBOARD
============================================================ */

function initializeProviderDashboard() {
    if (!getElement("providerBusinessesList")) return;

    if (!requireLogin("provider")) return;

    const user = getUser();

    setText("providerName", user.name);
    setText("providerEmail", user.email);
    setText("providerPhone", user.phone);

    const avatar = getElement("providerAvatar");

    if (avatar) {
        avatar.textContent =
            (user.name || "P").charAt(0).toUpperCase();
    }

    renderProviderDashboard();
}


function renderProviderDashboard() {
    const user = getUser();

    if (!user) return;

    const businesses = getBusinesses().filter(
        business => business.ownerId === user.id
    );

    const businessIds = businesses.map(
        business => business.id
    );

    const bookings = getBookings().filter(
        booking => businessIds.includes(booking.businessId)
    );

    const pending = bookings.filter(
        booking => booking.status === "pending"
    );

    const reviews = getReviews().filter(
        review => businessIds.includes(review.businessId)
    );

    const average = reviews.length
        ? reviews.reduce(
            (sum, review) =>
                sum + Number(review.rating),
            0
        ) / reviews.length
        : 0;

    setText("providerTotalBusinesses", businesses.length);
    setText("providerTotalBookings", bookings.length);
    setText("providerPendingBookings", pending.length);
    setText("providerAverageRating", average.toFixed(1));

    const verified = businesses.some(
        business => business.verified
    );

    const approved = businesses.some(
        business => business.status === "approved"
    );

    const pendingApproval = businesses.some(
        business => business.status === "pending"
    );

    setText(
        "providerVerificationStatus",
        verified ? "Verified" : "Not verified"
    );

    setText(
        "providerListingStatus",
        approved
            ? "Approved"
            : pendingApproval
                ? "Waiting for approval"
                : "No approved listing"
    );

    const businessContainer = getElement("providerBusinessesList");

    if (businessContainer) {
        businessContainer.innerHTML = businesses.length
            ? businesses.map(business => `
                <article class="business-card">
                    ${business.image
                        ? `<img class="business-image" src="${escapeHTML(business.image)}" alt="${escapeHTML(business.name)}">`
                        : ""}
                    <div class="business-card-content">
                        <h3>${escapeHTML(business.name)}</h3>
                        <p>${escapeHTML(business.category)}</p>
                        <p>${escapeHTML(business.city)}</p>
                        <span class="status-badge status-${escapeHTML(business.status)}">
                            ${escapeHTML(business.status)}
                        </span>
                    </div>
                </article>
            `).join("")
            : "<p>You have not added any businesses yet.</p>";
    }

    const bookingContainer = getElement("providerBookingsList");

    if (bookingContainer) {
        bookingContainer.innerHTML = bookings.length
            ? bookings.map(booking => `
                <tr>
                    <td>${escapeHTML(booking.customerName)}</td>
                    <td>${escapeHTML(booking.businessName)}</td>
                    <td>${escapeHTML(booking.service)}</td>
                    <td>${escapeHTML(booking.customerPhone)}</td>
                    <td>${formatDate(booking.date)}</td>
                    <td>${escapeHTML(booking.time)}</td>
                    <td>${escapeHTML(booking.location)}</td>
                    <td>
                        <span class="status-badge status-${escapeHTML(booking.status)}">
                            ${escapeHTML(booking.status)}
                        </span>
                    </td>
                    <td>
                        ${booking.status === "pending" ? `
                            <button class="button button-success button-small"
                                data-booking-action="confirmed"
                                data-booking-id="${escapeHTML(booking.id)}">
                                Accept
                            </button>

                            <button class="button button-danger button-small"
                                data-booking-action="rejected"
                                data-booking-id="${escapeHTML(booking.id)}">
                                Reject
                            </button>
                        ` : "—"}
                    </td>
                </tr>
            `).join("")
            : '<tr><td colspan="9">No booking requests found.</td></tr>';
    }

    const reviewContainer = getElement("providerReviewsList");

    if (reviewContainer) {
        reviewContainer.innerHTML = reviews.length
            ? reviews.map(review => `
                <article class="review-card">
                    <div class="review-header">
                        <strong>${escapeHTML(review.reviewerName)}</strong>
                        <span class="review-stars">${"★".repeat(Number(review.rating))}</span>
                    </div>
                    <h3>${escapeHTML(review.title)}</h3>
                    <p>${escapeHTML(review.comment)}</p>
                    <small>
                        ${escapeHTML(review.businessName)}
                        · ${formatDate(review.createdAt)}
                    </small>
                </article>
            `).join("")
            : "<p>No customer reviews yet.</p>";
    }
}


/* ============================================================
   23. ADMIN DASHBOARD
============================================================ */

function initializeAdminDashboard() {
    if (!getElement("adminBusinessesList")) return;

    if (!requireLogin("admin")) return;

    setText("adminAccountUsername", "Admin");
    setText("adminAccountPassword", "admin123");

    initializeAdminFilters();
    initializeAdminSettings();
    renderAdminDashboard();
}


function initializeAdminFilters() {
    const businessSearch = getElement("adminBusinessSearch");
    const businessStatus = getElement("adminBusinessStatus");
    const userSearch = getElement("adminUserSearch");

    [businessSearch, businessStatus, userSearch].forEach(element => {
        if (element && !element.dataset.connected) {
            element.dataset.connected = "true";

            element.addEventListener("input", renderAdminDashboard);
            element.addEventListener("change", renderAdminDashboard);
        }
    });
}


function renderAdminDashboard() {
    const businesses = getBusinesses();
    const users = getUsers();
    const bookings = getBookings();
    const reviews = getReviews();
    const reports = getReports();

    setText("adminTotalUsers", users.length);
    setText("adminTotalBusinesses", businesses.length);
    setText("adminTotalBookings", bookings.length);
    setText("adminTotalReviews", reviews.length);

    setText(
        "adminPendingBusinesses",
        businesses.filter(
            business => business.status === "pending"
        ).length
    );

    setText(
        "adminPendingReports",
        reports.filter(
            report => report.status !== "resolved"
        ).length
    );

    renderAdminBusinesses();
    renderAdminUsers();
    renderAdminBookings();
    renderAdminReviews();
    renderAdminReports();
}


/* ============================================================
   24. ADMIN BUSINESS MANAGEMENT
============================================================ */

function renderAdminBusinesses() {
    const container = getElement("adminBusinessesList");

    if (!container) return;

    const search = normalize(
        getElement("adminBusinessSearch")?.value
    );

    const status =
        getElement("adminBusinessStatus")?.value || "all";

    const businesses = getBusinesses().filter(business => {
        const searchable = normalize(
            business.name + " " +
            business.city + " " +
            business.category
        );

        return (!search || searchable.includes(search)) &&
            (status === "all" || business.status === status);
    });

    container.innerHTML = businesses.length
        ? businesses.map(business => `
            <tr>
                <td>${escapeHTML(business.name)}</td>
                <td>${escapeHTML(business.category)}</td>
                <td>${escapeHTML(business.ownerName)}</td>
                <td>${escapeHTML(business.city)}</td>
                <td>${escapeHTML(business.phone)}</td>
                <td>
                    <span class="status-badge status-${escapeHTML(business.status)}">
                        ${escapeHTML(business.status)}
                    </span>
                </td>
                <td>${business.verified ? "Verified" : "Not verified"}</td>
                <td>
                    ${business.status !== "approved" ? `
                        <button class="button button-success button-small"
                            data-admin-business-action="approve"
                            data-business-id="${escapeHTML(business.id)}">
                            Approve
                        </button>
                    ` : ""}

                    ${!business.verified ? `
                        <button class="button button-secondary button-small"
                            data-admin-business-action="verify"
                            data-business-id="${escapeHTML(business.id)}">
                            Verify
                        </button>
                    ` : ""}

                    <button class="button button-danger button-small"
                        data-admin-business-action="delete"
                        data-business-id="${escapeHTML(business.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("")
        : '<tr><td colspan="8">No businesses found.</td></tr>';
}


/* ============================================================
   25. ADMIN USER MANAGEMENT
============================================================ */

function renderAdminUsers() {
    const container = getElement("adminUsersList");

    if (!container) return;

    const search = normalize(
        getElement("adminUserSearch")?.value
    );

    const users = getUsers().filter(user =>
        normalize(
            user.name + " " +
            user.email + " " +
            user.phone + " " +
            user.username
        ).includes(search)
    );

    container.innerHTML = users.length
        ? users.map(user => `
            <tr>
                <td>${escapeHTML(user.name)}</td>
                <td>${escapeHTML(user.email)}</td>
                <td>${escapeHTML(user.phone)}</td>
                <td>${escapeHTML(user.role)}</td>
                <td>${escapeHTML(user.city)}</td>
                <td>${formatDate(user.createdAt)}</td>
                <td>
                    ${user.id === "admin-default"
                        ? '<span class="status-badge">System Admin</span>'
                        : `<button class="button button-danger button-small"
                            data-admin-user-delete="${escapeHTML(user.id)}">
                            Delete
                           </button>`
                    }
                </td>
            </tr>
        `).join("")
        : '<tr><td colspan="7">No users found.</td></tr>';
}


/* ============================================================
   26. ADMIN BOOKING MANAGEMENT
============================================================ */

function renderAdminBookings() {
    const container = getElement("adminBookingsList");

    if (!container) return;

    const bookings = getBookings();

    container.innerHTML = bookings.length
        ? bookings.map(booking => `
            <tr>
                <td>${escapeHTML(booking.customerName)}</td>
                <td>${escapeHTML(booking.businessName)}</td>
                <td>${escapeHTML(booking.service)}</td>
                <td>${escapeHTML(booking.customerPhone)}</td>
                <td>${formatDate(booking.date)}</td>
                <td>${escapeHTML(booking.time)}</td>
                <td>
                    <span class="status-badge status-${escapeHTML(booking.status)}">
                        ${escapeHTML(booking.status)}
                    </span>
                </td>
                <td>
                    <button class="button button-danger button-small"
                        data-admin-booking-delete="${escapeHTML(booking.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("")
        : '<tr><td colspan="8">No bookings found.</td></tr>';
}


/* ============================================================
   27. ADMIN REVIEW MANAGEMENT
============================================================ */

function renderAdminReviews() {
    const container = getElement("adminReviewsList");

    if (!container) return;

    const reviews = getReviews();

    container.innerHTML = reviews.length
        ? reviews.map(review => `
            <tr>
                <td>${escapeHTML(review.reviewerName)}</td>
                <td>${escapeHTML(review.businessName)}</td>
                <td>${Number(review.rating)} / 5</td>
                <td>${escapeHTML(review.title)}</td>
                <td>${escapeHTML(review.comment)}</td>
                <td>${formatDate(review.createdAt)}</td>
                <td>
                    <button class="button button-danger button-small"
                        data-admin-review-delete="${escapeHTML(review.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("")
        : '<tr><td colspan="7">No reviews found.</td></tr>';
}


/* ============================================================
   28. ADMIN REPORT MANAGEMENT
============================================================ */

function renderAdminReports() {
    const container = getElement("adminReportsList");

    if (!container) return;

    const reports = getReports();

    container.innerHTML = reports.length
        ? reports.map(report => `
            <tr>
                <td>${escapeHTML(report.type || "General")}</td>
                <td>${escapeHTML(report.item || "Not specified")}</td>
                <td>${escapeHTML(report.reason || "")}</td>
                <td>${escapeHTML(report.reportedBy || "")}</td>
                <td>${formatDate(report.createdAt)}</td>
                <td>${escapeHTML(report.status || "pending")}</td>
                <td>
                    ${report.status !== "resolved" ? `
                        <button class="button button-success button-small"
                            data-resolve-report="${escapeHTML(report.id)}">
                            Resolve
                        </button>
                    ` : "Resolved"}
                </td>
            </tr>
        `).join("")
        : '<tr><td colspan="7">No reports found.</td></tr>';
}


/* ============================================================
   29. ADMIN SETTINGS
============================================================ */

function initializeAdminSettings() {
    const form = getElement("adminSettingsForm");

    if (!form || form.dataset.connected) return;

    form.dataset.connected = "true";

    const settings = getData(EBDP.storage.settings, {});

    const fields = {
        platformName: "platformName",
        platformEmail: "platformEmail",
        platformPhone: "platformPhone",
        platformDescription: "platformDescription"
    };

    Object.entries(fields).forEach(([id, key]) => {
        const element = getElement(id);

        if (element && settings[key] !== undefined) {
            element.value = settings[key];
        }
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        const newSettings = {
            platformName:
                getElement("platformName")?.value.trim() || "",

            platformEmail:
                getElement("platformEmail")?.value.trim() || "",

            platformPhone:
                getElement("platformPhone")?.value.trim() || "",

            platformDescription:
                getElement("platformDescription")?.value.trim() || ""
        };

        if (saveData(EBDP.storage.settings, newSettings)) {
            showMessage(
                "adminSettingsMessage",
                "Settings saved successfully.",
                "success"
            );
        }
    });
}


/* ============================================================
   30. CENTRAL BUTTON ACTIONS
============================================================ */

function initializeActionHandlers() {
    if (document.body.dataset.actionsConnected) return;

    document.body.dataset.actionsConnected = "true";

    document.addEventListener("click", event => {

        const favoriteButton =
            event.target.closest("[data-favorite-id]");

        if (favoriteButton) {
            toggleFavorite(favoriteButton.dataset.favoriteId);
            return;
        }

        const cancelButton =
            event.target.closest("[data-cancel-booking]");

        if (cancelButton) {
            updateBookingStatus(
                cancelButton.dataset.cancelBooking,
                "cancelled"
            );

            renderCustomerDashboard();
            return;
        }

        const bookingAction =
            event.target.closest("[data-booking-action]");

        if (bookingAction) {
            if (!requireLogin("provider")) return;

            updateBookingStatus(
                bookingAction.dataset.bookingId,
                bookingAction.dataset.bookingAction
            );

            renderProviderDashboard();
            return;
        }

        const adminBusinessAction =
            event.target.closest("[data-admin-business-action]");

        if (adminBusinessAction) {
            handleAdminBusinessAction(
                adminBusinessAction.dataset.businessId,
                adminBusinessAction.dataset.adminBusinessAction
            );
            return;
        }

        const deleteUser =
            event.target.closest("[data-admin-user-delete]");

        if (deleteUser) {
            deleteAdminUser(
                deleteUser.dataset.adminUserDelete
            );
            return;
        }

        const deleteBooking =
            event.target.closest("[data-admin-booking-delete]");

        if (deleteBooking) {
            deleteAdminBooking(
                deleteBooking.dataset.adminBookingDelete
            );
            return;
        }

        const deleteReview =
            event.target.closest("[data-admin-review-delete]");

        if (deleteReview) {
            deleteAdminReview(
                deleteReview.dataset.adminReviewDelete
            );
            return;
        }

        const resolveReport =
            event.target.closest("[data-resolve-report]");

        if (resolveReport) {
            resolveAdminReport(
                resolveReport.dataset.resolveReport
            );
        }
    });
}


function updateBookingStatus(id, status) {
    const bookings = getBookings();

    const booking = bookings.find(
        item => String(item.id) === String(id)
    );

    if (!booking) return;

    booking.status = status;
    booking.updatedAt = new Date().toISOString();

    saveBookings(bookings);
}


/* ============================================================
   31. ADMIN BUSINESS ACTIONS
============================================================ */

function handleAdminBusinessAction(id, action) {
    if (!requireLogin("admin")) return;

    const businesses = getBusinesses();

    const business = businesses.find(
        item => String(item.id) === String(id)
    );

    if (!business) return;

    if (action === "delete") {
        if (!confirm("Are you sure you want to delete this business?")) {
            return;
        }

        saveBusinesses(
            businesses.filter(item => item.id !== id)
        );

        saveData(
            EBDP.storage.favorites,
            getFavorites().filter(item => item !== id)
        );

    } else if (action === "approve") {
        business.status = "approved";
        saveBusinesses(businesses);

    } else if (action === "verify") {
        business.verified = true;
        saveBusinesses(businesses);
    }

    renderAdminDashboard();
}


function deleteAdminUser(id) {
    if (!requireLogin("admin")) return;

    if (id === "admin-default") {
        alert("The default administrator account cannot be deleted.");
        return;
    }

    if (!confirm("Delete this user account?")) return;

    const users = getUsers().filter(
        user => user.id !== id
    );

    saveData(EBDP.storage.users, users);
    renderAdminDashboard();
}


function deleteAdminBooking(id) {
    if (!requireLogin("admin")) return;

    if (!confirm("Delete this booking?")) return;

    saveBookings(
        getBookings().filter(
            booking => booking.id !== id
        )
    );

    renderAdminDashboard();
}


function deleteAdminReview(id) {
    if (!requireLogin("admin")) return;

    if (!confirm("Delete this review?")) return;

    saveReviews(
        getReviews().filter(
            review => review.id !== id
        )
    );

    updateBusinessRatings();
    renderAdminDashboard();
}


function resolveAdminReport(id) {
    if (!requireLogin("admin")) return;

    const reports = getReports();

    const report = reports.find(
        item => item.id === id
    );

    if (!report) return;

    report.status = "resolved";
    report.resolvedAt = new Date().toISOString();

    saveData(EBDP.storage.reports, reports);
    renderAdminDashboard();
}


/* ============================================================
   32. REVIEW PAGE FILTER SUPPORT
============================================================ */

function initializeReviewPageDisplay() {
    const businessId = getBusinessIdFromURL();

    if (getElement("reviewsList")) {
        renderReviewSummary(businessId);
    }
}


/* ============================================================
   33. GLOBAL ERROR HANDLING
============================================================ */

window.addEventListener("error", event => {
    console.error(
        "EBDP JavaScript error:",
        event.message
    );
});


window.addEventListener("unhandledrejection", event => {
    console.error(
        "EBDP asynchronous error:",
        event.reason
    );
});


/* ============================================================
   34. INITIALIZE ALL EBDP FEATURES
============================================================ */

function initializeEBDP() {

    // Initialize application data.
    initializeData();

    // Create the default administrator account.
    initializeAdminAccount();

    // Navigation and footer.
    initializeNavigation();

    // Authentication.
    initializeRegistration();
    initializeLogin();
    initializeLogoutButtons();

    // Public pages.
    initializeHomePage();
    initializeCategoriesPage();
    initializeCategoryPage();
    initializeSearchPage();

    // Business pages.
    initializeBusinessDetails();
    initializeFavorites();
    initializeAddBusiness();

    // Booking and reviews.
    initializeBooking();
    initializeReviews();
    initializeReviewPageDisplay();

    // Contact.
    initializeContactForm();

    // User dashboards.
    initializeCustomerDashboard();
    initializeProviderDashboard();

    // Admin dashboard.
    initializeAdminDashboard();

    // Buttons and actions.
    initializeActionHandlers();

    // Favorite buttons.
    initializeSearchFavoriteButtons();

    console.log("EBDP initialized successfully.");
}


/* ============================================================
   35. DOCUMENT READY
============================================================ */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeEBDP
    );
} else {
    initializeEBDP();
}


/* ============================================================
   END OF EBDP MAIN JAVASCRIPT
============================================================ */
/* ============================================================
   EBDP - FINAL ADMIN AND ACCOUNT FIXES
   Add this section at the END of frontend/script.js
============================================================ */

"use strict";

/* ===================== INPUT / TEXT FIX ===================== */

function setValueOrText(id, value) {
    const element = document.getElementById(id);

    if (!element) return;

    const safeValue = value === null || value === undefined
        ? ""
        : String(value);

    if ("value" in element) {
        element.value = safeValue;
    } else {
        element.textContent = safeValue;
    }
}

/* ===================== DEFAULT ADMIN ACCOUNT ===================== */

function initializeAdminAccount() {
    const users = getUsers();

    const admin = {
        id: "admin-default",
        name: "Administrator",
        username: "Admin",
        email: "admin@ebdp.local",
        phone: "",
        role: "admin",
        city: "Debre Berhan",
        password: "admin123",
        createdAt: new Date().toISOString()
    };

    const existingAdminIndex = users.findIndex(user =>
        user.id === "admin-default" ||
        String(user.username || "").toLowerCase() === "admin" ||
        (
            String(user.email || "").toLowerCase() ===
            "admin@ebdp.local"
        )
    );

    if (existingAdminIndex === -1) {
        users.push(admin);
    } else {
        users[existingAdminIndex] = {
            ...users[existingAdminIndex],
            ...admin
        };
    }

    const cleanedUsers = users.filter((user, index) => {
        if (index === users.findIndex(item =>
            item.id === "admin-default"
        )) {
            return true;
        }

        const isDuplicateAdmin =
            String(user.username || "").toLowerCase() === "admin" ||
            String(user.email || "").toLowerCase() ===
                "admin@ebdp.local";

        return !isDuplicateAdmin;
    });

    saveData(EBDP.storage.users, cleanedUsers);

    setValueOrText("adminAccountUsername", "Admin");
    setValueOrText("adminAccountPassword", "admin123");
}

/* ===================== UNIQUE USERNAME ===================== */

function createUniqueUsername(name, email) {
    const users = getUsers();

    let base = "";

    if (name) {
        base = name.toLowerCase();
    } else if (email) {
        base = email.split("@")[0].toLowerCase();
    } else {
        base = "user";
    }

    base = base
        .replace(/[^a-z0-9]/g, "")
        .substring(0, 20);

    if (!base) base = "user";

    if (base === "admin") {
        base = "useradmin";
    }

    let username = base;
    let counter = 1;

    while (users.some(user =>
        String(user.username || "").toLowerCase() ===
        username.toLowerCase()
    )) {
        username = base + counter;
        counter++;
    }

    return username;
}

/* ===================== PROTECT DEFAULT ADMIN ===================== */

function isDefaultAdmin(user) {
    if (!user) return false;

    return (
        user.id === "admin-default" ||
        (
            String(user.username || "").toLowerCase() === "admin" &&
            String(user.role || "").toLowerCase() === "admin"
        )
    );
}

/* ===================== SAFE ADMIN USER DELETION ===================== */

function deleteAdminUser(userId) {
    const currentUser = getUser();
    const users = getUsers();

    const targetUser = users.find(user =>
        String(user.id) === String(userId)
    );

    if (!targetUser) {
        showMessage("User not found.", "error");
        return;
    }

    if (isDefaultAdmin(targetUser)) {
        showMessage(
            "The default administrator account cannot be deleted.",
            "error"
        );
        return;
    }

    if (
        currentUser &&
        String(currentUser.id) === String(targetUser.id)
    ) {
        showMessage(
            "You cannot delete your own account while logged in.",
            "error"
        );
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to delete this user?"
    );

    if (!confirmed) return;

    const updatedUsers = users.filter(user =>
        String(user.id) !== String(userId)
    );

    saveData(EBDP.storage.users, updatedUsers);

    renderAdminUsers();

    showMessage("User deleted successfully.", "success");
}

/* ===================== ADMIN DASHBOARD INPUT FIX ===================== */

function updateAdminAccountFields() {
    setValueOrText("adminAccountUsername", "Admin");
    setValueOrText("adminAccountPassword", "admin123");
}

/* ===================== SEARCH LOCATION FIX ===================== */

function getSearchLocationValue() {
    const locationFilter =
        document.getElementById("locationFilter");

    const cityInput =
        document.getElementById("cityInput");

    if (locationFilter && locationFilter.value.trim()) {
        return locationFilter.value.trim();
    }

    if (cityInput && cityInput.value.trim()) {
        return cityInput.value.trim();
    }

    return "";
}

/* ===================== INITIALIZE ACCOUNT FIXES ===================== */

document.addEventListener("DOMContentLoaded", function () {
    if (typeof EBDP !== "undefined" &&
        typeof getUsers === "function" &&
        typeof saveData === "function") {

        initializeAdminAccount();
        updateAdminAccountFields();
    }
});

/* ============================================================
   EBDP - INTEGRATED UPDATE
   IMPORTANT: Add this code at the END of script.js.
   Do not delete the existing 35 sections.
============================================================ */

/* ===================== 1. INPUT AND TEXT FIX ===================== */

function setValueOrText(id, value) {
    const element = getElement(id);

    if (!element) return;

    const safeValue = value === null || value === undefined
        ? ""
        : String(value);

    if ("value" in element) {
        element.value = safeValue;
    } else {
        element.textContent = safeValue;
    }
}


/* ===================== 2. UNIQUE USERNAME ===================== */

function createUniqueUsername(name, email) {
    const users = getUsers();

    let base = String(name || "").toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .substring(0, 20);

    if (!base && email) {
        base = String(email).split("@")[0]
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "")
            .substring(0, 20);
    }

    if (!base) base = "user";

    if (base === "admin") {
        base = "useradmin";
    }

    let username = base;
    let counter = 1;

    while (users.some(user =>
        normalize(user.username) === normalize(username)
    )) {
        username = base + counter;
        counter++;
    }

    return username;
}


/* ===================== 3. DEFAULT ADMIN UPDATE ===================== */

function initializeAdminAccount() {
    let users = getUsers();

    const admin = {
        id: "admin-default",
        name: "Administrator",
        username: "Admin",
        email: "admin@ebdp.local",
        phone: "",
        role: "admin",
        city: "Debre Berhan",
        password: "admin123",
        createdAt: new Date().toISOString()
    };

    const existingIndex = users.findIndex(user =>
        user.id === "admin-default" ||
        normalize(user.username) === "admin" ||
        normalize(user.email) === "admin@ebdp.local"
    );

    if (existingIndex === -1) {
        users.push(admin);
    } else {
        users[existingIndex] = {
            ...users[existingIndex],
            ...admin
        };
    }

    // Remove duplicate default admin accounts.
    let adminFound = false;

    users = users.filter(user => {
        const isAdmin =
            user.id === "admin-default" ||
            normalize(user.username) === "admin" ||
            normalize(user.email) === "admin@ebdp.local";

        if (!isAdmin) return true;

        if (!adminFound) {
            adminFound = true;
            return true;
        }

        return false;
    });

    saveData(EBDP.storage.users, users);

    setValueOrText("adminAccountUsername", "Admin");
    setValueOrText("adminAccountPassword", "admin123");
}


/* ===================== 4. REGISTRATION UPDATE ===================== */

function initializeRegistration() {
    const form = getElement("registerForm");

    if (!form || form.dataset.connected) return;

    form.dataset.connected = "true";

    const showPassword = getElement("showRegisterPassword");
    const password = getElement("registerPassword");

    if (showPassword && password) {
        showPassword.addEventListener("change", () => {
            password.type = showPassword.checked
                ? "text"
                : "password";
        });
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = getElement("registerName")?.value.trim();
        const email = normalize(
            getElement("registerEmail")?.value
        );
        const phone = getElement("registerPhone")?.value.trim();
        const role = getElement("registerRole")?.value;
        const city = getElement("registerCity")?.value.trim();

        const newPassword =
            getElement("registerPassword")?.value;

        const confirmPassword =
            getElement("confirmPassword")?.value;

        const terms =
            getElement("registerTerms")?.checked;

        if (!name || !email || !phone || !role ||
            !city || !newPassword) {
            showMessage(
                "registerMessage",
                "Please complete all required fields.",
                "error"
            );
            return;
        }

        if (!["customer", "provider"].includes(role)) {
            showMessage(
                "registerMessage",
                "Please select a valid account type.",
                "error"
            );
            return;
        }

        if (newPassword.length < 6) {
            showMessage(
                "registerMessage",
                "Password must contain at least 6 characters.",
                "error"
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage(
                "registerMessage",
                "Passwords do not match.",
                "error"
            );
            return;
        }

        if (!terms) {
            showMessage(
                "registerMessage",
                "Please accept the terms and conditions.",
                "error"
            );
            return;
        }

        const users = getUsers();

        const emailExists = users.some(user =>
            normalize(user.email) === email
        );

        const phoneExists = users.some(user =>
            normalize(user.phone) === normalize(phone)
        );

        if (emailExists || phoneExists) {
            showMessage(
                "registerMessage",
                "This email or phone number is already registered.",
                "error"
            );
            return;
        }

        const username = createUniqueUsername(name, email);

        const newUser = {
            id: generateId("user"),
            name,
            username,
            email,
            phone,
            role,
            city,
            password: newPassword,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);

        if (!saveData(EBDP.storage.users, users)) return;

        showMessage(
            "registerMessage",
            "Registration successful. Your username is: " +
                username + ". You can now log in.",
            "success"
        );

        form.reset();
    });
}


/* ===================== 5. DEFAULT ADMIN PROTECTION ===================== */

function isDefaultAdmin(user) {
    if (!user) return false;

    return (
        user.id === "admin-default" ||
        (
            normalize(user.username) === "admin" &&
            normalize(user.role) === "admin"
        ) ||
        (
            normalize(user.email) === "admin@ebdp.local" &&
            normalize(user.role) === "admin"
        )
    );
}


/* ===================== 6. ADMIN USER DELETION UPDATE ===================== */

function deleteAdminUser(userId) {
    if (!requireLogin("admin")) return;

    const users = getUsers();
    const currentUser = getUser();

    const targetUser = users.find(user =>
        String(user.id) === String(userId)
    );

    if (!targetUser) {
        alert("User not found.");
        return;
    }

    if (isDefaultAdmin(targetUser)) {
        alert("The default administrator account cannot be deleted.");
        return;
    }

    if (
        currentUser &&
        String(currentUser.id) === String(targetUser.id)
    ) {
        alert("You cannot delete your own account.");
        return;
    }

    if (!confirm(
        "Are you sure you want to delete this user?"
    )) {
        return;
    }

    const updatedUsers = users.filter(user =>
        String(user.id) !== String(userId)
    );

    if (!saveData(EBDP.storage.users, updatedUsers)) return;

    renderAdminDashboard();

    alert("User deleted successfully.");
}


/* ===================== 7. ADMIN DASHBOARD UPDATE ===================== */

function initializeAdminDashboard() {
    if (!getElement("adminBusinessesList")) return;

    if (!requireLogin("admin")) return;

    setValueOrText("adminAccountUsername", "Admin");
    setValueOrText("adminAccountPassword", "admin123");

    initializeAdminFilters();
    initializeAdminSettings();
    renderAdminDashboard();
}


/* ===================== 8. SEARCH LOCATION UPDATE ===================== */

function getSearchLocationValue() {
    const locationFilter = getElement("locationFilter");
    const cityInput = getElement("cityInput");

    if (locationFilter && locationFilter.value.trim()) {
        return locationFilter.value.trim();
    }

    if (cityInput && cityInput.value.trim()) {
        return cityInput.value.trim();
    }

    return "";
}


/* ===================== 9. END OF INTEGRATED UPDATE ===================== */

console.log("EBDP integrated updates loaded successfully.");
