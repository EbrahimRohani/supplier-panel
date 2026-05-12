import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { marketplaceApi } from "./services/mockMarketplaceApi";
import type {
  Currency,
  EntityStatus,
  FlightInventory,
  HotelInventory,
  InventoryTemplate,
  MarketplaceState,
  OptionalService,
  TourPackage,
  TripType,
} from "./types";

type ViewId =
  | "dashboard"
  | "profile"
  | "users"
  | "logs"
  | "flights"
  | "flightCalendar"
  | "templates"
  | "hotels"
  | "hotelCalendar"
  | "packages"
  | "services"
  | "orders"
  | "cancellations";

const navItems: { id: ViewId; label: string; group: string }[] = [
  { id: "dashboard", label: "Dashboard", group: "Overview" },
  { id: "profile", label: "Profile", group: "Overview" },
  { id: "users", label: "Users & Roles", group: "Governance" },
  { id: "logs", label: "User Logs", group: "Governance" },
  { id: "flights", label: "Flight Inventory", group: "Inventory" },
  { id: "flightCalendar", label: "Flight Calendar", group: "Inventory" },
  { id: "templates", label: "Inventory Templates", group: "Inventory" },
  { id: "hotels", label: "Hotel Inventory", group: "Inventory" },
  { id: "hotelCalendar", label: "Hotel Calendar", group: "Inventory" },
  { id: "packages", label: "Tour Packages", group: "Commerce" },
  { id: "services", label: "Optional Services", group: "Commerce" },
  { id: "orders", label: "Orders", group: "Operations" },
  { id: "cancellations", label: "Cancellations", group: "Operations" },
];

const statusLabels: Record<string, string> = {
  active: "Active",
  draft: "Draft",
  paused: "Paused",
  closed: "Closed",
  pending_approval: "Pending Approval",
  approved: "Approved",
  rejected: "Rejected",
  published: "Published",
  request_submitted: "Request Submitted",
  supplier_review: "Supplier Review",
  confirmed: "Confirmed",
  expired: "Expired",
  submitted: "Submitted",
  supplier_approved: "Supplier Approved",
  supplier_rejected: "Supplier Rejected",
  snapptrip_finalized: "Snapptrip Finalized",
  verified: "Verified",
  pending: "Pending",
  suspended: "Suspended",
  invited: "Invited",
  disabled: "Disabled",
};

const permissions = [
  "profile.manage",
  "users.manage",
  "inventory.manage",
  "inventory.update",
  "packages.manage",
  "orders.respond",
  "cancellations.respond",
  "read.all",
];

function formatMoney(value: number, currency: Currency = "IRR") {
  return `${currency} ${value.toLocaleString("en-US")}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { month: "short", day: "2-digit", year: "numeric" }).format(new Date(value));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function labelForStatus(status: string) {
  return statusLabels[status] ?? status;
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`status status-${status.replaceAll("_", "-")}`}>{labelForStatus(status)}</span>;
}

function PageHeader({
  title,
  kicker,
  actions,
}: {
  title: string;
  kicker: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </div>
  );
}

function Field({
  label,
  children,
  wide,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={wide ? "field field-wide" : "field"}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <span>{body}</span>
    </div>
  );
}

function App() {
  const [marketplace, setMarketplace] = useState<MarketplaceState | null>(null);
  const [activeView, setActiveView] = useState<ViewId>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    marketplaceApi.bootstrap().then(setMarketplace);
  }, []);

  if (!marketplace) {
    return (
      <div className="loading-screen">
        <div className="loading-mark">S</div>
        <p>Loading supplier marketplace panel...</p>
      </div>
    );
  }

  const activeItem = navItems.find((item) => item.id === activeView) ?? navItems[0];

  return (
    <div className="app-shell">
      <aside className={mobileNavOpen ? "sidebar sidebar-open" : "sidebar"}>
        <div className="brand-block">
          <div className="brand-mark">S</div>
          <div>
            <strong>Snapptrip</strong>
            <span>Supplier Marketplace</span>
          </div>
        </div>
        <nav className="main-nav" aria-label="Main navigation">
          {Array.from(new Set(navItems.map((item) => item.group))).map((group) => (
            <div className="nav-group" key={group}>
              <p>{group}</p>
              {navItems
                .filter((item) => item.group === group)
                .map((item) => (
                  <button
                    className={activeView === item.id ? "nav-link nav-link-active" : "nav-link"}
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      setMobileNavOpen(false);
                    }}
                  >
                    <span>{item.label.slice(0, 2).toUpperCase()}</span>
                    {item.label}
                  </button>
                ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="content-shell">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNavOpen((isOpen) => !isOpen)}>
            Menu
          </button>
          <div>
            <span>{activeItem.group}</span>
            <strong>{activeItem.label}</strong>
          </div>
          <div className="topbar-account">
            <StatusBadge status={marketplace.organization.verificationStatus} />
            <span>{marketplace.organization.name}</span>
          </div>
        </header>

        {activeView === "dashboard" && <DashboardView marketplace={marketplace} />}
        {activeView === "profile" && <ProfileView marketplace={marketplace} />}
        {activeView === "users" && <UsersRolesView marketplace={marketplace} />}
        {activeView === "logs" && <LogsView marketplace={marketplace} />}
        {activeView === "flights" && <FlightsView marketplace={marketplace} setMarketplace={setMarketplace} />}
        {activeView === "flightCalendar" && <FlightCalendarView marketplace={marketplace} />}
        {activeView === "templates" && <TemplatesView marketplace={marketplace} setMarketplace={setMarketplace} />}
        {activeView === "hotels" && <HotelsView marketplace={marketplace} setMarketplace={setMarketplace} />}
        {activeView === "hotelCalendar" && <HotelCalendarView marketplace={marketplace} />}
        {activeView === "packages" && <PackagesView marketplace={marketplace} setMarketplace={setMarketplace} />}
        {activeView === "services" && <ServicesView marketplace={marketplace} setMarketplace={setMarketplace} />}
        {activeView === "orders" && <OrdersView marketplace={marketplace} setMarketplace={setMarketplace} />}
        {activeView === "cancellations" && <CancellationsView marketplace={marketplace} setMarketplace={setMarketplace} />}
      </main>
    </div>
  );
}

function DashboardView({ marketplace }: { marketplace: MarketplaceState }) {
  const pendingOrders = marketplace.orders.filter((order) => order.status === "supplier_review").length;
  const pendingCancellations = marketplace.cancellations.filter((item) => item.status === "supplier_review").length;
  const publishedPackages = marketplace.packages.filter((item) => item.status === "published").length;
  const activeInventory =
    marketplace.flightInventories.filter((item) => item.status === "active").length +
    marketplace.hotelInventories.filter((item) => item.status === "active").length;

  return (
    <section className="page-section">
      <PageHeader
        title="Supplier operations cockpit"
        kicker="End-to-end tour marketplace MVP"
        actions={<button className="primary-button">Export Snapshot</button>}
      />

      <div className="metrics-grid">
        <MetricCard label="Published packages" value={publishedPackages.toString()} tone="green" />
        <MetricCard label="Active inventory blocks" value={activeInventory.toString()} tone="blue" />
        <MetricCard label="Orders needing action" value={pendingOrders.toString()} tone="amber" />
        <MetricCard label="Cancellations needing action" value={pendingCancellations.toString()} tone="red" />
      </div>

      <div className="dashboard-grid">
        <div className="panel panel-large">
          <div className="panel-heading">
            <div>
              <p className="kicker">Package pipeline</p>
              <h2>Marketplace readiness</h2>
            </div>
          </div>
          <div className="pipeline-list">
            {marketplace.packages.map((tourPackage) => (
              <div className="pipeline-row" key={tourPackage.id}>
                <div>
                  <strong>{tourPackage.title}</strong>
                  <span>
                    {tourPackage.destination} - {formatDate(tourPackage.startDate)} to {formatDate(tourPackage.endDate)}
                  </span>
                </div>
                <div className="pipeline-meta">
                  <span>{tourPackage.remaining} seats left</span>
                  <StatusBadge status={tourPackage.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="kicker">Recent audit trail</p>
              <h2>Latest changes</h2>
            </div>
          </div>
          <div className="timeline">
            {marketplace.logs.slice(0, 5).map((log) => (
              <div className="timeline-item" key={log.id}>
                <span>{formatDateTime(log.timestamp)}</span>
                <strong>{log.action}</strong>
                <p>
                  {log.actorName} changed {log.entityType} from {log.before} to {log.after}.
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({ label, value, tone }: { label: string; value: string; tone: "green" | "blue" | "amber" | "red" }) {
  return (
    <div className={`metric-card metric-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ProfileView({ marketplace }: { marketplace: MarketplaceState }) {
  const { organization } = marketplace;
  return (
    <section className="page-section">
      <PageHeader title="Supplier profile" kicker="Verified agency identity and commercial setup" />
      <div className="profile-layout">
        <div className="profile-summary">
          <div className="avatar-block">AS</div>
          <h2>{organization.name}</h2>
          <p>{organization.legalName}</p>
          <StatusBadge status={organization.verificationStatus} />
        </div>
        <div className="details-grid">
          <Detail label="City" value={organization.city} />
          <Detail label="Contact email" value={organization.contactEmail} />
          <Detail label="Contact phone" value={organization.contactPhone} />
          <Detail label="Contract code" value={organization.contractCode} />
          <Detail label="Commercial owner" value={organization.commercialOwner} />
          <Detail label="Supplier model" value="Vetted supplier, package approval required" />
        </div>
      </div>
      <div className="notice-band">
        Finance, wallet, financial balance sheet, debit notes, and invoicing are intentionally deferred from this MVP.
      </div>
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function UsersRolesView({ marketplace }: { marketplace: MarketplaceState }) {
  return (
    <section className="page-section">
      <PageHeader title="Users & roles" kicker="Supplier access control and operational permissions" />
      <div className="split-layout">
        <div className="panel panel-large">
          <div className="panel-heading">
            <h2>Supplier users</h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last seen</th>
                </tr>
              </thead>
              <tbody>
                {marketplace.users.map((user) => {
                  const role = marketplace.roles.find((item) => item.id === user.roleId);
                  return (
                    <tr key={user.id}>
                      <td>
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </td>
                      <td>{role?.name}</td>
                      <td>
                        <StatusBadge status={user.status} />
                      </td>
                      <td>{formatDateTime(user.lastSeenAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <div className="panel-heading">
            <h2>Permission matrix</h2>
          </div>
          <div className="permission-list">
            {marketplace.roles.map((role) => (
              <div className="permission-card" key={role.id}>
                <strong>{role.name}</strong>
                <p>{role.description}</p>
                <div className="permission-tags">
                  {permissions.map((permission) => (
                    <span className={role.permissions.includes(permission) ? "tag tag-on" : "tag"} key={permission}>
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function LogsView({ marketplace }: { marketplace: MarketplaceState }) {
  const [query, setQuery] = useState("");
  const filteredLogs = marketplace.logs.filter((log) =>
    `${log.actorName} ${log.action} ${log.entityType} ${log.entityId}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section className="page-section">
      <PageHeader
        title="Compliance-grade user logs"
        kicker="Actor, entity, before-after state, device, and IP visibility"
        actions={
          <input
            className="search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search logs"
          />
        }
      />
      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Before</th>
                <th>After</th>
                <th>IP / Device</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td>{formatDateTime(log.timestamp)}</td>
                  <td>{log.actorName}</td>
                  <td>{log.action}</td>
                  <td>
                    <strong>{log.entityType}</strong>
                    <span>{log.entityId}</span>
                  </td>
                  <td>{log.before}</td>
                  <td>{log.after}</td>
                  <td>
                    <strong>{log.ipAddress}</strong>
                    <span>{log.userAgent}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function FlightsView({
  marketplace,
  setMarketplace,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [tripFilter, setTripFilter] = useState<TripType | "all">("all");
  const visibleFlights = marketplace.flightInventories.filter((flight) => tripFilter === "all" || flight.tripType === tripFilter);

  return (
    <section className="page-section">
      <PageHeader
        title="Flight inventory creation"
        kicker="Create supplier-owned blocks, then manage capacity and prices"
        actions={<button className="primary-button" onClick={() => setShowForm((showing) => !showing)}>New Flight Block</button>}
      />
      <div className="toolbar">
        <button className={tripFilter === "all" ? "segmented active" : "segmented"} onClick={() => setTripFilter("all")}>All</button>
        <button className={tripFilter === "oneway" ? "segmented active" : "segmented"} onClick={() => setTripFilter("oneway")}>One-way</button>
        <button className={tripFilter === "roundtrip" ? "segmented active" : "segmented"} onClick={() => setTripFilter("roundtrip")}>Round-trip</button>
      </div>
      {showForm ? (
        <FlightForm
          marketplace={marketplace}
          setMarketplace={setMarketplace}
          onDone={() => setShowForm(false)}
        />
      ) : null}
      <div className="panel">
        <InventoryFlightTable
          flights={visibleFlights}
          onStatusChange={async (id, status) =>
            setMarketplace(await marketplaceApi.updateFlightInventory(marketplace, id, { status }))
          }
        />
      </div>
    </section>
  );
}

function FlightForm({
  marketplace,
  setMarketplace,
  onDone,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
  onDone: () => void;
}) {
  const [form, setForm] = useState<Omit<FlightInventory, "id" | "organizationId" | "remaining">>({
    title: "",
    tripType: "roundtrip",
    origin: "IKA",
    destination: "",
    airline: "",
    departureDate: "2026-06-20",
    returnDate: "2026-06-27",
    capacity: 20,
    basePrice: 150000000,
    currency: "IRR",
    status: "draft",
  });

  return (
    <form
      className="form-panel"
      onSubmit={async (event) => {
        event.preventDefault();
        const payload = form.tripType === "oneway" ? { ...form, returnDate: undefined } : form;
        setMarketplace(await marketplaceApi.createFlightInventory(marketplace, payload));
        onDone();
      }}
    >
      <Field label="Title" wide>
        <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
      </Field>
      <Field label="Trip type">
        <select
          value={form.tripType}
          onChange={(event) => setForm({ ...form, tripType: event.target.value as TripType })}
        >
          <option value="oneway">One-way</option>
          <option value="roundtrip">Round-trip</option>
        </select>
      </Field>
      <Field label="Airline">
        <input value={form.airline} onChange={(event) => setForm({ ...form, airline: event.target.value })} required />
      </Field>
      <Field label="Origin">
        <input value={form.origin} onChange={(event) => setForm({ ...form, origin: event.target.value.toUpperCase() })} required />
      </Field>
      <Field label="Destination">
        <input value={form.destination} onChange={(event) => setForm({ ...form, destination: event.target.value.toUpperCase() })} required />
      </Field>
      <Field label="Departure">
        <input type="date" value={form.departureDate} onChange={(event) => setForm({ ...form, departureDate: event.target.value })} required />
      </Field>
      <Field label="Return">
        <input
          type="date"
          value={form.returnDate ?? ""}
          onChange={(event) => setForm({ ...form, returnDate: event.target.value })}
          disabled={form.tripType === "oneway"}
        />
      </Field>
      <Field label="Capacity">
        <input type="number" min="1" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: Number(event.target.value) })} />
      </Field>
      <Field label="Base price">
        <input type="number" min="0" value={form.basePrice} onChange={(event) => setForm({ ...form, basePrice: Number(event.target.value) })} />
      </Field>
      <Field label="Status">
        <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as EntityStatus })}>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
        </select>
      </Field>
      <div className="form-actions">
        <button className="secondary-button" type="button" onClick={onDone}>Cancel</button>
        <button className="primary-button" type="submit">Create Flight Block</button>
      </div>
    </form>
  );
}

function InventoryFlightTable({
  flights,
  onStatusChange,
}: {
  flights: FlightInventory[];
  onStatusChange: (id: string, status: EntityStatus) => void;
}) {
  if (!flights.length) {
    return <EmptyState title="No flight blocks found" body="Create a one-way or round-trip block to start bundling tours." />;
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Flight block</th>
            <th>Route</th>
            <th>Trip</th>
            <th>Dates</th>
            <th>Capacity</th>
            <th>Price</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {flights.map((flight) => (
            <tr key={flight.id}>
              <td>
                <strong>{flight.title}</strong>
                <span>{flight.airline}</span>
              </td>
              <td>{flight.origin} to {flight.destination}</td>
              <td>{flight.tripType === "oneway" ? "One-way" : "Round-trip"}</td>
              <td>{formatDate(flight.departureDate)}{flight.returnDate ? ` - ${formatDate(flight.returnDate)}` : ""}</td>
              <td>{flight.remaining} / {flight.capacity}</td>
              <td>{formatMoney(flight.basePrice, flight.currency)}</td>
              <td><StatusBadge status={flight.status} /></td>
              <td>
                <select value={flight.status} onChange={(event) => onStatusChange(flight.id, event.target.value as EntityStatus)}>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="closed">Closed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FlightCalendarView({ marketplace }: { marketplace: MarketplaceState }) {
  const [tripType, setTripType] = useState<TripType | "all">("all");
  const entries = marketplace.flightInventories.filter((flight) => tripType === "all" || flight.tripType === tripType);
  return (
    <section className="page-section">
      <PageHeader title="Flight price and inventory calendar" kicker="Capacity and price by departure date and trip type" />
      <div className="toolbar">
        <button className={tripType === "all" ? "segmented active" : "segmented"} onClick={() => setTripType("all")}>All</button>
        <button className={tripType === "oneway" ? "segmented active" : "segmented"} onClick={() => setTripType("oneway")}>One-way</button>
        <button className={tripType === "roundtrip" ? "segmented active" : "segmented"} onClick={() => setTripType("roundtrip")}>Round-trip</button>
      </div>
      <CalendarGrid
        entries={entries.map((flight) => ({
          id: flight.id,
          title: `${flight.origin}-${flight.destination}`,
          date: flight.departureDate,
          price: flight.basePrice,
          currency: flight.currency,
          remaining: flight.remaining,
          capacity: flight.capacity,
          status: flight.status,
          detail: flight.tripType === "oneway" ? "One-way" : "Round-trip",
        }))}
      />
    </section>
  );
}

function HotelsView({
  marketplace,
  setMarketplace,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  return (
    <section className="page-section">
      <PageHeader
        title="Hotel inventory creation"
        kicker="Create hotel allocations, room capacities, board plans, and prices"
        actions={<button className="primary-button" onClick={() => setShowForm((showing) => !showing)}>New Hotel Allocation</button>}
      />
      {showForm ? (
        <HotelForm marketplace={marketplace} setMarketplace={setMarketplace} onDone={() => setShowForm(false)} />
      ) : null}
      <div className="panel">
        <InventoryHotelTable
          hotels={marketplace.hotelInventories}
          onStatusChange={async (id, status) =>
            setMarketplace(await marketplaceApi.updateHotelInventory(marketplace, id, { status }))
          }
        />
      </div>
    </section>
  );
}

function HotelForm({
  marketplace,
  setMarketplace,
  onDone,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
  onDone: () => void;
}) {
  const [form, setForm] = useState<Omit<HotelInventory, "id" | "organizationId" | "remaining">>({
    title: "",
    city: "",
    hotelName: "",
    roomType: "Double",
    boardType: "Breakfast",
    checkIn: "2026-06-20",
    checkOut: "2026-06-27",
    capacity: 12,
    nightlyPrice: 30000000,
    currency: "IRR",
    status: "draft",
  });

  return (
    <form
      className="form-panel"
      onSubmit={async (event) => {
        event.preventDefault();
        setMarketplace(await marketplaceApi.createHotelInventory(marketplace, form));
        onDone();
      }}
    >
      <Field label="Title" wide>
        <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
      </Field>
      <Field label="City">
        <input value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} required />
      </Field>
      <Field label="Hotel name">
        <input value={form.hotelName} onChange={(event) => setForm({ ...form, hotelName: event.target.value })} required />
      </Field>
      <Field label="Room type">
        <input value={form.roomType} onChange={(event) => setForm({ ...form, roomType: event.target.value })} required />
      </Field>
      <Field label="Board type">
        <select value={form.boardType} onChange={(event) => setForm({ ...form, boardType: event.target.value })}>
          <option>Room Only</option>
          <option>Breakfast</option>
          <option>Half Board</option>
          <option>Full Board</option>
        </select>
      </Field>
      <Field label="Check-in">
        <input type="date" value={form.checkIn} onChange={(event) => setForm({ ...form, checkIn: event.target.value })} required />
      </Field>
      <Field label="Check-out">
        <input type="date" value={form.checkOut} onChange={(event) => setForm({ ...form, checkOut: event.target.value })} required />
      </Field>
      <Field label="Capacity">
        <input type="number" min="1" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: Number(event.target.value) })} />
      </Field>
      <Field label="Nightly price">
        <input type="number" min="0" value={form.nightlyPrice} onChange={(event) => setForm({ ...form, nightlyPrice: Number(event.target.value) })} />
      </Field>
      <Field label="Status">
        <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as EntityStatus })}>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
        </select>
      </Field>
      <div className="form-actions">
        <button className="secondary-button" type="button" onClick={onDone}>Cancel</button>
        <button className="primary-button" type="submit">Create Hotel Allocation</button>
      </div>
    </form>
  );
}

function InventoryHotelTable({
  hotels,
  onStatusChange,
}: {
  hotels: HotelInventory[];
  onStatusChange: (id: string, status: EntityStatus) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Allocation</th>
            <th>Hotel</th>
            <th>Room</th>
            <th>Dates</th>
            <th>Capacity</th>
            <th>Nightly price</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {hotels.map((hotel) => (
            <tr key={hotel.id}>
              <td>
                <strong>{hotel.title}</strong>
                <span>{hotel.city}</span>
              </td>
              <td>{hotel.hotelName}</td>
              <td>{hotel.roomType} / {hotel.boardType}</td>
              <td>{formatDate(hotel.checkIn)} - {formatDate(hotel.checkOut)}</td>
              <td>{hotel.remaining} / {hotel.capacity}</td>
              <td>{formatMoney(hotel.nightlyPrice, hotel.currency)}</td>
              <td><StatusBadge status={hotel.status} /></td>
              <td>
                <select value={hotel.status} onChange={(event) => onStatusChange(hotel.id, event.target.value as EntityStatus)}>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="closed">Closed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HotelCalendarView({ marketplace }: { marketplace: MarketplaceState }) {
  return (
    <section className="page-section">
      <PageHeader title="Hotel price and inventory calendar" kicker="Room availability and nightly prices by check-in date" />
      <CalendarGrid
        entries={marketplace.hotelInventories.map((hotel) => ({
          id: hotel.id,
          title: `${hotel.city} / ${hotel.roomType}`,
          date: hotel.checkIn,
          price: hotel.nightlyPrice,
          currency: hotel.currency,
          remaining: hotel.remaining,
          capacity: hotel.capacity,
          status: hotel.status,
          detail: hotel.hotelName,
        }))}
      />
    </section>
  );
}

function CalendarGrid({
  entries,
}: {
  entries: {
    id: string;
    title: string;
    date: string;
    price: number;
    currency: Currency;
    remaining: number;
    capacity: number;
    status: string;
    detail: string;
  }[];
}) {
  const days = useMemo(() => {
    const today = new Date(Date.UTC(2026, 5, 1));
    return Array.from({ length: 35 }, (_, index) => {
      const date = new Date(today);
      date.setUTCDate(today.getUTCDate() + index);
      return date.toISOString().slice(0, 10);
    });
  }, []);

  return (
    <div className="calendar-grid">
      {days.map((day) => {
        const dayEntries = entries.filter((entry) => entry.date === day);
        return (
          <div className="calendar-day" key={day}>
            <span className="calendar-date">{formatDate(day)}</span>
            {dayEntries.length ? (
              dayEntries.map((entry) => (
                <div className="calendar-entry" key={entry.id}>
                  <strong>{entry.title}</strong>
                  <span>{entry.detail}</span>
                  <span>{entry.remaining}/{entry.capacity} left</span>
                  <b>{formatMoney(entry.price, entry.currency)}</b>
                  <StatusBadge status={entry.status} />
                </div>
              ))
            ) : (
              <span className="calendar-empty">No allocation</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TemplatesView({
  marketplace,
  setMarketplace,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState<InventoryTemplate["type"]>("flight");
  const [description, setDescription] = useState("");
  const [defaults, setDefaults] = useState("IRR pricing, Active after approval");

  return (
    <section className="page-section">
      <PageHeader title="Inventory template creation" kicker="Reusable presets for supplier operations teams" />
      <form
        className="compact-form"
        onSubmit={async (event) => {
          event.preventDefault();
          setMarketplace(
            await marketplaceApi.createTemplate(marketplace, {
              name,
              type,
              description,
              defaults: defaults.split(",").map((item) => item.trim()).filter(Boolean),
            }),
          );
          setName("");
          setDescription("");
        }}
      >
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Template name" required />
        <select value={type} onChange={(event) => setType(event.target.value as InventoryTemplate["type"])}>
          <option value="flight">Flight</option>
          <option value="hotel">Hotel</option>
          <option value="tour">Tour</option>
        </select>
        <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description" required />
        <input value={defaults} onChange={(event) => setDefaults(event.target.value)} placeholder="Comma-separated defaults" />
        <button className="primary-button" type="submit">Create Template</button>
      </form>
      <div className="template-grid">
        {marketplace.templates.map((template) => (
          <div className="template-card" key={template.id}>
            <span className="template-type">{template.type}</span>
            <h2>{template.name}</h2>
            <p>{template.description}</p>
            <div className="permission-tags">
              {template.defaults.map((item) => <span className="tag tag-on" key={item}>{item}</span>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ServicesView({
  marketplace,
  setMarketplace,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
}) {
  const [form, setForm] = useState<Omit<OptionalService, "id" | "organizationId">>({
    name: "",
    description: "",
    pricingMode: "included",
    price: 0,
    currency: "IRR",
    capacity: 20,
    status: "active",
  });

  return (
    <section className="page-section">
      <PageHeader title="Optional and included services" kicker="Tour leaders, transfers, city tours, and paid add-ons" />
      <form
        className="form-panel"
        onSubmit={async (event) => {
          event.preventDefault();
          setMarketplace(await marketplaceApi.createOptionalService(marketplace, form));
          setForm({ ...form, name: "", description: "", price: 0 });
        }}
      >
        <Field label="Service name">
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </Field>
        <Field label="Description" wide>
          <input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
        </Field>
        <Field label="Pricing">
          <select value={form.pricingMode} onChange={(event) => setForm({ ...form, pricingMode: event.target.value as OptionalService["pricingMode"] })}>
            <option value="included">Included</option>
            <option value="optional_paid">Optional paid</option>
          </select>
        </Field>
        <Field label="Price">
          <input type="number" value={form.price} onChange={(event) => setForm({ ...form, price: Number(event.target.value) })} />
        </Field>
        <Field label="Capacity">
          <input type="number" value={form.capacity ?? 0} onChange={(event) => setForm({ ...form, capacity: Number(event.target.value) })} />
        </Field>
        <div className="form-actions">
          <button className="primary-button" type="submit">Create Service</button>
        </div>
      </form>
      <div className="service-grid">
        {marketplace.optionalServices.map((service) => (
          <div className="service-card" key={service.id}>
            <div className="panel-heading">
              <h2>{service.name}</h2>
              <StatusBadge status={service.status} />
            </div>
            <p>{service.description}</p>
            <div className="service-meta">
              <span>{service.pricingMode === "included" ? "Included" : "Optional paid"}</span>
              <strong>{formatMoney(service.price, service.currency)}</strong>
              <span>{service.capacity ?? "Open"} capacity</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PackagesView({
  marketplace,
  setMarketplace,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  return (
    <section className="page-section">
      <PageHeader
        title="Tour inventory management"
        kicker="Bundle supplier-created flights, hotels, and services into sellable packages"
        actions={<button className="primary-button" onClick={() => setShowForm((showing) => !showing)}>New Tour Package</button>}
      />
      {showForm ? <PackageForm marketplace={marketplace} setMarketplace={setMarketplace} onDone={() => setShowForm(false)} /> : null}
      <div className="package-grid">
        {marketplace.packages.map((tourPackage) => (
          <PackageCard
            key={tourPackage.id}
            tourPackage={tourPackage}
            marketplace={marketplace}
            onStatusChange={async (status) => {
              setMarketplace(await marketplaceApi.updatePackageStatus(marketplace, tourPackage.id, status));
            }}
          />
        ))}
      </div>
    </section>
  );
}

function PackageForm({
  marketplace,
  setMarketplace,
  onDone,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
  onDone: () => void;
}) {
  const [form, setForm] = useState<Omit<TourPackage, "id" | "organizationId" | "remaining">>({
    title: "",
    destination: "",
    startDate: "2026-06-20",
    endDate: "2026-06-27",
    flightInventoryIds: marketplace.flightInventories.slice(0, 1).map((item) => item.id),
    hotelInventoryIds: marketplace.hotelInventories.slice(0, 1).map((item) => item.id),
    includedServiceIds: marketplace.optionalServices.filter((item) => item.pricingMode === "included").slice(0, 1).map((item) => item.id),
    optionalServiceIds: marketplace.optionalServices.filter((item) => item.pricingMode === "optional_paid").slice(0, 1).map((item) => item.id),
    packagePrice: 420000000,
    currency: "IRR",
    capacity: 10,
    status: "draft",
    approvalNote: "",
  });

  const toggleId = (key: "flightInventoryIds" | "hotelInventoryIds" | "includedServiceIds" | "optionalServiceIds", id: string) => {
    const current = form[key];
    setForm({
      ...form,
      [key]: current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    });
  };

  return (
    <form
      className="form-panel package-form"
      onSubmit={async (event) => {
        event.preventDefault();
        setMarketplace(await marketplaceApi.createTourPackage(marketplace, form));
        onDone();
      }}
    >
      <Field label="Package title" wide>
        <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
      </Field>
      <Field label="Destination">
        <input value={form.destination} onChange={(event) => setForm({ ...form, destination: event.target.value })} required />
      </Field>
      <Field label="Start date">
        <input type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} required />
      </Field>
      <Field label="End date">
        <input type="date" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} required />
      </Field>
      <Field label="Capacity">
        <input type="number" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: Number(event.target.value) })} />
      </Field>
      <Field label="Package price">
        <input type="number" value={form.packagePrice} onChange={(event) => setForm({ ...form, packagePrice: Number(event.target.value) })} />
      </Field>
      <Field label="Approval note" wide>
        <input value={form.approvalNote ?? ""} onChange={(event) => setForm({ ...form, approvalNote: event.target.value })} />
      </Field>
      <SelectionGroup title="Flights">
        {marketplace.flightInventories.map((flight) => (
          <label className="check-row" key={flight.id}>
            <input type="checkbox" checked={form.flightInventoryIds.includes(flight.id)} onChange={() => toggleId("flightInventoryIds", flight.id)} />
            <span>{flight.title}</span>
          </label>
        ))}
      </SelectionGroup>
      <SelectionGroup title="Hotels">
        {marketplace.hotelInventories.map((hotel) => (
          <label className="check-row" key={hotel.id}>
            <input type="checkbox" checked={form.hotelInventoryIds.includes(hotel.id)} onChange={() => toggleId("hotelInventoryIds", hotel.id)} />
            <span>{hotel.title}</span>
          </label>
        ))}
      </SelectionGroup>
      <SelectionGroup title="Included services">
        {marketplace.optionalServices.filter((service) => service.pricingMode === "included").map((service) => (
          <label className="check-row" key={service.id}>
            <input type="checkbox" checked={form.includedServiceIds.includes(service.id)} onChange={() => toggleId("includedServiceIds", service.id)} />
            <span>{service.name}</span>
          </label>
        ))}
      </SelectionGroup>
      <SelectionGroup title="Optional paid services">
        {marketplace.optionalServices.filter((service) => service.pricingMode === "optional_paid").map((service) => (
          <label className="check-row" key={service.id}>
            <input type="checkbox" checked={form.optionalServiceIds.includes(service.id)} onChange={() => toggleId("optionalServiceIds", service.id)} />
            <span>{service.name}</span>
          </label>
        ))}
      </SelectionGroup>
      <div className="form-actions">
        <button className="secondary-button" type="button" onClick={onDone}>Cancel</button>
        <button className="primary-button" type="submit">Create Package</button>
      </div>
    </form>
  );
}

function SelectionGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="selection-group">
      <strong>{title}</strong>
      <div>{children}</div>
    </div>
  );
}

function PackageCard({
  tourPackage,
  marketplace,
  onStatusChange,
}: {
  tourPackage: TourPackage;
  marketplace: MarketplaceState;
  onStatusChange: (status: TourPackage["status"]) => void;
}) {
  const flights = marketplace.flightInventories.filter((flight) => tourPackage.flightInventoryIds.includes(flight.id));
  const hotels = marketplace.hotelInventories.filter((hotel) => tourPackage.hotelInventoryIds.includes(hotel.id));
  const included = marketplace.optionalServices.filter((service) => tourPackage.includedServiceIds.includes(service.id));
  const optional = marketplace.optionalServices.filter((service) => tourPackage.optionalServiceIds.includes(service.id));
  return (
    <article className="package-card">
      <div className="panel-heading">
        <div>
          <h2>{tourPackage.title}</h2>
          <p>{tourPackage.destination} - {formatDate(tourPackage.startDate)} to {formatDate(tourPackage.endDate)}</p>
        </div>
        <StatusBadge status={tourPackage.status} />
      </div>
      <div className="package-metrics">
        <Detail label="Package price" value={formatMoney(tourPackage.packagePrice, tourPackage.currency)} />
        <Detail label="Capacity" value={`${tourPackage.remaining} / ${tourPackage.capacity}`} />
      </div>
      <div className="bundle-list">
        <strong>Flights</strong>
        {flights.map((flight) => <span key={flight.id}>{flight.origin} to {flight.destination} - {flight.airline}</span>)}
      </div>
      <div className="bundle-list">
        <strong>Hotels</strong>
        {hotels.map((hotel) => <span key={hotel.id}>{hotel.hotelName} - {hotel.roomType}</span>)}
      </div>
      <div className="bundle-list">
        <strong>Services</strong>
        {[...included, ...optional].map((service) => <span key={service.id}>{service.name}</span>)}
      </div>
      <div className="package-actions">
        {tourPackage.status === "draft" ? <button onClick={() => onStatusChange("pending_approval")}>Submit Approval</button> : null}
        {tourPackage.status === "pending_approval" ? <button onClick={() => onStatusChange("approved")}>Mark Approved</button> : null}
        {tourPackage.status === "pending_approval" ? <button onClick={() => onStatusChange("rejected")}>Mark Rejected</button> : null}
        {tourPackage.status === "approved" ? <button onClick={() => onStatusChange("published")}>Publish</button> : null}
        {tourPackage.status === "published" ? <button onClick={() => onStatusChange("paused")}>Pause</button> : null}
        {tourPackage.status === "paused" ? <button onClick={() => onStatusChange("published")}>Resume</button> : null}
      </div>
    </article>
  );
}

function OrdersView({
  marketplace,
  setMarketplace,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  return (
    <section className="page-section">
      <PageHeader title="Order management system" kicker="Request-to-book fulfillment requests from Snapptrip channels" />
      <div className="order-list">
        {marketplace.orders.map((order) => {
          const tourPackage = marketplace.packages.find((item) => item.id === order.packageId);
          return (
            <article className="operation-card" key={order.id}>
              <div className="panel-heading">
                <div>
                  <h2>{order.id} - {tourPackage?.title}</h2>
                  <p>{order.channel} / {order.customerName} / {order.passengers} passengers</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="details-grid dense">
                <Detail label="Requested" value={formatDateTime(order.requestedAt)} />
                <Detail label="Expires" value={formatDateTime(order.expiresAt)} />
                <Detail label="Current note" value={order.supplierNote ?? "No note"} />
              </div>
              <textarea
                value={notes[order.id] ?? order.supplierNote ?? ""}
                onChange={(event) => setNotes({ ...notes, [order.id]: event.target.value })}
                placeholder="Supplier fulfillment note"
              />
              {order.status === "supplier_review" || order.status === "request_submitted" ? (
                <div className="form-actions">
                  <button
                    className="secondary-button"
                    onClick={async () =>
                      setMarketplace(await marketplaceApi.respondToOrder(marketplace, order.id, "rejected", notes[order.id] ?? "Rejected by supplier"))
                    }
                  >
                    Reject
                  </button>
                  <button
                    className="primary-button"
                    onClick={async () =>
                      setMarketplace(await marketplaceApi.respondToOrder(marketplace, order.id, "confirmed", notes[order.id] ?? "Confirmed by supplier"))
                    }
                  >
                    Confirm Availability
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function CancellationsView({
  marketplace,
  setMarketplace,
}: {
  marketplace: MarketplaceState;
  setMarketplace: (value: MarketplaceState) => void;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [refunds, setRefunds] = useState<Record<string, number>>({});
  return (
    <section className="page-section">
      <PageHeader title="Cancellation process handling" kicker="Supplier decision and refund proposal before Snapptrip finalization" />
      <div className="order-list">
        {marketplace.cancellations.map((cancellation) => {
          const order = marketplace.orders.find((item) => item.id === cancellation.orderId);
          const tourPackage = marketplace.packages.find((item) => item.id === cancellation.packageId);
          return (
            <article className="operation-card" key={cancellation.id}>
              <div className="panel-heading">
                <div>
                  <h2>{cancellation.id} - {tourPackage?.title}</h2>
                  <p>Order {order?.id} / Requested by {cancellation.requestedBy.replace("_", " ")}</p>
                </div>
                <StatusBadge status={cancellation.status} />
              </div>
              <div className="details-grid dense">
                <Detail label="Requested" value={formatDateTime(cancellation.requestedAt)} />
                <Detail label="Reason" value={cancellation.reason} />
                <Detail label="Current refund" value={formatMoney(cancellation.proposedRefund, cancellation.currency)} />
              </div>
              <div className="form-panel single-row">
                <Field label="Proposed refund">
                  <input
                    type="number"
                    value={refunds[cancellation.id] ?? cancellation.proposedRefund}
                    onChange={(event) => setRefunds({ ...refunds, [cancellation.id]: Number(event.target.value) })}
                  />
                </Field>
                <Field label="Decision note" wide>
                  <input
                    value={notes[cancellation.id] ?? cancellation.supplierDecisionNote ?? ""}
                    onChange={(event) => setNotes({ ...notes, [cancellation.id]: event.target.value })}
                    placeholder="Penalty, supplier decision, or refund explanation"
                  />
                </Field>
              </div>
              <div className="form-actions">
                {cancellation.status === "supplier_review" || cancellation.status === "submitted" ? (
                  <>
                    <button
                      className="secondary-button"
                      onClick={async () =>
                        setMarketplace(
                          await marketplaceApi.respondToCancellation(
                            marketplace,
                            cancellation.id,
                            "supplier_rejected",
                            refunds[cancellation.id] ?? cancellation.proposedRefund,
                            notes[cancellation.id] ?? "Rejected by supplier",
                          ),
                        )
                      }
                    >
                      Reject Cancellation
                    </button>
                    <button
                      className="primary-button"
                      onClick={async () =>
                        setMarketplace(
                          await marketplaceApi.respondToCancellation(
                            marketplace,
                            cancellation.id,
                            "supplier_approved",
                            refunds[cancellation.id] ?? cancellation.proposedRefund,
                            notes[cancellation.id] ?? "Approved by supplier",
                          ),
                        )
                      }
                    >
                      Approve Refund Proposal
                    </button>
                  </>
                ) : null}
                {cancellation.status !== "snapptrip_finalized" ? (
                  <button
                    onClick={async () =>
                      setMarketplace(
                        await marketplaceApi.respondToCancellation(
                          marketplace,
                          cancellation.id,
                          "snapptrip_finalized",
                          refunds[cancellation.id] ?? cancellation.proposedRefund,
                          notes[cancellation.id] ?? "Finalized by Snapptrip",
                        ),
                      )
                    }
                  >
                    Mark Finalized
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default App;
