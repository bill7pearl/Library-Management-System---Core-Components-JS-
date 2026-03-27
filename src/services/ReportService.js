/**
 * Report Service
 * Generates various reports for library management
 */

export class ReportService {
  /**
   * Constructor with injected dependencies
   * @param {LibraryService} libraryService - Main library service
   * @param {CheckoutService} checkoutService - Checkout service
   * @param {Logger} logger - Logger instance
   */
  constructor(libraryService, checkoutService, logger) {
    this.libraryService = libraryService;
    this.checkoutService = checkoutService;
    this.logger = logger;
  }

  /**
   * Generate library inventory report
   * @returns {Object} - Inventory data
   */
  generateInventoryReport() {
    const stats = this.libraryService.getLibraryStatistics();
    
    return {
      reportType: 'Inventory Report',
      generatedAt: new Date().toISOString(),
      summary: {
        totalBooks: stats.totalBooks,
        availableBooks: stats.availableBooks,
        checkedOutBooks: stats.totalBooks - stats.availableBooks,
        utilizationRate: `${((1 - stats.availableBooks / stats.totalBooks) * 100).toFixed(2)}%`,
      },
      details: {
        booksByStatus: this.getBooksByStatus(),
      },
    };
  }

  /**
   * Generate member activity report
   * @returns {Object} - Member activity data
   */
  generateMemberActivityReport() {
    const members = this.libraryService.getActiveMembers();
    const memberStats = members.map(member => ({
      id: member.id,
      name: member.name,
      type: member.memberType,
      borrowedBooks: member.getBorrowedBooksCount(),
      penalties: member.penalties,
      joinDate: member.joinDate,
    }));

    return {
      reportType: 'Member Activity Report',
      generatedAt: new Date().toISOString(),
      summary: {
        totalActiveMembers: members.length,
        membersBorrowing: members.filter(m => m.borrowedBooks.length > 0).length,
        averageBooksPerMember: (members.reduce((sum, m) => sum + m.borrowedBooks.length, 0) / members.length).toFixed(2),
        totalPenalties: members.reduce((sum, m) => sum + m.penalties, 0).toFixed(2),
      },
      members: memberStats,
    };
  }

  /**
   * Generate overdue report
   * @returns {Object} - Overdue information
   */
  generateOverdueReport() {
    const overdueLoans = this.checkoutService.getOverdueLoans();

    const overdueDetails = overdueLoans.map(loan => {
      const member = this.libraryService.getMember(loan.memberId);
      const book = this.libraryService.getBook(loan.bookId);
      
      return {
        loanId: loan.id,
        memberId: member?.id,
        memberName: member?.name,
        bookId: book?.id,
        bookTitle: book?.title,
        daysOverdue: loan.getDaysOverdue(),
        fine: loan.getDaysOverdue() * 1.5,
        dueDate: loan.dueDate,
      };
    });

    return {
      reportType: 'Overdue Report',
      generatedAt: new Date().toISOString(),
      summary: {
        totalOverdueLoans: overdueLoans.length,
        totalFines: overdueDetails.reduce((sum, item) => sum + item.fine, 0).toFixed(2),
      },
      details: overdueDetails,
    };
  }

  /**
   * Generate checkout statistics report
   * @returns {Object} - Checkout statistics
   */
  generateCheckoutStatisticsReport() {
    const allLoans = this.checkoutService.loanStore;
    const activeLoans = this.checkoutService.getActiveLoans();
    const overdueLoans = this.checkoutService.getOverdueLoans();

    const memberCheckoutCounts = new Map();
    activeLoans.forEach(loan => {
      const count = memberCheckoutCounts.get(loan.memberId) || 0;
      memberCheckoutCounts.set(loan.memberId, count + 1);
    });

    const topBorrowers = Array.from(memberCheckoutCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([memberId, count]) => ({
        memberId,
        memberName: this.libraryService.getMember(memberId)?.name,
        checkoutCount: count,
      }));

    return {
      reportType: 'Checkout Statistics',
      generatedAt: new Date().toISOString(),
      summary: {
        totalLoans: allLoans.length,
        activeLoans: activeLoans.length,
        overdueLoans: overdueLoans.length,
        returnedLoans: allLoans.length - activeLoans.length,
      },
      topBorrowers,
    };
  }

  /**
   * Get books by status
   * @private
   * @returns {Object} - Books grouped by status
   */
  getBooksByStatus() {
    const books = Array.from(this.libraryService.books.values());
    const statusMap = new Map();

    books.forEach(book => {
      const status = book.status;
      statusMap.set(status, (statusMap.get(status) || 0) + 1);
    });

    const result = {};
    statusMap.forEach((count, status) => {
      result[status] = count;
    });

    return result;
  }

  /**
   * Generate comprehensive library report
   * @returns {Object} - Full library report
   */
  generateComprehensiveReport() {
    return {
      inventory: this.generateInventoryReport(),
      memberActivity: this.generateMemberActivityReport(),
      overdue: this.generateOverdueReport(),
      checkoutStats: this.generateCheckoutStatisticsReport(),
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Print report to console
   * @param {Object} report - Report object
   */
  printReport(report) {
    console.log('\n' + '='.repeat(60));
    console.log(`📊 ${report.reportType}`);
    console.log('='.repeat(60));
    console.log(JSON.stringify(report, null, 2));
    console.log('='.repeat(60) + '\n');
  }
}
