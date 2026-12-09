function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'ST';
}

export default function StudentCard({ student, onEdit, onDelete }) {
  const formattedDate = student.createdAt
    ? new Date(student.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <article className="student-card">
      <div className="student-card-top">
        <div className="student-avatar">
          {student.profile_image ? (
            <img src={student.profile_image} alt={student.name} loading="lazy" />
          ) : (
            <span>{getInitials(student.name)}</span>
          )}
        </div>
        <span className="year-badge">Year {student.year}</span>
      </div>

      <div className="student-card-body">
        <h3 className="student-name" title={student.name}>
          {student.name}
        </h3>
        <p className="student-course" title={student.course}>
          {student.course}
        </p>
      </div>

      <div className="student-card-footer">
        <span className="student-date">{formattedDate ? `Added ${formattedDate}` : 'Active'}</span>
        <div className="card-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(student)}
            aria-label={`Edit ${student.name}`}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            onClick={() => onDelete(student)}
            aria-label={`Delete ${student.name}`}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
