import {useEffect, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDateVN, formatTimeRange} from './utils/date.js';

export default function RoomsView({
  rooms = [],
  selectedDate: controlledDate,
  onDateChange,
  refreshVersion = 0,
  onBookRoom,
}) {
  const [localDate, setLocalDate] = useState(DEFAULT_ROOMS_DATE);
  const selectedDate = controlledDate ?? localDate;
  const setSelectedDate = onDateChange ?? setLocalDate;
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}&status=booked`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Không thể tải lịch phòng họp');
        return response.json();
      })
      .then((data) => {
        setBookings(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError('Không thể tải danh sách phòng họp, vui lòng thử lại.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [selectedDate, refreshVersion]);

  const bookingsByRoom = new Map();
  for (const booking of bookings) {
    if (booking.status === 'cancelled' || booking.date !== selectedDate) continue;
    const key = Number(booking.roomId);
    if (!bookingsByRoom.has(key)) bookingsByRoom.set(key, []);
    bookingsByRoom.get(key).push(booking);
  }

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="rooms-toolbar">
        <label className="date-filter-pill" htmlFor="rooms-date-input">
          <span className="date-filter-text">Ngày: {formatDateVN(selectedDate)}</span>
          <input
            id="rooms-date-input"
            className="date-filter-native"
            type="date"
            aria-label="Ngày"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
            onClick={(event) => {
              if (typeof event.currentTarget.showPicker === 'function') {
                try {
                  event.currentTarget.showPicker();
                } catch {
                  // Ignore if browser restricts programmatic picker opening
                }
              }
            }}
          />
        </label>
      </div>

      {error && (
        <p className="view-error" role="alert">
          {error}
        </p>
      )}

      {loading && rooms.length === 0 ? (
        <p className="view-empty">Đang tải danh sách phòng họp...</p>
      ) : (
        <div className="cards-grid">
          {rooms.map((room) => {
            const roomBookings = (bookingsByRoom.get(Number(room.id)) || [])
              .slice()
              .sort((a, b) => a.startTime.localeCompare(b.startTime));

            return (
              <article className="card room-card" key={room.id}>
                <div className="card-body">
                  <h2 className="card-title">{room.name}</h2>
                  <p className="card-text">Sức chứa: {room.capacity} người</p>

                  {roomBookings.length > 0 ? (
                    <ul className="slot-list">
                      {roomBookings.map((booking) => (
                        <li className="card-text slot-item" key={booking.id}>
                          {formatTimeRange(booking.startTime, booking.endTime)} đã đặt
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="card-text slot-empty">Còn trống cả ngày</p>
                  )}
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id, selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
