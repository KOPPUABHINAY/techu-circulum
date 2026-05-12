// src/utils/dateHelpers.js
import { format, formatDistance, isValid } from 'date-fns';

export function formatDate(date) {
  if (!date || !isValid(new Date(date))) return 'N/A';
  return format(new Date(date), 'dd MMM yyyy');
}

export function formatDateTime(date) {
  if (!date || !isValid(new Date(date))) return 'N/A';
  return format(new Date(date), 'dd MMM yyyy, hh:mm a');
}

export function formatRelative(date) {
  if (!date || !isValid(new Date(date))) return 'N/A';
  return formatDistance(new Date(date), new Date(), { addSuffix: true });
}

export function addMonths(date, months) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

export function getDaysUntil(date) {
  if (!date) return null;
  const diff = new Date(date) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getWeekNumber(startDate, currentDate = new Date()) {
  if (!startDate) return null;
  const diff = currentDate - new Date(startDate);
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 7)) + 1;
}
