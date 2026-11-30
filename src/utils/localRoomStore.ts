import type { ConfirmedSchedule, ParticipantResponse, Room } from '../types/meetup';
import { getUpcomingDates } from './dates';

const LOCAL_ROOMS_KEY = 'mannayo_rooms_v1';

export function createClientDemoRoom(): Room {
  const [d1, d2] = getUpcomingDates(2);
  return {
    id: 'demo-gangnam',
    title: '동아리 정기 회식',
    region: '강남역',
    dates: [d1, d2],
    times: ['18:00', '19:00', '20:00'],
    menus: ['한식', '양식', '일식'],
    responses: [
      {
        name: '지훈(모임장)',
        slots: [`${d1} 19:00`, `${d2} 18:00`],
        menus: ['한식', '일식'],
        updatedAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
      },
      {
        name: '수빈',
        slots: [`${d1} 19:00`, `${d1} 20:00`],
        menus: ['한식', '양식'],
        updatedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      },
    ],
    confirmedSchedule: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    isDemo: true,
  };
}

function loadLocalRooms(): Record<string, Room> {
  try {
    const raw = localStorage.getItem(LOCAL_ROOMS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, Room>;
      if (!parsed['demo-gangnam']) {
        parsed['demo-gangnam'] = createClientDemoRoom();
      }
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return { 'demo-gangnam': createClientDemoRoom() };
}

function saveLocalRooms(rooms: Record<string, Room>): void {
  try {
    localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(rooms));
  } catch {
    // ignore storage errors
  }
}

export function encodeRoomToHash(room: Room): string {
  try {
    const payload = JSON.stringify(room);
    const bytes = new TextEncoder().encode(payload);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary);
  } catch {
    return '';
  }
}

export function decodeRoomFromHash(hash: string): Room | null {
  try {
    if (!hash.startsWith('#r=')) return null;
    const encoded = decodeURIComponent(hash.slice(3));
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Room;
    if (parsed && parsed.id && parsed.title) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getLocalRoom(roomId: string): Room | null {
  const fromHash = decodeRoomFromHash(window.location.hash);
  if (fromHash && fromHash.id === roomId) {
    const rooms = loadLocalRooms();
    rooms[fromHash.id] = fromHash;
    saveLocalRooms(rooms);
    return fromHash;
  }
  const rooms = loadLocalRooms();
  return rooms[roomId] || null;
}

export function createLocalRoom(payload: {
  title: string;
  region: string;
  dates: string[];
  times: string[];
  menus: string[];
}): Room {
  const rooms = loadLocalRooms();
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let id = '';
  do {
    id = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (rooms[id]);

  const room: Room = {
    id,
    title: payload.title.trim() || '우리 모임',
    region: payload.region.trim() || '강남역',
    dates: payload.dates,
    times: payload.times.length > 0 ? payload.times : ['18:00', '19:00', '20:00'],
    menus: payload.menus,
    responses: [],
    confirmedSchedule: null,
    createdAt: new Date().toISOString(),
  };

  rooms[id] = room;
  saveLocalRooms(rooms);
  return room;
}

export function upsertLocalRoomResponse(
  room: Room,
  payload: { name: string; slots: string[]; menus: string[] }
): Room {
  const rooms = loadLocalRooms();
  const target = rooms[room.id] || { ...room };
  const entry: ParticipantResponse = {
    name: payload.name.trim(),
    slots: payload.slots,
    menus: payload.menus,
    updatedAt: new Date().toISOString(),
  };

  const existingIndex = target.responses.findIndex(
    (r) => r.name.toLowerCase() === entry.name.toLowerCase()
  );
  const nextResponses = [...target.responses];
  if (existingIndex >= 0) {
    nextResponses[existingIndex] = entry;
  } else {
    nextResponses.push(entry);
  }

  const updated: Room = { ...target, responses: nextResponses };
  rooms[updated.id] = updated;
  saveLocalRooms(rooms);
  return updated;
}

export function removeLocalRoomResponse(room: Room, name: string): Room {
  const rooms = loadLocalRooms();
  const target = rooms[room.id] || { ...room };
  const updated: Room = {
    ...target,
    responses: target.responses.filter((r) => r.name !== name),
  };
  rooms[updated.id] = updated;
  saveLocalRooms(rooms);
  return updated;
}

export function confirmLocalRoomSchedule(
  room: Room,
  payload: { dateTime: string; menu: string; placeName?: string; couponText?: string }
): { room: Room; confirmedSchedule: ConfirmedSchedule } {
  const rooms = loadLocalRooms();
  const target = rooms[room.id] || { ...room };
  const confirmed: ConfirmedSchedule = {
    id: `sch-${Date.now().toString(36)}`,
    roomId: target.id,
    title: target.title,
    region: target.region,
    dateTime: payload.dateTime,
    menu: payload.menu,
    participantCount: target.responses.length,
    participants: target.responses.map((r) => r.name),
    placeName: payload.placeName,
    couponText: payload.couponText,
    confirmedAt: new Date().toISOString(),
  };
  const updated: Room = { ...target, confirmedSchedule: confirmed };
  rooms[updated.id] = updated;
  saveLocalRooms(rooms);
  return { room: updated, confirmedSchedule: confirmed };
}
