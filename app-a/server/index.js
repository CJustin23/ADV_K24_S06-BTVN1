import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
};

const BOOKING_SELECT = `
  SELECT
    b.id,
    b.room_id AS roomId,
    r.name AS roomName,
    r.capacity AS roomCapacity,
    b.owner,
    b.title,
    b.date,
    b.start_time AS startTime,
    b.end_time AS endTime
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');

    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      return send(response, 200, db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id').all());
    }

    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      const conditions = [];
      const params = [];
      const owner = url.searchParams.get('owner')?.trim();
      const roomId = url.searchParams.get('roomId');
      const date = url.searchParams.get('date');

      if (owner) {
        conditions.push('b.owner = ?');
        params.push(owner);
      }
      if (roomId) {
        const numericRoomId = Number(roomId);
        if (!Number.isInteger(numericRoomId) || numericRoomId <= 0) {
          return send(response, 400, {error: 'Mã phòng không hợp lệ'});
        }
        conditions.push('b.room_id = ?');
        params.push(numericRoomId);
      }
      if (date) {
        conditions.push('b.date = ?');
        params.push(date);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = db
        .prepare(`${BOOKING_SELECT} ${whereClause} ORDER BY b.date ASC, b.start_time ASC, b.id ASC`)
        .all(...params);
      return send(response, 200, rows);
    }

    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      let body;
      try {
        body = await readJson(request);
      } catch {
        return send(response, 400, {error: 'Dữ liệu không hợp lệ'});
      }

      const {roomId, owner, title, date, startTime, endTime} = body ?? {};
      const numericRoomId = Number(roomId);
      const cleanOwner = typeof owner === 'string' ? owner.trim() : '';
      const cleanTitle = typeof title === 'string' ? title.trim() : '';

      if (
        !Number.isInteger(numericRoomId) ||
        numericRoomId <= 0 ||
        !cleanOwner ||
        !cleanTitle ||
        typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        typeof startTime !== 'string' ||
        !/^\d{2}:\d{2}$/.test(startTime) ||
        typeof endTime !== 'string' ||
        !/^\d{2}:\d{2}$/.test(endTime)
      ) {
        return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
      }

      if (endTime <= startTime) {
        return send(response, 400, {error: 'Giờ kết thúc phải sau giờ bắt đầu'});
      }

      const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(numericRoomId);
      if (!room) {
        return send(response, 404, {error: 'Phòng không tồn tại'});
      }

      const clash = db
        .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ?')
        .get(numericRoomId, date, endTime, startTime);
      if (clash) {
        return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
      }

      const info = db
        .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)')
        .run(numericRoomId, cleanOwner, cleanTitle, date, startTime, endTime);
      const booking = db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(Number(info.lastInsertRowid));
      return send(response, 201, {ok: true, booking});
    }

    const deleteMatch = request.method === 'DELETE' ? url.pathname.match(/^\/api\/bookings\/(\d+)$/) : null;
    if (deleteMatch) {
      const bookingId = Number(deleteMatch[1]);
      const existing = db.prepare('SELECT id, owner FROM bookings WHERE id = ?').get(bookingId);
      if (!existing) {
        return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
      }
      const owner = url.searchParams.get('owner')?.trim();
      if (owner && existing.owner !== owner) {
        return send(response, 403, {error: 'Bạn không có quyền hủy lịch này'});
      }
      db.prepare('DELETE FROM bookings WHERE id = ?').run(bookingId);
      return send(response, 200, {ok: true, id: bookingId});
    }

    return send(response, 404, {error: 'Không tìm thấy'});
  } catch (error) {
    console.error(error);
    return send(response, 500, {error: 'Lỗi máy chủ'});
  }
}).listen(5191, () => console.log('API: http://localhost:5191'));
