/**
 * Book Entity
 * Represents a book in the library with metadata
 */

import { BookStatus } from '../utils/constants.js';
import { isValidISBN, isNotEmpty, isValidYear, isValidPageCount } from '../utils/validators.js';

export class Book {
  constructor(id, title, author, isbn, year, publisher, pages = 0, genre = 'Unknown') {
    this.validateBook(id, title, author, isbn, year, pages);
    
    this.id = id;
    this.title = title;
    this.author = author;
    this.isbn = isbn;
    this.year = year;
    this.publisher = publisher;
    this.pages = pages;
    this.genre = genre;
    this.status = BookStatus.AVAILABLE;
    this.createdAt = new Date();
  }

  validateBook(id, title, author, isbn, year, pages) {
    if (!isNotEmpty(id)) throw new Error('Book ID cannot be empty');
    if (!isNotEmpty(title)) throw new Error('Book title cannot be empty');
    if (!isNotEmpty(author)) throw new Error('Book author cannot be empty');
    if (!isValidISBN(isbn)) throw new Error('Invalid ISBN format');
    if (!isValidYear(year)) throw new Error('Invalid publication year');
    if (!isValidPageCount(pages)) throw new Error('Page count must be a positive integer');
  }

  getInfo() {
    return {
      id: this.id,
      title: this.title,
      author: this.author,
      isbn: this.isbn,
      year: this.year,
      publisher: this.publisher,
      pages: this.pages,
      genre: this.genre,
      status: this.status,
    };
  }

  setStatus(status) {
    if (!Object.values(BookStatus).includes(status)) {
      throw new Error(`Invalid book status: ${status}`);
    }
    this.status = status;
  }

  isAvailable() {
    return this.status === BookStatus.AVAILABLE;
  }

  markCheckOut() {
    this.setStatus(BookStatus.CHECKED_OUT);
  }

  markReturn() {
    this.setStatus(BookStatus.AVAILABLE);
  }
}
