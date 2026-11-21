// Decides which half of the app (public site / admin panel) is served on the address
// the visitor is using, and where the admin panel lives.
// Set these in frontend/.env (Vite needs a restart after changing it).

const ADMIN_HOST = (import.meta.env.VITE_ADMIN_HOST || "").trim().toLowerCase();

// Where the public "Login" button goes (the management portal). Empty = not set up yet.
export const portalUrl = (import.meta.env.VITE_PORTAL_URL || "").trim();

// Where the admin panel's pages live: "/admin" by default, or a secret path if VITE_ADMIN_PATH is set
const adminPath = (import.meta.env.VITE_ADMIN_PATH || "").trim().replace(/^\/+|\/+$/g, "");
export const ADMIN_BASE = `/${adminPath || "admin"}`;

// The admin sign-in page. <site>/admin shows it too when the panel is on a secret path.
export const ADMIN_LOGIN_PATH = "/admin/login";

const hostname = window.location.hostname.toLowerCase();

const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1";

// True on the admin subdomain, e.g. manage.npschool.edu.bd
export const isAdminHost = Boolean(ADMIN_HOST) && hostname === ADMIN_HOST;

// The admin subdomain shows only the admin panel; every other address shows the public site.
export const showPublicSite = !isAdminHost;

// Admin panel is available when developing locally, on the admin subdomain, or — until
// VITE_ADMIN_HOST is set — on any address, so <site>/admin works on the main address.
// Once VITE_ADMIN_HOST is set, the live main domain no longer serves the admin panel.
export const showAdminArea = isLocalHost || isAdminHost || !ADMIN_HOST;
