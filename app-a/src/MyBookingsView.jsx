import {useState} from 'react';
import {CURRENT_USER, formatDate, requestJson} from './utils.js';

/** Screen 2 ("Lịch của tôi"): view current user's bookings and cancel booked meetings. */
export default function MyBookingsView({bookings, onCancelled, onGoToRooms}) {
  const [confirmId, setConfirmId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleCancel = async (booking) => {
    setFeedback(null);
    setCancellingId(booking.id);
    try {
      await requestJson(`/api/bookings/${booking.id}?owner=${encodeURIComponent(CURRENT_USER)}`, {
        method: 'DELETE',
      });
      await onCancelled?.(booking);
      setConfirmId(null);
      setFeedback({
        type: 'success',
        text: `Đã hủy lịch "${booking.title}" (${booking.roomName}, ${formatDate(booking.date)} ${booking.startTime}–${booking.endTime}).`,
      });
    } catch (error) {
      setFeedback({type: 'error', text: error.message});
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="my-bookings-section" aria-label="Lịch của tôi">
      <div className="section-toolbar">
        <div>
          <h2>Lịch của tôi</h2>
          <p className="muted">Quản lý các lịch họp đã đặt bởi {CURRENT_USER}.</p>
        </div>
        <span className="count-pill">{bookings.length} lịch</span>
      </div>

      {feedback && (
        <p className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`} role="status">
          {feedback.text}
        </p>
      )}

      {bookings.length === 0 ? (
        <div className="panel empty-state">
          <p>Bạn chưa có lịch đặt phòng nào.</p>
          <button type="button" className="btn btn-primary" onClick={onGoToRooms}>
            Xem phòng họp & đặt phòng
          </button>
        </div>
      ) : (
        <ul className="my-bookings-list">
          {bookings.map((booking) => {
            const isConfirming = confirmId === booking.id;
            const isCancelling = cancellingId === booking.id;

            return (
              <li key={booking.id} className="panel booking-item">
                <div className="booking-item-info">
                  <div className="booking-item-header">
                    <h3>{booking.title}</h3>
                    <span className="room-pill">
                      {booking.roomName} · {booking.roomCapacity} người
                    </span>
                  </div>
                  <div className="booking-item-meta">
                    <span>Ngày: {formatDate(booking.date)}</span>
                    <span>
                      Giờ: {booking.startTime} – {booking.endTime}
                    </span>
                  </div>
                </div>

                <div className="booking-item-actions">
                  {isConfirming ? (
                    <div className="confirm-group">
                      <span className="confirm-label">Xác nhận hủy?</span>
                      <button
                        type="button"
                        className="btn btn-danger"
                        disabled={isCancelling}
                        onClick={() => handleCancel(booking)}
                      >
                        {isCancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={isCancelling}
                        onClick={() => setConfirmId(null)}
                      >
                        Giữ lại
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-danger-outline"
                      onClick={() => {
                        setFeedback(null);
                        setConfirmId(booking.id);
                      }}
                    >
                      Hủy lịch
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
