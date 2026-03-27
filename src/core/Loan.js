/**
 * Loan Entity
 * Represents a book checkout transaction
 */

import { LoanStatus } from '../utils/constants.js';
import { addDays, isOverdue, getDaysDifference } from '../utils/dateUtils.js';

export class Loan {
  constructor(id, memberId, bookId, issuedDate = new Date(), dueDate) {
    this.validateLoan(id, memberId, bookId);
    
    this.id = id;
    this.memberId = memberId;
    this.bookId = bookId;
    this.issuedDate = issuedDate;
    this.dueDate = dueDate;
    this.returnedDate = null;
    this.status = LoanStatus.ACTIVE;
  }

  validateLoan(id, memberId, bookId) {
    if (!id || !memberId || !bookId) {
      throw new Error('Loan ID, Member ID, and Book ID are required');
    }
  }

  getInfo() {
    return {
      id: this.id,
      memberId: this.memberId,
      bookId: this.bookId,
      issuedDate: this.issuedDate,
      dueDate: this.dueDate,
      returnedDate: this.returnedDate,
      status: this.status,
      daysRemaining: this.getDaysRemaining(),
      isOverdue: this.isOverdue(),
    };
  }

  returnBook(returnedDate = new Date()) {
    this.returnedDate = returnedDate;
    this.status = this.isOverdue(returnedDate) ? LoanStatus.OVERDUE : LoanStatus.RETURNED;
  }

  isOverdue(checkDate = new Date()) {
    if (this.returnedDate) {
      return this.returnedDate > this.dueDate;
    }
    return checkDate > this.dueDate;
  }

  getDaysRemaining() {
    if (this.returnedDate) return 0;
    const today = new Date();
    const days = getDaysDifference(this.dueDate, today);
    return Math.max(0, days);
  }

  getDaysOverdue() {
    if (!this.isOverdue()) return 0;
    const refDate = this.returnedDate || new Date();
    return getDaysDifference(refDate, this.dueDate);
  }

  isActive() {
    return this.status === LoanStatus.ACTIVE;
  }

  setDueDate(newDueDate) {
    this.dueDate = newDueDate;
  }

  extend(additionalDays) {
    if (this.status !== LoanStatus.ACTIVE) {
      throw new Error('Cannot extend a completed or returned loan');
    }
    this.dueDate = addDays(this.dueDate, additionalDays);
  }
}
