
/*
========================================================
 ETHIOPIAN BUSINESS DIGITAL PLATFORM (EBDP)
 Frontend Application Helper
 File: frontend/assets/js/app.js
========================================================
*/

"use strict";

/* API CONFIGURATION */

const EBDP_CONFIG = {
    API_BASE_URL: "http://localhost:5000/api",
    WEBSITE_NAME: "Ethiopian Business Digital Platform",
    DEFAULT_COUNTRY_CODE: "+251"
};


/* DOM HELPERS */

function ebdpGetElement(selector, parent = document) {
    return parent.querySelector(selector);
}

function ebdpGetAllElements(selector, parent = document) {
    return [...parent.querySelectorAll(selector)];
}


/* HTML SECURITY */

function ebdpEscapeHTML(value) {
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


/* API REQUEST HELPER */

async function ebdpAPI(endpoint, options = {}) {

    const token = localStorage.getItem("ebdp_token");

    const headers = {
        ...(options.headers || {})
    };

    if (!(options.body instanceof FormData) && options.body) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    try {

        const response = await fetch(
            `${EBDP_CONFIG.API_BASE_URL}${endpoint}`,
            {
                ...options,
                headers
            }
        );

        const contentType = response.headers.get("content-type") || "";

        const result = contentType.includes("application/json")
            ? await response.json()
            : await response.text();

        if (!response.ok) {

            const message =
                result?.message ||
                result?.error ||
                "Request failed. Please try again.";

            throw new Error(message);
        }

        return result;

    } catch (error) {

        console.error("EBDP API Error:", error);

        throw error;
    }
}


/* AUTHENTICATION HELPERS */

function ebdpGetCurrentUser() {

    try {

        const user = localStorage.getItem("ebdp_user");

        return user ? JSON.parse(user) : null;

    } catch {

        return null;
    }
}


function ebdpIsLoggedIn() {
    return Boolean(ebdpGetCurrentUser());
}


function ebdpGetUserRole() {

    const user = ebdpGetCurrentUser();

    return user?.role || null;
}


function ebdpLogout() {

    localStorage.removeItem("ebdp_token");
    localStorage.removeItem("ebdp_user");

    window.location.href = "../index.html";
}


/* AUTHORIZATION CHECK */

function ebdpRequireRole(requiredRole) {

    const user = ebdpGetCurrentUser();

    if (!user) {

        window.location.href = "login.html";

        return false;
    }

    if (user.role !== requiredRole) {

        alert("You do not have permission to access this page.");

        window.location.href = "../index.html";

        return false;
    }

    return true;
}


/* NOTIFICATION HELPER */

function ebdpShowNotification(message, type = "success") {

    let notification = ebdpGetElement("#ebdpNotification");

    if (!notification) {

        notification = document.createElement("div");

        notification.id = "ebdpNotification";
        notification.className = "ebdp-notification";

        notification.setAttribute("role", "status");

        document.body.appendChild(notification);
    }

    notification.textContent = message;

    notification.dataset.type = type;

    notification.classList.add("show");

    window.setTimeout(() => {

        notification.classList.remove("show");

    }, 3500);
}


/* FORM VALIDATION */

function ebdpValidateEmail(email) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


function ebdpValidatePhone(phone) {

    return /^[0-9]{7,15}$/.test(String(phone).replace(/\s+/g, ""));
}


/* CURRENCY FORMAT */

function ebdpFormatETB(amount) {

    const number = Number(amount);

    if (!Number.isFinite(number)) {
        return "Price unavailable";
    }

    return new Intl.NumberFormat("en-ET", {
        style: "currency",
        currency: "ETB",
        maximumFractionDigits: 2
    }).format(number);
}


/* DATE FORMAT */

function ebdpFormatDate(dateValue) {

    if (!dateValue) {
        return "Date unavailable";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return new Intl.DateTimeFormat("en-ET", {
        year: "numeric",
        month: "short",
        day: "numeric"
    }).format(date);
}


/* MOBILE NAVIGATION */

document.addEventListener("DOMContentLoaded", () => {

    const menuButton = ebdpGetElement(".menu-toggle");

    const navigation = ebdpGetElement(".main-navigation");

    if (menuButton && navigation) {

        menuButton.addEventListener("click", () => {

            navigation.classList.toggle("active");

            menuButton.setAttribute(
                "aria-expanded",
                navigation.classList.contains("active")
            );
        });
    }

    /* LOGOUT BUTTONS */

    ebdpGetAllElements("[data-logout]").forEach(button => {

        button.addEventListener("click", event => {

            event.preventDefault();

            const confirmed = window.confirm(
                "Are you sure you want to log out?"
            );

            if (confirmed) {
                ebdpLogout();
            }
        });
    });

});


/* GLOBAL EXPORT */

window.EBDP = {
    config: EBDP_CONFIG,
    getElement: ebdpGetElement,
    getAllElements: ebdpGetAllElements,
    escapeHTML: ebdpEscapeHTML,
    api: ebdpAPI,
    getCurrentUser: ebdpGetCurrentUser,
    isLoggedIn: ebdpIsLoggedIn,
    getUserRole: ebdpGetUserRole,
    logout: ebdpLogout,
    requireRole: ebdpRequireRole,
    notify: ebdpShowNotification,
    validateEmail: ebdpValidateEmail,
    validatePhone: ebdpValidatePhone,
    formatETB: ebdpFormatETB,
    formatDate: ebdpFormatDate
};
