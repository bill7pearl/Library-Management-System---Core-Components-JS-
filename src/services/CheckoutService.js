/**
 * Checkout Service
 * Handles book checkout and return operations
 * Uses Strategy Pattern for different checkout rules
 */

import { Loan } from '../core/Loan.js';
import { getCheckoutStrategy } from '../strategies/CheckoutStrategies.js';
import { addDays } from '../utils/dateUtils.js';
import { OVERDUE_FEE } from '../utils/constants.js';

export class CheckoutService {
  constructor(loanStore, observable) {
    this.loanStore = loanStore; // Array to store loans
    this.observable = observable; // For notifying observers
    this.loanIdCounter = 1000;
  }

  /**
   * Checkout a book for a member
   * @param {Member} member - The member checking out
   * @param {Book} book - The book to checkout
   * @returns {Loan} - Created loan record
   */
  checkout(member, book) {
    // Get strategy for this member type
    const strategy = getCheckoutStrategy(member);

    // Check if checkout is allowed
    const { allowed, reason } = strategy.isCheckoutAllowed(member, book);
    if (!allowed) {
      throw new Error(`Checkout not allowed: ${reason}`);
    }

    // Check if member can borrow
    if (!member.canBorrow()) {
      throw new Error('Member cannot borrow due to penalties or suspension');
    }

    // Calculate loan duration
    const loanDuration = strategy.calculateLoanDuration(member, book);
    const issuedDate = new Date();
    const dueDate = addDays(issuedDate, loanDuration);

    // Create loan
    const loanId = `LOAN-${this.loanIdCounter++}`;
    const loan = new Loan(loanId, member.id, book.id, issuedDate, dueDate);

    // Update member and book
    member.addBorrowedBook(book.id);
    book.markCheckOut();

    // Store loan
    this.loanStore.push(loan);

    // Notify observers
    this.observable.notify('BOOK_CHECKED_OUT', {
      loanId: loanId,
      memberId: member.id,
      bookId: book.id,
      bookTitle: book.title,
      dueDate: dueDate.toISOString(),
      strategy: strategy.getName(),
    });

    return loan;
  }

  /**
   * Return a book
   * @param {Member} member - The member returning
   * @param {Book} book - The book being returned
   * @returns {Object} - Return information including any fines
   */
  returnBook(member, book) {
    // Find active loan for this member and book
    const loan = this.loanStore.find(
      l => l.memberId === member.id && 
         l.bookId === book.id && 
         l.isActive()
    );

    if (!loan) {
      throw new Error('No active loan found for this member and book');
    }

    const returnedDate = new Date();
    loan.returnBook(returnedDate);

    // Calculate fine if overdue
    let fine = 0;
    const daysOverdue = loan.getDaysOverdue();
    if (daysOverdue > 0) {
      fine = daysOverdue * OVERDUE_FEE;
      member.addPenalty(fine);
    }

    // Update member and book
    member.removeBorrowedBook(book.id);
    book.markReturn();

    // Notify observers
    this.observable.notify('BOOK_RETURNED', {
      loanId: loan.id,
      memberId: member.id,
      bookId: book.id,
      bookTitle: book.title,
      daysOverdue,
      fine,
      returnedDate: returnedDate.toISOString(),
    });

    // Notify if overdue
    if (daysOverdue > 0) {
      this.observable.notify('OVERDUE_NOTICE', {
        loanId: loan.id,
        memberId: member.id,
        bookId: book.id,
        bookTitle: book.title,
        daysOverdue,
        fine,
      });
    }

    return {
      loanId: loan.id,
      daysOverdue,
      fine,
      returnedDate,
    };
  }

  /**
   * Extend a loan (renew the book)
   * @param {Member} member - The member extending the loan
   * @param {Book} book - The book being extended
   * @param {number} additionalDays - Days to extend
   * @returns {Loan} - Updated loan
   */
  extendLoan(member, book, additionalDays = 7) {
    const loan = this.loanStore.find(
      l => l.memberId === member.id && 
         l.bookId === book.id && 
         l.isActive()
    );

    if (!loan) {
      throw new Error('No active loan found to extend');
    }

    if (loan.isOverdue()) {
      throw new Error('Cannot extend overdue loans');
    }

    loan.extend(additionalDays);
    return loan;
  }

  /**
   * Get all loans for a member
   * @param {string} memberId - Member ID
   * @returns {Array<Loan>} - Array of loans
   */
  getMemberLoans(memberId) {
    return this.loanStore.filter(loan => loan.memberId === memberId);
  }

  /**
   * Get all active loans
   * @returns {Array<Loan>} - Array of active loans
   */
  getActiveLoans() {
    return this.loanStore.filter(loan => loan.isActive());
  }

  /**
   * Get all overdue loans
   * @returns {Array<Loan>} - Array of overdue loans
   */
  getOverdueLoans() {
    return this.loanStore.filter(loan => loan.isActive() && loan.isOverdue());
  }

  /**
   * Get loan by ID
   * @param {string} loanId - Loan ID
   * @returns {Loan} - Loan object or null
   */
  getLoanById(loanId) {
    return this.loanStore.find(loan => loan.id === loanId) || null;
  }
}
