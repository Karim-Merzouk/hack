export enum DeliveryStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  TRANSFERRED_PARTNER = 'TRANSFERRED_PARTNER',
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  address: string;
  wilaya: string;
  geo: { lat: number; lng: number };
}

export interface Parcel {
  trackingId: string;
  weight: number; // kg
  price: number; // DZD
  isCod: boolean; // Cash on Delivery
}

export interface DeliveryTask {
  id: string;
  client: Client;
  parcel: Parcel;
  status: DeliveryStatus;
  priorityScore: number; // For optimization
  estimatedTime: string;
}

export interface Partner {
  id: string;
  name: string;
  type: 'GROCERY' | 'KIOSK' | 'PHARMACY';
  distance: string; // e.g. "200m"
  address: string;
  rating: number;
  geo: { lat: number; lng: number };
}

export type AppView = 'DASHBOARD' | 'DELIVERY_DETAILS' | 'PARTNER_SELECTION' | 'VALIDATION' | 'ROUTE_MAP';
