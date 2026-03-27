/**
 * Dependency Injection Container
 * Initializes and manages all application dependencies
 */

import { BookFactory } from '../factories/BookFactory.js';
import { MemberFactory } from '../factories/MemberFactory.js';
import { CheckoutService } from './CheckoutService.js';
import { LibraryService } from './LibraryService.js';
import { ReportService } from './ReportService.js';
import { Observable } from '../observers/Observable.js';
import { NotificationObserver, AuditLogObserver, AvailabilityObserver, StatisticsObserver } from '../observers/Observers.js';
import { createLogger, LogLevel } from '../utils/logger.js';

export class Container {
  constructor(logLevel = LogLevel.INFO) {
    this.logLevel = logLevel;
    this.instances = new Map();
    this.setup();
  }

  /**
   * Setup all dependencies
   */
  setup() {
    // Create logger
    const logger = createLogger(this.logLevel);
    this.instances.set('logger', logger);

    // Create Observable
    const observable = new Observable();
    this.instances.set('observable', observable);

    // Create Observers
    const notificationObserver = new NotificationObserver();
    const auditLogObserver = new AuditLogObserver();
    const availabilityObserver = new AvailabilityObserver();
    const statisticsObserver = new StatisticsObserver();

    observable.subscribe(notificationObserver);
    observable.subscribe(auditLogObserver);
    observable.subscribe(availabilityObserver);
    observable.subscribe(statisticsObserver);

    this.instances.set('notificationObserver', notificationObserver);
    this.instances.set('auditLogObserver', auditLogObserver);
    this.instances.set('availabilityObserver', availabilityObserver);
    this.instances.set('statisticsObserver', statisticsObserver);

    // Create Factories
    const bookFactory = BookFactory;
    const memberFactory = MemberFactory;

    this.instances.set('bookFactory', bookFactory);
    this.instances.set('memberFactory', memberFactory);

    // Create data stores (arrays for simplicity, could be databases)
    const loanStore = [];
    this.instances.set('loanStore', loanStore);

    // Create Services
    const checkoutService = new CheckoutService(loanStore, observable);
    this.instances.set('checkoutService', checkoutService);

    const libraryService = new LibraryService(
      bookFactory,
      memberFactory,
      checkoutService,
      observable,
      logger
    );
    this.instances.set('libraryService', libraryService);

    const reportService = new ReportService(libraryService, checkoutService, logger);
    this.instances.set('reportService', reportService);

    logger.info('✅ Dependency Container initialized successfully');
  }

  /**
   * Get a service/dependency from the container
   * @param {string} name - Name of the dependency
   * @returns {*} - The requested dependency
   */
  get(name) {
    if (!this.instances.has(name)) {
      throw new Error(`Dependency "${name}" not found in container`);
    }
    return this.instances.get(name);
  }

  /**
   * Get the main library service
   * @returns {LibraryService} - Library service instance
   */
  getLibraryService() {
    return this.get('libraryService');
  }

  /**
   * Get the report service
   * @returns {ReportService} - Report service instance
   */
  getReportService() {
    return this.get('reportService');
  }

  /**
   * Get the logger
   * @returns {Logger} - Logger instance
   */
  getLogger() {
    return this.get('logger');
  }

  /**
   * Get all observers
   * @returns {Object} - All observer instances
   */
  getObservers() {
    return {
      notification: this.get('notificationObserver'),
      auditLog: this.get('auditLogObserver'),
      availability: this.get('availabilityObserver'),
      statistics: this.get('statisticsObserver'),
    };
  }
}
