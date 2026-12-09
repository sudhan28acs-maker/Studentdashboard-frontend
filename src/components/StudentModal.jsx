import { useEffect, useState } from 'react';

export default function StudentModal({ isOpen, onClose, onSubmit, initialData, isSubmitting }) {
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('1');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  const isEdit = Boolean(initialData);

  useEffect(() => {
    if (isOpen) {
      setName(initialData?.name || '');
      setCourse(initialData?.course || '');
      setYear(String(initialData?.year || '1'));
      setImageFile(null);
      setPreviewUrl(initialData?.profile_image || '');
      setError('');
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    setError('');
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedCourse = course.trim();

    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!trimmedCourse) {
      setError('Course is required.');
      return;
    }

    const formData = new FormData();
    formData.append('name', trimmedName);
    formData.append('course', trimmedCourse);
    formData.append('year', year);
    if (imageFile) {
      formData.append('profile_image', imageFile);
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err.message || 'Failed to save student.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="modal-title">{isEdit ? 'Edit Student' : 'Add New Student'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <div className="avatar-upload-row">
            <div className="avatar-preview">
              {previewUrl ? (
                <img src={previewUrl} alt="Profile preview" />
              ) : (
                <span>{name ? name.slice(0, 2).toUpperCase() : 'ST'}</span>
              )}
            </div>
            <div className="avatar-upload-controls">
              <label htmlFor="profile_image" className="btn btn-secondary btn-sm">
                {previewUrl ? 'Change Photo' : 'Upload Photo'}
              </label>
              <input
                id="profile_image"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
              <span className="help-text">Optional. PNG, JPG, or WebP.</span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="student-name">Full Name</label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              required
              minLength={2}
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="student-course">Course / Program</label>
              <input
                id="student-course"
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="e.g. Computer Science"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="student-year">Academic Year</label>
              <select id="student-year" value={year} onChange={(e) => setYear(e.target.value)}>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
