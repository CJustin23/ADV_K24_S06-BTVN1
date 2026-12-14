import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN, formatTimeRange} from './utils/date.js';

export default function MyBookingsView({refreshVersion = 0, onBookingCancelled}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelError, setCancelError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách lịch đặt');
        return response.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data.filter((item) => item.owner === CURRENT_USER) : [];
        setBookings(list);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError('Không thể tải lịch đặt của bạn, vui lòng thử lại.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [refreshVersion]);

  useEffect(() => {
    if (!pendingCancel) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setPendingCancel(null);
        setCancelError('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingCancel, cancelling]);

  const openCancelDialog = (booking) => {
    setCancelError('');
    setPendingCancel(booking);
  };

  const closeCancelDialog = () => {
    if (cancelling) return;
    setPendingCancel(null);
    setCancelError('');
  };

  const confirmCancel = async () => {
    if (!pendingCancel || cancelling) return;
    setCancelling(true);
    setCancelError('');

    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();

      if (!response.ok) {
        setCancelError(result.error || 'Không thể hủy lịch, vui lòng thử lại.');
        setCancelling(false);
        return;
      }

      const cancelledId = pendingCancel.id;
      const cancelledSummary = `${pendingCancel.title} (${formatDateVN(pendingCancel.date)} \u00b7 ${formatTimeRange(pendingCancel.startTime, pendingCancel.endTime)})`;
      setBookings((prev) =>
        prev.map((item) => (item.id === cancelledId ? {...item, status: 'cancelled'} : item)),
      );
      setNotice(`Đã hủy lịch "${cancelledSummary}".`);
      setPendingCancel(null);
      onBookingCancelled?.();
    } catch {
      setCancelError('Không thể kết nối máy chủ, vui lòng thử lại.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {notice && (
        <p className="view-notice" role="status">
          {notice}
        </p>
      )}

      {error && (
        <p className="view-error" role="alert">
          {error}
        </p>
      )}

      {loading && bookings.length === 0 ? (
        <p className="view-empty">Đang tải lịch của bạn...</p>
      ) : bookings.length === 0 ? (
        <div className="empty-card">
          <p className="card-text">Bạn chưa có lịch đặt phòng nào.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';

            return (
              <article className="card booking-card" key={booking.id}>
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-text">{booking.roomName}</p>
                  <p className="card-text">
                    {formatDateVN(booking.date)} {'\u00b7'}{' '}
                    {formatTimeRange(booking.startTime, booking.endTime)}
                  </p>
                  <div className="status-row">
                    <span className={`status-badge ${isCancelled ? 'status-cancelled' : 'status-booked'}`}>
                      {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                    </span>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-cancel-outline"
                      onClick={() => openCancelDialog(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div className="modal-backdrop" onClick={closeCancelDialog}>
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc muốn hủy lịch &ldquo;{pendingCancel.title}&rdquo; tại{' '}
              {pendingCancel.roomName} ({formatDateVN(pendingCancel.date)} {'\u00b7'}{' '}
              {formatTimeRange(pendingCancel.startTime, pendingCancel.endTime)})?
            </p>

            {cancelError && (
              <p className="form-feedback form-feedback-error" role="alert">
                {cancelError}
              </p>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={closeCancelDialog}
                disabled={cancelling}
              >
                Giữ lại
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={confirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
