/**
 * Date utility functions for the Library Management System
 */

export const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const getDaysDifference = (date1, date2) => {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.floor((date1 - date2) / oneDay);
};

export const isOverdue = (dueDate) => {
  return new Date() > dueDate;
};

export const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

export const isValidDate = (date) => {
  return date instanceof Date && !isNaN(date);
};
