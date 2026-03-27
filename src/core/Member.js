/**
 * Member Entity
 * Represents a library member with membership details
 */

import { MemberType } from '../utils/constants.js';
import { isNotEmpty, isValidEmail } from '../utils/validators.js';

export class Member {
  constructor(id, name, email, memberType = MemberType.STANDARD, phoneNumber = '') {
    this.validateMember(id, name, email, memberType);
    
    this.id = id;
    this.name = name;
    this.email = email;
    this.memberType = memberType;
    this.phoneNumber = phoneNumber;
    this.isActive = true;
    this.joinDate = new Date();
    this.borrowedBooks = [];
    this.penalties = 0;
  }

  validateMember(id, name, email, memberType) {
    if (!isNotEmpty(id)) throw new Error('Member ID cannot be empty');
    if (!isNotEmpty(name)) throw new Error('Member name cannot be empty');
    if (!isValidEmail(email)) throw new Error('Invalid email format');
    if (!Object.values(MemberType).includes(memberType)) {
      throw new Error(`Invalid member type: ${memberType}`);
    }
  }

  getInfo() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      memberType: this.memberType,
      phoneNumber: this.phoneNumber,
      isActive: this.isActive,
      joinDate: this.joinDate,
      borrowedBooksCount: this.borrowedBooks.length,
      penalties: this.penalties,
    };
  }

  addBorrowedBook(bookId) {
    if (!this.borrowedBooks.includes(bookId)) {
      this.borrowedBooks.push(bookId);
    }
  }

  removeBorrowedBook(bookId) {
    this.borrowedBooks = this.borrowedBooks.filter(id => id !== bookId);
  }

  hasBorrowedBook(bookId) {
    return this.borrowedBooks.includes(bookId);
  }

  getBorrowedBooksCount() {
    return this.borrowedBooks.length;
  }

  addPenalty(amount) {
    this.penalties += amount;
  }

  payPenalty(amount) {
    const paid = Math.min(amount, this.penalties);
    this.penalties -= paid;
    return paid;
  }

  suspend() {
    this.isActive = false;
  }

  activate() {
    this.isActive = true;
  }

  canBorrow() {
    return this.isActive && this.penalties === 0;
  }
}
