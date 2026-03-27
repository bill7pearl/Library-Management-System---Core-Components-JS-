/**
 * FACTORY PATTERN
 * BookFactory creates Book instances with validation
 * Provides centralized object creation logic
 */

import { Book } from '../core/Book.js';

export class BookFactory {
  /**
   * Creates a book instance
   * @param {string} id - Unique book identifier
   * @param {string} title - Book title
   * @param {string} author - Book author
   * @param {string} isbn - Book ISBN
   * @param {number} year - Publication year
   * @param {string} publisher - Publisher name
   * @param {number} pages - Page count
   * @param {string} genre - Book genre
   * @returns {Book} - New Book instance
   */
  static createBook(id, title, author, isbn, year, publisher, pages, genre = 'Unknown') {
    try {
      return new Book(id, title, author, isbn, year, publisher, pages, genre);
    } catch (error) {
      throw new Error(`Failed to create book: ${error.message}`);
    }
  }

  /**
   * Creates multiple books from an array of data
   * @param {Array} booksData - Array of book data objects
   * @returns {Array<Book>} - Array of Book instances
   */
  static createBulkBooks(booksData) {
    return booksData.map((data, index) => {
      try {
        return this.createBook(
          data.id,
          data.title,
          data.author,
          data.isbn,
          data.year,
          data.publisher,
          data.pages,
          data.genre
        );
      } catch (error) {
        console.error(`Error creating book at index ${index}:`, error.message);
        return null;
      }
    }).filter(book => book !== null);
  }

  /**
   * Validates book data before creation
   * @param {Object} data - Book data to validate
   * @returns {Object} - Validation result with isValid and errors
   */
  static validateBookData(data) {
    const errors = [];
    
    if (!data.id) errors.push('Book ID is required');
    if (!data.title) errors.push('Book title is required');
    if (!data.author) errors.push('Book author is required');
    if (!data.isbn) errors.push('Book ISBN is required');
    if (!data.year) errors.push('Publication year is required');
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
