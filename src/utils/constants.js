/**
 * Constants used throughout the Library Management System
 */

export const MemberType = {
  STUDENT: 'STUDENT',
  STANDARD: 'STANDARD',
  PREMIUM: 'PREMIUM',
  SENIOR: 'SENIOR',
};

export const BookStatus = {
  AVAILABLE: 'AVAILABLE',
  CHECKED_OUT: 'CHECKED_OUT',
  RESERVED: 'RESERVED',
  MAINTENANCE: 'MAINTENANCE',
};

export const LoanStatus = {
  ACTIVE: 'ACTIVE',
  RETURNED: 'RETURNED',
  OVERDUE: 'OVERDUE',
};

export const CHECK_OUT_LIMITS = {
  [MemberType.STUDENT]: 3,
  [MemberType.STANDARD]: 5,
  [MemberType.PREMIUM]: 10,
  [MemberType.SENIOR]: 7,
};

export const LOAN_DURATIONS = {
  [MemberType.STUDENT]: 14, // days
  [MemberType.STANDARD]: 21,
  [MemberType.PREMIUM]: 30,
  [MemberType.SENIOR]: 28,
};

export const OVERDUE_FEE = 1.50; // Per day
