/**
 * OBSERVER PATTERN - Concrete Observers
 * Different observers handling different types of library events
 */

import { Observer } from './Observer.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger();

/**
 * Notification Observer - Sends notifications for library events
 */
export class NotificationObserver extends Observer {
  update(eventType, eventData) {
    switch (eventType) {
      case 'BOOK_CHECKED_OUT':
        this.notifyCheckout(eventData);
        break;
      case 'BOOK_RETURNED':
        this.notifyReturn(eventData);
        break;
      case 'OVERDUE_NOTICE':
        this.notifyOverdue(eventData);
        break;
      case 'MEMBER_SUSPENDED':
        this.notifySuspension(eventData);
        break;
      default:
        logger.debug(`Unknown event for NotificationObserver: ${eventType}`);
    }
  }

  notifyCheckout(data) {
    logger.info(`📬 CHECKOUT NOTIFICATION: Member ${data.memberId} checked out "${data.bookTitle}"`);
    logger.info(`   Due Date: ${data.dueDate}`);
  }

  notifyReturn(data) {
    logger.info(`📬 RETURN NOTIFICATION: Member ${data.memberId} returned "${data.bookTitle}"`);
    if (data.daysOverdue > 0) {
      logger.warn(`   Returned ${data.daysOverdue} days late. Fine: $${data.fine}`);
    }
  }

  notifyOverdue(data) {
    logger.warn(`📬 OVERDUE NOTICE: Member ${data.memberId} - Book "${data.bookTitle}" is ${data.daysOverdue} days overdue`);
    logger.warn(`   Accumulated fine: $${data.fine}`);
  }

  notifySuspension(data) {
    logger.warn(`📬 SUSPENSION NOTICE: Member ${data.memberId} (${data.memberName}) has been suspended`);
    logger.warn(`   Reason: ${data.reason}`);
  }

  getName() {
    return 'NotificationObserver';
  }
}

/**
 * Audit Log Observer - Logs all library events for auditing
 */
export class AuditLogObserver extends Observer {
  constructor() {
    super();
    this.auditLog = [];
  }

  update(eventType, eventData) {
    const auditEntry = {
      timestamp: new Date().toISOString(),
      eventType,
      data: eventData,
    };
    this.auditLog.push(auditEntry);
    logger.debug(`🔍 AUDIT LOG: ${eventType}`, eventData);
  }

  getAuditLog() {
    return this.auditLog;
  }

  clearAuditLog() {
    this.auditLog = [];
  }

  getEventCount(eventType = null) {
    if (eventType) {
      return this.auditLog.filter(entry => entry.eventType === eventType).length;
    }
    return this.auditLog.length;
  }

  getName() {
    return 'AuditLogObserver';
  }
}

/**
 * Availability Observer - Tracks book availability changes
 */
export class AvailabilityObserver extends Observer {
  constructor() {
    super();
    this.unavailableBooks = new Map();
  }

  update(eventType, eventData) {
    switch (eventType) {
      case 'BOOK_CHECKED_OUT':
        this.trackCheckout(eventData);
        break;
      case 'BOOK_RETURNED':
        this.trackReturn(eventData);
        break;
      default:
        break;
    }
  }

  trackCheckout(data) {
    if (!this.unavailableBooks.has(data.bookId)) {
      this.unavailableBooks.set(data.bookId, []);
    }
    this.unavailableBooks.get(data.bookId).push({
      checkedOutBy: data.memberId,
      dueDate: data.dueDate,
      borrowedAt: new Date().toISOString(),
    });
    logger.info(`📚 AVAILABILITY UPDATE: "${data.bookTitle}" is now checked out`);
  }

  trackReturn(data) {
    if (this.unavailableBooks.has(data.bookId)) {
      const checkouts = this.unavailableBooks.get(data.bookId);
      checkouts.pop(); // Remove most recent checkout
      if (checkouts.length === 0) {
        this.unavailableBooks.delete(data.bookId);
      }
    }
    logger.info(`📚 AVAILABILITY UPDATE: "${data.bookTitle}" is now available`);
  }

  isBookAvailable(bookId) {
    return !this.unavailableBooks.has(bookId);
  }

  getUnavailableBooks() {
    return Array.from(this.unavailableBooks.keys());
  }

  getUnavailableBooksCount() {
    return this.unavailableBooks.size;
  }

  getName() {
    return 'AvailabilityObserver';
  }
}

/**
 * Statistics Observer - Collects statistics on library activities
 */
export class StatisticsObserver extends Observer {
  constructor() {
    super();
    this.stats = {
      totalCheckouts: 0,
      totalReturns: 0,
      totalFinesCollected: 0,
      overdueCount: 0,
      membersSuspended: 0,
      eventHistory: [],
    };
  }

  update(eventType, eventData) {
    this.stats.eventHistory.push({
      type: eventType,
      timestamp: new Date().toISOString(),
    });

    switch (eventType) {
      case 'BOOK_CHECKED_OUT':
        this.stats.totalCheckouts++;
        break;
      case 'BOOK_RETURNED':
        this.stats.totalReturns++;
        if (eventData.fine) {
          this.stats.totalFinesCollected += eventData.fine;
        }
        break;
      case 'OVERDUE_NOTICE':
        this.stats.overdueCount++;
        break;
      case 'MEMBER_SUSPENDED':
        this.stats.membersSuspended++;
        break;
      default:
        break;
    }
  }

  getStatistics() {
    return { ...this.stats };
  }

  resetStatistics() {
    this.stats = {
      totalCheckouts: 0,
      totalReturns: 0,
      totalFinesCollected: 0,
      overdueCount: 0,
      membersSuspended: 0,
      eventHistory: [],
    };
  }

  getName() {
    return 'StatisticsObserver';
  }
}
