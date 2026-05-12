// src/lib/enrollments.js
// All student enrollment CRUD operations via Supabase.

import supabase from './supabase';

/**
 * Submit a new student enrollment.
 * Maps the frontend form fields to DB column names.
 * @param {object} formData - From EnrollModal form state
 * @param {object} course   - The selected course object
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export async function submitEnrollment(formData, course) {
  try {
    const row = {
      first_name: formData.firstName.trim(),
      last_name: formData.lastName.trim(),
      age: parseInt(formData.age, 10),
      mobile: formData.mobile.trim(),
      email: formData.email.trim().toLowerCase(),
      degree: formData.degree,
      college_name: formData.college.trim(),
      passout_year: parseInt(formData.passoutYear, 10),
      course_id: course.id,
      course_title: course.combinedTitle,
      status: 'pending',
    };

    const { data, error } = await supabase
      .from('student_enrollments')
      .insert([row])
      .select()
      .single();

    if (error) {
      console.error('[enrollments.submitEnrollment]', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    console.error('[enrollments.submitEnrollment]', err);
    return { success: false, error: 'Network error. Please try again.' };
  }
}

/**
 * Fetch all enrollments for admin view.
 * @param {{ courseId?: string, status?: string, search?: string }} filters
 */
export async function getEnrollments(filters = {}) {
  let query = supabase
    .from('student_enrollments')
    .select('*')
    .order('created_at', { ascending: false });

  if (filters.courseId) query = query.eq('course_id', filters.courseId);
  if (filters.status) query = query.eq('status', filters.status);

  const { data, error } = await query;
  if (error) throw error;

  // Client-side search filter (name or email)
  if (filters.search) {
    const s = filters.search.toLowerCase();
    return (data || []).filter(
      (r) =>
        `${r.first_name} ${r.last_name}`.toLowerCase().includes(s) ||
        r.email.toLowerCase().includes(s) ||
        r.mobile.includes(s)
    );
  }

  return data || [];
}

/**
 * Update the status of an enrollment.
 * @param {string} id - UUID
 * @param {'pending'|'confirmed'|'rejected'} status
 */
export async function updateEnrollmentStatus(id, status) {
  const { error } = await supabase
    .from('student_enrollments')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}

/**
 * Permanently delete an enrollment by ID.
 * @param {string} id - UUID
 */
export async function deleteEnrollment(id) {
  const { error } = await supabase
    .from('student_enrollments')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

/**
 * Export enrollment data as a downloadable CSV file.
 * @param {Array} enrollments - Array from getEnrollments()
 */
export function exportEnrollmentsCSV(enrollments) {
  const HEADERS = [
    'ID', 'First Name', 'Last Name', 'Age', 'Mobile', 'Email',
    'Degree', 'College', 'Passout Year', 'Course ID', 'Course Title',
    'Status', 'Enrolled At',
  ];

  const rows = enrollments.map((e) => [
    e.id,
    e.first_name,
    e.last_name,
    e.age,
    e.mobile,
    e.email,
    e.degree,
    e.college_name,
    e.passout_year,
    e.course_id,
    e.course_title,
    e.status,
    new Date(e.created_at).toLocaleString('en-IN'),
  ]);

  const csvContent = [HEADERS, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `techu_enrollments_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Delete all enrollments that have passed their expires_at date.
 * Called by admin as a maintenance action.
 */
export async function cleanExpiredEnrollments() {
  const { data, error } = await supabase
    .from('student_enrollments')
    .delete()
    .lt('expires_at', new Date().toISOString())
    .select('id');
  if (error) throw error;
  return data?.length || 0;
}
