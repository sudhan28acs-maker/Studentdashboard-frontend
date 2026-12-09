import { useCallback, useEffect, useMemo, useState } from 'react';
import { createStudent, deleteStudent, fetchStudents, updateStudent } from './api/students';
import ConfirmDialog from './components/ConfirmDialog';
import StudentCard from './components/StudentCard';
import StudentModal from './components/StudentModal';

const GRID_PAGE_SIZE = 12;
const TABLE_PAGE_SIZE = 10;

export default function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchStudents();
      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Unable to connect to the student API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesYear = yearFilter === 'all' || String(s.year) === yearFilter;
      const matchesQuery =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.course?.toLowerCase().includes(q);
      return matchesYear && matchesQuery;
    });
  }, [students, search, yearFilter]);

  const pageSize = viewMode === 'table' ? TABLE_PAGE_SIZE : GRID_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedStudents = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, safePage, pageSize]);

  const startItem = filteredStudents.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, filteredStudents.length);

  const handleOpenCreate = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setModalOpen(true);
  };

  const handleModalSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingStudent) {
        const res = await updateStudent(editingStudent._id, formData);
        setStudents((prev) =>
          prev.map((s) => (s._id === editingStudent._id ? res.data : s))
        );
        showToast(`Updated ${res.data.name}`);
      } else {
        const res = await createStudent(formData);
        setStudents((prev) => [res.data, ...prev]);
        showToast(`Added ${res.data.name}`);
      }
      setModalOpen(false);
      setEditingStudent(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteStudent(deleteTarget._id);
      setStudents((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      showToast(`Removed ${deleteTarget.name}`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete student', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">SD</div>
            <div>
              <h1>Student Directory</h1>
              <p className="brand-subtitle">Academic records &amp; enrollment</p>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="count-pill">
              {students.length} {students.length === 1 ? 'Student' : 'Students'}
            </span>
            <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
              + Add Student
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="toolbar" aria-label="Filter and view controls">
          <div className="search-box">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name or course..."
              aria-label="Search students"
            />
          </div>

          <div className="toolbar-right">
            <div className="filter-pills" role="group" aria-label="Filter by year">
              {['all', '1', '2', '3', '4'].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  className={`pill-btn ${yearFilter === yr ? 'active' : ''}`}
                  onClick={() => {
                    setYearFilter(yr);
                    setCurrentPage(1);
                  }}
                >
                  {yr === 'all' ? 'All Years' : `Year ${yr}`}
                </button>
              ))}
            </div>

            <div className="view-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                Grid
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                Table
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="error-banner" role="alert">
            <div>
              <strong>Connection issue:</strong> {error}
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadStudents}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="state-box">
            <div className="spinner" aria-hidden="true" />
            <p>Loading student records...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="state-box">
            <h2>{students.length === 0 ? 'No students yet' : 'No matching students'}</h2>
            <p>
              {students.length === 0
                ? 'Add your first student record to get started.'
                : 'Try adjusting your search query or year filter.'}
            </p>
            {students.length === 0 ? (
              <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
                + Add Student
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('');
                  setYearFilter('all');
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <>
            <div className="student-grid">
              {paginatedStudents.map((student) => (
                <StudentCard
                  key={student._id}
                  student={student}
                  onEdit={handleOpenEdit}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
            {totalPages > 1 && (
              <nav className="pagination" aria-label="Student pages">
                <span className="pagination-info">
                  Showing {startItem}–{endItem} of {filteredStudents.length}
                </span>
                <div className="pagination-controls">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`page-btn ${safePage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                      aria-current={safePage === page ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safePage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </>
        ) : (
          <>
            <div className="table-wrap">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Year</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedStudents.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <div className="table-student-cell">
                        <div className="table-avatar">
                          {student.profile_image ? (
                            <img src={student.profile_image} alt={student.name} />
                          ) : (
                            <span>{student.name?.slice(0, 2).toUpperCase() || 'ST'}</span>
                          )}
                        </div>
                        <span className="table-name">{student.name}</span>
                      </div>
                    </td>
                    <td>{student.course}</td>
                    <td>
                      <span className="year-badge">Year {student.year}</span>
                    </td>
                    <td className="text-right">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleOpenEdit(student)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => setDeleteTarget(student)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <nav className="pagination" aria-label="Student pages">
              <span className="pagination-info">
                Showing {startItem}–{endItem} of {filteredStudents.length}
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`page-btn ${safePage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                    aria-current={safePage === page ? 'page' : undefined}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safePage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
        )}
      </main>

      <StudentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialData={editingStudent}
        isSubmitting={isSubmitting}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        studentName={deleteTarget?.name}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}
