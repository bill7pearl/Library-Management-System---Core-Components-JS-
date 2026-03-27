# Library Management System - Core Components

A modular, production-ready Library Management System built with JavaScript ES modules, demonstrating advanced design patterns and SOLID principles.

## 🎯 Overview

This system showcases a professional implementation of:
- **Design Patterns**: Factory, Strategy, and Observer
- **SOLID Principles**: Dependency Injection, Single Responsibility
- **Modular Architecture**: Clearly separated concerns
- **ES Modules**: Modern JavaScript module system
- **Interface-like Abstractions**: Using classes to define contracts

## 📁 Project Structure

```
src/
├── core/                          # Core entities
│   ├── Book.js                   # Book entity with validation
│   ├── Member.js                 # Member entity with state management
│   └── Loan.js                   # Loan/checkout transaction entity
│
├── factories/                     # FACTORY PATTERN
│   ├── BookFactory.js            # Creates and validates books
│   └── MemberFactory.js          # Creates various member types
│
├── strategies/                    # STRATEGY PATTERN
│   ├── CheckoutStrategy.js       # Abstract strategy interface
│   └── CheckoutStrategies.js     # Concrete strategy implementations
│       ├── StudentCheckoutStrategy
│       ├── StandardCheckoutStrategy
│       ├── PremiumMemberCheckoutStrategy
│       └── SeniorCheckoutStrategy
│
├── observers/                     # OBSERVER PATTERN
│   ├── Observer.js               # Abstract observer interface
│   ├── Observable.js             # Event dispatcher
│   └── Observers.js              # Concrete observer implementations
│       ├── NotificationObserver
│       ├── AuditLogObserver
│       ├── AvailabilityObserver
│       └── StatisticsObserver
│
├── services/                      # BUSINESS LOGIC (DI)
│   ├── Container.js              # Dependency Injection Container
│   ├── LibraryService.js         # Main library service
│   ├── CheckoutService.js        # Checkout operations
│   └── ReportService.js          # Report generation
│
├── utils/                         # UTILITY & HELPERS
│   ├── constants.js              # Application constants
│   ├── validators.js             # Input validation
│   ├── dateUtils.js              # Date manipulation
│   └── logger.js                 # Logging utility
│
├── tests/                         # TEST SUITE
│   └── example.test.js           # Example tests
│
└── index.js                       # Application entry point
```

## 🏗️ Design Patterns Implementation

### 1. **Factory Pattern** 📦
Used in: `src/factories/`

Creates objects with validated initialization and encapsulates creation logic.

```javascript
// BookFactory.js
const book = BookFactory.createBook(
  'B001',
  'Clean Code',
  'Robert C. Martin',
  '978-0132350884',
  2008,
  'Prentice Hall',
  464,
  'Technical'
);

// MemberFactory.js
const student = MemberFactory.createStudentMember(
  'M001',
  'Alice Johnson',
  'alice@student.edu'
);
```

**Benefits:**
- Centralized validation
- Easier bulkoperations
- Reduced duplication
- Better error handling

### 2. **Strategy Pattern** 🎯
Used in: `src/strategies/`

Different checkout behaviors based on member type:
- **Student**: Max 3 books, 14-day loan
- **Standard**: Max 5 books, 21-day loan
- **Premium**: Max 10 books, 30-day loan
- **Senior**: Max 7 books, 28-day loan

```javascript
// Automatically selects strategy based on member type
const strategy = getCheckoutStrategy(member);
const duration = strategy.calculateLoanDuration(member, book);
const allowed = strategy.isCheckoutAllowed(member, book);
```

**Benefits:**
- Easy to add new member types
- No conditional logic in main code
- Each strategy encapsulated
- Runtime behavior selection

### 3. **Observer Pattern** 👁️
Used in: `src/observers/`

Event-driven architecture with multiple observers:
- **NotificationObserver**: Sends checkout/return notifications
- **AuditLogObserver**: Records all events for compliance
- **AvailabilityObserver**: Tracks book availability
- **StatisticsObserver**: Collects usage statistics

```javascript
// Events automatically broadcast to all observers
observable.notify('BOOK_CHECKED_OUT', {
  memberId, bookId, bookTitle, dueDate
});

// Multiple observers react independently
// - Notification sent
// - Audit log updated
// - Availability tracked
// - Statistics collected
```

**Benefits:**
- Loose coupling
- Easy to add observers
- Multiple reactions to single event
- Separation of concerns

## 🔧 Dependency Injection

**Container Pattern**: `src/services/Container.js`

All dependencies are created, configured, and injected through a central container:

```javascript
const container = new Container();
const library = container.getLibraryService();
const reportService = container.getReportService();
```

**Benefits:**
- Easy testing (mock dependencies)
- Clear dependency graph
- Centralized configuration
- Flexible service composition

## 📋 Core Components

### Entities

#### Book
- Properties: id, title, author, isbn, year, publisher, pages, genre, status
- Methods: `getInfo()`, `setStatus()`, `isAvailable()`, `markCheckOut()`, `markReturn()`

#### Member
- Properties: id, name, email, memberType, isActive, borrowedBooks, penalties
- Methods: `addBorrowedBook()`, `removeBorrowedBook()`, `addPenalty()`, `canBorrow()`
- Member Types: STUDENT, STANDARD, PREMIUM, SENIOR

#### Loan
- Properties: id, memberId, bookId, issuedDate, dueDate, returnedDate, status
- Methods: `returnBook()`, `isOverdue()`, `getDaysRemaining()`, `extend()`
- Loan Status: ACTIVE, RETURNED, OVERDUE

### Services

#### LibraryService
Main orchestrator for library operations:
- Book management (add, search, get)
- Member management (add, activate, suspend)
- Checkout operations (checkout, return, extend)
- Reporting and statistics

#### CheckoutService
Handles checkout/return logic:
- Validates checkout eligibility
- Applies strategy-based rules
- Manages loans
- Calculates fines

#### ReportService
Generates various reports:
- Inventory report
- Member activity report
- Overdue report
- Checkout statistics

## 🚀 Usage Examples

### Initialize System
```javascript
import { Container } from './services/Container.js';

const container = new Container();
const library = container.getLibraryService();
const reportService = container.getReportService();
```

### Add Books
```javascript
import { BookFactory } from './factories/BookFactory.js';

const book = BookFactory.createBook(
  'B001', 'Clean Code', 'Robert C. Martin',
  '978-0132350884', 2008, 'Prentice Hall', 464, 'Technical'
);
library.addBook(book);
```

### Register Members
```javascript
import { MemberFactory } from './factories/MemberFactory.js';

const member = MemberFactory.createStudentMember(
  'M001', 'Alice Johnson', 'alice@student.edu'
);
library.addMember(member);
```

### Checkout Book
```javascript
// Automatically applies member type strategy
const loan = library.checkoutBook('M001', 'B001');
console.log(`Borrowed until: ${loan.dueDate}`);
```

### Return Book
```javascript
const returnInfo = library.returnBook('M001', 'B001');
if (returnInfo.daysOverdue > 0) {
  console.log(`Fine: $${returnInfo.fine}`);
}
```

### Generate Reports
```javascript
const inventoryReport = reportService.generateInventoryReport();
reportService.printReport(inventoryReport);
```

## 🧪 Testing

Run the demonstration:
```bash
npm start
```

Watch mode (automatic restart on changes):
```bash
npm run dev
```

## 📊 Key Features

### ✅ Multi-tier Member System
Different checkout limits and loan durations based on membership:
- Students: Limited borrowing for academic needs
- Standard: Regular member benefits
- Premium: Extended privileges
- Senior: Extended loan periods

### ✅ Comprehensive Logging
- Timestamped log levels
- Event tracking
- Audit trails

### ✅ Fine & Penalty System
- Automatic fine calculation ($1.50/day overdue)
- Penalty tracking per member
- Member suspension on unpaid penalties

### ✅ Event-Driven Architecture
- Real-time notifications
- Audit logging
- Availability tracking
- Statistics collection

### ✅ Flexible Search
- By title
- By author
- By availability status

## 🎓 Learning Outcomes

This system demonstrates:

1. **Factory Pattern**: Encapsulating object creation
2. **Strategy Pattern**: Selecting algorithms at runtime
3. **Observer Pattern**: Event-driven architecture
4. **Dependency Injection**: Loose coupling
5. **SOLID Principles**: Single Responsibility, Open/Closed, Liskov, Interface Segregation
6. **ES Modules**: Modern module system
7. **Data Validation**: Input validation at entity level
8. **Error Handling**: Graceful error management
9. **Reporting**: Data analysis and reporting
10. **Scalability**: Extensible architecture

## 🔌 Extending the System

### Adding a New Member Type
```javascript
// Update constants.js
CHECK_OUT_LIMITS[MemberType.CORPORATE] = 15;
LOAN_DURATIONS[MemberType.CORPORATE] = 45;

// Create strategy
class CorporateCheckoutStrategy extends CheckoutStrategy { ... }

// Update getCheckoutStrategy()
```

### Adding a New Observer
```javascript
class EmailNotificationObserver extends Observer {
  update(eventType, eventData) {
    if (eventType === 'BOOK_CHECKED_OUT') {
      sendEmail(eventData.memberEmail, ...);
    }
  }
}

// Subscribe in Container
observable.subscribe(new EmailNotificationObserver());
```

### Adding New Reports
```javascript
generateCustomReport() {
  // Access data from libraryService and checkoutService
  return { /* report data */ };
}
```

## 📦 Dependencies

- Node.js >= 18.0.0
- No external dependencies (pure JavaScript)

## 📖 Best Practices Demonstrated

- ✅ Single Responsibility Principle
- ✅ Open/Closed Principle
- ✅ Liskov Substitution Principle
- ✅ Interface Segregation Principle
- ✅ Dependency Inversion Principle
- ✅ DRY (Don't Repeat Yourself)
- ✅ KISS (Keep It Simple, Stupid)
- ✅ Separation of Concerns
- ✅ Composition over Inheritance
- ✅ Explicit Error Handling

## 🚀 Future Enhancements

- [ ] Database integration (MongoDB, PostgreSQL)
- [ ] REST API endpoint
- [ ] Web UI
- [ ] Advanced search filters
- [ ] Reservation system
- [ ] Recommendation engine
- [ ] Multi-library support
- [ ] Fine payment processing
- [ ] Member notification system
- [ ] E-book support

## 📝 License

MIT

---

**Happy Learning!** 🎓
