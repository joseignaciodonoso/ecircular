
import { Lot, LotStatus, Bid, AuditLog, Agency, GuaranteeRequest } from './types';

const now = new Date();
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 15);

const LOREM_IPSUM = "Bien fiscal en excelente estado, evaluado bajo criterios de economía circular para su pronta reintegración al mercado. Incluye documentación técnica completa y manuales originales.";

export const MOCK_GUARANTEE_REQUESTS: GuaranteeRequest[] = [
  { id: 'GR-001', userRut: '12.345.678-9', userName: 'John Doe', amount: 250000, timestamp: new Date(now.getTime() - 1800000), status: 'PENDING', bankName: 'Banco Estado', voucherId: 'V-992211' },
  { id: 'GR-004', userRut: '11.111.111-1', userName: 'Robert Brown', amount: 250000, timestamp: new Date(now.getTime() - 86400000), status: 'APPROVED', bankName: 'Banco de Chile', voucherId: 'V-992200' },
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'log-1', timestamp: new Date(now.getTime() - 3600000), userRut: '12.345.678-9', userName: 'John Doe Admin', action: 'APROBACIÓN_GARANTÍA', module: 'Garantías', details: 'Aprobación registro ID-9922' },
];

export const MOCK_AGENCIES: Agency[] = [
  { id: 'A-001', name: 'Ministerio de Hacienda', rut: '60.000.000-0', contactName: 'Alice Johnson', email: 'alice.johnson@agency.gov', phone: '+555 0101', bankName: 'Banco Estado', accountType: 'Checking', accountNumber: '111222333', status: 'Activo', bankStatus: 'COMPLETO' },
  { id: 'A-002', name: 'Poder Judicial', rut: '60.000.000-1', contactName: 'Bob Wilson', email: 'bob.wilson@agency.gov', phone: '+555 0102', status: 'Activo', bankStatus: 'PENDIENTE' },
];

export const MOCK_LOTS: Lot[] = [
  {
    id: 'L-1001',
    title: 'Lote 15 Notebooks HP ProBook',
    description: "Equipos de oficina retirados por renovación tecnológica. Procesadores i5, 8GB RAM. Funcionamiento verificado.",
    category: 'Tecnología',
    region: 'Región Metropolitana',
    basePrice: 1500000,
    currentPrice: 1650000,
    imageUrls: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&q=80&w=1000'
    ],
    status: LotStatus.ACTIVE,
    startTime: yesterday,
    endTime: inThreeDays,
    bids: [
      { id: 'b1', lotId: 'L-1001', bidderAlias: 'John D.', bidderFullName: 'John Doe', bidderRut: '12.345.678-9', amount: 1650000, timestamp: now },
    ],
    ownerAgency: 'Ministerio de Hacienda',
    technicalReport: LOREM_IPSUM,
    origin: 'Baja Fiscal',
    circularPath: "Reacondicionamiento para mercado secundario.",
    isFeatured: true
  },
  {
    id: 'L-1002',
    title: 'Mobiliario de Oficina Ergonómico',
    description: "Sillas y escritorios de alta gama. Estado 9/10.",
    category: 'Oficina',
    region: 'Región de Valparaíso',
    basePrice: 800000,
    currentPrice: 800000,
    imageUrls: ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1000'],
    status: LotStatus.ACTIVE,
    startTime: yesterday,
    endTime: tomorrow,
    bids: [],
    ownerAgency: 'Poder Judicial',
    technicalReport: LOREM_IPSUM,
    origin: 'Baja Fiscal',
    circularPath: "Donación parcial y remate de excedentes."
  }
];
