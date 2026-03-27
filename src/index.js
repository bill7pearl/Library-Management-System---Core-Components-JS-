/**
 * Library Management System - Main Entry Point
 * Demonstrates all design patterns and features
 */

import { Container } from './services/Container.js';
import { BookFactory } from './factories/BookFactory.js';
import { MemberFactory } from './factories/MemberFactory.js';
import { LogLevel } from './utils/logger.js';

async function main() {
  console.log('\n' + '='.repeat(70));
  console.log('🏛️  LIBRARY MANAGEMENT SYSTEM - DEMONSTRATION');
  console.log('='.repeat(70) + '\n');

  // Initialize Dependency Container
  const container = new Container(LogLevel.INFO);
  const library = container.getLibraryService();
  const reportService = container.getReportService();
  const logger = container.getLogger();

  try {
    // ========== 1. CREATE AND ADD BOOKS ==========
    console.log('\n📚 STEP 1: Adding Books to Library\n');

    const booksData = [
      {
        id: 'B001',
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        isbn: '978-0-7432-7356-5',
        year: 1925,
        publisher: 'Scribner',
        pages: 180,
        genre: 'Fiction',
      },
      {
        id: 'B002',
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        isbn: '978-0-06-112008-4',
        year: 1960,
        publisher: 'Lippincott',
        pages: 281,
        genre: 'Fiction',
      },
      {
        id: 'B003',
        title: '1984',
        author: 'George Orwell',
        isbn: '978-0-4515-2493-5',
        year: 1949,
        publisher: 'Secker & Warburg',
        pages: 328,
        genre: 'Dystopian',
      },
      {
        id: 'B004',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        isbn: '978-0-1325-0894-3',
        year: 2008,
        publisher: "Prentice Hall",
        pages: 464,
        genre: 'Technical',
      },
      {
        id: 'B005',
        title: 'Design Patterns',
        author: 'Gang of Four',
        isbn: '978-0-2015-3633-0',
        year: 1994,
        publisher: 'Addison-Wesley',
        pages: 395,
        genre: 'Technical',
      },
    ];

    const books = BookFactory.createBulkBooks(booksData);
    books.forEach(book => library.addBook(book));

    logger.info(`✅ Added ${books.length} books to library`);

    // ========== 2. CREATE AND ADD MEMBERS ==========
    console.log('\n👥 STEP 2: Registering Members\n');

    const studentsData = [
      { id: 'M001', name: 'Alice Johnson', email: 'alice@student.edu', memberType: 'STUDENT' },
      { id: 'M002', name: 'Bob Smith', email: 'bob@student.edu', memberType: 'STUDENT' },
    ];

    const standardData = [
      { id: 'M003', name: 'Charlie Brown', email: 'charlie@email.com', memberType: 'STANDARD' },
    ];

    const premiumData = [
      { id: 'M004', name: 'Diana Prince', email: 'diana@premium.com', memberType: 'PREMIUM' },
    ];

    const seniorData = [
      { id: 'M005', name: 'Edward Norton', email: 'edward@senior.com', memberType: 'SENIOR' },
    ];

    const allMembers = [
      ...MemberFactory.createBulkMembers(studentsData),
      ...MemberFactory.createBulkMembers(standardData),
      ...MemberFactory.createBulkMembers(premiumData),
      ...MemberFactory.createBulkMembers(seniorData),
    ];

    allMembers.forEach(member => library.addMember(member));
    logger.info(`✅ Registered ${allMembers.length} members`);

    // ========== 3. DEMONSTRATE STRATEGY PATTERN ==========
    console.log('\n📋 STEP 3: Checkout Books (Strategy Pattern in Action)\n');

    // Student checkout (max 3 books, 14 days)
    const studentMember = library.getMember('M001');
    const book1 = library.getBook('B001');
    const loan1 = library.checkoutBook('M001', 'B001');
    logger.info(`📖 Student ${studentMember.name} checked out "${book1.title}" for ${loan1.dueDate.toDateString()}`);

    // Premium member checkout (max 10 books, 30 days)
    const premiumMember = library.getMember('M004');
    const book2 = library.getBook('B002');
    const loan2 = library.checkoutBook('M004', 'B002');
    logger.info(`📖 Premium ${premiumMember.name} checked out "${book2.title}" for ${loan2.dueDate.toDateString()}`);

    // Senior member checkout (max 7 books, 28 days)
    const seniorMember = library.getMember('M005');
    const book3 = library.getBook('B003');
    const loan3 = library.checkoutBook('M005', 'B003');
    logger.info(`📖 Senior ${seniorMember.name} checked out "${book3.title}" for ${loan3.dueDate.toDateString()}`);

    // Standard member checkout (max 5 books, 21 days)
    const standardMember = library.getMember('M003');
    const book4 = library.getBook('B004');
    const loan4 = library.checkoutBook('M003', 'B004');
    logger.info(`📖 Standard ${standardMember.name} checked out "${book4.title}" for ${loan4.dueDate.toDateString()}`);

    // ========== 4. DEMONSTRATE OBSERVER PATTERN ==========
    console.log('\n👁️  STEP 4: Observer Pattern - Event Notifications\n');

    // Try to checkout another book
    const book5 = library.getBook('B005');
    const loan5 = library.checkoutBook('M001', 'B005');
    logger.info('✅ Successfully checked out second book');

    logger.info('(Observers were notified of the checkout events)');

    // ========== 5. DEMONSTRATE LOANS MANAGEMENT ==========
    console.log('\n📝 STEP 5: Loan Management\n');

    logger.info(`Member "${studentMember.name}" is borrowing ${library.getMemberBorrowedBooks('M001').length} books`);
    logger.info(`Member "${premiumMember.name}" is borrowing ${library.getMemberBorrowedBooks('M004').length} books`);

    // Extend a loan
    const extendedLoan = library.extendLoan('M001', 'B001', 7);
    logger.info(`✅ Extended loan for "${book1.title}" to ${extendedLoan.dueDate.toDateString()}`);

    // ========== 6. SIMULATE BOOK RETURN ==========
    console.log('\n↩️  STEP 6: Returning Books\n');

    const returnInfo = library.returnBook('M003', 'B004');
    logger.info(`✅ Book returned. Days overdue: ${returnInfo.daysOverdue}, Fine: $${returnInfo.fine}`);

    // ========== 7. LIBRARY STATISTICS ==========
    console.log('\n📊 STEP 7: Library Statistics\n');

    const stats = library.getLibraryStatistics();
    logger.info('Library Statistics:');
    logger.info(`  Total Books: ${stats.totalBooks}`);
    logger.info(`  Available: ${stats.availableBooks}`);
    logger.info(`  Members: ${stats.totalMembers}`);
    logger.info(`  Active Loans: ${stats.activeLoans}`);
    logger.info(`  Overdue Loans: ${stats.overdueLoans}`);

    // ========== 8. GENERATE REPORTS ==========
    console.log('\n📈 STEP 8: Generating Reports\n');

    const inventoryReport = reportService.generateInventoryReport();
    reportService.printReport(inventoryReport);

    const memberActivityReport = reportService.generateMemberActivityReport();
    reportService.printReport(memberActivityReport);

    const checkoutStatsReport = reportService.generateCheckoutStatisticsReport();
    reportService.printReport(checkoutStatsReport);

    // ========== 9. DEMONSTRATE SEARCH FUNCTIONALITY ==========
    console.log('\n🔍 STEP 9: Search Functionality\n');

    const searchResults = library.searchBooksByTitle('the');
    logger.info(`Found ${searchResults.length} books matching "the":`);
    searchResults.forEach(book => {
      logger.info(`  • "${book.title}" by ${book.author}`);
    });

    // ========== 10. GET OBSERVER STATISTICS ==========
    console.log('\n📊 STEP 10: Observer Statistics\n');

    const observers = container.getObservers();
    const stats_observer = observers.statistics.getStatistics();
    logger.info('Statistics Observer Data:');
    logger.info(`  Total Checkouts: ${stats_observer.totalCheckouts}`);
    logger.info(`  Total Returns: ${stats_observer.totalReturns}`);
    logger.info(`  Total Events Recorded: ${stats_observer.eventHistory.length}`);

    // ========== 11. MEMBER INFORMATION DISPLAY ==========
    console.log('\n ℹ️  STEP 11: Member Information\n');

    const memberInfo = library.getMemberInfo('M001');
    logger.info(`Member Profile: ${memberInfo.name}`);
    logger.info(`  Type: ${memberInfo.memberType}`);
    logger.info(`  Books Borrowed: ${memberInfo.borrowedBooks.length}`);
    logger.info(`  Penalties: $${memberInfo.penalties}`);
    logger.info(`  Active: ${memberInfo.isActive}`);

    console.log('\n' + '='.repeat(70));
    console.log('✅ DEMONSTRATION COMPLETED SUCCESSFULLY');
    console.log('='.repeat(70) + '\n');

  } catch (error) {
    logger.error('❌ An error occurred:', error.message);
    console.error(error);
  }
}

// Run the application
main().catch(console.error);
