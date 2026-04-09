import { Customer } from '../models';

export const getCustomerFullName = (customer: Customer): string => {
  if (customer.name) return customer.name; // Legacy support
  const parts = [customer.firstName, customer.lastName, customer.secondLastName].filter(Boolean);
  return parts.join(' ');
};

export const getCustomerPhone = (customer: Customer): string => {
  if (customer.phoneNumber && customer.phoneCountryCode) {
    return `${customer.phoneCountryCode} ${customer.phoneNumber}`;
  }
  return customer.name ? '' : 'N/A'; // Legacy support - old customers don't have phone in new format
};
