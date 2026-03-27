/**
 * Example Tests for Library Management System
 * Demonstrates testing with dependency injection
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Book } from '../core/Book.js';
import { Member } from '../core/Member.js';
import { Loan } from '../core/Loan.js';
import { BookFactory } from '../factories/BookFactory.js';
import { MemberFactory } from '../factories/MemberFactory.js';
import { StandardCheckoutStrategy } from '../strategies/CheckoutStrategies.js';
import { Container } from '../services/Container.js';
import { MemberType, BookStatus, LoanStatus } from '../utils/constants.js';

describe('Book Entity Tests', () => {
  it('should create a valid book', () => {
    const book = new Book(
      'B001',
      'Clean Code',
      'Robert C. Martin',
      '978-0132350884',
      2008,
      'Prentice Hall',
      464
    );
    assert.strictEqual(book.title, 'Clean Code');
    assert.strictEqual(book.status, BookStatus.AVAILABLE);
    assert.strictEqual(book.isAvailable(), true);
  });

  it('should throw error on invalid ISBN', () => {
    assert.throws(() => {
      new Book('B001', 'Title', 'Author', 'invalid-isbn', 2008, 'Publisher', 100);
    }, Error);
  });

  it('should mark book as checked out', () => {
    const book = new Book('B001', 'Title', 'Author', '978-0132350884', 2008, 'Pub', 100);
    book.markCheckOut();
    assert.strictEqual(book.status, BookStatus.CHECKED_OUT);
    assert.strictEqual(book.isAvailable(), false);
  });

  it('should return book to available', () => {
    const book = new Book('B001', 'Title', 'Author', '978-0132350884', 2008, 'Pub', 100);
    book.markCheckOut();
    book.markReturn();
    assert.strictEqual(book.status, BookStatus.AVAILABLE);
    assert.strictEqual(book.isAvailable(), true);
  });
});

describe('Member Entity Tests', () => {
  it('should create a valid member', () => {
    const member = new Member('M001', 'John Doe', 'john@email.com', MemberType.STANDARD);
    assert.strictEqual(member.name, 'John Doe');
    assert.strictEqual(member.memberType, MemberType.STANDARD);
    assert.strictEqual(member.isActive, true);
    assert.strictEqual(member.canBorrow(), true);
  });

  it('should throw error on invalid email', () => {
    assert.throws(() => {
      new Member('M001', 'John', 'invalid-email', MemberType.STANDARD);
    }, Error);
  });

  it('should add and remove borrowed books', () => {
    const member = new Member('M001', 'John Doe', 'john@email.com');
    member.addBorrowedBook('B001');
    assert.strictEqual(member.hasBorrowedBook('B001'), true);
    assert.strictEqual(member.getBorrowedBooksCount(), 1);
    member.removeBorrowedBook('B001');
    assert.strictEqual(member.hasBorrowedBook('B001'), false);
  });

  it('should not allow borrowing with penalties', () => {
    const member = new Member('M001', 'John Doe', 'john@email.com');
    member.addPenalty(10);
    assert.strictEqual(member.canBorrow(), false);
  });

  it('should suspend and activate member', () => {
    const member = new Member('M001', 'John Doe', 'john@email.com');
    member.suspend();
    assert.strictEqual(member.isActive, false);
    assert.strictEqual(member.canBorrow(), false);
    member.activate();
    assert.strictEqual(member.isActive, true);
    assert.strictEqual(member.canBorrow(), true);
  });

  it('should handle penalties correctly', () => {
    const member = new Member('M001', 'John Doe', 'john@email.com');
    member.addPenalty(15);
    assert.strictEqual(member.penalties, 15);
    const paid = member.payPenalty(10);
    assert.strictEqual(paid, 10);
    assert.strictEqual(member.penalties, 5);
  });
});

describe('Loan Entity Tests', () => {
  it('should create a valid loan', () => {
    const issuedDate = new Date();
    const dueDate = new Date(issuedDate);
    dueDate.setDate(dueDate.getDate() + 14);

    const loan = new Loan('L001', 'M001', 'B001', issuedDate, dueDate);
    assert.strictEqual(loan.memberId, 'M001');
    assert.strictEqual(loan.bookId, 'B001');
    assert.strictEqual(loan.status, LoanStatus.ACTIVE);
    assert.strictEqual(loan.isActive(), true);
  });

  it('should determine overdue status', () => {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() - 5); // Past date

    const loan = new Loan('L001', 'M001', 'B001', new Date(), dueDate);
    assert.strictEqual(loan.isOverdue(), true);
  });

  it('should extend loan duration', () => {
    const issuedDate = new Date();
    const dueDate = new Date(issuedDate);
    dueDate.setDate(dueDate.getDate() + 14);

    const loan = new Loan('L001', 'M001', 'B001', issuedDate, dueDate);
    const originalDue = new Date(loan.dueDate);
    loan.extend(7);

    assert.notStrictEqual(loan.dueDate, originalDue);
  });
});

describe('Factory Pattern Tests', () => {
  it('should create book via BookFactory', () => {
    const book = BookFactory.createBook(
      'B001', 'Title', 'Author', '978-0132350884', 2008, 'Pub', 100, 'Fiction'
    );
    assert.strictEqual(book.title, 'Title');
    assert.strictEqual(book.id, 'B001');
  });

  it('should validate book data before creation', () => {
    const data = {
      id: 'B001',
      title: 'Title',
      author: 'Author',
      isbn: '978-0132350884',
      year: 2008,
    };
    const result = BookFactory.validateBookData(data);
    assert.strictEqual(result.isValid, true);
    assert.deepStrictEqual(result.errors, []);
  });

  it('should create member via MemberFactory', () => {
    const member = MemberFactory.createStudentMember('M001', 'Alice', 'alice@edu.com');
    assert.strictEqual(member.memberType, MemberType.STUDENT);
    assert.strictEqual(member.name, 'Alice');
  });

  it('should create bulk members', () => {
    const data = [
      { id: 'M001', name: 'Alice', email: 'alice@edu.com', memberType: 'STUDENT' },
      { id: 'M002', name: 'Bob', email: 'bob@edu.com', memberType: 'STUDENT' },
    ];
    const members = MemberFactory.createBulkMembers(data);
    assert.strictEqual(members.length, 2);
  });
});

describe('Strategy Pattern Tests', () => {
  it('should apply standard checkout strategy', () => {
    const strategy = new StandardCheckoutStrategy();
    assert.strictEqual(strategy.getMaxConcurrentCheckouts(), 5);
    assert.strictEqual(strategy.calculateLoanDuration(), 21);
  });

  it('should validate checkout eligibility', () => {
    const strategy = new StandardCheckoutStrategy();
    const member = new Member('M001', 'John', 'john@email.com', MemberType.STANDARD);
    const book = new Book('B001', 'Title', 'Author', '978-0132350884', 2008, 'Pub', 100);

    const result = strategy.isCheckoutAllowed(member, book);
    assert.strictEqual(result.allowed, true);
  });

  it('should reject checkout if book unavailable', () => {
    const strategy = new StandardCheckoutStrategy();
    const member = new Member('M001', 'John', 'john@email.com');
    const book = new Book('B001', 'Title', 'Author', '978-0132350884', 2008, 'Pub', 100);
    book.markCheckOut();

    const result = strategy.isCheckoutAllowed(member, book);
    assert.strictEqual(result.allowed, false);
  });
});

describe('Library Service Integration Tests', () => {
  it('should initialize library service with dependency injection', () => {
    const container = new Container();
    const library = container.getLibraryService();
    assert.ok(library);
  });

  it('should add and retrieve book', () => {
    const container = new Container();
    const library = container.getLibraryService();
    const book = BookFactory.createBook(
      'B001', 'Title', 'Author', '978-0132350884', 2008, 'Pub', 100
    );
    library.addBook(book);
    const retrieved = library.getBook('B001');
    assert.strictEqual(retrieved.title, 'Title');
  });

  it('should add and retrieve member', () => {
    const container = new Container();
    const library = container.getLibraryService();
    const member = new Member('M001', 'John', 'john@email.com');
    library.addMember(member);
    const retrieved = library.getMember('M001');
    assert.strictEqual(retrieved.name, 'John');
  });

  it('should perform checkout and update book status', () => {
    const container = new Container();
    const library = container.getLibraryService();

    const book = BookFactory.createBook(
      'B001', 'Title', 'Author', '978-0132350884', 2008, 'Pub', 100
    );
    const member = new Member('M001', 'John', 'john@email.com');

    library.addBook(book);
    library.addMember(member);

    library.checkoutBook('M001', 'B001');
    const updatedBook = library.getBook('B001');
    assert.strictEqual(updatedBook.status, BookStatus.CHECKED_OUT);
  });
});

console.log('✅ Test suite completed');
