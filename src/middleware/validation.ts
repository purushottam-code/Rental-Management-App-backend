import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants/auth';

export const validateRequest = (schema: Joi.ObjectSchema, target: 'body' | 'query' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const dataToValidate = target === 'query' ? req.query : req.body;

    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true,
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: ERROR_MESSAGES.VALIDATION_ERROR,
        errors: errorDetails,
      });
    }

    // Replace request data with validated and sanitized data
    if (target === 'query') {
      req.query = value;
    } else {
      req.body = value;
    }
    next();
  };
};
