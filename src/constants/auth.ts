export const AUTH_CONSTANTS = {
  PASSWORD_MIN_LENGTH: 8,
  RESET_TOKEN_EXPIRY: 3600000, // 1 hour in milliseconds
  MAX_LOGIN_ATTEMPTS: 5,
  ACCOUNT_LOCK_TIME: 900000, // 15 minutes in milliseconds
  VERIFICATION_TOKEN_EXPIRY: 86400000, // 24 hours in milliseconds
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_ALREADY_EXISTS: 'Email address is already registered',
  USER_NOT_FOUND: 'User not found',
  INVALID_TOKEN: 'Invalid or expired token',
  ACCOUNT_LOCKED: 'Account is temporarily locked due to too many failed login attempts',
  PASSWORD_RESET_EXPIRED: 'Password reset token has expired',
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'Internal server error',
  UNAUTHORIZED_ACCESS: 'Unauthorized access',
  INVALID_EMAIL_FORMAT: 'Invalid email format',
  PASSWORD_TOO_SHORT: `Password must be at least ${AUTH_CONSTANTS.PASSWORD_MIN_LENGTH} characters long`,
} as const;

export const SUCCESS_MESSAGES = {
  USER_REGISTERED: 'User registered successfully',
  LOGIN_SUCCESSFUL: 'Login successful',
  LOGOUT_SUCCESSFUL: 'Logout successful',
  PASSWORD_RESET_SENT: 'Password reset email sent successfully',
  PASSWORD_RESET_SUCCESSFUL: 'Password reset successful',
  EMAIL_VERIFIED: 'Email verified successfully',
} as const;
