export type Currency = "IRR" | "USD" | "EUR";

export type EntityStatus =
  | "draft"
  | "active"
  | "paused"
  | "closed"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "published";

export type TripType = "oneway" | "roundtrip";

export type OrderStatus =
  | "request_submitted"
  | "supplier_review"
  | "confirmed"
  | "rejected"
  | "expired";

export type CancellationStatus =
  | "submitted"
  | "supplier_review"
  | "supplier_approved"
  | "supplier_rejected"
  | "snapptrip_finalized";

export interface SupplierOrganization {
  id: string;
  name: string;
  legalName: string;
  city: string;
  contactEmail: string;
  contactPhone: string;
  verificationStatus: "verified" | "pending" | "suspended";
  commercialOwner: string;
  contractCode: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface SupplierUser {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  status: "active" | "invited" | "disabled";
  lastSeenAt: string;
}

export interface AuditLog {
  id: string;
  organizationId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
  before: string;
  after: string;
}

export interface FlightInventory {
  id: string;
  organizationId: string;
  title: string;
  tripType: TripType;
  origin: string;
  destination: string;
  airline: string;
  departureDate: string;
  returnDate?: string;
  capacity: number;
  remaining: number;
  basePrice: number;
  currency: Currency;
  status: EntityStatus;
}

export interface HotelInventory {
  id: string;
  organizationId: string;
  title: string;
  city: string;
  hotelName: string;
  roomType: string;
  boardType: string;
  checkIn: string;
  checkOut: string;
  capacity: number;
  remaining: number;
  nightlyPrice: number;
  currency: Currency;
  status: EntityStatus;
}

export interface InventoryTemplate {
  id: string;
  organizationId: string;
  name: string;
  type: "flight" | "hotel" | "tour";
  description: string;
  defaults: string[];
  updatedAt: string;
}

export interface OptionalService {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  pricingMode: "included" | "optional_paid";
  price: number;
  currency: Currency;
  capacity?: number;
  status: "active" | "paused";
}

export interface TourPackage {
  id: string;
  organizationId: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  flightInventoryIds: string[];
  hotelInventoryIds: string[];
  includedServiceIds: string[];
  optionalServiceIds: string[];
  packagePrice: number;
  currency: Currency;
  capacity: number;
  remaining: number;
  status: EntityStatus;
  approvalNote?: string;
}

export interface MarketplaceOrder {
  id: string;
  organizationId: string;
  packageId: string;
  channel: "Snapptrip Web" | "Snapptrip App" | "B2B";
  customerName: string;
  passengers: number;
  requestedAt: string;
  expiresAt: string;
  status: OrderStatus;
  supplierNote?: string;
}

export interface CancellationRequest {
  id: string;
  organizationId: string;
  orderId: string;
  packageId: string;
  requestedBy: "customer" | "snapptrip_ops";
  reason: string;
  requestedAt: string;
  status: CancellationStatus;
  proposedRefund: number;
  currency: Currency;
  supplierDecisionNote?: string;
}

export interface MarketplaceState {
  organization: SupplierOrganization;
  roles: Role[];
  users: SupplierUser[];
  logs: AuditLog[];
  flightInventories: FlightInventory[];
  hotelInventories: HotelInventory[];
  templates: InventoryTemplate[];
  optionalServices: OptionalService[];
  packages: TourPackage[];
  orders: MarketplaceOrder[];
  cancellations: CancellationRequest[];
}
