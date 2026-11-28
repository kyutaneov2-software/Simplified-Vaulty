// src/lib/validation.ts
// Client-side form checks. These improve feedback only; Supabase remains the
// source of truth for what is actually allowed.

export const MIN_PASSWORD_LENGTH = 6; // matches the Supabase default
export const OTP_LENGTH = 6;

/** Each validator returns an error message, or null when the value is fine. */
export function validateEmail(value: string): string | null {
    const email = value.trim();
    if (!email) return "Enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "That doesn't look like an email address.";
    }
    return null;
}

export function validatePassword(value: string): string | null {
    if (!value) return "Enter a password.";
    if (value.length < MIN_PASSWORD_LENGTH) {
        return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    return null;
}

export function validatePasswordConfirmation(password: string, confirmation: string): string | null {
    if (!confirmation) return "Enter your password again.";
    if (password !== confirmation) return "Those passwords don't match.";
    return null;
}

/** Keeps digits only and caps the length, for 6-digit authenticator codes. */
export function sanitizeOtp(value: string): string {
    return value.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

export function isCompleteOtp(value: string): boolean {
    return new RegExp(`^\\d{${OTP_LENGTH}}$`).test(value);
}
