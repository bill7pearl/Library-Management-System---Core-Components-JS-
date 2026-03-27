# Architecture Documentation

## System Overview

The Library Management System follows a layered architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────────┐
│                         Application Layer                        │
│                      (index.js - Entry Point)                    │
└────────────────────┬────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────────┐
│                      Service Layer                               │
│      (LibraryService, CheckoutService, ReportService)           │
│                  [Dependency Injection]                          │
└────────────────────┬────────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼──────┐ ┌──▼──────┐ ┌───▼────────┐
│  Strategies  │ │Observers│ │Factories   │
│  (Runtime    │ │(Events) │ │(Creation)  │
│   Behavior)  │ │         │ │            │
└──────────────┘ └─────────┘ └────────────┘
        │            │            │
        └────────────┼────────────┘
                     │
        ┌────────────▼────────────┐
        │    Domain Layer         │
        │  (Core Entities)        │
        │  • Book                 │
        │  • Member               │
        │  • Loan                 │
        └────────────┬────────────┘
                     │
        ┌────────────▼────────────┐
        │   Utility Layer         │
        │  • Validators           │
        │  • Date Utils           │
        │  • Logger               │
        │  • Constants            │
        └────────────────────────┘
```

## Architectural Patterns

### 1. **Layered Architecture**
- **Presentation/Application**: Entry point and orchestration
- **Service**: Business logic and workflows
- **Domain**: Core entities and rules
- **Infrastructure**: Utilities and helpers

### 2. **Dependency Injection Container Pattern**
Central container that:
- Instantiates all dependencies
- Manages service lifecycles
- Injects dependencies into services
- Enables testability

```
Container
├── Logger
├── Observable
├── Observers (x4)
├── Factories
├── Stores
└── Services
```

### 3. **Strategy Pattern for Checkout Rules**
Encapsulates member-specific checkout algorithms:
```
CheckoutStrategy (Interface)
├── StudentCheckoutStrategy
├── StandardCheckoutStrategy
├── PremiumMemberCheckoutStrategy
└── SeniorCheckoutStrategy
```

Each strategy defines:
- Maximum concurrent checkouts
- Loan duration
- Checkout eligibility

### 4. **Observer Pattern for Events**
Event-driven notifications:
```
Observable (Event Bus)
└── Observers
    ├── NotificationObserver (Actions: notification)
    ├── AuditLogObserver (Actions: logging)
    ├── AvailabilityObserver (Actions: tracking)
    └── StatisticsObserver (Actions: metrics)
```

Events:
- `BOOK_CHECKED_OUT`
- `BOOK_RETURNED`
- `OVERDUE_NOTICE`
- `MEMBER_SUSPENDED`

### 5. **Factory Pattern for Object Creation**
Encapsulates object instantiation:
```
BookFactory
├── createBook()
├── createBulkBooks()
└── validateBookData()

MemberFactory
├── createMember()
├── createStudentMember()
├── createPremiumMember()
├── createSeniorMember()
├── createBulkMembers()
└── validateMemberData()
```

## Data Flow

### Checkout Flow
```
LibraryService.checkoutBook(memberId, bookId)
    ↓
CheckoutService.checkout(member, book)
    ↓
getCheckoutStrategy(member) [Strategy Pattern]
    ↓
strategy.isCheckoutAllowed(member, book)
    ↓
Create Loan → Update Member → Update Book
    ↓
observable.notify('BOOK_CHECKED_OUT', data) [Observer Pattern]
    ↓
All Observers.update(eventType, data)
    ├─ NotificationObserver → sendNotification()
    ├─ AuditLogObserver → logEvent()
    ├─ AvailabilityObserver → trackBook()
    └─ StatisticsObserver → recordMetric()
```

### Return Flow
```
LibraryService.returnBook(memberId, bookId)
    ↓
CheckoutService.returnBook(member, book)
    ↓
Find Active Loan → Calculate Fine
    ↓
Update Loan Status → Update Member → Update Book
    ↓
observable.notify('BOOK_RETURNED', data)
    ↓
If Overdue: observable.notify('OVERDUE_NOTICE', data)
```

## Design Principles Applied

### SOLID Principles

**S - Single Responsibility Principle**
- Each class has one reason to change
- BookFactory only creates books
- NotificationObserver only sends notifications

**O - Open/Closed Principle**
- Open for extension (add new strategies/observers)
- Closed for modification (no existing code changes)
- New member types via new CheckoutStrategy

**L - Liskov Substitution Principle**
- All strategies are interchangeable
- All observers follow the same interface
- All factories have consistent methods

**I - Interface Segregation Principle**
- Observer interface is minimal
- Strategy interface is specific
- Services only expose needed methods

**D - Dependency Inversion Principle**
- Depend on abstractions (strategies, observers)
- Services depend on interfaces, not concrete classes
- Dependency injection via container

## State Management

### Member State
```
Member
├── Persistence
│   ├── id, name, email, memberType
│   ├── joinDate, isActive
│   └── borrowedBooks[], penalties
└── Behavior
    ├── addBorrowedBook(bookId)
    ├── removeBorrowedBook(bookId)
    ├── addPenalty(amount)
    ├── suspend() / activate()
    └── canBorrow()
```

### Book State
```
Book
├── Persistence
│   ├── id, title, author, isbn
│   ├── year, publisher, pages, genre
│   └── status, createdAt
└── Behavior
    ├── markCheckOut()
    ├── markReturn()
    ├── isAvailable()
    └── setStatus(status)
```

### Loan State
```
Loan
├── Persistence
│   ├── id, memberId, bookId
│   ├── issuedDate, dueDate, returnedDate
│   └── status
└── Behavior
    ├── returnBook(date)
    ├── isOverdue(date)
    ├── getDaysRemaining()
    ├── extend(days)
    └── getDaysOverdue()
```

## Error Handling Strategy

```
Error Hierarchy
├── Validation Error
│   ├── Invalid ISBN
│   ├── Invalid Email
│   └── Invalid Member Type
├── Business Logic Error
│   ├── Book not available
│   ├── Checkout limit exceeded
│   └── Member cannot borrow
└── State Error
    ├── Member not found
    ├── Book not found
    └── Loan not found
```

## Scalability Considerations

### Current In-Memory Storage
- Maps for Books: `Map<bookId, Book>`
- Maps for Members: `Map<memberId, Member>`
- Array for Loans: `Loan[]`

### Database Integration Points
Replace Map/Array with:
- MongoDB collections
- PostgreSQL tables
- DynamoDB tables

### Service Distribution
Current single-instance can become:
- Microservices per domain
- API Gateway pattern
- Message Queue for events

### Observer Optimization
Current in-process notifications could become:
- Message Queue (RabbitMQ, Kafka)
- Web Sockets for real-time
- Event Stream architecture

## Testing Strategy

### Unit Tests
- Entity validation
- Factory creation
- Strategy calculations
- Service methods

### Integration Tests
- Checkout workflow
- Observer notifications
- Dependency injection
- Error handling

### Test Doubles
```javascript
// Mock Member for testing
class MockMember {
  canBorrow() { return true; }
  addBorrowedBook() {}
}

// Mock Observable for testing
class MockObservable {
  notify() {}
}
```

## Security Considerations

### Current Validations
- Email format validation
- ISBN format validation
- Input non-empty checks
- Year range validation
- Page count validation

### Enhanced Security
- SQL injection prevention (for DB integration)
- Input sanitization
- Authentication/Authorization
- Rate limiting
- Data encryption

## Performance Optimizations

### Current Inefficiencies
- Linear search for books/members
- No caching
- Observer notifications are synchronous

### Optimization Points
- Indexing for searches
- Caching frequently accessed data
- Async event handling
- Batch operations
- Query pagination

## Configuration Management

### Constants
Located in `src/utils/constants.js`:
- Member types and limits
- Loan durations
- Late fee rates
- Book statuses
- Loan statuses

### Runtime Configuration
Can be extended for:
- Environment variables
- Configuration files
- Development vs. Production settings
