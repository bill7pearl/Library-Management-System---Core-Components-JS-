/**
 * Library Service
 * Main service that coordinates all library operations
 * Uses Dependency Injection for flexibility and testability
 */

export class LibraryService {
  /**
   * Constructor with dependency injection
   * @param {BookFactory} bookFactory - For creating books
   * @param {MemberFactory} memberFactory - For creating members
   * @param {CheckoutService} checkoutService - For checkout operations
   * @param {Observable} observable - For event notifications
   * @param {Logger} logger - For logging
   */
  constructor(bookFactory, memberFactory, checkoutService, observable, logger) {
    this.bookFactory = bookFactory;
    this.memberFactory = memberFactory;
    this.checkoutService = checkoutService;
    this.observable = observable;
    this.logger = logger;

    // In-memory stores
    this.books = new Map();
    this.members = new Map();
  }

  // ============ BOOK OPERATIONS ============

  /**
   * Add a book to the library
   * @param {Book} book - Book to add
   */
  addBook(book) {
    if (this.books.has(book.id)) {
      throw new Error(`Book with ID ${book.id} already exists`);
    }
    this.books.set(book.id, book);
    this.logger.info(`📖 Book added: "${book.title}" by ${book.author}`);
  }

  /**
   * Get a book by ID
   * @param {string} bookId - Book ID
   * @returns {Book} - Book object or null
   */
  getBook(bookId) {
    return this.books.get(bookId) || null;
  }

  /**
   * Search books by title
   * @param {string} searchTerm - Search term
   * @returns {Array<Book>} - Matching books
   */
  searchBooksByTitle(searchTerm) {
    const term = searchTerm.toLowerCase();
    return Array.from(this.books.values()).filter(book =>
      book.title.toLowerCase().includes(term)
    );
  }

  /**
   * Get books by author
   * @param {string} author - Author name
   * @returns {Array<Book>} - Books by author
   */
  getBooksByAuthor(author) {
    return Array.from(this.books.values()).filter(
      book => book.author.toLowerCase() === author.toLowerCase()
    );
  }

  /**
   * Get all available books
   * @returns {Array<Book>} - Available books
   */
  getAvailableBooks() {
    return Array.from(this.books.values()).filter(book => book.isAvailable());
  }

  /**
   * Get total book count
   * @returns {number} - Total books in library
   */
  getTotalBooks() {
    return this.books.size;
  }

  /**
   * Get available books count
   * @returns {number} - Count of available books
   */
  getAvailableBooksCount() {
    return this.getAvailableBooks().length;
  }

  // ============ MEMBER OPERATIONS ============

  /**
   * Add a member to the library
   * @param {Member} member - Member to add
   */
  addMember(member) {
    if (this.members.has(member.id)) {
      throw new Error(`Member with ID ${member.id} already exists`);
    }
    this.members.set(member.id, member);
    this.logger.info(`👤 Member registered: ${member.name} (${member.memberType})`);
  }

  /**
   * Get a member by ID
   * @param {string} memberId - Member ID
   * @returns {Member} - Member object or null
   */
  getMember(memberId) {
    return this.members.get(memberId) || null;
  }

  /**
   * Get all active members
   * @returns {Array<Member>} - Active members
   */
  getActiveMembers() {
    return Array.from(this.members.values()).filter(member => member.isActive);
  }

  /**
   * Get total member count
   * @returns {number} - Total members
   */
  getTotalMembers() {
    return this.members.size;
  }

  /**
   * Suspend a member
   * @param {string} memberId - Member ID
   * @param {string} reason - Suspension reason
   */
  suspendMember(memberId, reason = 'Unknown') {
    const member = this.getMember(memberId);
    if (!member) throw new Error('Member not found');

    member.suspend();
    this.observable.notify('MEMBER_SUSPENDED', {
      memberId: member.id,
      memberName: member.name,
      reason,
    });
    this.logger.warn(`🚫 Member suspended: ${member.name}`);
  }

  /**
   * Activate a suspended member
   * @param {string} memberId - Member ID
   */
  activateMember(memberId) {
    const member = this.getMember(memberId);
    if (!member) throw new Error('Member not found');

    member.activate();
    this.logger.info(`✅ Member activated: ${member.name}`);
  }

  // ============ CHECKOUT OPERATIONS ============

  /**
   * Checkout a book for a member
   * @param {string} memberId - Member ID
   * @param {string} bookId - Book ID
   * @returns {Loan} - Created loan
   */
  checkoutBook(memberId, bookId) {
    const member = this.getMember(memberId);
    const book = this.getBook(bookId);

    if (!member) throw new Error(`Member ${memberId} not found`);
    if (!book) throw new Error(`Book ${bookId} not found`);

    return this.checkoutService.checkout(member, book);
  }

  /**
   * Return a book
   * @param {string} memberId - Member ID
   * @param {string} bookId - Book ID
   * @returns {Object} - Return information
   */
  returnBook(memberId, bookId) {
    const member = this.getMember(memberId);
    const book = this.getBook(bookId);

    if (!member) throw new Error(`Member ${memberId} not found`);
    if (!book) throw new Error(`Book ${bookId} not found`);

    return this.checkoutService.returnBook(member, book);
  }

  /**
   * Extend a loan
   * @param {string} memberId - Member ID
   * @param {string} bookId - Book ID
   * @param {number} days - Days to extend
   * @returns {Loan} - Updated loan
   */
  extendLoan(memberId, bookId, days = 7) {
    const member = this.getMember(memberId);
    const book = this.getBook(bookId);

    if (!member) throw new Error(`Member ${memberId} not found`);
    if (!book) throw new Error(`Book ${bookId} not found`);

    return this.checkoutService.extendLoan(member, book, days);
  }

  // ============ REPORTING OPERATIONS ============

  /**
   * Get member borrowed books
   * @param {string} memberId - Member ID
   * @returns {Array<Object>} - Books information
   */
  getMemberBorrowedBooks(memberId) {
    const member = this.getMember(memberId);
    if (!member) return [];

    return member.borrowedBooks.map(bookId => {
      const book = this.getBook(bookId);
      return book ? book.getInfo() : null;
    }).filter(b => b !== null);
  }

  /**
   * Get library statistics
   * @returns {Object} - Library stats
   */
  getLibraryStatistics() {
    return {
      totalBooks: this.getTotalBooks(),
      availableBooks: this.getAvailableBooksCount(),
      totalMembers: this.getTotalMembers(),
      activeMembers: this.getActiveMembers().length,
      activeLoans: this.checkoutService.getActiveLoans().length,
      overdueLoans: this.checkoutService.getOverdueLoans().length,
    };
  }

  /**
   * Get member information
   * @param {string} memberId - Member ID
   * @returns {Object} - Member details with borrowed books
   */
  getMemberInfo(memberId) {
    const member = this.getMember(memberId);
    if (!member) return null;

    return {
      ...member.getInfo(),
      borrowedBooks: this.getMemberBorrowedBooks(memberId),
    };
  }

  /**
   * Get overdue report
   * @returns {Array<Object>} - Overdue loans
   */
  getOverdueReport() {
    return this.checkoutService.getOverdueLoans().map(loan => ({
      loan: loan.getInfo(),
      member: this.getMember(loan.memberId)?.getInfo(),
      book: this.getBook(loan.bookId)?.getInfo(),
    }));
  }
}
