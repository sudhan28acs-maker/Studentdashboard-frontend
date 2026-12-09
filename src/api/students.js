const API_BASE = import.meta.env.VITE_API_URL || 'https://studentdashboard-server.onrender.com';
const STUDENTS_URL = `${API_BASE}/api/students`;

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchStudents() {
  const res = await fetch(STUDENTS_URL);
  return handleResponse(res);
}

export async function createStudent(formData) {
  const res = await fetch(STUDENTS_URL, {
    method: 'POST',
    body: formData,
  });
  return handleResponse(res);
}

export async function updateStudent(id, formData) {
  const res = await fetch(`${STUDENTS_URL}/${id}`, {
    method: 'PUT',
    body: formData,
  });
  return handleResponse(res);
}

export async function deleteStudent(id) {
  const res = await fetch(`${STUDENTS_URL}/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}
