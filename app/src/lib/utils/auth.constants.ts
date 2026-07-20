export const AUTH_COOKIE_NAME = 'wealldo_token';
export const AUTH_COOKIE_PATH = '/';
export const AUTH_COOKIE_AGE_SECONDS = import.meta.env.DEV ? 3 : 60 * 15; // 15 minutes
export const REFRESH_COOKIE_NAME = 'wealldo_refresh_token';
export const REFRESH_COOKIE_PATH = '/';
export const REFRESH_COOKIE_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
