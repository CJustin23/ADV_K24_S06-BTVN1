export const CURRENT_USER = 'Nam';

export const INITIAL_BOOKING_FORM = {
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

/** Format an ISO YYYY-MM-DD date string as DD/MM/YYYY without timezone shifts. */
export function formatDate(dateStr) {
  if (!dateStr || !dateStr.includes('-')) return dateStr;
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

/** Return the first existing booking overlapping the requested room and time slot, or null. */
export function findConflict(bookings, roomId, date, startTime, endTime) {
  if (!roomId || !date || !startTime || !endTime || endTime <= startTime) {
    return null;
  }
  const numericRoomId = Number(roomId);
  return (
    bookings.find(
      (booking) =>
        Number(booking.roomId) === numericRoomId &&
        booking.date === date &&
        booking.startTime < endTime &&
        booking.endTime > startTime,
    ) ?? null
  );
}

/** Fetch JSON and throw an Error carrying the server's message when the request fails. */
export async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? {'Content-Type': 'application/json'} : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const fallback = response.status >= 500 ? 'Không thể kết nối tới máy chủ' : 'Có lỗi xảy ra, vui lòng thử lại';
    throw new Error(data?.error || fallback);
  }
  return data;
}
