import React, { FormEvent, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Filter,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./style.css";
import { requestDemo } from "./localDemo";

type AnyRecord = Record<string, any>;
type User = {
  id: string;
  name: string;
  email: string;
  role: "owner" | "staff";
};
let activeTimezone = "Asia/Jakarta";
const api = async <T = any,>(url: string, options: RequestInit = {}): Promise<T> =>
  requestDemo<T>(url, options);
const send = (url: string, method: string, body?: unknown) =>
  api(url, { method, body: body ? JSON.stringify(body) : undefined });
const idate = (value: string | Date, opts: Intl.DateTimeFormatOptions = {}) =>
  new Intl.DateTimeFormat("en", { timeZone: activeTimezone, ...opts }).format(
    new Date(value),
  );
const money = (value: number, currency = "IDR") =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value || 0);
const dayKey = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: activeTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
const timeText = (value: string) =>
  idate(value, { hour: "numeric", minute: "2-digit" });
const startOf = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const shift = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const safeDate = (v: string) => new Date(`${v}T12:00:00Z`);
const cls = (...xs: (string | false | undefined)[]) =>
  xs.filter(Boolean).join(" ");
const Icon = ({ name }: { name: string }) => {
  const map: Record<string, React.ReactNode> = {
    Overview: <LayoutDashboard />,
    Calendar: <CalendarDays />,
    Bookings: <CalendarPlus />,
    Services: <Sparkles />,
    Team: <Users />,
    Customers: <Users />,
    Availability: <Clock3 />,
    Reports: <Activity />,
    Settings: <Settings2 />,
  };
  return <span className="icon">{map[name] || <Activity />}</span>;
};

function App() {
  const [isPublic, setPublic] = useState(location.hash === "#book");
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [page, setPage] = useState("Overview");
  const [data, setData] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState<{ kind: string; item?: AnyRecord } | null>(
    null,
  );
  const [range, setRange] = useState(30);
  const [calendarDate, setCalendarDate] = useState(dayKey());
  const [calendarMode, setCalendarMode] = useState<"day" | "week" | "month">(
    "week",
  );
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [staffFilter, setStaffFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const value = await api<AnyRecord>("/api/admin/data");
      activeTimezone = value.settings.timezone;
      setData(value);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (location.hash !== "#book")
      api<{ user: User | null }>("/api/session")
        .then((x) => {
          setUser(x.user);
          setAuthLoading(false);
          if (x.user) loadData();
        })
        .catch(() => setAuthLoading(false));
    else setAuthLoading(false);
  }, []);
  useEffect(() => {
    const pop = () => setPublic(location.hash === "#book");
    window.addEventListener("hashchange", pop);
    return () => window.removeEventListener("hashchange", pop);
  }, []);
  useEffect(() => {
    const openSettings = () => setPage("Settings");
    window.addEventListener("open-settings", openSettings);
    return () => window.removeEventListener("open-settings", openSettings);
  }, []);
  useEffect(() => {
    const expired = () => {
      setUser(null);
      setData(null);
      setLoginError("Your session expired. Sign in to continue.");
    };
    window.addEventListener("session-expired", expired);
    return () => window.removeEventListener("session-expired", expired);
  }, []);
  useEffect(() => {
    if (message || error) {
      const t = setTimeout(() => {
        setMessage("");
        setError("");
      }, 3600);
      return () => clearTimeout(t);
    }
  }, [message, error]);
  const navigate = (path: string) => {
    location.hash = path === "/book" ? "book" : "";
    setPublic(path === "/book");
    setDrawer(false);
    if (path === "/book") setPage("Overview");
  };
  const refresh = async () => {
    await loadData();
  };
  const act = async (fn: () => Promise<unknown>, success: string) => {
    setError("");
    try {
      await fn();
      await refresh();
      setModal(null);
      setMessage(success);
    } catch (e: any) {
      setError(e.message);
    }
  };
  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError("");
    const form = new FormData(e.currentTarget);
    try {
      const result = (await send("/api/login", "POST", {
        email: form.get("email"),
        password: form.get("password"),
      })) as { user: User };
      setUser(result.user);
      await loadData();
    } catch (e: any) {
      setLoginError(e.message);
    }
  };
  const logout = async () => {
    await send("/api/logout", "POST");
    setUser(null);
    setData(null);
  };
  if (isPublic)
    return <PublicBooking onAdmin={() => navigate("/")} notify={setMessage} />;
  if (authLoading)
    return (
      <div className="loading-screen">
        <div className="brand-mark">L</div>
        <span>Opening your studio…</span>
      </div>
    );
  if (!user) return <Login onLogin={login} error={loginError} />;
  if (loading && !data)
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>Gathering your studio details…</span>
      </div>
    );
  if (!data)
    return (
      <div className="loading-screen">
        <div className="error-card">
          {error || "Could not load your workspace."}
          <button className="button primary" onClick={loadData}>
            Try again
          </button>
        </div>
      </div>
    );
  const nav = [
    "Overview",
    "Calendar",
    "Bookings",
    "Services",
    "Team",
    "Customers",
    "Availability",
    "Reports",
    "Settings",
  ];
  return (
    <div className="app-shell">
      <aside className={cls("sidebar", mobileNav && "sidebar-open")}>
        <div className="brand">
          <div className="brand-mark">L</div>
          <div>
            <b>LumaBook</b>
            <small>STUDIO WORKSPACE</small>
          </div>
          <button
            className="icon-button mobile-close"
            aria-label="Close navigation"
            onClick={() => setMobileNav(false)}
          >
            <X />
          </button>
        </div>
        <div className="studio-switch">
          <div className="studio-avatar">AH</div>
          <div>
            <b>{data.settings.businessName}</b>
            <small>Wellness studio</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {nav.map((n) => (
            <button
              key={n}
              className={cls("nav-link", page === n && "active")}
              onClick={() => {
                setPage(n);
                setMobileNav(false);
                setQuery("");
              }}
            >
              <Icon name={n} />
              <span>{n}</span>
              {n === "Bookings" && (
                <span className="nav-count">
                  {data.bookings.filter(
                    (b: AnyRecord) => b.status === "pending",
                  ).length || ""}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <Sparkles size={17} />
            </div>
            <b>A little room to breathe</b>
            <p>Your studio, in good hands.</p>
            <a
              href="/book"
              onClick={(e) => {
                e.preventDefault();
                navigate("/book");
              }}
            >
              Open booking page <ArrowUpRight size={13} />
            </a>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">
              {user.name
                .split(" ")
                .map((x) => x[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="profile-copy">
              <b>{user.name}</b>
              <small>
                {user.role === "owner" ? "Studio owner" : "Front desk"}
              </small>
            </div>
            <button
              className="icon-button"
              title="Sign out"
              aria-label="Sign out"
              onClick={logout}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      {mobileNav && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            aria-label="Open navigation"
            onClick={() => setMobileNav(true)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            Aster House <span>/</span> {page}
          </div>
          <div className="top-actions">
            <div className="today-indicator">
              <span className="live-dot" /> Today,{" "}
              {idate(new Date(), {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </div>
            <button
              className="button ghost public-link"
              onClick={() => navigate("/book")}
            >
              View booking page <ArrowUpRight size={15} />
            </button>
            <div className="top-avatar">
              {user.name
                .split(" ")
                .map((x) => x[0])
                .join("")
                .slice(0, 2)}
            </div>
          </div>
        </header>
        <div className="page-content">
          <div className="shared-demo-notice" role="note">
            <b>Local browser demo</b>
            <span>Changes stay in this browser only. Use fictional details; no real email, SMS, or payments are processed.</span>
          </div>
          {page === "Overview" && (
            <Overview
              data={data}
              user={user}
              range={range}
              setRange={setRange}
              onPage={setPage}
              onBooking={(x: any) => setModal({ kind: "booking", item: x })}
            />
          )}
          {page === "Calendar" && (
            <CalendarPage
              data={data}
              date={calendarDate}
              setDate={setCalendarDate}
              mode={calendarMode}
              setMode={setCalendarMode}
              staffFilter={staffFilter}
              setStaffFilter={setStaffFilter}
              onBooking={(x: any) => setModal({ kind: "booking", item: x })}
            />
          )}
          {page === "Bookings" && (
            <BookingsPage
              data={data}
              query={query}
              setQuery={setQuery}
              status={statusFilter}
              setStatus={setStatusFilter}
              service={serviceFilter}
              setService={setServiceFilter}
              staff={staffFilter}
              setStaff={setStaffFilter}
              date={dateFilter}
              setDate={setDateFilter}
              onCreate={() => setModal({ kind: "booking" })}
              onOpen={(x: any) => setModal({ kind: "booking", item: x })}
            />
          )}
          {page === "Services" && (
            <RecordsPage
              title="Services"
              eyebrow="YOUR OFFERING"
              description="Thoughtful treatments, with room for every kind of reset."
              data={data.services}
              search={query}
              setSearch={setQuery}
              canEdit={user.role === "owner"}
              onAdd={() => setModal({ kind: "service" })}
              onEdit={(x: any) => setModal({ kind: "service", item: x })}
            />
          )}
          {page === "Team" && (
            <TeamPage
              data={data}
              search={query}
              setSearch={setQuery}
              canEdit={user.role === "owner"}
              onAdd={() => setModal({ kind: "staff" })}
              onEdit={(x: any) => setModal({ kind: "staff", item: x })}
            />
          )}
          {page === "Customers" && (
            <CustomersPage
              data={data}
              search={query}
              setSearch={setQuery}
              canEdit={user.role === "owner"}
              onAdd={() => setModal({ kind: "customer" })}
              onEdit={(x: any) => setModal({ kind: "customer", item: x })}
            />
          )}
          {page === "Availability" && (
            <AvailabilityPage
              data={data}
              canEdit={user.role === "owner"}
              onTimeOff={() => setModal({ kind: "timeoff" })}
              onClosure={() => setModal({ kind: "closure" })}
              onRemoveTimeOff={(s: string, off: string) =>
                act(
                  () => send(`/api/admin/timeoff/${s}/${off}`, "DELETE"),
                  "Time off removed.",
                )
              }
              onRemoveClosure={(id: string) =>
                act(
                  () => send(`/api/admin/closures/${id}`, "DELETE"),
                  "Closure removed.",
                )
              }
              onSave={(v: any) =>
                act(
                  () => send("/api/admin/settings", "PATCH", { hours: v }),
                  "Business hours saved.",
                )
              }
              onStaff={(x: any) => setModal({ kind: "staff", item: x })}
            />
          )}
          {page === "Reports" && (
            <ReportsPage data={data} range={range} setRange={setRange} />
          )}
          {page === "Settings" && (
            <SettingsPage
              data={data}
              canEdit={user.role === "owner"}
              onSave={(v: any) =>
                act(
                  () => send("/api/admin/settings", "PATCH", v),
                  "Studio settings saved.",
                )
              }
              onReset={() => setModal({ kind: "reset" })}
            />
          )}
        </div>
      </main>
      {modal && (
        <AdminModal
          kind={modal.kind}
          item={modal.item}
          data={data}
          user={user}
          onClose={() => setModal(null)}
          onError={setError}
          onMessage={setMessage}
          onRefresh={refresh}
          onAction={act}
        />
      )}
      {(message || error) && (
        <div
          className={cls("toast", error ? "toast-error" : "toast-success")}
          role={error ? "alert" : "status"}
        >
          {error ? <X size={16} /> : <CheckCircle2 size={17} />}
          <span>{error || message}</span>
          <button
            aria-label="Dismiss"
            onClick={() => {
              setMessage("");
              setError("");
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function Login({
  onLogin,
  error,
}: {
  onLogin: (e: FormEvent<HTMLFormElement>) => void;
  error: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="login-page">
      <div className="login-art">
        <div className="login-art-overlay" />
        <div className="login-wordmark">
          <div className="brand-mark">L</div>
          <span>LumaBook</span>
        </div>
        <div className="login-quote">
          <span className="eyebrow light">ASTER HOUSE WELLNESS · JAKARTA</span>
          <h1>
            A softer place
            <br />
            to land.
          </h1>
          <p>Thoughtful treatments and small rituals for everyday wellbeing.</p>
          <div className="quote-line" />
          <span>THE CARE YOU GIVE, HELD WITH CARE</span>
        </div>
        <div className="login-footer">
          A little room to breathe. &nbsp;·&nbsp; Est. 2019
        </div>
      </div>
      <div className="login-panel">
        <div className="login-form-wrap">
          <div className="login-mobile-brand">
            <div className="brand-mark">L</div>
            <b>LumaBook</b>
          </div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>
            Your studio,
            <br />
            right where you left it.
          </h2>
          <p className="login-intro">Sign in to settle into your workspace.</p>
          <form onSubmit={onLogin} className="form-stack">
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="username"
                defaultValue="owner@asterhouse.demo"
                required
              />
            </label>
            <label>
              Password
              <div className="password-field">
                <input
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  defaultValue="aster-owner-2026"
                  required
                />
                <button type="button" onClick={() => setShow(!show)}>
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </label>
            {error && (
              <div role="alert" className="form-error">
                {error}
              </div>
            )}
            <button type="submit" className="button primary full">
              Sign in <ArrowRight size={16} />
            </button>
          </form>
          <div className="demo-login">
            <ShieldCheck size={16} />
            <div>
              <b>Local demo access</b>
              <span>Owner and front desk demo accounts are ready.</span>
              <button
                type="button"
                onClick={(e) => {
                  const f = (
                    e.currentTarget.closest(".login-form-wrap") as HTMLElement
                  ).querySelector("form")!;
                  (f.elements.namedItem("email") as HTMLInputElement).value =
                    "staff@asterhouse.demo";
                  (f.elements.namedItem("password") as HTMLInputElement).value =
                    "aster-frontdesk-2026";
                }}
              >
                Use front desk demo
              </button>
            </div>
          </div>
          <div className="login-footnote">
            Local browser demo. Changes stay in this browser only; use fictional details.
          </div>
        </div>
      </div>
    </div>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="heading-actions">{action}</div>}
    </div>
  );
}
function RangeSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="segmented">
      {[7, 30, 90].map((x) => (
        <button
          key={x}
          className={value === x ? "selected" : ""}
          onClick={() => onChange(x)}
        >
          {x} days
        </button>
      ))}
    </div>
  );
}
function StatusPill({ status }: { status: string }) {
  const label =
    status === "no-show"
      ? "No-show"
      : status[0].toUpperCase() + status.slice(1);
  return (
    <span className={`status status-${status}`}>
      <i />
      {label}
    </span>
  );
}
function getRecords(data: AnyRecord) {
  return data.bookings.map((b: AnyRecord) => ({
    ...b,
    customer: data.customers.find((x: AnyRecord) => x.id === b.customerId),
    service: data.services.find((x: AnyRecord) => x.id === b.serviceId),
    staff: data.staff.find((x: AnyRecord) => x.id === b.staffId),
  }));
}
function StatCard({
  label,
  value,
  change,
  kind = "neutral",
  icon,
}: {
  label: string;
  value: string;
  change: string;
  kind?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <strong>{value}</strong>
      <div className="stat-bottom">
        <span
          className={cls(
            "stat-change",
            kind === "up" ? "up" : kind === "down" ? "down" : "",
          )}
        >
          {kind === "down" ? (
            <ArrowDown size={13} />
          ) : (
            <ArrowUpRight size={13} />
          )}{" "}
          {change}
        </span>
        <span>vs previous period</span>
      </div>
    </div>
  );
}
function Overview({ data, user, range, setRange, onPage, onBooking }: any) {
  const all = getRecords(data),
    now = Date.now(),
    from = now - range * 86400000,
    priorFrom = from - range * 86400000;
  const recent = all.filter(
    (b: any) =>
      new Date(b.start).getTime() >= from && new Date(b.start).getTime() <= now,
  );
  const prior = all.filter(
    (b: any) =>
      new Date(b.start).getTime() >= priorFrom &&
      new Date(b.start).getTime() < from,
  );
  const confirmed = recent.filter((b: any) =>
    ["confirmed", "completed"].includes(b.status),
  );
  const revenue = confirmed.reduce((s: number, b: any) => s + b.price, 0),
    priorRevenue = prior
      .filter((b: any) => ["confirmed", "completed"].includes(b.status))
      .reduce((s: number, b: any) => s + b.price, 0);
  const change = (a: number, b: number) =>
    `${a >= b ? "+" : ""}${b ? Math.round(((a - b) / b) * 100) : a ? 100 : 0}%`;
  const today = dayKey();
  const next = all
    .filter(
      (b: any) =>
        new Date(b.start).getTime() >= now && b.status !== "cancelled",
    )
    .sort((a: any, b: any) => a.start.localeCompare(b.start))
    .slice(0, 6);
  const chart = Array.from({ length: 7 }, (_, i) => {
    const d = shift(new Date(), -range + Math.round((i * range) / 6));
    const key = dayKey(d);
    const val = all
      .filter(
        (b: any) =>
          dayKey(new Date(b.start)) === key &&
          ["confirmed", "completed"].includes(b.status),
      )
      .reduce((s: number, b: any) => s + b.price, 0);
    return {
      label: idate(d, { weekday: "short" }),
      revenue: val,
      bookings: all.filter(
        (b: any) =>
          dayKey(new Date(b.start)) === key && b.status !== "cancelled",
      ).length,
    };
  });
  const popular = data.services
    .map((s: any) => ({
      ...s,
      count: recent.filter(
        (b: any) => b.serviceId === s.id && b.status !== "cancelled",
      ).length,
    }))
    .sort((a: any, b: any) => b.count - a.count)
    .slice(0, 3);
  const staffPerf = data.staff
    .map((s: any) => ({
      ...s,
      count: recent.filter(
        (b: any) => b.staffId === s.id && b.status !== "cancelled",
      ).length,
    }))
    .sort((a: any, b: any) => b.count - a.count);
  const total = Math.max(1, recent.length);
  return (
    <>
      <PageHeading
        eyebrow={idate(new Date(), {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        }).toUpperCase()}
        title={`Good afternoon, ${user.name.split(" ")[0]}`}
        description="A calm look at what’s happening in your studio."
        action={
          <>
            <RangeSelect value={range} onChange={setRange} />
            <button className="button primary" onClick={() => onBooking()}>
              <Plus size={16} /> New booking
            </button>
          </>
        }
      />
      <div className="stat-grid">
        <StatCard
          label="Bookings"
          value={String(recent.length)}
          change={change(recent.length, prior.length)}
          kind="up"
          icon={<CalendarDays size={17} />}
        />
        <StatCard
          label="Revenue"
          value={money(revenue, data.settings.currency)}
          change={change(revenue, priorRevenue)}
          kind="up"
          icon={<span className="currency-glyph">Rp</span>}
        />
        <StatCard
          label="Avg. booking"
          value={money(
            confirmed.length ? Math.round(revenue / confirmed.length) : 0,
            data.settings.currency,
          )}
          change={change(
            Math.round(revenue / Math.max(1, confirmed.length)),
            Math.round(priorRevenue / Math.max(1, prior.length)),
          )}
          kind="up"
          icon={<Activity size={17} />}
        />
        <StatCard
          label="Cancellation rate"
          value={`${Math.round((recent.filter((b: any) => b.status === "cancelled").length / total) * 100)}%`}
          change={`${recent.filter((b: any) => b.status === "no-show").length} no-shows`}
          kind="down"
          icon={<X size={18} />}
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel revenue-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR STUDIO AT A GLANCE</span>
              <h2>Booking rhythm</h2>
            </div>
            <button className="text-button" onClick={() => onPage("Reports")}>
              View reports <ArrowRight size={14} />
            </button>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chart}
                margin={{ top: 10, right: 6, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6f9c81" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#6f9c81" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="#eaece7"
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#969c96", fontSize: 11 }}
                />
                <YAxis hide />
                <Tooltip
                  formatter={(v: any) =>
                    money(Number(v), data.settings.currency)
                  }
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e6e9e3",
                    boxShadow: "0 8px 24px #26352b14",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f8063"
                  strokeWidth={2.5}
                  fill="url(#revenueFill)"
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-caption">
            <span>
              <i className="legend-dot" /> Booking revenue
            </span>
            <span>Last {range} days</span>
          </div>
        </section>
        <section className="panel status-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">BOOKING MIX</span>
              <h2>How things are going</h2>
            </div>
          </div>
          <div className="status-content">
            <div className="donut-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      {
                        name: "Confirmed",
                        value:
                          recent.filter((b: any) => b.status === "confirmed")
                            .length || 0.01,
                      },
                      {
                        name: "Completed",
                        value:
                          recent.filter((b: any) => b.status === "completed")
                            .length || 0.01,
                      },
                      {
                        name: "Pending",
                        value:
                          recent.filter((b: any) => b.status === "pending")
                            .length || 0.01,
                      },
                      {
                        name: "Cancelled",
                        value:
                          recent.filter((b: any) => b.status === "cancelled")
                            .length || 0.01,
                      },
                    ]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={66}
                    paddingAngle={4}
                    stroke="none"
                    fill="#7ba58a"
                  >
                    {["#517761", "#a7bcaa", "#d5b176", "#d28b82"].map(
                      (c, i) => (
                        <Cell key={i} fill={c} />
                      ),
                    )}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center">
                <b>{recent.length}</b>
                <span>bookings</span>
              </div>
            </div>
            <div className="legend-list">
              {[
                ["Confirmed", "#517761"],
                ["Completed", "#a7bcaa"],
                ["Pending", "#d5b176"],
                ["Cancelled", "#d28b82"],
              ].map(([n, c]: any) => (
                <div key={n}>
                  <i style={{ background: c }} />
                  {n}
                  <b>
                    {
                      recent.filter((b: any) => b.status === n.toLowerCase())
                        .length
                    }
                  </b>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <div className="dashboard-grid lower-grid">
        <section className="panel appointments-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                {today === dayKey() ? "TODAY" : "UP NEXT"}
              </span>
              <h2>Coming up</h2>
            </div>
            <button className="text-button" onClick={() => onPage("Calendar")}>
              Open calendar <ArrowRight size={14} />
            </button>
          </div>
          {next.length ? (
            next.slice(0, 5).map((b: any) => (
              <button
                className="appointment-row"
                key={b.id}
                onClick={() => onBooking(b)}
              >
                <div className="appointment-time">
                  <b>{timeText(b.start)}</b>
                  <span>
                    {idate(b.start, { month: "short", day: "numeric" })}
                  </span>
                </div>
                <div className="appointment-person">
                  <div className="person-avatar">
                    {b.customer?.name
                      .split(" ")
                      .map((x: string) => x[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <b>{b.customer?.name}</b>
                    <span>
                      {b.service?.name} · {b.staff?.name}
                    </span>
                  </div>
                </div>
                <div className="appointment-price">
                  {money(b.price, data.settings.currency)}
                </div>
                <StatusPill status={b.status} />
                <ChevronRight className="row-chevron" size={16} />
              </button>
            ))
          ) : (
            <EmptyState
              title="A little breathing room"
              text="There are no upcoming appointments yet."
              action={
                <button className="text-button" onClick={() => onBooking()}>
                  Create a booking
                </button>
              }
            />
          )}
        </section>
        <section className="panel insight-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">A FEW THINGS TO NOTICE</span>
              <h2>Studio highlights</h2>
            </div>
            <Sparkles size={17} className="muted-icon" />
          </div>
          <div className="highlight-group">
            <span className="mini-label">POPULAR TREATMENTS</span>
            {popular.map((x: any, i: number) => (
              <div className="rank-row" key={x.id}>
                <span className="rank-number">0{i + 1}</span>
                <div className="rank-copy">
                  <b>{x.name}</b>
                  <span>
                    {x.duration} min · {money(x.price, data.settings.currency)}
                  </span>
                </div>
                <strong>{x.count}</strong>
              </div>
            ))}
          </div>
          <div className="highlight-group staff-ranks">
            <span className="mini-label">TEAM APPOINTMENTS</span>
            {staffPerf.slice(0, 3).map((x: any, i: number) => (
              <div className="staff-rank" key={x.id}>
                <div className="person-avatar small-avatar">
                  {x.name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <span>{x.name}</span>
                <div className="rank-bar">
                  <i
                    style={{
                      width: `${Math.max(8, (x.count / Math.max(1, staffPerf[0]?.count)) * 100)}%`,
                    }}
                  />
                </div>
                <b>{x.count}</b>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Sparkles size={20} />
      </div>
      <b>{title}</b>
      <span>{text}</span>
      {action}
    </div>
  );
}

function CalendarPage({
  data,
  date,
  setDate,
  mode,
  setMode,
  staffFilter,
  setStaffFilter,
  onBooking,
}: any) {
  const all = getRecords(data).filter(
    (b: any) =>
      b.status !== "cancelled" &&
      (staffFilter === "all" || b.staffId === staffFilter),
  );
  const base = safeDate(date),
    start =
      mode === "month"
        ? new Date(base.getFullYear(), base.getMonth(), 1)
        : mode === "week"
          ? shift(base, -((base.getDay() + 6) % 7))
          : base;
  const days =
    mode === "day"
      ? [start]
      : mode === "week"
        ? Array.from({ length: 7 }, (_, i) => shift(start, i))
        : Array.from({ length: 42 }, (_, i) =>
            shift(
              shift(
                new Date(start.getFullYear(), start.getMonth(), 1),
                -(
                  (new Date(start.getFullYear(), start.getMonth(), 1).getDay() +
                    6) %
                  7
                ),
              ),
              i,
            ),
          );
  const title =
    mode === "day"
      ? idate(start, { weekday: "long", month: "long", day: "numeric" })
      : mode === "week"
        ? `${idate(days[0], { month: "short", day: "numeric" })} – ${idate(days[6], { month: "short", day: "numeric", year: "numeric" })}`
        : idate(start, { month: "long", year: "numeric" });
  const move = (n: number) => {
    const delta = mode === "day" ? n : mode === "week" ? n * 7 : 0;
    const next =
      mode === "month"
        ? new Date(start.getFullYear(), start.getMonth() + n, 1)
        : shift(base, delta);
    setDate(dayKey(next));
  };
  return (
    <>
      <PageHeading
        eyebrow="YOUR STUDIO, IN RHYTHM"
        title="Calendar"
        description="See every appointment and make space for what’s next."
        action={
          <>
            <button
              className="button secondary"
              onClick={() => setDate(dayKey())}
            >
              Today
            </button>
            <button className="button primary" onClick={() => onBooking()}>
              <Plus size={16} /> New booking
            </button>
          </>
        }
      />
      <div className="calendar-toolbar panel">
        <div className="calendar-date-nav">
          <button
            className="icon-button"
            aria-label="Previous period"
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <b>{title}</b>
          <button
            className="icon-button"
            aria-label="Next period"
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="calendar-filters">
          <label className="select-mini">
            <Users size={14} />
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
            >
              <option value="all">All staff</option>
              {data.staff.map((x: any) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <div className="segmented">
            {(["day", "week", "month"] as const).map((x) => (
              <button
                key={x}
                className={mode === x ? "selected" : ""}
                onClick={() => setMode(x)}
              >
                {x[0].toUpperCase() + x.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
      {mode === "month" ? (
        <div className="month-grid">
          <div className="month-weekdays">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((x) => (
              <b key={x}>{x}</b>
            ))}
          </div>
          <div className="month-cells">
            {days.map((d, i) => {
              const key = dayKey(d);
              const events = all.filter(
                (b: any) => dayKey(new Date(b.start)) === key,
              );
              return (
                <button
                  className={cls(
                    "month-cell",
                    d.getMonth() !== base.getMonth() && "outside-month",
                    key === dayKey() && "is-today",
                  )}
                  key={i}
                  onClick={() => {
                    setDate(key);
                    setMode("day");
                  }}
                >
                  <span>{d.getDate()}</span>
                  {events.slice(0, 2).map((b: any) => (
                    <i className={`month-event ev-${b.status}`} key={b.id}>
                      {timeText(b.start)} · {b.customer?.name.split(" ")[0]}
                    </i>
                  ))}
                  {events.length > 2 && (
                    <small>+{events.length - 2} more</small>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className={cls("week-grid", mode === "day" && "day-grid")}>
          <div className="week-head">
            <div className="time-col-head">Jakarta time</div>
            {days.map((d, i) => (
              <div
                className={cls(
                  "day-head",
                  dayKey(d) === dayKey() && "is-today",
                )}
                key={i}
              >
                <span>{idate(d, { weekday: "short" })}</span>
                <b>{idate(d, { day: "numeric" })}</b>
              </div>
            ))}
          </div>
          <div className="time-grid">
            {Array.from({ length: 12 }, (_, i) => 9 + i).map((hour) => (
              <div className="time-row" key={hour}>
                <div className="time-label">
                  {String(hour).padStart(2, "0")}:00
                </div>
                {days.map((d, i) => {
                  const key = dayKey(d);
                  const events = all.filter(
                    (b: any) =>
                      dayKey(new Date(b.start)) === key &&
                      +new Intl.DateTimeFormat("en", {
                        timeZone: data.settings.timezone,
                        hour: "2-digit",
                        hourCycle: "h23",
                      }).format(new Date(b.start)) === hour,
                  );
                  return (
                    <div className="time-cell" key={i}>
                      {events.map((b: any) => (
                        <button
                          key={b.id}
                          className={`calendar-event ev-${b.status}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onBooking(b);
                          }}
                        >
                          <b>{timeText(b.start)}</b>
                          <span>{b.customer?.name}</span>
                          <small>{b.service?.name}</small>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="calendar-note">
        <i className="live-dot" />{" "}
        {all.filter((b: any) => dayKey(new Date(b.start)) === date).length}{" "}
        appointments on selected date <span>·</span> Times shown in{" "}
        {data.settings.timezone}
      </div>
    </>
  );
}

function BookingsPage({
  data,
  query,
  setQuery,
  status,
  setStatus,
  service,
  setService,
  staff,
  setStaff,
  date,
  setDate,
  onCreate,
  onOpen,
}: any) {
  const [sort, setSort] = useState("newest");
  const all = getRecords(data)
    .filter((b: any) => {
      const q = query.toLowerCase();
      return (
        (!q ||
          [
            b.reference,
            b.customer?.name,
            b.customer?.email,
            b.service?.name,
            b.staff?.name,
          ]
            .join(" ")
            .toLowerCase()
            .includes(q)) &&
        (status === "all" || b.status === status) &&
        (service === "all" || b.serviceId === service) &&
        (staff === "all" || b.staffId === staff) &&
        (!date || dayKey(new Date(b.start)) === date)
      );
    })
    .sort((a: any, b: any) =>
      sort === "oldest"
        ? a.start.localeCompare(b.start)
        : sort === "amount-high"
          ? b.price - a.price
          : sort === "amount-low"
            ? a.price - b.price
            : b.start.localeCompare(a.start),
    );
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(all.length / 8));
  useEffect(() => setPage(1), [query, status, service, staff, date]);
  return (
    <>
      <PageHeading
        eyebrow="EVERY VISIT, THOUGHTFULLY HELD"
        title="Bookings"
        description="Find, follow up and care for every appointment."
        action={
          <button className="button primary" onClick={onCreate}>
            <Plus size={16} /> New booking
          </button>
        }
      />
      <section className="panel records-panel">
        <div className="list-toolbar">
          <div className="search-field">
            <Search size={16} />
            <input
              aria-label="Search bookings"
              placeholder="Search name, service, reference…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </div>
          <label className="filter-select">
            <Filter size={14} />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              {[
                "pending",
                "confirmed",
                "completed",
                "cancelled",
                "no-show",
              ].map((s) => (
                <option key={s} value={s}>
                  {s === "no-show"
                    ? "No-show"
                    : s[0].toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <select
            className="filter-select plain-select"
            value={service}
            onChange={(e) => setService(e.target.value)}
          >
            <option value="all">All services</option>
            {data.services.map((s: any) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            className="filter-select plain-select"
            value={staff}
            onChange={(e) => setStaff(e.target.value)}
          >
            <option value="all">All staff</option>
            {data.staff.map((s: any) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            className="filter-select plain-select"
            aria-label="Sort bookings"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="amount-high">Price: high to low</option>
            <option value="amount-low">Price: low to high</option>
          </select>
          <input
            className="date-filter"
            type="date"
            aria-label="Filter booking date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>APPOINTMENT</th>
                <th>CUSTOMER</th>
                <th>SERVICE</th>
                <th>STAFF</th>
                <th>STATUS</th>
                <th>AMOUNT</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {all.slice((page - 1) * 8, page * 8).map((b: any) => (
                <tr
                  key={b.id}
                  onClick={() => onOpen(b)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpen(b);
                    }
                  }}
                  className="click-row"
                  tabIndex={0}
                  role="button"
                >
                  <td>
                    <b>
                      {idate(b.start, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </b>
                    <small>
                      {timeText(b.start)} · {b.duration} min · {b.reference}
                    </small>
                  </td>
                  <td>
                    <div className="table-person">
                      <div className="person-avatar small-avatar">
                        {b.customer?.name
                          .split(" ")
                          .map((x: string) => x[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div>
                        <b>{b.customer?.name}</b>
                        <small>{b.customer?.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{b.service?.name}</td>
                  <td>{b.staff?.name}</td>
                  <td>
                    <StatusPill status={b.status} />
                  </td>
                  <td className="amount-cell">
                    {money(b.price, data.settings.currency)}
                  </td>
                  <td>
                    <ChevronRight size={16} className="row-chevron" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!all.length && (
            <EmptyState
              title="No bookings found"
              text="Try a different search or clear your filters."
              action={
                <button
                  className="text-button"
                  onClick={() => {
                    setQuery("");
                    setStatus("all");
                    setService("all");
                    setStaff("all");
                    setDate("");
                  }}
                >
                  Clear all filters
                </button>
              }
            />
          )}
        </div>
        <div className="table-footer">
          <span>
            Showing {all.length ? (page - 1) * 8 + 1 : 0}–
            {Math.min(page * 8, all.length)} of {all.length} appointments
          </span>
          <div>
            <button
              className="icon-button"
              aria-label="Previous page"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft size={16} />
            </button>
            <span>
              Page {page} of {pages}
            </span>
            <button
              className="icon-button"
              aria-label="Next page"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

function RecordsPage({
  title,
  eyebrow,
  description,
  data,
  search,
  setSearch,
  canEdit,
  onAdd,
  onEdit,
}: any) {
  const [status, setStatus] = useState("all"),
    [sort, setSort] = useState("name");
  const filtered = data
    .filter(
      (x: any) =>
        `${x.name} ${x.category || ""} ${x.description || ""}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (status === "all" || (status === "active" ? x.active : !x.active)),
    )
    .sort((a: any, b: any) =>
      sort === "price-high"
        ? b.price - a.price
        : sort === "price-low"
          ? a.price - b.price
          : sort === "duration"
            ? a.duration - b.duration
            : a.name.localeCompare(b.name),
    );
  return (
    <>
      <PageHeading
        eyebrow={eyebrow}
        title={title}
        description={description}
        action={
          canEdit && (
            <button className="button primary" onClick={onAdd}>
              <Plus size={16} /> Add service
            </button>
          )
        }
      />
      <div className="list-toolbar outside-toolbar">
        <div className="search-field">
          <Search size={16} />
          <input
            placeholder="Search services…"
            aria-label="Search services"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select plain-select"
          aria-label="Filter services by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          className="filter-select plain-select"
          aria-label="Sort services"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="name">Name A–Z</option>
          <option value="price-high">Price: high to low</option>
          <option value="price-low">Price: low to high</option>
          <option value="duration">Shortest first</option>
        </select>
        <span className="result-count">{filtered.length} services</span>
      </div>
      <div className="service-grid">
        {filtered.map((s: any) => (
          <article className="service-card panel" key={s.id}>
            <div className="service-image">
              {s.image || "✦"}
              {canEdit && (
                <button
                  className="icon-button service-more"
                  aria-label={`Edit ${s.name}`}
                  onClick={() => onEdit(s)}
                >
                  <MoreHorizontal size={18} />
                </button>
              )}
            </div>
            <div className="service-card-body">
              <div className="service-category">{s.category}</div>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <div className="service-meta">
                <span>
                  <Clock3 size={14} />
                  {s.duration} min
                </span>
                <b>{money(s.price)}</b>
              </div>
              <div className="service-card-footer">
                <span>{s.staffIds.length} practitioners</span>
                <StatusPill status={s.active ? "confirmed" : "cancelled"} />
              </div>
            </div>
          </article>
        ))}
        {!filtered.length && (
          <EmptyState
            title="No treatments found"
            text="Try another status or search, or add a new service."
          />
        )}
      </div>
    </>
  );
}
function TeamPage({ data, search, setSearch, canEdit, onAdd, onEdit }: any) {
  const [status, setStatus] = useState("all");
  const filtered = data.staff
    .filter(
      (x: any) =>
        `${x.name} ${x.email} ${x.role}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (status === "all" || (status === "active" ? x.active : !x.active)),
    )
    .sort((a: any, b: any) => a.name.localeCompare(b.name));
  return (
    <>
      <PageHeading
        eyebrow="THE PEOPLE WHO MAKE IT SPECIAL"
        title="Your team"
        description="Meet the practitioners taking care of your guests."
        action={
          canEdit && (
            <button className="button primary" onClick={onAdd}>
              <Plus size={16} /> Add team member
            </button>
          )
        }
      />
      <div className="list-toolbar outside-toolbar">
        <div className="search-field">
          <Search size={16} />
          <input
            placeholder="Search your team…"
            aria-label="Search team"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select plain-select"
          aria-label="Filter team by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All team</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <span className="result-count">{filtered.length} team members</span>
      </div>
      <div className="team-grid">
        {filtered.map((s: any) => (
          <article className="team-card panel" key={s.id}>
            <div className="team-card-head">
              <div className="team-avatar">
                {s.name
                  .split(" ")
                  .map((x: string) => x[0])
                  .join("")}
              </div>
              {canEdit && (
                <button
                  className="icon-button"
                  aria-label={`Edit ${s.name}`}
                  onClick={() => onEdit(s)}
                >
                  <MoreHorizontal size={18} />
                </button>
              )}
            </div>
            <h3>{s.name}</h3>
            <p>{s.role}</p>
            <a href={`mailto:${s.email}`}>{s.email}</a>
            <div className="team-divider" />
            <span className="mini-label">OFFERS</span>
            <div className="service-tags">
              {s.serviceIds
                .map(
                  (id: string) =>
                    data.services.find((x: any) => x.id === id)?.name,
                )
                .filter(Boolean)
                .map((n: string) => (
                  <span key={n}>{n}</span>
                ))}
            </div>
            <div className="team-footer">
              <span>
                {s.hours.filter((h: any) => h.open).length} working days / week
              </span>
              <StatusPill status={s.active ? "confirmed" : "cancelled"} />
            </div>
          </article>
        ))}
        {!filtered.length && (
          <EmptyState
            title="No team members found"
            text="Try another search or status filter."
          />
        )}
      </div>
    </>
  );
}
function CustomersPage({
  data,
  search,
  setSearch,
  canEdit,
  onAdd,
  onEdit,
}: any) {
  const [visits, setVisits] = useState("all"),
    [sort, setSort] = useState("name");
  const records = getRecords(data),
    visitCount = (id: string) =>
      records.filter(
        (b: any) => b.customerId === id && b.status !== "cancelled",
      ).length;
  const filtered = data.customers
    .filter(
      (x: any) =>
        `${x.name} ${x.email} ${x.phone}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (visits === "all" ||
          (visits === "returning"
            ? visitCount(x.id) > 1
            : visitCount(x.id) <= 1)),
    )
    .sort((a: any, b: any) =>
      sort === "spend"
        ? spent(b.id) - spent(a.id)
        : a.name.localeCompare(b.name),
    );
  function spent(id: string) {
    return records
      .filter(
        (b: any) =>
          b.customerId === id && ["confirmed", "completed"].includes(b.status),
      )
      .reduce((n: number, b: any) => n + b.price, 0);
  }
  return (
    <>
      <PageHeading
        eyebrow="A RELATIONSHIP, NOT JUST A RESERVATION"
        title="Customers"
        description="Get to know the people who return to your care."
        action={
          canEdit && (
            <button className="button primary" onClick={onAdd}>
              <Plus size={16} /> Add customer
            </button>
          )
        }
      />
      <div className="list-toolbar outside-toolbar">
        <div className="search-field">
          <Search size={16} />
          <input
            placeholder="Search customers…"
            aria-label="Search customers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select plain-select"
          aria-label="Filter customers by visit history"
          value={visits}
          onChange={(e) => setVisits(e.target.value)}
        >
          <option value="all">All guests</option>
          <option value="returning">Returning</option>
          <option value="first">First visit</option>
        </select>
        <select
          className="filter-select plain-select"
          aria-label="Sort customers"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="name">Name A–Z</option>
          <option value="spend">Highest lifetime spend</option>
        </select>
        <span className="result-count">{filtered.length} guests</span>
      </div>
      <section className="panel records-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>GUEST</th>
                <th>PHONE</th>
                <th>VISITS</th>
                <th>LIFETIME SPEND</th>
                <th>LAST VISIT</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c: any) => {
                const bookings = records
                  .filter((b: any) => b.customerId === c.id)
                  .sort((a: any, b: any) => b.start.localeCompare(a.start));
                return (
                  <tr
                    key={c.id}
                    className={canEdit ? "click-row" : ""}
                    onClick={() => canEdit && onEdit(c)}
                    tabIndex={canEdit ? 0 : undefined}
                    role={canEdit ? "button" : undefined}
                    onKeyDown={(e) => {
                      if (canEdit && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        onEdit(c);
                      }
                    }}
                  >
                    <td>
                      <div className="table-person">
                        <div className="person-avatar small-avatar">
                          {c.name
                            .split(" ")
                            .map((x: string) => x[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div>
                          <b>{c.name}</b>
                          <small>{c.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>{c.phone}</td>
                    <td>{visitCount(c.id)}</td>
                    <td className="amount-cell">
                      {money(spent(c.id), data.settings.currency)}
                    </td>
                    <td>
                      {bookings[0]
                        ? idate(bookings[0].start, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    <td>
                      {canEdit && (
                        <ChevronRight size={16} className="row-chevron" />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!filtered.length && (
            <EmptyState
              title="No guests found"
              text="Try a different search or visit-history filter."
            />
          )}
        </div>
        <div className="table-footer">
          <span>Showing {filtered.length} guests</span>
          <span>Local demo — use fictional contact details only. No real email or SMS is sent.</span>
        </div>
      </section>
    </>
  );
}
function AvailabilityPage({
  data,
  canEdit,
  onTimeOff,
  onClosure,
  onRemoveTimeOff,
  onRemoveClosure,
  onSave,
  onStaff,
}: any) {
  const [hours, setHours] = useState(data.settings.hours);
  useEffect(() => setHours(data.settings.hours), [data.settings.hours]);
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const change = (i: number, key: string, value: any) =>
    setHours((prev: any[]) =>
      prev.map((h, i2) => (i === i2 ? { ...h, [key]: value } : h)),
    );
  const changeBreak = (i: number, side: 0 | 1, value: string) => {
    const row = hours.find((h: any) => h.day === i);
    const current = row?.breaks?.[0] || ["", ""];
    const next = [...current] as string[];
    next[side] = value;
    change(i, "breaks", next.some(Boolean) ? [next] : []);
  };
  const toggle = (i: number) =>
    change(i, "open", hours[i].open ? null : "09:00");
  return (
    <>
      <PageHeading
        eyebrow="MAKE SPACE FOR CARE"
        title="Availability"
        description="Shape the hours your guests can choose from."
        action={
          canEdit && (
            <button className="button primary" onClick={() => onSave(hours)}>
              <Check size={16} /> Save business hours
            </button>
          )
        }
      />
      <div className="settings-layout">
        <section className="panel settings-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">BUSINESS HOURS</span>
              <h2>When the studio is open</h2>
            </div>
            <span className="timezone-chip">{data.settings.timezone}</span>
          </div>
          <p className="settings-hint">
            Guest time slots follow both studio opening hours and each
            practitioner’s schedule.
          </p>
          <div className="hours-list">
            {hours.map((h: any, i: number) => (
              <div
                className={cls("hours-row", !h.open && "closed-day")}
                key={h.day}
              >
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={!!h.open}
                    disabled={!canEdit}
                    onChange={() => toggle(i)}
                  />
                  <span />
                </label>
                <b>{days[h.day]}</b>
                {h.open ? (
                  <>
                    <input
                      aria-label={`${days[h.day]} open`}
                      type="time"
                      value={h.open}
                      disabled={!canEdit}
                      onChange={(e) => change(i, "open", e.target.value)}
                    />
                    <span className="hours-to">to</span>
                    <input
                      aria-label={`${days[h.day]} close`}
                      type="time"
                      value={h.close}
                      disabled={!canEdit}
                      onChange={(e) => change(i, "close", e.target.value)}
                    />
                    <span className="break-label">
                      Break{" "}
                      <input
                        aria-label={`${days[h.day]} break starts`}
                        type="time"
                        value={h.breaks?.[0]?.[0] || ""}
                        disabled={!canEdit}
                        onChange={(e) => changeBreak(i, 0, e.target.value)}
                      />{" "}
                      to{" "}
                      <input
                        aria-label={`${days[h.day]} break ends`}
                        type="time"
                        value={h.breaks?.[0]?.[1] || ""}
                        disabled={!canEdit}
                        onChange={(e) => changeBreak(i, 1, e.target.value)}
                      />
                    </span>
                  </>
                ) : (
                  <span className="closed-label">Closed</span>
                )}
              </div>
            ))}
          </div>
        </section>
        <section className="panel policy-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">BOOKING WINDOW</span>
              <h2>Guest booking rules</h2>
            </div>
            <Clock3 size={18} />
          </div>
          <div className="policy-line">
            <div>
              <b>Minimum notice</b>
              <span>Time guests need before a visit</span>
            </div>
            <strong>{data.settings.minNoticeHours} hours</strong>
          </div>
          <div className="policy-line">
            <div>
              <b>Booking horizon</b>
              <span>How far ahead guests can plan</span>
            </div>
            <strong>{data.settings.maxAdvanceDays} days</strong>
          </div>
          <div className="policy-line">
            <div>
              <b>Cancellation window</b>
              <span>Included on the booking page</span>
            </div>
            <strong>{data.settings.cancellationHours} hours</strong>
          </div>
          <button
            className="text-button"
            onClick={() => window.dispatchEvent(new Event("open-settings"))}
          >
            Edit booking rules <ArrowRight size={14} />
          </button>
        </section>
        <section className="panel team-hours-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PRACTITIONER HOURS</span>
              <h2>Team schedules</h2>
            </div>
          </div>
          <div className="schedule-staff-list">
            {data.staff.map((s: any) => (
              <div className="schedule-staff-wrap" key={s.id}>
                <div className="schedule-staff">
                  <div className="team-avatar small-team">
                    {s.name
                      .split(" ")
                      .map((x: string) => x[0])
                      .join("")}
                  </div>
                  <div className="schedule-staff-copy">
                    <b>{s.name}</b>
                    <span>
                      {s.hours.filter((h: any) => h.open).length} active days ·{" "}
                      {s.timeOff.length} time off periods
                    </span>
                  </div>
                  {canEdit && (
                    <button
                      className="button small secondary"
                      onClick={() => onStaff(s)}
                    >
                      Edit hours
                    </button>
                  )}
                </div>
                {s.timeOff.map((off: any) => (
                  <div className="timeoff-row" key={off.id}>
                    <span>
                      <b>
                        {idate(safeDate(off.start), {
                          month: "short",
                          day: "numeric",
                        })}
                        {off.end !== off.start
                          ? ` – ${idate(safeDate(off.end), { month: "short", day: "numeric" })}`
                          : ""}
                      </b>
                      <small>
                        {off.note || "Time off"} · {s.name}
                      </small>
                    </span>
                    {canEdit && (
                      <button
                        className="icon-button"
                        aria-label={`Remove ${off.note || "time off"} for ${s.name}`}
                        onClick={() => onRemoveTimeOff(s.id, off.id)}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="timeoff-callout">
            <div>
              <b>Need to block out a day?</b>
              <span>
                Time off immediately removes those dates from public
                availability.
              </span>
            </div>
            <button
              className="button secondary"
              disabled={!canEdit}
              onClick={onTimeOff}
            >
              Add time off
            </button>
          </div>
        </section>
        <section className="panel team-hours-card closures-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ONE-OFF CLOSURES</span>
              <h2>Studio holidays & closures</h2>
            </div>
            {canEdit && (
              <button className="button small secondary" onClick={onClosure}>
                <Plus size={14} /> Add closure
              </button>
            )}
          </div>
          {data.holidays.length ? (
            data.holidays.map((c: any) => (
              <div className="closure-row" key={c.id}>
                <div className="closure-mark">–</div>
                <span>
                  <b>
                    {idate(safeDate(c.start || c.date), {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                    {(c.end || c.date) !== (c.start || c.date)
                      ? ` – ${idate(safeDate(c.end), { month: "short", day: "numeric", year: "numeric" })}`
                      : ""}
                  </b>
                  <small>{c.note || "Studio closed"}</small>
                </span>
                {canEdit && (
                  <button
                    className="icon-button"
                    aria-label={`Remove closure ${c.note || ""}`}
                    onClick={() => onRemoveClosure(c.id)}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="closure-empty">No upcoming one-off closures.</div>
          )}
        </section>
      </div>
    </>
  );
}
function ReportsPage({ data, range, setRange }: any) {
  const records = getRecords(data),
    now = Date.now(),
    start = now - range * 86400000;
  const filtered = records.filter(
    (b: any) =>
      new Date(b.start).getTime() >= start &&
      new Date(b.start).getTime() <= now,
  );
  const byService = data.services.map((s: any) => ({
    name: s.name,
    bookings: filtered.filter(
      (b: any) => b.serviceId === s.id && b.status !== "cancelled",
    ).length,
    revenue: filtered
      .filter(
        (b: any) =>
          b.serviceId === s.id && ["confirmed", "completed"].includes(b.status),
      )
      .reduce((n: number, b: any) => n + b.price, 0),
  }));
  const pointCount = Math.min(14, range);
  const chart = Array.from({ length: pointCount }, (_, i) => {
    const date = shift(
      new Date(),
      -range + Math.round((i * range) / Math.max(1, pointCount - 1)),
    );
    const key = dayKey(date);
    const items = filtered.filter(
      (b: any) => dayKey(new Date(b.start)) === key,
    );
    return {
      date: idate(date, { month: "short", day: "numeric" }),
      bookings: items.filter((b: any) => b.status !== "cancelled").length,
      revenue: items
        .filter((b: any) => ["confirmed", "completed"].includes(b.status))
        .reduce((n: number, b: any) => n + b.price, 0),
    };
  });
  const exportCsv = () => {
    const rows = [
      [
        "Reference",
        "Date",
        "Time",
        "Customer",
        "Email",
        "Service",
        "Staff",
        "Status",
        "Amount",
        "Duration",
      ],
      ...filtered.map((b: any) => [
        b.reference,
        idate(b.start, { year: "numeric", month: "2-digit", day: "2-digit" }),
        timeText(b.start),
        b.customer?.name,
        b.customer?.email,
        b.service?.name,
        b.staff?.name,
        b.status,
        b.price,
        b.duration,
      ]),
    ];
    const blob = new Blob(
      [
        rows
          .map((r) =>
            r
              .map((x: any) => `"${String(x ?? "").replaceAll('"', '""')}"`)
              .join(","),
          )
          .join("\n"),
      ],
      { type: "text/csv" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `lumabook-report-${dayKey()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const total = filtered
    .filter((b: any) => ["confirmed", "completed"].includes(b.status))
    .reduce((n: number, b: any) => n + b.price, 0);
  return (
    <>
      <PageHeading
        eyebrow="LEARN FROM THE LITTLE DETAILS"
        title="Reports"
        description="Real bookings and revenue, gathered in one place."
        action={
          <>
            <RangeSelect value={range} onChange={setRange} />
            <button className="button secondary" onClick={exportCsv}>
              <Download size={15} /> Export CSV
            </button>
          </>
        }
      />
      <div className="stat-grid report-stats">
        <StatCard
          label="Bookings in period"
          value={String(filtered.length)}
          change="All statuses included"
          icon={<CalendarDays size={17} />}
        />
        <StatCard
          label="Recorded revenue"
          value={money(total, data.settings.currency)}
          change="Confirmed and completed"
          icon={<span className="currency-glyph">Rp</span>}
        />
        <StatCard
          label="Completion rate"
          value={`${filtered.length ? Math.round((filtered.filter((b: any) => b.status === "completed").length / filtered.length) * 100) : 0}%`}
          change="Completed / all bookings"
          icon={<CheckCircle2 size={17} />}
        />
        <StatCard
          label="Cancellation & no-show"
          value={String(
            filtered.filter((b: any) =>
              ["cancelled", "no-show"].includes(b.status),
            ).length,
          )}
          change={`${filtered.length ? Math.round((filtered.filter((b: any) => ["cancelled", "no-show"].includes(b.status)).length / filtered.length) * 100) : 0}% of bookings`}
          icon={<X size={18} />}
        />
      </div>
      <div className="dashboard-grid reports-charts">
        <section className="panel revenue-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ACTIVITY OVER TIME</span>
              <h2>Bookings and revenue</h2>
            </div>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart}>
                <CartesianGrid
                  vertical={false}
                  stroke="#eaece7"
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#969c96", fontSize: 10 }}
                />
                <YAxis hide />
                <Tooltip
                  formatter={(v: any, n: any) =>
                    n === "revenue"
                      ? money(Number(v), data.settings.currency)
                      : v
                  }
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f8063"
                  fill="#89ad921f"
                />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="#c99b61"
                  fill="#d9bd8e22"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-caption">
            <span>
              <i className="legend-dot" /> Revenue
            </span>
            <span>
              <i className="legend-dot gold-dot" /> Bookings
            </span>
          </div>
        </section>
        <section className="panel report-status">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">STATUS BREAKDOWN</span>
              <h2>Booking outcomes</h2>
            </div>
          </div>
          {["confirmed", "completed", "pending", "cancelled", "no-show"].map(
            (s) => {
              const n = filtered.filter((b: any) => b.status === s).length;
              return (
                <div className="report-status-row" key={s}>
                  <StatusPill status={s} />
                  <div className="rank-bar">
                    <i
                      style={{
                        width: `${filtered.length ? (n / filtered.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <b>{n}</b>
                  <span>
                    {filtered.length
                      ? Math.round((n / filtered.length) * 100)
                      : 0}
                    %
                  </span>
                </div>
              );
            },
          )}
        </section>
      </div>
      <section className="panel records-panel report-table">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">PERFORMANCE BY SERVICE</span>
            <h2>Popular treatments</h2>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>SERVICE</th>
                <th>BOOKINGS</th>
                <th>RECORDED REVENUE</th>
                <th>SHARE</th>
              </tr>
            </thead>
            <tbody>
              {byService.map((s: any) => (
                <tr key={s.name}>
                  <td>
                    <b>{s.name}</b>
                  </td>
                  <td>{s.bookings}</td>
                  <td className="amount-cell">
                    {money(s.revenue, data.settings.currency)}
                  </td>
                  <td>
                    <div className="service-share">
                      <span>
                        {filtered.length
                          ? Math.round((s.bookings / filtered.length) * 100)
                          : 0}
                        %
                      </span>
                      <div className="rank-bar">
                        <i
                          style={{
                            width: `${filtered.length ? (s.bookings / filtered.length) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function SettingsPage({ data, canEdit, onSave, onReset }: any) {
  const [form, setForm] = useState(data.settings);
  useEffect(() => setForm(data.settings), [data.settings]);
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  return (
    <>
      <PageHeading
        eyebrow="A HOME FOR THE WAY YOU WORK"
        title="Studio settings"
        description="Keep your business details and booking policies up to date."
        action={
          canEdit && (
            <button className="button primary" onClick={() => onSave(form)}>
              <Check size={16} /> Save changes
            </button>
          )
        }
      />
      <div className="settings-layout">
        <section className="panel settings-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR BUSINESS</span>
              <h2>The details guests see</h2>
            </div>
            <Sparkles size={18} />
          </div>
          <div className="form-grid">
            <label className="wide-field">
              Studio name
              <input
                value={form.businessName}
                disabled={!canEdit}
                onChange={(e) => set("businessName", e.target.value)}
              />
            </label>
            <label>
              Short introduction
              <input
                value={form.tagline}
                disabled={!canEdit}
                onChange={(e) => set("tagline", e.target.value)}
              />
            </label>
            <label>
              Contact email
              <input
                type="email"
                value={form.email}
                disabled={!canEdit}
                onChange={(e) => set("email", e.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                value={form.phone}
                disabled={!canEdit}
                onChange={(e) => set("phone", e.target.value)}
              />
            </label>
            <label className="wide-field">
              Address
              <input
                value={form.address}
                disabled={!canEdit}
                onChange={(e) => set("address", e.target.value)}
              />
            </label>
            <label>
              Currency
              <select
                value={form.currency}
                disabled={!canEdit}
                onChange={(e) => set("currency", e.target.value)}
              >
                <option value="IDR">Indonesian Rupiah (IDR)</option>
                <option value="USD">US Dollar (USD)</option>
                <option value="SGD">Singapore Dollar (SGD)</option>
              </select>
            </label>
            <label>
              Timezone
              <select
                value={form.timezone}
                disabled={!canEdit}
                onChange={(e) => set("timezone", e.target.value)}
              >
                <option>Asia/Jakarta</option>
                <option>Asia/Singapore</option>
                <option>Asia/Bangkok</option>
                <option>Australia/Perth</option>
                <option>UTC</option>
              </select>
            </label>
          </div>
        </section>
        <section className="panel policy-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">BOOKING POLICIES</span>
              <h2>A little clarity up front</h2>
            </div>
            <ShieldCheck size={18} />
          </div>
          <label className="setting-input">
            <span>Minimum booking notice</span>
            <div>
              <input
                type="number"
                min="0"
                max="168"
                value={form.minNoticeHours}
                disabled={!canEdit}
                onChange={(e) => set("minNoticeHours", +e.target.value)}
              />{" "}
              hours
            </div>
          </label>
          <label className="setting-input">
            <span>Advance booking window</span>
            <div>
              <input
                type="number"
                min="1"
                max="365"
                value={form.maxAdvanceDays}
                disabled={!canEdit}
                onChange={(e) => set("maxAdvanceDays", +e.target.value)}
              />{" "}
              days
            </div>
          </label>
          <label className="setting-input">
            <span>Cancellation notice</span>
            <div>
              <input
                type="number"
                min="0"
                max="168"
                value={form.cancellationHours}
                disabled={!canEdit}
                onChange={(e) => set("cancellationHours", +e.target.value)}
              />{" "}
              hours
            </div>
          </label>
          <div className="public-booking-toggle">
            <div>
              <b>Public booking page</b>
              <span>Let guests request appointments online</span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={form.publicBooking}
                disabled={!canEdit}
                onChange={(e) => set("publicBooking", e.target.checked)}
              />
              <span />
            </label>
          </div>
        </section>
        <section className="panel reset-card">
          <div>
            <span className="eyebrow">LOCAL DEMO DATA</span>
            <h2>Start fresh, if you need to</h2>
            <p>
              This restores the sample studio and bookings. Your current local
              records will be replaced.
            </p>
          </div>
          <button
            className="button danger-outline"
            disabled={!canEdit}
            onClick={onReset}
          >
            Reset demo data
          </button>
        </section>
      </div>
    </>
  );
}

function AdminModal({
  kind,
  item,
  data,
  user,
  onClose,
  onError,
  onMessage,
  onRefresh,
  onAction,
}: any) {
  const [reschedule, setReschedule] = useState(false);
  const [slots, setSlots] = useState<any[]>([]);
  const [slotLoading, setSlotLoading] = useState(false);
  const [date, setDate] = useState(
    item ? dayKey(new Date(item.start)) : dayKey(shift(new Date(), 1)),
  );
  const [serviceId, setServiceId] = useState(
    item?.serviceId || data.services.find((s: any) => s.active)?.id || "",
  );
  const [staffId, setStaffId] = useState(item?.staffId || "any");
  useEffect(() => {
    if (!["booking"].includes(kind) || (!reschedule && item)) return;
    setSlotLoading(true);
    api<{ slots: any[] }>(
      `/api/availability?date=${date}&serviceId=${serviceId}&staffId=${staffId}${item && reschedule ? `&excludeBookingId=${item.id}` : ""}`,
    )
      .then((x) => setSlots(x.slots))
      .catch((e) => onError(e.message))
      .finally(() => setSlotLoading(false));
  }, [kind, date, serviceId, staffId, reschedule]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector(".modal-card") as HTMLElement | null;
    const focusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',
        ) || [],
      ).filter((el) => el.offsetParent !== null);
    focusable()[0]?.focus();
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const items = focusable();
        if (!items.length) return;
        const first = items[0],
          last = items.at(-1)!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", keyboard);
    return () => {
      window.removeEventListener("keydown", keyboard);
      previous?.focus?.();
    };
  }, [onClose]);
  const transitions: Record<string, string[]> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["completed", "cancelled", "no-show"],
    completed: [],
    cancelled: [],
    "no-show": [],
  };
  const saveBooking = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const picked = slots.find((x) => x.start === f.get("start"));
    const body = {
      customerId: f.get("customerId"),
      serviceId,
      staffId: picked?.staffId || staffId,
      start: f.get("start"),
      date,
      notes: f.get("notes"),
      status: f.get("status"),
    };
    await onAction(
      () => send("/api/admin/bookings", "POST", body),
      "Booking created.",
    );
  };
  const saveReschedule = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const picked = slots.find((x) => x.start === f.get("start"));
    await onAction(
      () =>
        send(`/api/admin/bookings/${item.id}`, "PATCH", {
          customerId: f.get("customerId"),
          serviceId,
          staffId: picked?.staffId || staffId,
          start: f.get("start"),
          date,
          notes: f.get("notes"),
        }),
      "Appointment updated.",
    );
  };
  const modalTitle =
    kind === "booking"
      ? item && !reschedule
        ? "Booking details"
        : item
          ? "Edit appointment"
          : "Create a booking"
      : kind === "service"
        ? item
          ? "Edit service"
          : "Add a service"
        : kind === "staff"
          ? item
            ? "Edit team member"
            : "Add team member"
          : kind === "customer"
            ? item
              ? "Guest details"
              : "Add a customer"
            : kind === "timeoff"
              ? "Add time off"
              : kind === "closure"
                ? "Add a studio closure"
                : "Reset local demo data";
  const submitService = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const staffIds = f.getAll("staffIds").map(String);
    const body = {
      name: String(f.get("name")).trim(),
      category: f.get("category"),
      description: f.get("description"),
      duration: +f.get("duration")!,
      buffer: +f.get("buffer")!,
      price: +f.get("price")!,
      active: f.get("active") === "on",
      staffIds,
      image: f.get("image") || "✦",
    };
    await onAction(
      () =>
        send(
          item ? `/api/admin/services/${item.id}` : "/api/admin/services",
          item ? "PATCH" : "POST",
          body,
        ),
      item ? "Service updated." : "Service added.",
    );
  };
  const submitStaff = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const serviceIds = f.getAll("serviceIds").map(String);
    const hours = Array.from({ length: 7 }, (_, day) => {
      const previous = item?.hours.find((h: any) => h.day === day) ||
        data.settings.hours.find((h: any) => h.day === day) || { day };
      const open = f.get(`scheduleOpen-${day}`) === "on";
      const breakStart = String(f.get(`scheduleBreakStart-${day}`) || ""),
        breakEnd = String(f.get(`scheduleBreakEnd-${day}`) || "");
      return open
        ? {
            ...previous,
            day,
            open: String(f.get(`scheduleStart-${day}`) || "09:00"),
            close: String(f.get(`scheduleEnd-${day}`) || "17:00"),
            breaks: breakStart && breakEnd ? [[breakStart, breakEnd]] : [],
          }
        : null;
    }).filter(Boolean);
    const body = {
      name: String(f.get("name")).trim(),
      email: f.get("email"),
      phone: f.get("phone"),
      role: f.get("role"),
      active: f.get("active") === "on",
      serviceIds,
      hours,
      timeOff: item?.timeOff || [],
    };
    await onAction(
      () =>
        send(
          item ? `/api/admin/staff/${item.id}` : "/api/admin/staff",
          item ? "PATCH" : "POST",
          body,
        ),
      item ? "Team member updated." : "Team member added.",
    );
  };
  const submitCustomer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      name: String(f.get("name")).trim(),
      email: f.get("email"),
      phone: f.get("phone"),
      notes: f.get("notes"),
    };
    await onAction(
      () =>
        send(
          item ? `/api/admin/customers/${item.id}` : "/api/admin/customers",
          item ? "PATCH" : "POST",
          body,
        ),
      item ? "Guest updated." : "Customer added.",
    );
  };
  const deleteItem = async (path: string) => {
    if (
      !confirm(`Delete ${item?.name || "this record"}? This cannot be undone.`)
    )
      return;
    await onAction(() => send(path, "DELETE"), "Record deleted.");
  };
  const saveTimeOff = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await onAction(
      () =>
        send("/api/admin/timeoff", "POST", {
          staffId: f.get("staffId"),
          start: f.get("start"),
          end: f.get("end"),
          note: f.get("note"),
        }),
      "Time off added; affected slots are blocked.",
    );
  };
  const saveClosure = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await onAction(
      () =>
        send("/api/admin/closures", "POST", {
          start: f.get("start"),
          end: f.get("end"),
          note: f.get("note"),
        }),
      "Studio closure saved; affected slots are blocked.",
    );
  };
  const saveStatus = (status: string) =>
    onAction(
      () => send(`/api/admin/bookings/${item.id}`, "PATCH", { status }),
      `Booking ${status === "no-show" ? "marked no-show" : status}.`,
    );
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="modal-card"
      >
        <div className="modal-header">
          <div>
            <span className="eyebrow">
              {kind === "booking" ? "APPOINTMENT DESK" : "STUDIO WORKSPACE"}
            </span>
            <h2 id="modal-title">{modalTitle}</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        {kind === "booking" && item && !reschedule && (
          <div className="booking-detail">
            <div className="detail-status">
              <StatusPill status={item.status} />
              <span>Ref. {item.reference}</span>
            </div>
            <div className="detail-highlight">
              <div className="detail-date">
                <b>
                  {idate(item.start, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </b>
                <span>
                  {timeText(item.start)} · {item.duration} minutes
                </span>
              </div>
              <strong>{money(item.price, data.settings.currency)}</strong>
            </div>
            <div className="detail-list">
              <div>
                <span>Guest</span>
                <b>
                  {
                    data.customers.find((x: any) => x.id === item.customerId)
                      ?.name
                  }
                </b>
              </div>
              <div>
                <span>Email</span>
                <b>
                  {
                    data.customers.find((x: any) => x.id === item.customerId)
                      ?.email
                  }
                </b>
              </div>
              <div>
                <span>Treatment</span>
                <b>
                  {
                    data.services.find((x: any) => x.id === item.serviceId)
                      ?.name
                  }
                </b>
              </div>
              <div>
                <span>Practitioner</span>
                <b>
                  {data.staff.find((x: any) => x.id === item.staffId)?.name}
                </b>
              </div>
            </div>
            {item.notes && (
              <div className="detail-note">
                <span>Guest note</span>
                <p>{item.notes}</p>
              </div>
            )}
            <div className="history-list">
              <span className="mini-label">APPOINTMENT HISTORY</span>
              {(item.history || [])
                .slice()
                .reverse()
                .map((h: any, i: number) => (
                  <div key={i}>
                    <i />
                    <span>
                      <b>
                        {h.status === "no-show"
                          ? "Marked no-show"
                          : h.status[0].toUpperCase() + h.status.slice(1)}
                      </b>
                      <small>
                        {idate(h.at, {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}{" "}
                        · {h.by}
                      </small>
                    </span>
                  </div>
                ))}
            </div>
            <div className="modal-actions spread">
              <button
                className="text-button danger-text"
                disabled={["completed", "cancelled", "no-show"].includes(
                  item.status,
                )}
                onClick={() => saveStatus("cancelled")}
              >
                Cancel booking
              </button>
              <span className="action-spacer" />
              {transitions[item.status]?.includes("confirmed") && (
                <button
                  className="button secondary"
                  onClick={() => saveStatus("confirmed")}
                >
                  Confirm
                </button>
              )}
              {["confirmed", "pending"].includes(item.status) && (
                <button
                  className="button secondary"
                  onClick={() => {
                    setReschedule(true);
                    setDate(dayKey(new Date(item.start)));
                    setStaffId(item.staffId);
                  }}
                >
                  Edit appointment
                </button>
              )}
              {item.status === "confirmed" && (
                <>
                  <button
                    className="button primary"
                    onClick={() => saveStatus("completed")}
                  >
                    Complete visit <Check size={15} />
                  </button>
                  <button
                    className="button subtle"
                    onClick={() => saveStatus("no-show")}
                  >
                    No-show
                  </button>
                </>
              )}
            </div>
          </div>
        )}
        {kind === "booking" && (!item || reschedule) && (
          <form
            className="modal-form"
            onSubmit={item ? saveReschedule : saveBooking}
          >
            {item && (
              <button
                type="button"
                className="text-button back-link"
                onClick={() => setReschedule(false)}
              >
                <ArrowLeft size={14} /> Back to appointment
              </button>
            )}
            <label>
              Guest
              <select
                name="customerId"
                required
                defaultValue={item?.customerId || ""}
              >
                <option value="" disabled>
                  Choose a customer
                </option>
                {data.customers.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.email}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-grid">
              <label>
                Service
                <select
                  value={serviceId}
                  onChange={(e) => {
                    const nextServiceId = e.target.value;
                    setServiceId(nextServiceId);
                    if (
                      staffId !== "any" &&
                      !data.staff.some(
                        (s: any) =>
                          s.id === staffId &&
                          s.active &&
                          s.serviceIds.includes(nextServiceId) &&
                          data.services
                            .find(
                              (service: any) => service.id === nextServiceId,
                            )
                            ?.staffIds.includes(staffId),
                      )
                    ) {
                      setStaffId("any");
                    }
                  }}
                >
                  {data.services
                    .filter((x: any) => x.active)
                    .map((s: any) => (
                      <option key={s.id} value={s.id}>
                        {s.name} · {s.duration} min ·{" "}
                        {money(s.price, data.settings.currency)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Practitioner
                <select
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                >
                  <option value="any">Any available</option>
                  {data.staff
                    .filter(
                      (s: any) =>
                        s.active &&
                        s.serviceIds.includes(serviceId) &&
                        data.services
                          .find((service: any) => service.id === serviceId)
                          ?.staffIds.includes(s.id),
                    )
                    .map((s: any) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Date
                <input
                  type="date"
                  min={dayKey()}
                  max={dayKey(shift(new Date(), data.settings.maxAdvanceDays))}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </label>
              {!item && (
                <label>
                  Status
                  <select name="status">
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                  </select>
                </label>
              )}
            </div>
            <div className="slot-picker">
              <div className="slot-title">
                <b>Available times</b>
                <span>{slots.length} openings</span>
              </div>
              {slotLoading ? (
                <div className="slot-loading">
                  <div className="spinner small-spinner" /> Finding a little
                  room…
                </div>
              ) : slots.length ? (
                <div className="slot-grid">
                  {slots.map((x: any) => (
                    <label className="slot-option" key={x.start}>
                      <input
                        type="radio"
                        name="start"
                        value={x.start}
                        required
                      />
                      <span>
                        {timeText(x.start)}
                        <small>{staffId === "any" ? x.staffName : ""}</small>
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="inline-empty">
                  No open times for that date. Try another date or practitioner.
                </div>
              )}
            </div>
            <label>
              Guest note <span className="optional">(optional)</span>
              <textarea
                name="notes"
                rows={2}
                maxLength={300}
                defaultValue={item?.notes || ""}
                placeholder="Anything helpful for the visit?"
              />
            </label>
            <div className="modal-actions">
              <button
                type="button"
                className="button secondary"
                onClick={onClose}
              >
                Close
              </button>
              <button className="button primary" disabled={!slots.length}>
                {item ? "Save appointment" : "Create booking"}{" "}
                <ArrowRight size={15} />
              </button>
            </div>
          </form>
        )}
        {kind === "service" && (
          <form className="modal-form" onSubmit={submitService}>
            <div className="form-grid">
              <label className="wide-field">
                Service name
                <input
                  name="name"
                  required
                  minLength={2}
                  defaultValue={item?.name || ""}
                  placeholder="e.g. The Reset Ritual"
                />
              </label>
              <label>
                Category
                <input
                  name="category"
                  defaultValue={item?.category || "Wellness"}
                />
              </label>
              <label>
                Duration (minutes)
                <input
                  name="duration"
                  type="number"
                  required
                  min="15"
                  max="240"
                  step="5"
                  defaultValue={item?.duration || 60}
                />
              </label>
              <label>
                Price (IDR)
                <input
                  name="price"
                  type="number"
                  required
                  min="0"
                  defaultValue={item?.price || 0}
                />
              </label>
              <label>
                Buffer after visit
                <input
                  name="buffer"
                  type="number"
                  min="0"
                  max="60"
                  step="5"
                  defaultValue={item?.buffer || 0}
                />
              </label>
              <label>
                Image / emoji
                <input
                  name="image"
                  defaultValue={item?.image || "✦"}
                  maxLength={300}
                />
              </label>
              <label className="wide-field">
                Description
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={item?.description || ""}
                  maxLength={500}
                />
              </label>
            </div>
            <fieldset className="check-field">
              <legend>Practitioners who offer this service</legend>
              <div>
                {data.staff.map((s: any) => (
                  <label key={s.id}>
                    <input
                      type="checkbox"
                      name="staffIds"
                      value={s.id}
                      defaultChecked={item?.staffIds.includes(s.id)}
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="inline-switch">
              <span>Available for booking</span>
              <input
                type="checkbox"
                name="active"
                defaultChecked={item?.active ?? true}
              />
            </label>
            <div className="modal-actions">
              {item && (
                <button
                  type="button"
                  className="button danger-outline"
                  onClick={() => deleteItem(`/api/admin/services/${item.id}`)}
                >
                  Delete
                </button>
              )}
              <span className="action-spacer" />
              <button
                type="button"
                className="button secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button className="button primary">Save service</button>
            </div>
          </form>
        )}
        {kind === "staff" && (
          <form className="modal-form" onSubmit={submitStaff}>
            <div className="form-grid">
              <label>
                Name
                <input
                  name="name"
                  required
                  minLength={2}
                  defaultValue={item?.name || ""}
                />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue={item?.email || ""}
                />
              </label>
              <label>
                Phone
                <input name="phone" defaultValue={item?.phone || ""} />
              </label>
              <label>
                Role
                <input
                  name="role"
                  defaultValue={item?.role || "Practitioner"}
                />
              </label>
            </div>
            <fieldset className="check-field">
              <legend>Services offered</legend>
              <div>
                {data.services.map((s: any) => (
                  <label key={s.id}>
                    <input
                      type="checkbox"
                      name="serviceIds"
                      value={s.id}
                      defaultChecked={item?.serviceIds.includes(s.id)}
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            </fieldset>
            {item && (
              <div className="staff-hours-editor">
                <span className="mini-label">WEEKLY AVAILABILITY</span>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (n, i) => {
                    const h = item.hours.find((x: any) => x.day === i) || {
                      day: i,
                    };
                    return (
                      <div className="staff-hour-line" key={n}>
                        <span>{n}</span>
                        <input
                          type="checkbox"
                          name={`scheduleOpen-${i}`}
                          aria-label={`${n} working`}
                          defaultChecked={!!h.open}
                        />
                        <input
                          type="time"
                          name={`scheduleStart-${i}`}
                          aria-label={`${n} opens`}
                          defaultValue={h.open || "09:00"}
                        />
                        <span>to</span>
                        <input
                          type="time"
                          name={`scheduleEnd-${i}`}
                          aria-label={`${n} closes`}
                          defaultValue={h.close || "17:00"}
                        />
                        <div className="staff-break-line">
                          <span>Break</span>
                          <input
                            type="time"
                            name={`scheduleBreakStart-${i}`}
                            aria-label={`${n} break starts`}
                            defaultValue={h.breaks?.[0]?.[0] || ""}
                          />
                          <span>to</span>
                          <input
                            type="time"
                            name={`scheduleBreakEnd-${i}`}
                            aria-label={`${n} break ends`}
                            defaultValue={h.breaks?.[0]?.[1] || ""}
                          />
                        </div>
                      </div>
                    );
                  },
                )}
                <small>Working hour edits are saved with this profile.</small>
              </div>
            )}
            <label className="inline-switch">
              <span>Active and bookable</span>
              <input
                type="checkbox"
                name="active"
                defaultChecked={item?.active ?? true}
              />
            </label>
            <div className="modal-actions">
              {item && (
                <button
                  type="button"
                  className="button danger-outline"
                  onClick={() => deleteItem(`/api/admin/staff/${item.id}`)}
                >
                  Delete
                </button>
              )}
              <span className="action-spacer" />
              <button
                type="button"
                className="button secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button className="button primary">Save team member</button>
            </div>
          </form>
        )}
        {kind === "customer" && (
          <form className="modal-form" onSubmit={submitCustomer}>
            <div className="form-grid">
              <label>
                Name
                <input
                  name="name"
                  required
                  minLength={2}
                  defaultValue={item?.name || ""}
                />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue={item?.email || ""}
                />
              </label>
              <label>
                Phone
                <input
                  name="phone"
                  required
                  minLength={7}
                  defaultValue={item?.phone || ""}
                />
              </label>
              <label className="wide-field">
                Guest notes
                <textarea
                  name="notes"
                  rows={3}
                  maxLength={500}
                  defaultValue={item?.notes || ""}
                  placeholder="Preferences or useful visit notes"
                />
              </label>
            </div>
            {item &&
              getRecords(data).some((b: any) => b.customerId === item.id) && (
                <div className="customer-history">
                  <span className="mini-label">RECENT APPOINTMENTS</span>
                  {getRecords(data)
                    .filter((b: any) => b.customerId === item.id)
                    .slice(0, 4)
                    .map((b: any) => (
                      <div key={b.id}>
                        <span>
                          {idate(b.start, { month: "short", day: "numeric" })} ·{" "}
                          {b.service?.name}
                        </span>
                        <StatusPill status={b.status} />
                      </div>
                    ))}
                </div>
              )}
            <div className="modal-actions">
              {item && (
                <button
                  type="button"
                  className="button danger-outline"
                  onClick={() => deleteItem(`/api/admin/customers/${item.id}`)}
                >
                  Delete guest
                </button>
              )}
              <span className="action-spacer" />
              <button
                type="button"
                className="button secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button className="button primary">Save customer</button>
            </div>
          </form>
        )}
        {kind === "timeoff" && (
          <form className="modal-form" onSubmit={saveTimeOff}>
            <p className="form-intro">
              Dates are blocked from public availability as soon as you save.
            </p>
            <label>
              Practitioner
              <select name="staffId" required>
                {data.staff
                  .filter((x: any) => x.active)
                  .map((s: any) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </label>
            <div className="form-grid">
              <label>
                First day
                <input
                  name="start"
                  type="date"
                  min={dayKey()}
                  required
                  defaultValue={dayKey(shift(new Date(), 1))}
                />
              </label>
              <label>
                Last day
                <input
                  name="end"
                  type="date"
                  min={dayKey()}
                  required
                  defaultValue={dayKey(shift(new Date(), 1))}
                />
              </label>
            </div>
            <label>
              Reason
              <input
                name="note"
                maxLength={100}
                placeholder="e.g. Annual leave"
              />
            </label>
            <div className="modal-actions">
              <button
                type="button"
                className="button secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button className="button primary">Add time off</button>
            </div>
          </form>
        )}
        {kind === "closure" && (
          <form className="modal-form" onSubmit={saveClosure}>
            <p className="form-intro">
              This blocks all practitioners and services for the selected dates.
            </p>
            <div className="form-grid">
              <label>
                First closed day
                <input
                  name="start"
                  type="date"
                  min={dayKey()}
                  required
                  defaultValue={dayKey(shift(new Date(), 1))}
                />
              </label>
              <label>
                Last closed day
                <input
                  name="end"
                  type="date"
                  min={dayKey()}
                  required
                  defaultValue={dayKey(shift(new Date(), 1))}
                />
              </label>
            </div>
            <label>
              Reason
              <input
                name="note"
                maxLength={100}
                placeholder="e.g. Public holiday"
              />
            </label>
            <div className="modal-actions">
              <button
                type="button"
                className="button secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button className="button primary">Block these dates</button>
            </div>
          </form>
        )}
        {kind === "reset" && (
          <div className="reset-confirm">
            <div className="reset-symbol">
              <Activity />
            </div>
            <p>
              Your browser’s demo bookings and edits will be replaced with the original
              Aster House demo data. This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="button secondary" onClick={onClose}>
                Keep my data
              </button>
              <button
                className="button danger"
                onClick={() =>
                  onAction(
                    () => send("/api/admin/reset", "POST"),
                    "Demo data restored.",
                  )
                }
              >
                Reset browser data
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function PublicBooking({
  onAdmin,
  notify,
}: {
  onAdmin: () => void;
  notify: (m: string) => void;
}) {
  const [publicData, setPublicData] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState("");
  const [staffId, setStaffId] = useState("any");
  const [date, setDate] = useState(dayKey(shift(new Date(), 1)));
  const [slots, setSlots] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState<AnyRecord | null>(null);
  useEffect(() => {
    api("/api/public")
      .then((x: any) => {
        activeTimezone = x.settings.timezone;
        setPublicData(x);
        setServiceId(x.services[0]?.id || "");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (!publicData || step < 1 || step > 2) return;
    api<{ slots: any[] }>(
      `/api/availability?date=${date}&serviceId=${serviceId}&staffId=${staffId}`,
    )
      .then((x) => {
        setSlots(x.slots);
        if (selected && !x.slots.some((s) => s.start === selected.start))
          setSelected(null);
      })
      .catch((e) => setError(e.message));
  }, [publicData, step, date, serviceId, staffId]);
  const service = publicData?.services.find((x: any) => x.id === serviceId),
    maxDate = dayKey(
      shift(new Date(), publicData?.settings.maxAdvanceDays || 60),
    );
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected) {
      setError("Choose an available time to continue.");
      return;
    }
    setError("");
    setStep(3);
  };
  const confirm = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      const result = (await send("/api/public/bookings", "POST", {
        name: f.get("name"),
        email: f.get("email"),
        phone: f.get("phone"),
        serviceId,
        staffId: staffId === "any" ? "any" : staffId,
        date,
        start: selected.start,
        notes: f.get("notes"),
      })) as { booking: AnyRecord };
      setConfirmed(result.booking);
      setStep(4);
    } catch (e: any) {
      setError(e.message);
      setStep(2);
      api<{ slots: any[] }>(
        `/api/availability?date=${date}&serviceId=${serviceId}&staffId=${staffId}`,
      ).then((x) => setSlots(x.slots));
    } finally {
      setBusy(false);
    }
  };
  const back = () => {
    setError("");
    setStep(Math.max(0, step - 1));
  };
  const chooseStaff = (id: string) => {
    setStaffId(id);
    setSelected(null);
  };
  if (loading)
    return (
      <div className="public-loading">
        <div className="brand-mark">L</div>
        <span>Preparing your visit…</span>
      </div>
    );
  if (!publicData)
    return (
      <div className="public-loading">
        <div className="public-error">
          {error || "Booking page unavailable"}
          <button onClick={onAdmin} className="button secondary">
            Go to studio sign in
          </button>
        </div>
      </div>
    );
  if (confirmed)
    return (
      <div className="public-shell">
        <header className="public-header">
          <a className="public-brand" href="#book">
            <div className="brand-mark">L</div>
            <span>{publicData.settings.businessName}</span>
          </a>
          <button className="text-button" onClick={onAdmin}>
            Studio sign in <ArrowUpRight size={14} />
          </button>
        </header>
        <div className="confirmation-page">
          <div className="confirm-orbit">
            <Check size={27} />
          </div>
          <span className="eyebrow">YOUR TIME IS HELD</span>
          <h1>
            We look forward
            <br />
            to welcoming you.
          </h1>
          <p>
            No confirmation email is sent in this public demo. Keep this
            booking reference for your records.
          </p>
          <div className="confirmation-card panel">
            <span className="mini-label">BOOKING REFERENCE</span>
            <b className="reference-code">{confirmed.reference}</b>
            <div className="confirm-divider" />
            <div className="confirm-row">
              <span>Treatment</span>
              <b>{service?.name}</b>
            </div>
            <div className="confirm-row">
              <span>Date & time</span>
              <b>
                {idate(confirmed.start, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}{" "}
                · {timeText(confirmed.start)}
              </b>
            </div>
            <div className="confirm-row">
              <span>Practitioner</span>
              <b>{confirmed.staff?.name}</b>
            </div>
            <div className="confirm-row">
              <span>Guest</span>
              <b>{confirmed.customer?.name}</b>
            </div>
            <div className="confirm-row">
              <span>Amount due at studio</span>
              <b>{money(confirmed.price, publicData.settings.currency)}</b>
            </div>
            <div className="payment-note">
              <ShieldCheck size={16} /> Payment is not collected online.
            </div>
          </div>
          <button
            className="button secondary"
            onClick={() => {
              setConfirmed(null);
              setStep(0);
              setSelected(null);
            }}
          >
            Book another visit
          </button>
        </div>
        <footer className="public-footer">
          {publicData.settings.address} <span>·</span>{" "}
          {publicData.settings.phone} <span>·</span>{" "}
          {publicData.settings.timezone}
        </footer>
      </div>
    );
  return (
    <div className="public-shell">
      <header className="public-header">
        <a className="public-brand" href="#book">
          <div className="brand-mark">L</div>
          <span>{publicData.settings.businessName}</span>
        </a>
        <button className="text-button" onClick={onAdmin}>
          Studio sign in <ArrowUpRight size={14} />
        </button>
      </header>
      <section className="booking-hero">
        <div className="hero-flower">✳</div>
        <span className="eyebrow">A LITTLE ROOM TO BREATHE</span>
        <h1>{publicData.settings.tagline}</h1>
        <p>{publicData.settings.description}</p>
        <div className="hero-address">
          <span>{publicData.settings.address}</span>
          <i /> <span>{publicData.settings.timezone}</span>
        </div>
      </section>
      <main className="booking-main">
        <div className="booking-steps">
          {["Treatment", "Time", "Your details"].map((x, i) => (
            <div
              className={cls(
                "booking-step",
                step === i ? "current" : "",
                step > i ? "done" : "",
              )}
              key={x}
            >
              <span>{step > i ? <Check size={13} /> : `0${i + 1}`}</span>
              <b>{x}</b>
            </div>
          ))}
        </div>
        {step === 0 && (
          <section className="booking-step-card">
            <div className="step-heading">
              <span className="eyebrow">CHOOSE YOUR RITUAL</span>
              <h2>What would feel good?</h2>
              <p>Choose a treatment to find a time that works for you.</p>
            </div>
            {publicData.services.length ? (
              <div className="public-services">
                {publicData.services.map((s: any) => (
                  <button
                    className={cls(
                      "public-service",
                      serviceId === s.id && "chosen",
                    )}
                    key={s.id}
                    onClick={() => {
                      setServiceId(s.id);
                      setSelected(null);
                    }}
                  >
                    <div className="public-service-icon">{s.image || "✦"}</div>
                    <div className="public-service-copy">
                      <span>
                        {s.category} · {s.duration} min
                      </span>
                      <b>{s.name}</b>
                      <p>{s.description}</p>
                    </div>
                    <strong>
                      {money(s.price, publicData.settings.currency)}
                    </strong>
                    <i className="radio-dot" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="public-empty-slots">
                <div className="empty-icon">
                  <Clock3 size={18} />
                </div>
                <b>Online booking is paused</b>
                <span>
                  Please contact {publicData.settings.phone} to arrange a visit.
                </span>
              </div>
            )}
            <div className="step-footer">
              <span>
                Prices shown in {publicData.settings.currency} · paid at the
                studio
              </span>
              <button
                className="button primary"
                disabled={!serviceId}
                onClick={() => {
                  setStep(1);
                  setError("");
                }}
              >
                Choose a time <ArrowRight size={15} />
              </button>
            </div>
          </section>
        )}
        {step === 1 && (
          <section className="booking-step-card">
            <button className="text-button back-link" onClick={back}>
              <ArrowLeft size={14} /> Treatments
            </button>
            <div className="step-heading">
              <span className="eyebrow">YOUR TREATMENT</span>
              <h2>Who would you like to see?</h2>
              <p>
                {service?.name} · {service?.duration} min ·{" "}
                {money(service?.price, publicData.settings.currency)}
              </p>
            </div>
            <div className="staff-choices">
              <button
                className={cls("staff-choice", staffId === "any" && "chosen")}
                onClick={() => chooseStaff("any")}
              >
                <div className="any-avatar">
                  <Sparkles size={19} />
                </div>
                <span>
                  <b>Any available</b>
                  <small>First opening with the right practitioner</small>
                </span>
                <i className="radio-dot" />
              </button>
              {publicData.staff
                .filter((s: any) => s.serviceIds.includes(serviceId))
                .map((s: any) => (
                  <button
                    key={s.id}
                    className={cls(
                      "staff-choice",
                      staffId === s.id && "chosen",
                    )}
                    onClick={() => chooseStaff(s.id)}
                  >
                    <div className="person-avatar">
                      {s.name
                        .split(" ")
                        .map((x: string) => x[0])
                        .join("")}
                    </div>
                    <span>
                      <b>{s.name}</b>
                      <small>{s.role}</small>
                    </span>
                    <i className="radio-dot" />
                  </button>
                ))}
            </div>
            <div className="step-footer">
              <span>
                Practitioner availability follows their studio schedule.
              </span>
              <button
                className="button primary"
                onClick={() => {
                  setStep(2);
                  setError("");
                }}
              >
                Choose a date <ArrowRight size={15} />
              </button>
            </div>
          </section>
        )}
        {step === 2 && (
          <section className="booking-step-card">
            <button
              className="text-button back-link"
              onClick={() => setStep(1)}
            >
              <ArrowLeft size={14} /> Practitioner
            </button>
            <div className="step-heading">
              <span className="eyebrow">FIND A MOMENT</span>
              <h2>Choose a date & time</h2>
              <p>Only available appointment times are shown.</p>
            </div>
            <div className="slot-date-row">
              <label>
                Date
                <input
                  type="date"
                  min={dayKey()}
                  max={maxDate}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setSelected(null);
                  }}
                />
              </label>
              <span className="timezone-chip">
                {publicData.settings.timezone}
              </span>
            </div>
            {slots.length ? (
              <div className="public-slot-grid">
                {slots.map((x: any) => (
                  <button
                    className={cls(
                      "public-slot",
                      selected?.start === x.start && "selected",
                    )}
                    key={x.start}
                    onClick={() => setSelected(x)}
                  >
                    {timeText(x.start)}
                    {staffId === "any" && <small>{x.staffName}</small>}
                  </button>
                ))}
              </div>
            ) : (
              <div className="public-empty-slots">
                <div className="empty-icon">
                  <Clock3 size={18} />
                </div>
                <b>No openings on this date</b>
                <span>
                  Try another day. Availability updates as the studio schedule
                  changes.
                </span>
              </div>
            )}
            {error && (
              <div role="alert" className="form-error">
                {error}
              </div>
            )}
            <div className="step-footer">
              <span>
                Bookings need {publicData.settings.minNoticeHours} hours’
                notice.
              </span>
              <button
                className="button primary"
                disabled={!selected}
                onClick={() => setStep(3)}
              >
                Continue <ArrowRight size={15} />
              </button>
            </div>
          </section>
        )}
        {step === 3 && (
          <section className="booking-step-card">
            <button
              className="text-button back-link"
              onClick={() => setStep(2)}
            >
              <ArrowLeft size={14} /> Date & time
            </button>
            <div className="step-heading">
              <span className="eyebrow">ALMOST THERE</span>
              <h2>Your details</h2>
              <p>We’ll use these to hold your appointment.</p>
            </div>
            <div className="review-band">
              <div>
                <span>{service?.name}</span>
                <b>
                  {idate(selected.start, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  · {timeText(selected.start)}
                </b>
              </div>
              <div>
                <span>
                  {staffId === "any"
                    ? selected.staffName
                    : publicData.staff.find((s: any) => s.id === staffId)?.name}
                </span>
                <b>{money(service?.price, publicData.settings.currency)}</b>
              </div>
            </div>
            <form onSubmit={confirm} className="public-form">
              <div className="form-grid">
                <label>
                  Your name
                  <input
                    name="name"
                    autoComplete="name"
                    required
                    minLength={2}
                    placeholder="First and last name"
                  />
                </label>
                <label>
                  Email address
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                  />
                </label>
                <label>
                  Phone number
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    required
                    minLength={7}
                    placeholder="+62…"
                  />
                </label>
                <label className="wide-field">
                  Anything you’d like us to know?{" "}
                  <span className="optional">(optional)</span>
                  <textarea
                    name="notes"
                    rows={2}
                    maxLength={300}
                    placeholder="Preferences or access needs"
                  />
                </label>
              </div>
              <div className="policy-note">
                <ShieldCheck size={16} />
                <p>
                  Please let us know at least{" "}
                  <b>{publicData.settings.cancellationHours} hours</b> ahead if
                  plans change. Payment is due at the studio; nothing is charged
                  online.
                </p>
              </div>
              {error && (
                <div role="alert" className="form-error">
                  {error}
                </div>
              )}
              <button className="button primary full" disabled={busy}>
                {busy ? "Holding your time…" : "Confirm booking"}{" "}
                {!busy && <CheckCircle2 size={16} />}
              </button>
            </form>
          </section>
        )}
      </main>
      <footer className="public-footer">
        {publicData.settings.address} <span>·</span> {publicData.settings.phone}{" "}
        <span>·</span> {publicData.settings.timezone}
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
