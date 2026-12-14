import {useState} from 'react';
import {CURRENT_USER, formatDate, requestJson} from './utils.js';

/** Form for booking a meeting room for a chosen date and time slot. */
export default function BookingForm({rooms, form, onFieldChange, conflict, onBooked, titleInputRef}) {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const selectedRoom = rooms.find((room) => String(room.id) === String(form.roomId));
  const invalidTimeRange = Boolean(form.startTime && form.endTime && form.endTime <= form.startTime);

  const handleField = (name) => ({
    value: form[name],
    onChange: (event) => {
      setFeedback(null);
      onFieldChange(name, event.target.value);
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    if (!form.roomId) {
      setFeedback({type: 'error', text: 'Vui lòng chọn phòng họp'});
      return;
    }
    if (!form.title.trim()) {
      setFeedback({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp'});
      titleInputRef?.current?.focus();
      return;
    }
    if (!form.date || !form.startTime || !form.endTime) {
      setFeedback({type: 'error', text: 'Vui lòng chọn đầy đủ ngày và giờ họp'});
      return;
    }
    if (invalidTimeRange) {
      setFeedback({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu'});
      return;
    }

    setSubmitting(true);
    try {
      const result = await requestJson('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          owner: CURRENT_USER,
          title: form.title.trim(),
        }),
      });
      await onBooked?.(result.booking);
      onFieldChange('title', '');
      setFeedback({
        type: 'success',
        text: `Đã đặt ${selectedRoom?.name ?? 'phòng'} ngày ${formatDate(form.date)} (${form.startTime}–${form.endTime}).`,
      });
    } catch (error) {
      setFeedback({type: 'error', text: error.message});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel booking-panel" aria-label="Đặt phòng họp">
      <div className="panel-header">
        <h2>Đặt phòng</h2>
        <span className="muted">Người đặt: {CURRENT_USER}</span>
      </div>

      <form className="booking-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="booking-room">Phòng họp</label>
          <select id="booking-room" {...handleField('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name} ({room.capacity} người)
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="booking-title">Nội dung cuộc họp</label>
          <input
            id="booking-title"
            ref={titleInputRef}
            placeholder="Ví dụ: Họp kế hoạch tuần"
            {...handleField('title')}
          />
        </div>

        <div className="field">
          <label htmlFor="booking-date">Ngày</label>
          <input id="booking-date" type="date" {...handleField('date')} />
        </div>

        <div className="time-row">
          <div className="field">
            <label htmlFor="booking-start">Từ</label>
            <input id="booking-start" type="time" {...handleField('startTime')} />
          </div>
          <div className="field">
            <label htmlFor="booking-end">Đến</label>
            <input id="booking-end" type="time" {...handleField('endTime')} />
          </div>
        </div>

        {invalidTimeRange && (
          <p className="alert alert-warning" role="status">
            Giờ kết thúc phải sau giờ bắt đầu.
          </p>
        )}

        {!invalidTimeRange && conflict && (
          <p className="alert alert-warning" role="status">
            Trùng lịch với "{conflict.title}" ({conflict.startTime}–{conflict.endTime}, {conflict.owner}).
          </p>
        )}

        <button type="submit" className="btn btn-primary" disabled={submitting || rooms.length === 0}>
          {submitting ? 'Đang đặt phòng...' : 'Đặt phòng'}
        </button>

        {feedback && (
          <p className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`} role="status">
            {feedback.text}
          </p>
        )}
      </form>
    </section>
  );
}
