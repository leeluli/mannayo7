export type AppTab = 'create' | 'join' | 'result' | 'calendar';

export interface ParticipantResponse {
  name: string;
  slots: string[];
  menus: string[];
  updatedAt: string;
}

export interface ConfirmedSchedule {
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

export interface Room {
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

export interface RecommendedPlace {
  id: string;
  name: string;
  category: string;
  desc: string;
  rating: number;
  reviewCount: number;
  distance: string;
  priceRange: string;
  couponTitle: string;
  couponCode: string;
  features: string[];
}
