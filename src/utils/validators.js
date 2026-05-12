// src/utils/validators.js
export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function validatePhone(phone) {
  const re = /^[6-9]\d{9}$/;
  return re.test(phone.replace(/\s/g, ''));
}

export function validateName(name) {
  return name && name.trim().length >= 2;
}

export function validateAge(age) {
  const n = parseInt(age);
  return !isNaN(n) && n >= 17 && n <= 50;
}

export function validatePassword(password) {
  return password && password.length >= 6;
}

export function validateEnrollForm(data) {
  const errors = {};
  if (!validateName(data.firstName)) errors.firstName = 'First name must be at least 2 characters';
  if (!validateName(data.lastName)) errors.lastName = 'Last name must be at least 2 characters';
  if (!validateAge(data.age)) errors.age = 'Age must be between 17 and 50';
  if (!validatePhone(data.mobile)) errors.mobile = 'Enter a valid 10-digit mobile number';
  if (!validateEmail(data.email)) errors.email = 'Enter a valid email address';
  if (!data.degree) errors.degree = 'Please select your degree';
  if (!data.college || data.college.trim().length < 3) errors.college = 'College name must be at least 3 characters';
  if (!data.passoutYear) errors.passoutYear = 'Please select your passout year';
  return errors;
}

export function validateLoginForm(data) {
  const errors = {};
  if (!validateEmail(data.email)) errors.email = 'Enter a valid email address';
  if (!validatePassword(data.password)) errors.password = 'Password must be at least 6 characters';
  return errors;
}
