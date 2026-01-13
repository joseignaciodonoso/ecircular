
export enum UserRole {
  PUBLIC = 'Público',
  PARTICIPANT = 'Participante',
  ADMIN = 'Administrador',
  AUDITOR = 'Auditor'
}

export enum LotStatus {
  PENDING = 'Pendiente',
  ACTIVE = 'Activo',
  SOLD = 'Adjudicado',
  UNSOLD = 'Desierto',
  REJECTED = 'Rechazado'
}

export interface Bid {
  id: string;
  lotId: string;
  bidderAlias: string;
  bidderFullName?: string; // Solo visible para Auditor
  bidderRut?: string;      // Solo visible para Auditor
  amount: number;
  timestamp: Date;
  isAutoBid?: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: Date;
  userRut: string;
  userName: string;
  action: string;
  module: string;
  details: string;
}

export interface Agency {
  id: string;
  name: string;
  rut: string;
  contactName: string;
  email: string;
  phone: string;
  bankName?: string;
  accountType?: string;
  accountNumber?: string;
  status: 'Activo' | 'Inactivo';
  bankStatus: 'COMPLETO' | 'PENDIENTE';
}

export interface GuaranteeRequest {
  id: string;
  userRut: string;
  userName: string;
  amount: number;
  timestamp: Date;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  bankName: string;
  voucherId: string;
  comment?: string;
}

export interface Lot {
  id: string;
  title: string;
  description: string;
  category: string;
  region: string;
  basePrice: number;
  currentPrice: number;
  imageUrls: string[]; // Actualizado a array
  status: LotStatus;
  startTime: Date;
  endTime: Date;
  bids: Bid[];
  technicalReport: string;
  ownerAgency: string;
  origin: 'Decomiso' | 'Baja Fiscal' | 'Incautación';
  circularPath: string; 
  isFeatured?: boolean; 
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: Date;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface UserSession {
  rut: string;
  name: string;
  role: UserRole;
  isLoggedIn: boolean;
  guaranteePaid: boolean;
  guaranteeStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'NONE';
  notifications: Notification[];
  wishlist: string[];
}
