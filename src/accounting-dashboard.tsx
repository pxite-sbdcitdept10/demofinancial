import { useState } from "react";

type Status = "reconciled" | "unmatched" | "pending" | "draft" | "upcoming";
type PaymentType = "lab" | "df" | "vendor" | "commission";

type PaymentCalendarItem = {
  date: string;
  label: string;
  amount: string;
  type: PaymentType;
  status: Status;
};

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: "⬛" },
  { id: "receivables", label: "Receivables", icon: "↙" },
  { id: "payables", label: "Payables", icon: "↗" },
];

const PAYABLES_MENU = [
  { id: "bills", label: "Bills", desc: "Create & manage vendor bills" },
  { id: "lab", label: "Lab Fees", desc: "Lab payment processing" },
  { id: "df", label: "Doctor Fees (DF)", desc: "DF payment processing" },
  { id: "commission", label: "Commission", desc: "Commission payouts" },
  { id: "vendors", label: "Vendors", desc: "PR/PO, GRN & vendor payments" },
  { id: "calendar", label: "Payment Calendar", desc: "Scheduled payment tracker" },
];

const RECEIVABLES_MENU = [
  { id: "daily-closing", label: "Daily Closing", desc: "Receptionist daily close entries" },
  { id: "reconciliation", label: "Reconciliation", desc: "Match & verify incoming money" },
  { id: "outstanding", label: "Outstanding Balances", desc: "Unpaid invoices & follow-ups" },
  { id: "reports", label: "Received Reports", desc: "Income summaries & history" },
];

const COLORS = {
  bg: "#0F1117",
  surface: "#181C27",
  card: "#1E2334",
  border: "#2A3050",
  accent: "#4F8EF7",
  green: "#34D399",
  amber: "#FBBF24",
  red: "#F87171",
  muted: "#6B7A99",
  text: "#E8EAF2",
  subtext: "#9BA3BF",
};

const mockOverview = {
  totalReceived: "RM 48,250",
  totalPayable: "RM 31,800",
  pendingBills: 7,
  scheduledPayments: 4,
  reconciledToday: "RM 12,400",
  unreconciledEntries: 3,
};

const mockPaymentCalendar: PaymentCalendarItem[] = [
  { date: "Jun 20", label: "Lab – BioRef Sdn Bhd", amount: "RM 3,200", type: "lab", status: "upcoming" },
  { date: "Jun 22", label: "DF – Dr. Lim Wei", amount: "RM 4,500", type: "df", status: "upcoming" },
  { date: "Jun 25", label: "Vendor – MedSupply Co", amount: "RM 8,100", type: "vendor", status: "upcoming" },
  { date: "Jun 30", label: "Commission – Agent Q3", amount: "RM 1,200", type: "commission", status: "upcoming" },
];

const mockBills = [
  { id: "BILL-041", vendor: "MedSupply Co", items: ["Gloves x200", "Syringes x500", "Lab Kit A"], amount: "RM 8,100", status: "pending", poRef: "PO-218" },
  { id: "BILL-042", vendor: "BioRef Sdn Bhd", items: ["Lab Panel: Full Blood Count x40", "Lab Panel: HbA1c x18"], amount: "RM 3,200", status: "pending", poRef: "PO-219" },
  { id: "BILL-043", vendor: "Pharma Direct", items: ["Amoxicillin 250mg x300", "Panadol Soluble x200"], amount: "RM 2,560", status: "draft", poRef: "PO-221" },
];

const mockReconciliation = [
  { ref: "REC-2601", date: "Jun 19", source: "Daily Closing – Reception", collected: "RM 12,400", matched: "RM 12,400", status: "reconciled" },
  { ref: "REC-2602", date: "Jun 19", source: "Patient Invoice #8831", collected: "RM 780", matched: "—", status: "unmatched" },
  { ref: "REC-2603", date: "Jun 18", source: "Daily Closing – Reception", collected: "RM 9,950", matched: "RM 9,950", status: "reconciled" },
];

const Badge = ({ status }: { status: Status | string }) => {
  const map: Record<Status, { bg: string; color: string; label: string }> = {
    reconciled: { bg: "#0D2F24", color: COLORS.green, label: "Reconciled" },
    unmatched: { bg: "#2F1A1A", color: COLORS.red, label: "Unmatched" },
    pending: { bg: "#2A2514", color: COLORS.amber, label: "Pending" },
    draft: { bg: "#1A1E2F", color: COLORS.accent, label: "Draft" },
    upcoming: { bg: "#1A1E2F", color: COLORS.accent, label: "Upcoming" },
  };
  const s = status in map ? map[status as Status] : { bg: "#222", color: "#aaa", label: String(status) };
  return (
    <span style={{ background: s.bg, color: s.color, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase" }}>
      {s.label}
    </span>
  );
};

const typeColor: Record<PaymentType, string> = { lab: COLORS.accent, df: "#A78BFA", vendor: COLORS.amber, commission: COLORS.green };

function OverviewPanel() {
  return (
    <div>
      <h2 style={{ color: COLORS.text, fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Accounting Overview</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 28 }}>
        {[
          { label: "Total Received (Jun)", value: mockOverview.totalReceived, color: COLORS.green, sub: "This month" },
          { label: "Total Payable (Jun)", value: mockOverview.totalPayable, color: COLORS.amber, sub: "Outstanding" },
          { label: "Reconciled Today", value: mockOverview.reconciledToday, color: COLORS.accent, sub: "Jun 19" },
          { label: "Pending Bills", value: mockOverview.pendingBills, color: COLORS.amber, sub: "Awaiting payment" },
          { label: "Scheduled Payments", value: mockOverview.scheduledPayments, color: COLORS.accent, sub: "This week" },
          { label: "Unreconciled Entries", value: mockOverview.unreconciledEntries, color: COLORS.red, sub: "Needs action" },
        ].map(c => (
          <div key={c.label} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "16px 18px" }}>
            <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 8 }}>{c.label}</div>
            <div style={{ color: c.color, fontSize: 26, fontWeight: 800, marginBottom: 2 }}>{c.value}</div>
            <div style={{ color: COLORS.muted, fontSize: 11 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 14 }}>Upcoming Payments</div>
          {mockPaymentCalendar.map((p, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: i < mockPaymentCalendar.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ background: COLORS.bg, borderRadius: 6, padding: "3px 8px", fontSize: 11, color: typeColor[p.type], fontWeight: 700, minWidth: 50, textAlign: "center" }}>{p.date}</span>
                <span style={{ color: COLORS.text, fontSize: 13 }}>{p.label}</span>
              </div>
              <span style={{ color: COLORS.amber, fontWeight: 700, fontSize: 13 }}>{p.amount}</span>
            </div>
          ))}
        </div>
        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 14 }}>Recent Reconciliation</div>
          {mockReconciliation.map((r, i) => (
            <div key={i} style={{ padding: "9px 0", borderBottom: i < mockReconciliation.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ color: COLORS.text, fontSize: 13 }}>{r.source}</span>
                <Badge status={r.status} />
              </div>
              <div style={{ color: COLORS.muted, fontSize: 11 }}>{r.date} · {r.collected} collected</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReceivablesPanel() {
  const [active, setActive] = useState("daily-closing");
  return (
    <div style={{ display: "flex", gap: 16 }}>
      <div style={{ width: 200, flexShrink: 0 }}>
        <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 }}>Receivables</div>
        {RECEIVABLES_MENU.map(m => (
          <button key={m.id} onClick={() => setActive(m.id)}
            style={{ display: "block", width: "100%", textAlign: "left", background: active === m.id ? COLORS.card : "transparent", border: `1px solid ${active === m.id ? COLORS.border : "transparent"}`, borderRadius: 8, padding: "10px 12px", marginBottom: 4, cursor: "pointer" }}>
            <div style={{ color: active === m.id ? COLORS.accent : COLORS.text, fontSize: 13, fontWeight: 600 }}>{m.label}</div>
            <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 2 }}>{m.desc}</div>
          </button>
        ))}
      </div>
      <div style={{ flex: 1, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 22 }}>
        {active === "daily-closing" && <DailyClosingView />}
        {active === "reconciliation" && <ReconciliationView />}
        {active === "outstanding" && <OutstandingView />}
        {active === "reports" && <ReceivedReportsView />}
      </div>
    </div>
  );
}

function DailyClosingView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700 }}>Daily Closing Entries</h3>
        <button style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 7, padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ New Entry</button>
      </div>
      <div style={{ background: COLORS.bg, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 100px", padding: "10px 14px", borderBottom: `1px solid ${COLORS.border}` }}>
          {["Date", "Collected By", "Method", "Amount", "Status"].map(h => (
            <span key={h} style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</span>
          ))}
        </div>
        {[
          { date: "Jun 19", by: "Reception – Ana", method: "Cash + Card", amount: "RM 12,400", status: "reconciled" },
          { date: "Jun 18", by: "Reception – Ana", method: "Cash + Card", amount: "RM 9,950", status: "reconciled" },
          { date: "Jun 17", by: "Reception – Ana", method: "Card", amount: "RM 7,200", status: "reconciled" },
        ].map((r, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 100px", padding: "12px 14px", borderBottom: `1px solid ${COLORS.border}` }}>
            <span style={{ color: COLORS.subtext, fontSize: 13 }}>{r.date}</span>
            <span style={{ color: COLORS.text, fontSize: 13 }}>{r.by}</span>
            <span style={{ color: COLORS.subtext, fontSize: 13 }}>{r.method}</span>
            <span style={{ color: COLORS.green, fontWeight: 700, fontSize: 13 }}>{r.amount}</span>
            <Badge status={r.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ReconciliationView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700 }}>Reconciliation</h3>
        <span style={{ background: "#2F1A1A", color: COLORS.red, borderRadius: 6, padding: "5px 12px", fontSize: 12, fontWeight: 700 }}>3 Unmatched</span>
      </div>
      <div style={{ background: COLORS.bg, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 110px", padding: "10px 14px", borderBottom: `1px solid ${COLORS.border}` }}>
          {["Ref", "Source", "Collected", "Matched", "Status"].map(h => (
            <span key={h} style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</span>
          ))}
        </div>
        {mockReconciliation.map((r, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 110px", padding: "12px 14px", borderBottom: `1px solid ${COLORS.border}`, alignItems: "center" }}>
            <span style={{ color: COLORS.accent, fontSize: 12, fontWeight: 700 }}>{r.ref}</span>
            <span style={{ color: COLORS.text, fontSize: 13 }}>{r.source}</span>
            <span style={{ color: COLORS.green, fontWeight: 700, fontSize: 13 }}>{r.collected}</span>
            <span style={{ color: r.matched === "—" ? COLORS.red : COLORS.subtext, fontSize: 13 }}>{r.matched}</span>
            <Badge status={r.status} />
          </div>
        ))}
      </div>
      <div style={{ marginTop: 14, padding: 14, background: "#0D1F2F", border: `1px solid ${COLORS.accent}22`, borderRadius: 8 }}>
        <div style={{ color: COLORS.accent, fontSize: 12, fontWeight: 700, marginBottom: 4 }}>HOW TO RECONCILE</div>
        <div style={{ color: COLORS.subtext, fontSize: 12 }}>Match each daily closing entry against bank deposits and patient invoices. Flag discrepancies for review before marking as Reconciled.</div>
      </div>
    </div>
  );
}

function OutstandingView() {
  return (
    <div>
      <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Outstanding Balances</h3>
      {[
        { patient: "Ahmad Farouk", invoice: "INV-4421", date: "Jun 10", amount: "RM 680", age: "9 days" },
        { patient: "Siti Rahimah", invoice: "INV-4398", date: "Jun 2", amount: "RM 1,250", age: "17 days" },
        { patient: "David Tan", invoice: "INV-4377", date: "May 28", amount: "RM 320", age: "22 days" },
      ].map((r, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 8, marginBottom: 8 }}>
          <div>
            <div style={{ color: COLORS.text, fontWeight: 600, fontSize: 14 }}>{r.patient}</div>
            <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 2 }}>{r.invoice} · Issued {r.date}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ color: COLORS.red, fontWeight: 700, fontSize: 15 }}>{r.amount}</div>
            <div style={{ color: COLORS.muted, fontSize: 11 }}>{r.age} overdue</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ReceivedReportsView() {
  return (
    <div>
      <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Received Reports</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[
          { label: "This Month", amount: "RM 48,250", sub: "Jun 1 – Jun 19" },
          { label: "Last Month", amount: "RM 61,320", sub: "May 2026" },
          { label: "Cash Received", amount: "RM 18,400", sub: "Jun 2026" },
          { label: "Card / Digital", amount: "RM 29,850", sub: "Jun 2026" },
        ].map(c => (
          <div key={c.label} style={{ background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "14px 16px" }}>
            <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>{c.label}</div>
            <div style={{ color: COLORS.green, fontSize: 22, fontWeight: 800 }}>{c.amount}</div>
            <div style={{ color: COLORS.muted, fontSize: 11 }}>{c.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PayablesPanel() {
  const [active, setActive] = useState("bills");
  return (
    <div style={{ display: "flex", gap: 16 }}>
      <div style={{ width: 200, flexShrink: 0 }}>
        <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 }}>Payables</div>
        {PAYABLES_MENU.map(m => (
          <button key={m.id} onClick={() => setActive(m.id)}
            style={{ display: "block", width: "100%", textAlign: "left", background: active === m.id ? COLORS.card : "transparent", border: `1px solid ${active === m.id ? COLORS.border : "transparent"}`, borderRadius: 8, padding: "10px 12px", marginBottom: 4, cursor: "pointer" }}>
            <div style={{ color: active === m.id ? COLORS.accent : COLORS.text, fontSize: 13, fontWeight: 600 }}>{m.label}</div>
            <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 2 }}>{m.desc}</div>
          </button>
        ))}
      </div>
      <div style={{ flex: 1, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 22 }}>
        {active === "bills" && <BillsView />}
        {active === "lab" && <LabFeesView />}
        {active === "df" && <DFView />}
        {active === "commission" && <CommissionView />}
        {active === "vendors" && <VendorsView />}
        {active === "calendar" && <PaymentCalendarView />}
      </div>
    </div>
  );
}

function BillsView() {
  const [showCreate, setShowCreate] = useState(false);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700 }}>Bills</h3>
        <button onClick={() => setShowCreate(!showCreate)} style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 7, padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          {showCreate ? "← Back to Bills" : "+ Create Bill"}
        </button>
      </div>

      {showCreate ? (
        <div>
          <div style={{ background: COLORS.bg, borderRadius: 8, border: `1px solid ${COLORS.border}`, padding: 16, marginBottom: 14 }}>
            <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Bill Details</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              {["Vendor / Supplier", "Bill Date", "PO Reference"].map(f => (
                <div key={f}>
                  <div style={{ color: COLORS.muted, fontSize: 11, marginBottom: 4 }}>{f}</div>
                  <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "8px 10px", color: COLORS.text, fontSize: 13 }}>—</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: COLORS.bg, borderRadius: 8, border: `1px solid ${COLORS.border}`, padding: 16, marginBottom: 14 }}>
            <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Pull Items</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["Materials / PO Items", "Lab Fees", "Doctor Fees (DF)", "Operational Costs"].map(src => (
                <button key={src} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "6px 12px", color: COLORS.accent, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                  + {src}
                </button>
              ))}
            </div>
            <div style={{ marginTop: 12, color: COLORS.muted, fontSize: 12 }}>Pull items from any category — operational costs, lab orders, and doctor fees are all available here.</div>
          </div>
          <div style={{ background: COLORS.bg, borderRadius: 8, border: `1px solid ${COLORS.border}`, padding: 16 }}>
            <div style={{ color: COLORS.subtext, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Line Items</div>
            <div style={{ color: COLORS.muted, fontSize: 12, padding: "20px 0", textAlign: "center" }}>No items added yet. Pull from a source above or add manually.</div>
          </div>
        </div>
      ) : (
        <div style={{ background: COLORS.bg, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
          <div style={{ display: "grid", gridTemplateColumns: "90px 1fr 1fr 1fr 100px", padding: "10px 14px", borderBottom: `1px solid ${COLORS.border}` }}>
            {["Bill #", "Vendor", "Items", "Amount", "Status"].map(h => (
              <span key={h} style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</span>
            ))}
          </div>
          {mockBills.map((b, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "90px 1fr 1fr 1fr 100px", padding: "12px 14px", borderBottom: `1px solid ${COLORS.border}`, alignItems: "center" }}>
              <span style={{ color: COLORS.accent, fontWeight: 700, fontSize: 12 }}>{b.id}</span>
              <span style={{ color: COLORS.text, fontSize: 13 }}>{b.vendor}</span>
              <span style={{ color: COLORS.subtext, fontSize: 12 }}>{b.items.slice(0, 2).join(", ")}{b.items.length > 2 ? ` +${b.items.length - 2}` : ""}</span>
              <span style={{ color: COLORS.amber, fontWeight: 700, fontSize: 13 }}>{b.amount}</span>
              <Badge status={b.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LabFeesView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700 }}>Lab Fees</h3>
        <button style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 7, padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ New Lab Payment</button>
      </div>
      {[
        { lab: "BioRef Sdn Bhd", tests: "Full Blood Count x40, HbA1c x18", period: "Jun 1–15", amount: "RM 3,200", due: "Jun 20", status: "upcoming" },
        { lab: "PathLab MY", tests: "Urine FEME x22, Lipid Panel x30", period: "May 16–31", amount: "RM 2,850", due: "Paid", status: "reconciled" },
      ].map((r, i) => (
        <div key={i} style={{ padding: 14, background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 8, marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ color: COLORS.text, fontWeight: 700, fontSize: 14 }}>{r.lab}</div>
              <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 2 }}>{r.tests}</div>
              <div style={{ color: COLORS.subtext, fontSize: 11, marginTop: 4 }}>Period: {r.period}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: COLORS.accent, fontWeight: 800, fontSize: 16 }}>{r.amount}</div>
              <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 2 }}>Due: {r.due}</div>
              <div style={{ marginTop: 6 }}><Badge status={r.status} /></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function DFView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700 }}>Doctor Fees (DF)</h3>
        <button style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 7, padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ New DF Payment</button>
      </div>
      {[
        { doctor: "Dr. Lim Wei", sessions: 38, period: "Jun 1–15", amount: "RM 4,500", due: "Jun 22", status: "upcoming" },
        { doctor: "Dr. Priya S.", sessions: 24, period: "Jun 1–15", amount: "RM 2,880", due: "Jun 22", status: "upcoming" },
        { doctor: "Dr. Lim Wei", sessions: 41, period: "May 16–31", amount: "RM 4,920", due: "Paid", status: "reconciled" },
      ].map((r, i) => (
        <div key={i} style={{ padding: 14, background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 8, marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: COLORS.text, fontWeight: 700, fontSize: 14 }}>{r.doctor}</div>
              <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 2 }}>{r.sessions} sessions · {r.period}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "#A78BFA", fontWeight: 800, fontSize: 16 }}>{r.amount}</div>
              <div style={{ color: COLORS.muted, fontSize: 11 }}>Due: {r.due}</div>
              <div style={{ marginTop: 6 }}><Badge status={r.status} /></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CommissionView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700 }}>Commission</h3>
        <button style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 7, padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ New Commission</button>
      </div>
      {[
        { agent: "Agent Q3 – Referral", basis: "12 referrals × RM 100", period: "Q2 Jun", amount: "RM 1,200", due: "Jun 30", status: "upcoming" },
        { agent: "Partner: HealthFirst", basis: "8 corporate patients", period: "May", amount: "RM 960", due: "Paid", status: "reconciled" },
      ].map((r, i) => (
        <div key={i} style={{ padding: 14, background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 8, marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: COLORS.text, fontWeight: 700, fontSize: 14 }}>{r.agent}</div>
              <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 2 }}>{r.basis}</div>
              <div style={{ color: COLORS.subtext, fontSize: 11, marginTop: 2 }}>{r.period}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: COLORS.green, fontWeight: 800, fontSize: 16 }}>{r.amount}</div>
              <div style={{ color: COLORS.muted, fontSize: 11 }}>Due: {r.due}</div>
              <div style={{ marginTop: 6 }}><Badge status={r.status} /></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function VendorsView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700 }}>Vendors</h3>
        <button style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 7, padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ New PO</button>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["All", "PR/PO", "Goods Received", "Billing & Payment"].map(tab => (
          <button key={tab} style={{ background: tab === "All" ? COLORS.accent : COLORS.bg, color: tab === "All" ? "#fff" : COLORS.subtext, border: `1px solid ${tab === "All" ? COLORS.accent : COLORS.border}`, borderRadius: 6, padding: "5px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>{tab}</button>
        ))}
      </div>
      {[
        { vendor: "MedSupply Co", po: "PO-218", grn: "GRN-118", items: "Gloves, Syringes, Lab Kit A", amount: "RM 8,100", status: "pending" },
        { vendor: "Pharma Direct", po: "PO-221", grn: "—", items: "Amoxicillin 250mg, Panadol", amount: "RM 2,560", status: "draft" },
      ].map((r, i) => (
        <div key={i} style={{ padding: 14, background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 8, marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ color: COLORS.text, fontWeight: 700, fontSize: 14 }}>{r.vendor}</div>
              <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 2 }}>{r.po} · GRN: {r.grn}</div>
              <div style={{ color: COLORS.subtext, fontSize: 11, marginTop: 4 }}>{r.items}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: COLORS.amber, fontWeight: 800, fontSize: 16 }}>{r.amount}</div>
              <div style={{ marginTop: 6 }}><Badge status={r.status} /></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PaymentCalendarView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: COLORS.text, fontSize: 16, fontWeight: 700 }}>Payment Calendar</h3>
        <span style={{ color: COLORS.subtext, fontSize: 13 }}>June 2026</span>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {[{ label: "Lab", color: COLORS.accent }, { label: "Doctor Fees", color: "#A78BFA" }, { label: "Vendors", color: COLORS.amber }, { label: "Commission", color: COLORS.green }].map(t => (
          <span key={t.label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: COLORS.subtext }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: t.color, display: "inline-block" }} />
            {t.label}
          </span>
        ))}
      </div>
      {mockPaymentCalendar.map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 8, marginBottom: 8 }}>
          <div style={{ width: 48, height: 48, borderRadius: 8, background: COLORS.card, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0, border: `2px solid ${typeColor[p.type]}` }}>
            <div style={{ color: typeColor[p.type], fontWeight: 800, fontSize: 15 }}>{p.date.split(" ")[1]}</div>
            <div style={{ color: COLORS.muted, fontSize: 10 }}>Jun</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: COLORS.text, fontWeight: 600, fontSize: 14 }}>{p.label}</div>
            <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 2, textTransform: "capitalize" }}>{p.type} payment</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ color: typeColor[p.type], fontWeight: 800, fontSize: 15 }}>{p.amount}</div>
            <div style={{ marginTop: 4 }}><Badge status={p.status} /></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AccountingDashboard() {
  const [activeNav, setActiveNav] = useState("overview");

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", color: COLORS.text }}>
      {/* Top bar */}
      <div style={{ background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <span style={{ color: COLORS.accent, fontWeight: 800, fontSize: 15, letterSpacing: 0.5 }}>ACCTS</span>
          <div style={{ width: 1, height: 24, background: COLORS.border }} />
          {NAV_ITEMS.map(n => (
            <button key={n.id} onClick={() => setActiveNav(n.id)}
              style={{ background: "none", border: "none", padding: "0 4px", cursor: "pointer", color: activeNav === n.id ? COLORS.accent : COLORS.subtext, fontWeight: activeNav === n.id ? 700 : 500, fontSize: 14, borderBottom: activeNav === n.id ? `2px solid ${COLORS.accent}` : "2px solid transparent", height: 56 }}>
              {n.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ background: "#2F1A1A", color: COLORS.red, borderRadius: 5, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}>3 Need Action</span>
          <span style={{ color: COLORS.muted, fontSize: 12 }}>Jun 19, 2026</span>
        </div>
      </div>

      {/* Main content */}
      <div style={{ padding: "24px 28px" }}>
        {activeNav === "overview" && <OverviewPanel />}
        {activeNav === "receivables" && <ReceivablesPanel />}
        {activeNav === "payables" && <PayablesPanel />}
      </div>
    </div>
  );
}
