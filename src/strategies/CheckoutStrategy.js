/**
 * STRATEGY PATTERN - Base Strategy Interface
 * Defines the interface for checkout strategies
 * (Using an abstract-like pattern since JS doesn't have true interfaces)
 */

export class CheckoutStrategy {
  /**
   * Calculate the loan duration for a checkout
   * @param {Member} member - The library member
   * @param {Book} book - The book being checked out
   * @returns {number} - Duration in days
   */
  calculateLoanDuration(member, book) {
    throw new Error('calculateLoanDuration() must be implemented');
  }

  /**
   * Calculate the maximum concurrent checkouts allowed
   * @param {Member} member - The library member
   * @returns {number} - Maximum books that can be borrowed
   */
  getMaxConcurrentCheckouts(member) {
    throw new Error('getMaxConcurrentCheckouts() must be implemented');
  }

  /**
   * Determine if a checkout is allowed
   * @param {Member} member - The library member
   * @param {Book} book - The book being checked out
   * @returns {Object} - { allowed: boolean, reason: string }
   */
  isCheckoutAllowed(member, book) {
    throw new Error('isCheckoutAllowed() must be implemented');
  }

  /**
   * Get the name of the strategy
   * @returns {string} - Strategy name
   */
  getName() {
    throw new Error('getName() must be implemented');
  }
}
