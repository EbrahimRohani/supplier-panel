import { initialMarketplaceState } from "../data/mockData";
import type {
  AuditLog,
  CancellationRequest,
  FlightInventory,
  HotelInventory,
  InventoryTemplate,
  MarketplaceOrder,
  MarketplaceState,
  OptionalService,
  Role,
  SupplierUser,
  TourPackage,
} from "../types";

const delay = async () => new Promise((resolve) => window.setTimeout(resolve, 80));

const createAuditLog = (
  action: string,
  entityType: string,
  entityId: string,
  before: string,
  after: string,
): AuditLog => ({
  id: `log-${Date.now()}`,
  organizationId: initialMarketplaceState.organization.id,
  actorName: "Niloofar Azadi",
  action,
  entityType,
  entityId,
  timestamp: new Date().toISOString(),
  ipAddress: "127.0.0.1",
  userAgent: "Prototype session",
  before,
  after,
});

export const marketplaceApi = {
  async bootstrap(): Promise<MarketplaceState> {
    await delay();
    return structuredClone(initialMarketplaceState);
  },

  async listUsers(state: MarketplaceState): Promise<SupplierUser[]> {
    await delay();
    return state.users;
  },

  async listRoles(state: MarketplaceState): Promise<Role[]> {
    await delay();
    return state.roles;
  },

  async listLogs(state: MarketplaceState): Promise<AuditLog[]> {
    await delay();
    return state.logs;
  },

  async createFlightInventory(
    state: MarketplaceState,
    inventory: Omit<FlightInventory, "id" | "organizationId" | "remaining">,
  ): Promise<MarketplaceState> {
    await delay();
    const item: FlightInventory = {
      ...inventory,
      id: `flt-${Date.now()}`,
      organizationId: state.organization.id,
      remaining: inventory.capacity,
    };
    return {
      ...state,
      flightInventories: [item, ...state.flightInventories],
      logs: [
        createAuditLog("Created flight inventory", "FlightInventory", item.id, "None", item.title),
        ...state.logs,
      ],
    };
  },

  async updateFlightInventory(
    state: MarketplaceState,
    id: string,
    patch: Partial<FlightInventory>,
  ): Promise<MarketplaceState> {
    await delay();
    const previous = state.flightInventories.find((item) => item.id === id);
    return {
      ...state,
      flightInventories: state.flightInventories.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      logs: previous
        ? [createAuditLog("Updated flight inventory", "FlightInventory", id, previous.status, patch.status ?? previous.status), ...state.logs]
        : state.logs,
    };
  },

  async createHotelInventory(
    state: MarketplaceState,
    inventory: Omit<HotelInventory, "id" | "organizationId" | "remaining">,
  ): Promise<MarketplaceState> {
    await delay();
    const item: HotelInventory = {
      ...inventory,
      id: `hot-${Date.now()}`,
      organizationId: state.organization.id,
      remaining: inventory.capacity,
    };
    return {
      ...state,
      hotelInventories: [item, ...state.hotelInventories],
      logs: [
        createAuditLog("Created hotel inventory", "HotelInventory", item.id, "None", item.title),
        ...state.logs,
      ],
    };
  },

  async updateHotelInventory(
    state: MarketplaceState,
    id: string,
    patch: Partial<HotelInventory>,
  ): Promise<MarketplaceState> {
    await delay();
    const previous = state.hotelInventories.find((item) => item.id === id);
    return {
      ...state,
      hotelInventories: state.hotelInventories.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      logs: previous
        ? [createAuditLog("Updated hotel inventory", "HotelInventory", id, previous.status, patch.status ?? previous.status), ...state.logs]
        : state.logs,
    };
  },

  async createTemplate(
    state: MarketplaceState,
    template: Omit<InventoryTemplate, "id" | "organizationId" | "updatedAt">,
  ): Promise<MarketplaceState> {
    await delay();
    const item: InventoryTemplate = {
      ...template,
      id: `tpl-${Date.now()}`,
      organizationId: state.organization.id,
      updatedAt: new Date().toISOString(),
    };
    return {
      ...state,
      templates: [item, ...state.templates],
      logs: [createAuditLog("Created inventory template", "InventoryTemplate", item.id, "None", item.name), ...state.logs],
    };
  },

  async createOptionalService(
    state: MarketplaceState,
    service: Omit<OptionalService, "id" | "organizationId">,
  ): Promise<MarketplaceState> {
    await delay();
    const item: OptionalService = {
      ...service,
      id: `svc-${Date.now()}`,
      organizationId: state.organization.id,
    };
    return {
      ...state,
      optionalServices: [item, ...state.optionalServices],
      logs: [createAuditLog("Created optional service", "OptionalService", item.id, "None", item.name), ...state.logs],
    };
  },

  async createTourPackage(
    state: MarketplaceState,
    tourPackage: Omit<TourPackage, "id" | "organizationId" | "remaining">,
  ): Promise<MarketplaceState> {
    await delay();
    const item: TourPackage = {
      ...tourPackage,
      id: `pkg-${Date.now()}`,
      organizationId: state.organization.id,
      remaining: tourPackage.capacity,
    };
    return {
      ...state,
      packages: [item, ...state.packages],
      logs: [createAuditLog("Created tour package", "TourPackage", item.id, "None", item.title), ...state.logs],
    };
  },

  async updatePackageStatus(
    state: MarketplaceState,
    id: string,
    status: TourPackage["status"],
  ): Promise<MarketplaceState> {
    await delay();
    const previous = state.packages.find((item) => item.id === id);
    return {
      ...state,
      packages: state.packages.map((item) => (item.id === id ? { ...item, status } : item)),
      logs: previous
        ? [createAuditLog("Updated package status", "TourPackage", id, previous.status, status), ...state.logs]
        : state.logs,
    };
  },

  async respondToOrder(
    state: MarketplaceState,
    id: string,
    status: MarketplaceOrder["status"],
    supplierNote: string,
  ): Promise<MarketplaceState> {
    await delay();
    const previous = state.orders.find((item) => item.id === id);
    return {
      ...state,
      orders: state.orders.map((item) => (item.id === id ? { ...item, status, supplierNote } : item)),
      logs: previous
        ? [createAuditLog("Responded to order", "MarketplaceOrder", id, previous.status, status), ...state.logs]
        : state.logs,
    };
  },

  async respondToCancellation(
    state: MarketplaceState,
    id: string,
    status: CancellationRequest["status"],
    proposedRefund: number,
    supplierDecisionNote: string,
  ): Promise<MarketplaceState> {
    await delay();
    const previous = state.cancellations.find((item) => item.id === id);
    return {
      ...state,
      cancellations: state.cancellations.map((item) =>
        item.id === id ? { ...item, status, proposedRefund, supplierDecisionNote } : item,
      ),
      logs: previous
        ? [createAuditLog("Responded to cancellation", "CancellationRequest", id, previous.status, status), ...state.logs]
        : state.logs,
    };
  },
};
