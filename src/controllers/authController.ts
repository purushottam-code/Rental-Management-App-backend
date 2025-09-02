import { Request, Response } from 'express';
import crypto from 'crypto';
import { User } from '../models/User';
import { generateTokens, verifyRefreshToken } from '../utils/jwt';
import { emailService } from '../utils/email';
import { HTTP_STATUS, ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants/auth';

interface AuthRequest extends Request {
  body: {
    name?: string;
    email: string;
    password: string;
    confirmPassword?: string;
    rememberMe?: boolean;
    token?: string;
    refreshToken?: string;
  };
}

export class AuthController {
  // Register new user
  static async register(req: AuthRequest, res: Response) {
    try {
      const { name, email, password } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          message: ERROR_MESSAGES.EMAIL_ALREADY_EXISTS,
        });
      }

      // Create new user
      const user = new User({
        name,
        email,
        password,
      });

      await user.save();

      // Generate tokens
      const tokens = generateTokens({
        userId: user._id,
        email: user.email,
      });

      // Save refresh token to user
      user.refreshTokens.push(tokens.refreshToken);
      await user.save();

      // Send welcome email (non-blocking)
      if (email && name) {
        emailService.sendWelcomeEmail(email, name).catch(error => {
          console.error('Failed to send welcome email:', error);
        });
      }

      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: SUCCESS_MESSAGES.USER_REGISTERED,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified,
          },
          tokens,
        },
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
      });
    }
  }

  // Login user
  static async login(req: AuthRequest, res: Response) {
    try {
      const { email, password, rememberMe } = req.body;

      // Find user and include password for comparison
      const user = await User.findOne({ email }).select('+password +refreshTokens');
      if (!user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: ERROR_MESSAGES.INVALID_CREDENTIALS,
        });
      }

      // Check if account is locked
      if (user.isLocked) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: ERROR_MESSAGES.ACCOUNT_LOCKED,
        });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        await user.incLoginAttempts();
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: ERROR_MESSAGES.INVALID_CREDENTIALS,
        });
      }

      // Reset login attempts on successful login
      await user.resetLoginAttempts();

      // Generate tokens
      const tokens = generateTokens({
        userId: user._id,
        email: user.email,
      });

      // Handle refresh token storage
      if (rememberMe) {
        // Keep more refresh tokens for remember me
        if (user.refreshTokens.length >= 5) {
          user.refreshTokens = user.refreshTokens.slice(-4);
        }
      } else {
        // Limit refresh tokens for regular login
        if (user.refreshTokens.length >= 3) {
          user.refreshTokens = user.refreshTokens.slice(-2);
        }
      }

      user.refreshTokens.push(tokens.refreshToken);
      await user.save();

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: SUCCESS_MESSAGES.LOGIN_SUCCESSFUL,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified,
            lastLogin: user.lastLogin,
          },
          tokens,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
      });
    }
  }

  // Logout user
  static async logout(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      const userId = req.user?.userId;

      if (refreshToken && userId) {
        // Remove specific refresh token
        await User.findByIdAndUpdate(userId, {
          $pull: { refreshTokens: refreshToken },
        });
      }

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: SUCCESS_MESSAGES.LOGOUT_SUCCESSFUL,
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
      });
    }
  }

  // Refresh access token
  static async refreshToken(req: AuthRequest, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: ERROR_MESSAGES.INVALID_TOKEN,
        });
      }

      // Verify refresh token
      const decoded = verifyRefreshToken(refreshToken);
      
      // Find user and check if refresh token exists
      const user = await User.findById(decoded.userId).select('+refreshTokens');
      if (!user || !user.refreshTokens.includes(refreshToken)) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: ERROR_MESSAGES.INVALID_TOKEN,
        });
      }

      // Generate new tokens
      const tokens = generateTokens({
        userId: user._id,
        email: user.email,
      });

      // Replace old refresh token with new one
      const tokenIndex = user.refreshTokens.indexOf(refreshToken);
      user.refreshTokens[tokenIndex] = tokens.refreshToken;
      await user.save();

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { tokens },
      });
    } catch (error) {
      console.error('Refresh token error:', error);
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: ERROR_MESSAGES.INVALID_TOKEN,
      });
    }
  }

  // Forgot password
  static async forgotPassword(req: AuthRequest, res: Response) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ email });
      
      // Always return success message for security (don't reveal if email exists)
      const successResponse = {
        success: true,
        message: SUCCESS_MESSAGES.PASSWORD_RESET_SENT,
      };

      if (!user) {
        return res.status(HTTP_STATUS.OK).json(successResponse);
      }

      // Generate reset token
      const resetToken = user.generatePasswordResetToken();
      await user.save();

      // Send password reset email
      try {
        await emailService.sendPasswordResetEmail(email, resetToken);
      } catch (emailError) {
        console.error('Failed to send password reset email:', emailError);
        // Still return success for security reasons
      }

      res.status(HTTP_STATUS.OK).json(successResponse);
    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
      });
    }
  }

  // Reset password
  static async resetPassword(req: AuthRequest, res: Response) {
    try {
      const { token, password } = req.body;

      // Hash the token to compare with stored version
      if (!token) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: ERROR_MESSAGES.INVALID_TOKEN,
        });
      }

      const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

      // Find user with valid reset token
      const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: new Date() },
      }).select('+passwordResetToken +passwordResetExpires');

      if (!user) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: ERROR_MESSAGES.PASSWORD_RESET_EXPIRED,
        });
      }

      // Update password and clear reset fields
      user.password = password;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      user.loginAttempts = 0;
      user.lockUntil = undefined;

      await user.save();

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: SUCCESS_MESSAGES.PASSWORD_RESET_SUCCESSFUL,
      });
    } catch (error) {
      console.error('Reset password error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
      });
    }
  }

  // Get current user profile
  static async getProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      
      const user = await User.findById(userId);
      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: ERROR_MESSAGES.USER_NOT_FOUND,
        });
      }

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified,
            lastLogin: user.lastLogin,
            createdAt: user.createdAt,
          },
        },
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
      });
    }
  }
}
