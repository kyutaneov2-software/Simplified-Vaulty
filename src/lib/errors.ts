// src/lib/errors.ts
// Turns thrown values into messages a person can act on. Raw error text from
// libraries is never shown as-is for auth; unknown errors use the fallback.

export function errorMessage(error: unknown, fallback: string): string {
    if (error instanceof Error && error.message) return error.message;
    return fallback;
}

type AuthLikeError = { code?: string; message?: string } | null | undefined;

/** Plain-language messages for the auth errors people actually hit. */
export function friendlyAuthError(error: AuthLikeError): string {
    switch (error?.code) {
        case "invalid_credentials":
            return "That email and password don't match.";
        case "email_not_confirmed":
            return "Confirm your email first. The link is in your inbox.";
        case "user_already_exists":
        case "email_exists":
            return "There's already an account with that email. Try signing in.";
        case "weak_password":
            return "That password is too easy to guess. Try a longer one.";
        case "over_request_rate_limit":
        case "over_email_send_rate_limit":
            return "Too many tries. Wait a minute and try again.";
        case "mfa_verification_failed":
            return "That code didn't match. Codes refresh every 30 seconds, so try the new one.";
        default:
            break;
    }
    // Older error shapes carry only a message.
    if (error?.message === "Invalid login credentials") {
        return "That email and password don't match.";
    }
    return "Something went wrong on our side. Try again in a moment.";
}
