// src/auth/utils/validators.js

/**
 * Valide une adresse email
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valide un mot de passe (minimum 6 caractères)
 */
export const validatePassword = (password) => {
  return password && password.length >= 6;
};

/**
 * Valide un numéro de téléphone
 */
export const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone);
};

/**
 * Valide que le champ n'est pas vide
 */
export const validateRequired = (value) => {
  return value && value.trim().length > 0;
};

/**
 * Valide une longueur minimale
 */
export const validateMinLength = (value, min) => {
  return value && value.length >= min;
};

/**
 * Valide une longueur maximale
 */
export const validateMaxLength = (value, max) => {
  return value && value.length <= max;
};

/**
 * Valide un formulaire complet
 */
export const validateForm = (fields, validators) => {
  const errors = {};
  
  Object.keys(validators).forEach((field) => {
    const value = fields[field];
    const fieldValidators = validators[field];
    
    if (Array.isArray(fieldValidators)) {
      for (const validator of fieldValidators) {
        const result = validator(value);
        if (result !== true && typeof result === 'string') {
          errors[field] = result;
          break;
        }
      }
    } else {
      const result = fieldValidators(value);
      if (result !== true && typeof result === 'string') {
        errors[field] = result;
      }
    }
  });
  
  return errors;
};

// Validateurs prédéfinis
export const validators = {
  required: (message = 'Ce champ est requis') => (value) => {
    return validateRequired(value) ? true : message;
  },
  email: (message = 'Email invalide') => (value) => {
    return validateEmail(value) ? true : message;
  },
  password: (message = 'Minimum 6 caractères') => (value) => {
    return validatePassword(value) ? true : message;
  },
  phone: (message = 'Numéro invalide') => (value) => {
    return validatePhone(value) ? true : message;
  },
  minLength: (min, message = `Minimum ${min} caractères`) => (value) => {
    return validateMinLength(value, min) ? true : message;
  },
  maxLength: (max, message = `Maximum ${max} caractères`) => (value) => {
    return validateMaxLength(value, max) ? true : message;
  },
  confirmPassword: (password, message = 'Les mots de passe ne correspondent pas') => (value) => {
    return value === password ? true : message;
  },
};