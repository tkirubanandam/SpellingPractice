import { useState, useEffect } from 'react';
import { TextField, Button } from '@mui/material';
import './VolleyballClinic.css';

function VolleyballClinic() {
  const [clinics, setClinics] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    clubName: '',
    address: '',
    time: '',
    notes: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClinics();
  }, []);

  async function fetchClinics() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:3001/volleyball-clinics');
      if (res.ok) {
        const data = await res.json();
        setClinics(data);
      }
    } catch (err) {
      console.log('No clinics data yet');
      setClinics([]);
    }
    setLoading(false);
  }

  async function addOrUpdateClinic() {
    if (!formData.date || !formData.clubName || !formData.address || !formData.time) {
      setError('Please fill in all required fields');
      return;
    }
    setError('');
    try {
      // Format date to yyyy-MM-dd format
      const dateObj = new Date(formData.date);
      const formattedDate = dateObj.toISOString().split('T')[0];
      
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId 
        ? `http://localhost:3001/volleyball-clinics/${editingId}`
        : 'http://localhost:3001/volleyball-clinics';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          date: formattedDate
        })
      });
      
      if (res.ok) {
        resetForm();
        fetchClinics();
      } else {
        setError('Failed to save clinic');
      }
    } catch (err) {
      setError('Failed to save clinic');
    }
  }

  async function deleteClinic(id) {
    if (window.confirm('Are you sure you want to delete this clinic?')) {
      try {
        const res = await fetch(`http://localhost:3001/volleyball-clinics/${id}`, {
          method: 'DELETE'
        });
        if (res.ok) {
          fetchClinics();
        } else {
          setError('Failed to delete clinic');
        }
      } catch (err) {
        setError('Failed to delete clinic');
      }
    }
  }

  function resetForm() {
    setFormData({ date: '', clubName: '', address: '', time: '', notes: '' });
    setEditingId(null);
    setShowForm(false);
  }

  function editClinic(clinic) {
    setFormData({
      date: clinic.date,
      clubName: clinic.clubName,
      address: clinic.address,
      time: clinic.time,
      notes: clinic.notes || ''
    });
    setEditingId(clinic.id);
    setShowForm(true);
  }

  // Calendar generation
  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  
  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const prevMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1);
  const prevDaysInMonth = getDaysInMonth(prevMonth);
  
  const calendarDays = [];
  
  // Previous month's days
  for (let i = firstDay - 1; i >= 0; i--) {
    calendarDays.push({
      day: prevDaysInMonth - i,
      isCurrentMonth: false,
      date: new Date(prevMonth.getFullYear(), prevMonth.getMonth(), prevDaysInMonth - i)
    });
  }
  
  // Current month's days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: true,
      date: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i)
    });
  }
  
  // Next month's days
  const remainingDays = 42 - calendarDays.length;
  for (let i = 1; i <= remainingDays; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, i)
    });
  }

  function getClincicsForDate(date) {
    const dateStr = date.toISOString().split('T')[0];
    return clinics.filter(c => c.date === dateStr);
  }

  function formatDate(dateStr) {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  function goToPreviousMonth() {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  }

  function goToNextMonth() {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  }

  const monthYear = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="volleyball-clinic-container">
      <h1>🏐 Volleyball Clinic Schedule</h1>
      
      <div className="calendar-controls">
        <button onClick={goToPreviousMonth} className="nav-btn">← Previous</button>
        <h2>{monthYear}</h2>
        <button onClick={goToNextMonth} className="nav-btn">Next →</button>
      </div>

      <div className="calendar-grid">
        <div className="calendar-header">
          <div className="day-name">Sun</div>
          <div className="day-name">Mon</div>
          <div className="day-name">Tue</div>
          <div className="day-name">Wed</div>
          <div className="day-name">Thu</div>
          <div className="day-name">Fri</div>
          <div className="day-name">Sat</div>
        </div>
        <div className="calendar-body">
          {calendarDays.map((dayObj, idx) => {
            const clinicsForDay = getClincicsForDate(dayObj.date);
            return (
              <div 
                key={idx}
                className={`calendar-day ${!dayObj.isCurrentMonth ? 'other-month' : ''}`}
              >
                <div className="day-number">{dayObj.day}</div>
                <div className="clinics-list">
                  {clinicsForDay.map((clinic, cIdx) => (
                    <div key={cIdx} className="clinic-item" title={clinic.clubName}>
                      <span className="clinic-time">{clinic.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="form-section">
        {!showForm ? (
          <button 
            onClick={() => setShowForm(true)}
            className="add-clinic-btn"
          >
            + Add Clinic Event
          </button>
        ) : (
          <div className="form-container">
            <h3>{editingId ? 'Edit Clinic Event' : 'Add New Clinic Event'}</h3>
            {error && <div className="error-message">{error}</div>}
            <div className="form-fields">
              <TextField
                label="Date"
                type="date"
                variant="outlined"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ width: '200px' }}
              />
              <TextField
                label="Volleyball Club Name *"
                variant="outlined"
                value={formData.clubName}
                onChange={e => setFormData({ ...formData, clubName: e.target.value })}
                sx={{ width: '250px' }}
              />
              <TextField
                label="Club Address *"
                variant="outlined"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                sx={{ width: '300px' }}
              />
              <TextField
                label="Time of Evaluation *"
                type="time"
                variant="outlined"
                value={formData.time}
                onChange={e => setFormData({ ...formData, time: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ width: '200px' }}
              />
              <TextField
                label="Additional Notes"
                variant="outlined"
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                multiline
                rows={2}
                sx={{ width: '100%', marginTop: '1rem' }}
              />
              <div className="form-buttons">
                <button 
                  onClick={addOrUpdateClinic}
                  className="save-btn"
                >
                  {editingId ? 'Update' : 'Add'} Clinic
                </button>
                <button 
                  onClick={resetForm}
                  className="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {clinics.length > 0 && (
        <div className="clinics-list-section">
          <h3>All Clinic Events</h3>
          <div className="clinics-table">
            {clinics.map((clinic) => (
              <div key={clinic.id} className="clinic-card">
                <div className="clinic-header">
                  <div className="clinic-date">{formatDate(clinic.date)}</div>
                  <div className="clinic-time">{clinic.time}</div>
                </div>
                <div className="clinic-info">
                  <p><strong>Club:</strong> {clinic.clubName}</p>
                  <p><strong>Address:</strong> {clinic.address}</p>
                  {clinic.notes && <p><strong>Notes:</strong> {clinic.notes}</p>}
                </div>
                <div className="clinic-actions">
                  <button 
                    onClick={() => editClinic(clinic)}
                    className="edit-btn"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => deleteClinic(clinic.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default VolleyballClinic;
