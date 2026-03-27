/**
 * STRATEGY PATTERN - Concrete Strategies
 * Different checkout behaviors for different member types
 */

import { CheckoutStrategy } from './CheckoutStrategy.js';
import { MemberType, LOAN_DURATIONS, CHECK_OUT_LIMITS } from '../utils/constants.js';
import { addDays } from '../utils/dateUtils.js';

/**
 * Standard checkout strategy for regular members
 */
export class StandardCheckoutStrategy extends CheckoutStrategy {
  calculateLoanDuration(member, book) {
    return LOAN_DURATIONS[MemberType.STANDARD] || 21;
  }

  getMaxConcurrentCheckouts(member) {
    return CHECK_OUT_LIMITS[MemberType.STANDARD] || 5;
  }

  isCheckoutAllowed(member, book) {
    const maxBooks = this.getMaxConcurrentCheckouts(member);
    const currentBooks = member.getBorrowedBooksCount();

    if (currentBooks >= maxBooks) {
      return {
        allowed: false,
        reason: `Current member has already borrowed ${maxBooks} books (limit for standard members)`,
      };
    }

    if (!book.isAvailable()) {
      return {
        allowed: false,
        reason: `Book "${book.title}" is not available`,
      };
    }

    return { allowed: true, reason: 'Checkout allowed' };
  }

  getName() {
    return 'Standard Checkout';
  }
}

/**
 * Premium checkout strategy for premium members
 */
export class PremiumMemberCheckoutStrategy extends CheckoutStrategy {
  calculateLoanDuration(member, book) {
    return LOAN_DURATIONS[MemberType.PREMIUM] || 30;
  }

  getMaxConcurrentCheckouts(member) {
    return CHECK_OUT_LIMITS[MemberType.PREMIUM] || 10;
  }

  isCheckoutAllowed(member, book) {
    const maxBooks = this.getMaxConcurrentCheckouts(member);
    const currentBooks = member.getBorrowedBooksCount();

    if (currentBooks >= maxBooks) {
      return {
        allowed: false,
        reason: `Current member has already borrowed ${maxBooks} books (limit for premium members)`,
      };
    }

    if (!book.isAvailable()) {
      return {
        allowed: false,
        reason: `Book "${book.title}" is not available (Premium members can reserve)`,
      };
    }

    return { allowed: true, reason: 'Premium checkout allowed' };
  }

  getName() {
    return 'Premium Checkout';
  }
}

/**
 * Student checkout strategy with shorter loan periods
 */
export class StudentCheckoutStrategy extends CheckoutStrategy {
  calculateLoanDuration(member, book) {
    return LOAN_DURATIONS[MemberType.STUDENT] || 14;
  }

  getMaxConcurrentCheckouts(member) {
    return CHECK_OUT_LIMITS[MemberType.STUDENT] || 3;
  }

  isCheckoutAllowed(member, book) {
    const maxBooks = this.getMaxConcurrentCheckouts(member);
    const currentBooks = member.getBorrowedBooksCount();

    if (currentBooks >= maxBooks) {
      return {
        allowed: false,
        reason: `Student has reached book limit (${maxBooks} books)`,
      };
    }

    if (!book.isAvailable()) {
      return {
        allowed: false,
        reason: `Book is not available for student checkout`,
      };
    }

    return { allowed: true, reason: 'Student checkout allowed' };
  }

  getName() {
    return 'Student Checkout';
  }
}

/**
 * Senior checkout strategy with extended loan periods
 */
export class SeniorCheckoutStrategy extends CheckoutStrategy {
  calculateLoanDuration(member, book) {
    return LOAN_DURATIONS[MemberType.SENIOR] || 28;
  }

  getMaxConcurrentCheckouts(member) {
    return CHECK_OUT_LIMITS[MemberType.SENIOR] || 7;
  }

  isCheckoutAllowed(member, book) {
    const maxBooks = this.getMaxConcurrentCheckouts(member);
    const currentBooks = member.getBorrowedBooksCount();

    if (currentBooks >= maxBooks) {
      return {
        allowed: false,
        reason: `Senior member has already borrowed ${maxBooks} books`,
      };
    }

    if (!book.isAvailable()) {
      return {
        allowed: false,
        reason: `Book "${book.title}" is not available`,
      };
    }

    return { allowed: true, reason: 'Senior member checkout allowed' };
  }

  getName() {
    return 'Senior Checkout';
  }
}

/**
 * Factory function to get the appropriate checkout strategy
 * @param {Member} member - The library member
 * @returns {CheckoutStrategy} - Appropriate strategy for member type
 */
export function getCheckoutStrategy(member) {
  const strategies = {
    [MemberType.STUDENT]: new StudentCheckoutStrategy(),
    [MemberType.STANDARD]: new StandardCheckoutStrategy(),
    [MemberType.PREMIUM]: new PremiumMemberCheckoutStrategy(),
    [MemberType.SENIOR]: new SeniorCheckoutStrategy(),
  };

  return strategies[member.memberType] || new StandardCheckoutStrategy();
}
