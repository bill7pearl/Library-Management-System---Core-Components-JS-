/**
 * Observable Class
 * Manages observers and dispatches events to them
 */

export class Observable {
  constructor() {
    this.observers = [];
  }

  /**
   * Subscribe an observer to events
   * @param {Observer} observer - Observer instance to subscribe
   */
  subscribe(observer) {
    if (!observer || typeof observer.update !== 'function') {
      throw new Error('Invalid observer: must have update method');
    }
    
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  /**
   * Unsubscribe an observer
   * @param {Observer} observer - Observer to unsubscribe
   */
  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }

  /**
   * Notify all observers of an event
   * @param {string} eventType - Type of event
   * @param {Object} eventData - Data associated with event
   */
  notify(eventType, eventData) {
    this.observers.forEach(observer => {
      try {
        observer.update(eventType, eventData);
      } catch (error) {
        console.error(`Error notifying observer ${observer.getName()}:`, error);
      }
    });
  }

  /**
   * Get list of all observers
   * @returns {Array<Observer>} - Array of subscribed observers
   */
  getObservers() {
    return [...this.observers];
  }

  /**
   * Get observer count
   * @returns {number} - Number of observers
   */
  getObserverCount() {
    return this.observers.length;
  }

  /**
   * Remove all observers
   */
  clearObservers() {
    this.observers = [];
  }
}
