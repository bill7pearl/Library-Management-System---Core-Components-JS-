/**
 * OBSERVER PATTERN - Base Observer Interface
 * Defines the interface for observers that react to library events
 */

export class Observer {
  /**
   * Update method called when an event occurs
   * @param {string} eventType - Type of event
   * @param {Object} eventData - Data associated with the event
   */
  update(eventType, eventData) {
    throw new Error('update() method must be implemented by subclass');
  }

  /**
   * Get observer name/type for logging
   * @returns {string} - Observer identifier
   */
  getName() {
    throw new Error('getName() method must be implemented by subclass');
  }
}
