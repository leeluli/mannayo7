import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

interface ParticipantResponse {
  name: string;
  slots: string[];
  menus: string[];
  updatedAt: string;
}

interface ConfirmedSchedule {
  id: string;
  roomId: string;
  title: string;
  region: string;
  dateTime: string;
  menu: string;
  participantCount: number;
  participants: string[];
  placeName?: string;
  couponText?: string;
  confirmedAt: string;
}

interface Room {
  id: string;
  title: string;
  region: string;
  dates: string[];
  times: string[];
  menus: string[];
  responses: ParticipantResponse[];
  confirmedSchedule?: ConfirmedSchedule | null;
  createdAt: string;
  isDemo?: boolean;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'rooms.json');

function getUpcomingSeedDates(): string[] {
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const now = new Date();
  const dates: string[] = [];
  for (let i = 1; i <= 3; i += 1) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${m}/${day}(${weekdays[d.getDay()]})`);
  }
  return dates;
}

function createDemoRoom(): Room {
  const [d1, d2] = getUpcomingSeedDates();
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

function loadRooms(): Record<string, Room> {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Record<string, Room>;
      if (!parsed['demo-gangnam']) {
        parsed['demo-gangnam'] = createDemoRoom();
      }
      return parsed;
    }
  } catch (error) {
    console.error('Failed to read rooms data file:', error);
  }
  const initial: Record<string, Room> = {
    'demo-gangnam': createDemoRoom(),
  };
  saveRooms(initial);
  return initial;
}

function saveRooms(rooms: Record<string, Room>): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(rooms, null, 2), 'utf8');
  } catch (error) {
    console.error('Failed to save rooms data file:', error);
  }
}

function generateRoomId(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let id = '';
  for (let i = 0; i < 6; i += 1) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const rooms = loadRooms();

  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/rooms/:id', (req: Request, res: Response) => {
    const rawId = String(req.params.id || '').trim();
    if (!rawId) {
      res.status(400).json({ error: '유효하지 않은 모임 방 ID입니다.' });
      return;
    }
    const room = rooms[rawId];
    if (!room) {
      res.status(404).json({ error: '모임 방을 찾을 수 없습니다.' });
      return;
    }
    res.json({ room });
  });

  app.post('/api/rooms', (req: Request, res: Response) => {
    const body = req.body as {
      title?: string;
      region?: string;
      dates?: string[];
      times?: string[];
      menus?: string[];
      creatorName?: string;
      creatorSlots?: string[];
      creatorMenus?: string[];
    };

    const title = (body.title || '').trim() || '우리 모임';
    const region = (body.region || '').trim() || '강남역';
    const dates = Array.isArray(body.dates) ? body.dates.filter(Boolean) : [];
    const times =
      Array.isArray(body.times) && body.times.length > 0
        ? body.times.filter(Boolean)
        : ['18:00', '19:00', '20:00'];
    const menus = Array.isArray(body.menus) ? body.menus.filter(Boolean) : [];

    if (dates.length === 0 || menus.length === 0) {
      res.status(400).json({ error: '후보 날짜와 메뉴 카테고리를 최소 1개 이상 선택해주세요.' });
      return;
    }

    let id = generateRoomId();
    while (rooms[id]) {
      id = generateRoomId();
    }

    const responses: ParticipantResponse[] = [];
    const creatorName = (body.creatorName || '').trim();
    if (creatorName) {
      const creatorSlots = Array.isArray(body.creatorSlots) ? body.creatorSlots.filter(Boolean) : [];
      const creatorMenus = Array.isArray(body.creatorMenus) ? body.creatorMenus.filter(Boolean) : [];
      if (creatorSlots.length > 0 || creatorMenus.length > 0) {
        responses.push({
          name: creatorName,
          slots: creatorSlots,
          menus: creatorMenus,
          updatedAt: new Date().toISOString(),
        });
      }
    }

    const room: Room = {
      id,
      title,
      region,
      dates,
      times,
      menus,
      responses,
      confirmedSchedule: null,
      createdAt: new Date().toISOString(),
    };

    rooms[id] = room;
    saveRooms(rooms);

    res.status(201).json({ room });
  });

  app.post('/api/rooms/:id/responses', (req: Request, res: Response) => {
    const roomId = String(req.params.id || '').trim();
    const room = rooms[roomId];
    if (!room) {
      res.status(404).json({ error: '모임 방을 찾을 수 없습니다.' });
      return;
    }

    const body = req.body as {
      name?: string;
      slots?: string[];
      menus?: string[];
    };

    const name = (body.name || '').trim();
    const slots = Array.isArray(body.slots) ? body.slots.filter(Boolean) : [];
    const menus = Array.isArray(body.menus) ? body.menus.filter(Boolean) : [];

    if (!name) {
      res.status(400).json({ error: '이름 또는 닉네임을 입력해주세요.' });
      return;
    }
    if (slots.length === 0 || menus.length === 0) {
      res.status(400).json({ error: '가능한 시간대와 선호 메뉴를 최소 1개 이상 선택해주세요.' });
      return;
    }

    const nextEntry: ParticipantResponse = {
      name,
      slots,
      menus,
      updatedAt: new Date().toISOString(),
    };

    const existingIndex = room.responses.findIndex(
      (r) => r.name.toLowerCase() === name.toLowerCase()
    );
    if (existingIndex >= 0) {
      room.responses[existingIndex] = nextEntry;
    } else {
      room.responses.push(nextEntry);
    }

    saveRooms(rooms);
    res.json({ room });
  });

  app.delete('/api/rooms/:id/responses/:name', (req: Request, res: Response) => {
    const roomId = String(req.params.id || '').trim();
    const targetName = decodeURIComponent(String(req.params.name || '').trim());
    const room = rooms[roomId];
    if (!room) {
      res.status(404).json({ error: '모임 방을 찾을 수 없습니다.' });
      return;
    }

    room.responses = room.responses.filter((r) => r.name !== targetName);
    saveRooms(rooms);
    res.json({ room });
  });

  app.post('/api/rooms/:id/confirm', (req: Request, res: Response) => {
    const roomId = String(req.params.id || '').trim();
    const room = rooms[roomId];
    if (!room) {
      res.status(404).json({ error: '모임 방을 찾을 수 없습니다.' });
      return;
    }

    const body = req.body as {
      dateTime?: string;
      menu?: string;
      placeName?: string;
      couponText?: string;
    };

    const dateTime = (body.dateTime || '').trim();
    const menu = (body.menu || '').trim();
    if (!dateTime || !menu) {
      res.status(400).json({ error: '확정할 시간과 메뉴 정보가 필요합니다.' });
      return;
    }

    const confirmed: ConfirmedSchedule = {
      id: `sch-${Date.now().toString(36)}`,
      roomId: room.id,
      title: room.title,
      region: room.region,
      dateTime,
      menu,
      participantCount: room.responses.length,
      participants: room.responses.map((r) => r.name),
      placeName: body.placeName?.trim() || undefined,
      couponText: body.couponText?.trim() || undefined,
      confirmedAt: new Date().toISOString(),
    };

    room.confirmedSchedule = confirmed;
    saveRooms(rooms);
    res.json({ room, confirmedSchedule: confirmed });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Mannayo server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
