export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number;
  username: string;
  role: string;
}

export interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  password?: string;
  role: string;
  active: boolean;
  deleted: boolean;
  deletedAt: string | null;
}

export interface Room {
  id: number;
  roomCode: string;
  building: string;
  floor: number;
  capacity: number;
  currentOccupancy: number;
  status: string;
  deleted: boolean;
  deletedAt: string | null;
}

export interface Bed {
  id: number;
  bedCode: string;
  roomId: number;
  status: string;
  deleted: boolean;
  deletedAt: string | null;
}

export interface UtilityBill {
  id: number;
  roomId: number;
  billingMonth: string;
  electricityKwh: number;
  waterM3: number;
  totalAmount: number;
  status: string;
  deleted: boolean;
  deletedAt: string | null;
}

export interface Asset {
  id: number;
  assetCode: string;
  name: string;
  category: string;
  quantity: number;
  status: string;
  deleted: boolean;
  deletedAt: string | null;
}

export interface NotificationItem {
  id: number;
  title: string;
  content: string;
  type: "REGISTRATION" | "BILL" | "MAINTENANCE" | "SYSTEM";
  referenceId: number | null;
  isRead: boolean;
  createdAt: string;
}

