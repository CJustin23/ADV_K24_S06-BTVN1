import {useEffect, useRef, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import {CURRENT_USER, findConflict, formatDate, INITIAL_BOOKING_FORM} from './utils.js';

/** Screen 1 ("Phòng họp"): browse rooms, inspect their booked schedules, and create a booking. */
export default function RoomsView({rooms, bookings, onBooked}) {
  const [form, setForm] = useState(INITIAL_BOOKING_FORM);
  const [scheduleScope, setScheduleScope] = useState('all');
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (rooms.length > 0 && !rooms.some((room) => String(room.id) === String(form.roomId))) {
      setForm((previous) => ({...previous, roomId: String(rooms[0].id)}));
    }
  }, [rooms, form.roomId]);

  const handleFieldChange = (name, value) => {
    setForm((previous) => ({...previous, [name]: value}));
  };

  const selectRoom = (roomId) => {
    setForm((previous) => ({...previous, roomId: String(roomId)}));
    titleInputRef.current?.focus();
    titleInputRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
  };

  const hasValidTimeRange = Boolean(form.date && form.startTime && form.endTime && form.endTime > form.startTime);
  const selectedConflict = findConflict(bookings, form.roomId, form.date, form.startTime, form.endTime);

  return (
    <div className="rooms-layout">
      <section className="rooms-section" aria-label="Danh sách phòng họp">
        <div className="section-toolbar">
          <div>
            <h2>Danh sách phòng họp</h2>
            <p className="muted">Xem sức chứa, lịch đã đặt và chọn phòng phù hợp.</p>
          </div>

          <div className="filter-pills" role="group" aria-label="Lọc lịch phòng">
            <button
              type="button"
              className={`pill ${scheduleScope === 'all' ? 'pill-active' : ''}`}
              onClick={() => setScheduleScope('all')}
            >
              Tất cả lịch
            </button>
            <button
              type="button"
              className={`pill ${scheduleScope === 'selected-date' ? 'pill-active' : ''}`}
              onClick={() => setScheduleScope('selected-date')}
            >
              Ngày {formatDate(form.date)}
            </button>
          </div>
        </div>

        <div className="rooms-grid">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((booking) => Number(booking.roomId) === room.id);
            const visibleBookings =
              scheduleScope === 'selected-date'
                ? roomBookings.filter((booking) => booking.date === form.date)
                : roomBookings;
            const roomConflict = findConflict(bookings, room.id, form.date, form.startTime, form.endTime);
            const isSelected = String(room.id) === String(form.roomId);

            return (
              <article key={room.id} className={`room-card ${isSelected ? 'room-card-selected' : ''}`}>
                <div className="room-card-top">
                  <div>
                    <h3>{room.name}</h3>
                    <p className="room-capacity">Sức chứa: {room.capacity} người</p>
                  </div>
                  {hasValidTimeRange && (
                    <span className={`badge ${roomConflict ? 'badge-busy' : 'badge-free'}`}>
                      {roomConflict ? `Bận ${roomConflict.startTime}–${roomConflict.endTime}` : 'Trống giờ đang chọn'}
                    </span>
                  )}
                </div>

                <div className="room-schedule">
                  <p className="schedule-heading">
                    {scheduleScope === 'selected-date'
                      ? `Lịch ngày ${formatDate(form.date)}`
                      : `Lịch đã đặt (${visibleBookings.length})`}
                  </p>

                  {visibleBookings.length === 0 ? (
                    <p className="muted empty-slot">
                      {scheduleScope === 'selected-date' ? 'Trống cả ngày này.' : 'Chưa có lịch đặt nào.'}
                    </p>
                  ) : (
                    <ul className="slot-list">
                      {visibleBookings.map((booking) => {
                        const isOverlapping =
                          hasValidTimeRange &&
                          booking.date === form.date &&
                          booking.startTime < form.endTime &&
                          booking.endTime > form.startTime;

                        return (
                          <li key={booking.id} className={`slot-item ${isOverlapping ? 'slot-item-conflict' : ''}`}>
                            <div className="slot-time">
                              <span>{formatDate(booking.date)}</span>
                              <strong>
                                {booking.startTime}–{booking.endTime}
                              </strong>
                            </div>
                            <div className="slot-meta">
                              <span className="slot-title">{booking.title}</span>
                              <span className="slot-owner">
                                {booking.owner === CURRENT_USER ? `${booking.owner} (Bạn)` : booking.owner}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="room-card-footer">
                  <button
                    type="button"
                    className={`btn ${isSelected ? 'btn-selected' : 'btn-secondary'}`}
                    onClick={() => selectRoom(room.id)}
                  >
                    {isSelected ? 'Đang chọn phòng này' : 'Đặt phòng này'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <aside className="booking-sidebar">
        <BookingForm
          rooms={rooms}
          form={form}
          onFieldChange={handleFieldChange}
          conflict={selectedConflict}
          onBooked={onBooked}
          titleInputRef={titleInputRef}
        />
      </aside>
    </div>
  );
}
