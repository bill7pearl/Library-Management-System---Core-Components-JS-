/**
 * FACTORY PATTERN
 * MemberFactory creates Member instances
 * Encapsulates member creation logic
 */

import { Member } from '../core/Member.js';
import { MemberType } from '../utils/constants.js';

export class MemberFactory {
  /**
   * Creates a member instance
   * @param {string} id - Unique member identifier
   * @param {string} name - Member name
   * @param {string} email - Member email
   * @param {string} memberType - Type of membership
   * @param {string} phoneNumber - Contact phone number
   * @returns {Member} - New Member instance
   */
  static createMember(id, name, email, memberType = MemberType.STANDARD, phoneNumber = '') {
    try {
      return new Member(id, name, email, memberType, phoneNumber);
    } catch (error) {
      throw new Error(`Failed to create member: ${error.message}`);
    }
  }

  /**
   * Creates a student member with predefined settings
   * @param {string} id - Unique identifier
   * @param {string} name - Student name
   * @param {string} email - Student email
   * @param {string} phoneNumber - Contact number
   * @returns {Member} - Student Member instance
   */
  static createStudentMember(id, name, email, phoneNumber = '') {
    return this.createMember(id, name, email, MemberType.STUDENT, phoneNumber);
  }

  /**
   * Creates a premium member
   * @param {string} id - Unique identifier
   * @param {string} name - Member name
   * @param {string} email - Member email
   * @param {string} phoneNumber - Contact number
   * @returns {Member} - Premium Member instance
   */
  static createPremiumMember(id, name, email, phoneNumber = '') {
    return this.createMember(id, name, email, MemberType.PREMIUM, phoneNumber);
  }

  /**
   * Creates a senior member
   * @param {string} id - Unique identifier
   * @param {string} name - Member name
   * @param {string} email - Member email
   * @param {string} phoneNumber - Contact number
   * @returns {Member} - Senior Member instance
   */
  static createSeniorMember(id, name, email, phoneNumber = '') {
    return this.createMember(id, name, email, MemberType.SENIOR, phoneNumber);
  }

  /**
   * Creates multiple members from data
   * @param {Array} membersData - Array of member data
   * @returns {Array<Member>} - Array of Member instances
   */
  static createBulkMembers(membersData) {
    return membersData.map((data, index) => {
      try {
        return this.createMember(
          data.id,
          data.name,
          data.email,
          data.memberType || MemberType.STANDARD,
          data.phoneNumber || ''
        );
      } catch (error) {
        console.error(`Error creating member at index ${index}:`, error.message);
        return null;
      }
    }).filter(member => member !== null);
  }

  /**
   * Validates member data
   * @param {Object} data - Member data to validate
   * @returns {Object} - Validation result
   */
  static validateMemberData(data) {
    const errors = [];
    
    if (!data.id) errors.push('Member ID is required');
    if (!data.name) errors.push('Member name is required');
    if (!data.email) errors.push('Member email is required');
    if (data.memberType && !Object.values(MemberType).includes(data.memberType)) {
      errors.push('Invalid member type');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
