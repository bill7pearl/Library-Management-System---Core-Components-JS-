/**
 * Validation utilities
 */

export const isValidISBN = (isbn) => {
  const cleanISBN = isbn.replace(/[-\s]/g, '');
  return /^\d{10}$|^\d{13}$/.test(cleanISBN);
};

export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const isValidMemberId = (memberId) => {
  return /^M\d{6}$/.test(memberId);
};

export const isNotEmpty = (value) => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined;
};

export const isValidYear = (year) => {
  return Number.isInteger(year) && year > 1000 && year <= new Date().getFullYear();
};

export const isValidPageCount = (pages) => {
  return Number.isInteger(pages) && pages > 0;
};
