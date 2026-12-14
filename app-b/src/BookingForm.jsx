import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN, formatTimeRange} from './utils/date.js';

const defaultForm = {
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({rooms = [], form: controlledForm, setForm: setControlledForm, onBookingCreated}) {
  const [localForm, setLocalForm] = useState(defaultForm);
  const form = controlledForm ?? localForm;
  const setForm = setControlledForm ?? setLocalForm;

  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (rooms.length > 0 && !rooms.some((room) => String(room.id) === String(form.roomId))) {
      setForm((prev) => ({...prev, roomId: String(rooms[0].id)}));
    }
  }, [rooms, form.roomId, setForm]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => {
      const value = event.target.value;
      setForm((prev) => ({...prev, [name]: value}));
      if (feedback) setFeedback(null);
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();

      if (response.ok) {
        const room = rooms.find((item) => String(item.id) === String(form.roomId));
        const roomLabel = room ? room.name : 'phòng họp';
        setFeedback({
          type: 'success',
          text: `Đã đặt phòng ${roomLabel} ngày ${formatDateVN(form.date)} (${formatTimeRange(form.startTime, form.endTime)})`,
        });
        setForm((prev) => ({...prev, title: ''}));
        onBookingCreated?.(form.date);
      } else {
        setFeedback({
          type: 'error',
          text: result.error || 'Không thể đặt phòng, vui lòng thử lại',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Không thể kết nối máy chủ, vui lòng thử lại',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <div className="form-card">
        <form className="booking-form" onSubmit={submit} noValidate>
          <label className="form-field">
            <span className="form-label">Phòng</span>
            <select className="form-control" {...field('roomId')}>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span className="form-label">Nội dung</span>
            <input
              className="form-control"
              type="text"
              placeholder="Nhập nội dung cuộc họp"
              {...field('title')}
            />
          </label>

          <label className="form-field">
            <span className="form-label">Ngày</span>
            <input className="form-control" type="date" {...field('date')} />
          </label>

          <div className="form-time-row">
            <label className="form-field">
              <span className="form-label">Từ</span>
              <input className="form-control" type="time" {...field('startTime')} />
            </label>

            <label className="form-field">
              <span className="form-label">Đến</span>
              <input className="form-control" type="time" {...field('endTime')} />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Đang đặt...' : 'Đặt phòng'}
            </button>
          </div>

          {feedback && (
            <p
              className={`form-feedback ${feedback.type === 'success' ? 'form-feedback-success' : 'form-feedback-error'}`}
              role="status"
            >
              {feedback.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
