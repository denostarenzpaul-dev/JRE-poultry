import { useState, useEffect } from "react";

const COLORS = {
  bg: "#ffffff",
  surface: "#ffffff",
  card: "#ffffff",
  border: "#c8c8c8",
  headerBg: "#ffffff",
  accent: "#1565c0",
  accentLight: "#e3f2fd",
  accentMid: "#1976d2",
  gold: "#1565c0",
  goldBg: "#e3f2fd",
  red: "#c62828",
  redBg: "#fdecea",
  blue: "#1565c0",
  blueBg: "#e3f2fd",
  text: "#1f2328",
  muted: "#656d76",
  white: "#ffffff",
  rowAlt: "#ffffff",
};

const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Calibri:wght@400;600;700&family=Carlito:wght@400;700&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  body { background:#ffffff; color:${COLORS.text}; font-family:'Carlito','Calibri',Arial,sans-serif; }
  ::-webkit-scrollbar { width:6px; }
  ::-webkit-scrollbar-track { background:${COLORS.bg}; }
  ::-webkit-scrollbar-thumb { background:${COLORS.border}; border-radius:3px; }
  input, select { font-family:'Carlito','Calibri',Arial,sans-serif; outline:none; }
  .num { font-variant-numeric: tabular-nums; }
`;

const INIT_INVENTORY = [
  { id:1, category:"Chicken", name:"Broiler Chicken", unit:"heads", qty:250, minQty:50, price:180 },
  { id:2, category:"Chicken", name:"Layer Chicken", unit:"heads", qty:120, minQty:30, price:220 },
  { id:3, category:"Egg", name:"Fresh Eggs (tray)", unit:"trays", qty:80, minQty:20, price:220 },
  { id:4, category:"Feeds", name:"Starter Feed (50kg)", unit:"sacks", qty:30, minQty:10, price:1350 },
  { id:5, category:"Feeds", name:"Grower Feed (50kg)", unit:"sacks", qty:25, minQty:10, price:1280 },
  { id:6, category:"Vitamins", name:"Vitamin B Complex", unit:"bottles", qty:15, minQty:5, price:320 },
  { id:7, category:"Vitamins", name:"Electrolytes", unit:"packs", qty:40, minQty:10, price:85 },
  { id:8, category:"Cages", name:"Layer Cage (5-slot)", unit:"pcs", qty:12, minQty:3, price:3500 },
  { id:9, category:"Equipment", name:"Drinkers (plastic)", unit:"pcs", qty:30, minQty:8, price:150 },
  { id:10, category:"Equipment", name:"Feeders (galvanized)", unit:"pcs", qty:20, minQty:5, price:280 },
];

const INIT_TRANSACTIONS = [
  { id:1, date:"2026-04-28", type:"stock-out", itemId:1, itemName:"Broiler Chicken", qty:30, price:180, total:5400, note:"Sold to market" },
  { id:2, date:"2026-04-29", type:"stock-in", itemId:4, itemName:"Starter Feed (50kg)", qty:10, price:1350, total:13500, note:"Delivery from supplier" },
  { id:3, date:"2026-04-30", type:"stock-out", itemId:3, itemName:"Fresh Eggs (tray)", qty:15, price:220, total:3300, note:"Retail sale" },
  { id:4, date:"2026-05-01", type:"stock-in", itemId:1, itemName:"Broiler Chicken", qty:50, price:150, total:7500, note:"New batch" },
  { id:5, date:"2026-05-02", type:"stock-out", itemId:2, itemName:"Layer Chicken", qty:10, price:220, total:2200, note:"Sold to buyer" },
];

function loadStorage(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function saveStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

let nextId = loadStorage("jre_nextId", 100);

const fmt = (n) => `₱${Number(n).toLocaleString("en-PH", { minimumFractionDigits:2 })}`;
const today = () => new Date().toISOString().slice(0,10);
const CATS = ["Chicken","Egg","Feeds","Vitamins","Cages","Equipment"];

// ─── COMPONENTS ────────────────────────────────────────────────

function Badge({ label, color }) {
  const styles = {
    IN:  { bg: COLORS.accentLight, color: COLORS.accent,  border: "#90caf9" },
    OUT: { bg: COLORS.goldBg,      color: COLORS.gold,    border: "#90caf9" },
    "STOCK IN":  { bg: COLORS.accentLight, color: COLORS.accent, border: "#90caf9" },
    "STOCK OUT": { bg: COLORS.goldBg,      color: COLORS.gold,   border: "#90caf9" },
    "LOW STOCK": { bg: COLORS.redBg,  color: COLORS.red,   border: "#ef9a9a" },
    OK:          { bg: COLORS.accentLight, color: COLORS.accent, border: "#90caf9" },
  };
  const s = styles[label] || { bg: COLORS.headerBg, color: COLORS.muted, border: COLORS.border };
  return (
    <span style={{
      background: s.bg, color: s.color,
      border: `1px solid ${s.border}`,
      padding: "2px 8px", fontSize: 11, fontWeight: 700,
      fontFamily: "'Carlito','Calibri',Arial,sans-serif", letterSpacing: 0.5,
    }}>{label}</span>
  );
}

function StatCard({ label, value, sub, color = COLORS.accent }) {
  return (
    <div style={{
      background: COLORS.white,
      border: `1px solid ${COLORS.border}`,
      borderLeft: `3px solid ${color}`,
      padding: "14px 18px", flex: 1, minWidth: 160,
    }}>
      <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 700 }}>{label}</div>
      <div className="num" style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#00000066", zIndex: 999,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
    }}>
      <div style={{
        background: COLORS.white, border: `1px solid ${COLORS.border}`,
        width: "100%", maxWidth: 480,
      }}>
        <div style={{
          background: "#ffffff", borderBottom: `2px solid ${COLORS.border}`,
          padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{ fontWeight: 700, fontSize: 14 }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: COLORS.muted, fontSize: 18, cursor: "pointer" }}>✕</button>
        </div>
        <div style={{ padding: "18px 16px" }}>{children}</div>
      </div>
    </div>
  );
}

function FInput({ label, ...props }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 3, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>
      <input {...props} style={{
        width: "100%", background: COLORS.white, border: `1px solid ${COLORS.border}`,
        padding: "7px 10px", color: COLORS.text, fontSize: 13,
        fontFamily: "'Carlito','Calibri',Arial,sans-serif",
      }} />
    </div>
  );
}

function FSelect({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 3, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>
      <select {...props} style={{
        width: "100%", background: COLORS.white, border: `1px solid ${COLORS.border}`,
        padding: "7px 10px", color: COLORS.text, fontSize: 13,
        fontFamily: "'Carlito','Calibri',Arial,sans-serif",
      }}>{children}</select>
    </div>
  );
}

function Btn({ children, onClick, variant = "default", style = {} }) {
  const base = { cursor: "pointer", fontFamily: "'Carlito','Calibri',Arial,sans-serif", fontWeight: 700, fontSize: 13, padding: "7px 18px", border: "1px solid" };
  const variants = {
    default:  { background: COLORS.white,   borderColor: COLORS.border,  color: COLORS.text },
    primary:  { background: COLORS.accent,  borderColor: COLORS.accent,  color: "#fff" },
    warning:  { background: COLORS.gold,    borderColor: COLORS.gold,    color: "#fff" },
    danger:   { background: "transparent",  borderColor: COLORS.red,     color: COLORS.red },
    muted:    { background: "transparent",  borderColor: COLORS.border,  color: COLORS.muted },
  };
  return <button onClick={onClick} style={{ ...base, ...variants[variant], ...style }}>{children}</button>;
}

function FilterBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "5px 12px", border: `1px solid ${active ? COLORS.accent : COLORS.border}`,
      background: active ? COLORS.accent : COLORS.white,
      color: active ? "#fff" : COLORS.muted,
      cursor: "pointer", fontSize: 12, fontWeight: 600,
      fontFamily: "'Carlito','Calibri',Arial,sans-serif",
    }}>{label}</button>
  );
}

function Table({ headers, children, empty }) {
  return (
    <div style={{ border: `1px solid ${COLORS.border}`, overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ background: COLORS.headerBg }}>
            {headers.map((h, i) => (
              <th key={i} style={{
                padding: "8px 12px", fontWeight: 700, fontSize: 11,
                textTransform: "uppercase", letterSpacing: 0.6,
                color: COLORS.muted, textAlign: h.right ? "right" : "left",
                borderBottom: `2px solid ${COLORS.border}`,
                borderRight: i < headers.length - 1 ? `1px solid ${COLORS.border}` : "none",
              }}>{h.label || h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {empty && <div style={{ padding: 24, textAlign: "center", color: COLORS.muted, fontSize: 13 }}>{empty}</div>}
    </div>
  );
}

function Td({ children, right, muted, bold, red }) {
  return (
    <td style={{
      padding: "7px 12px", borderBottom: `1px solid ${COLORS.border}`,
      textAlign: right ? "right" : "left",
      color: red ? COLORS.red : muted ? COLORS.muted : COLORS.text,
      fontWeight: bold ? 700 : 400,
    }}>{children}</td>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{
      fontSize: 13, fontWeight: 700, color: COLORS.accent,
      textTransform: "uppercase", letterSpacing: 0.8,
      borderBottom: `2px solid ${COLORS.accent}`,
      paddingBottom: 4, marginBottom: 14, display: "inline-block",
    }}>{children}</div>
  );
}

// ─── PAGES ─────────────────────────────────────────────────────

function Dashboard({ inventory, transactions }) {
  const lowStock = inventory.filter(i => i.qty <= i.minQty);
  const totalValue = inventory.reduce((s,i) => s + i.qty * i.price, 0);
  const todaySales = transactions.filter(t => t.type==="stock-out" && t.date===today()).reduce((s,t) => s+t.total, 0);
  const monthlySales = transactions.filter(t => t.type==="stock-out" && t.date.startsWith(today().slice(0,7))).reduce((s,t) => s+t.total, 0);
  const catTotals = CATS.map(cat => ({ cat, value: inventory.filter(i=>i.category===cat).reduce((s,i)=>s+i.qty*i.price,0) })).filter(c=>c.value>0);
  const recentTx = [...transactions].sort((a,b)=>b.id-a.id).slice(0,5);

  return (
    <div>
      <SectionTitle>Dashboard Summary</SectionTitle>
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:16 }}>
        <StatCard label="Total Stock Items" value={inventory.length} sub={`${lowStock.length} low stock`} color={COLORS.accent} />
        <StatCard label="Inventory Value" value={fmt(totalValue)} sub="current stocks" color={COLORS.accentMid} />
        <StatCard label="Today's Sales" value={fmt(todaySales)} sub="stock-out total" color="#0288d1" />
        <StatCard label="Monthly Sales" value={fmt(monthlySales)} sub="this month" color="#0277bd" />
      </div>

      {lowStock.length > 0 && (
        <div style={{ background: COLORS.redBg, border: `1px solid #f5c6c6`, padding: "10px 14px", marginBottom: 14 }}>
          <div style={{ color: COLORS.red, fontWeight: 700, marginBottom: 4, fontSize: 13 }}>Low Stock Warning — {lowStock.length} item(s) below minimum</div>
          {lowStock.map(i => (
            <div key={i.id} style={{ fontSize: 13, color: COLORS.text }}>• {i.name}: <span className="num" style={{ color: COLORS.red }}>{i.qty} {i.unit}</span> (min: {i.minQty})</div>
          ))}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div style={{ border: `1px solid ${COLORS.border}`, background: COLORS.white }}>
          <div style={{ background: "#ffffff", borderBottom: `2px solid ${COLORS.border}`, padding: "8px 12px", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, color: COLORS.muted }}>Stock Value by Category</div>
          <div style={{ padding: "10px 14px" }}>
            {catTotals.map(c => {
              const pct = Math.round(c.value / totalValue * 100);
              return (
                <div key={c.cat} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3 }}>
                    <span>{c.cat}</span>
                    <span className="num" style={{ color: COLORS.muted }}>{fmt(c.value)} ({pct}%)</span>
                  </div>
                  <div style={{ background: "#e0e0e0", height: 6 }}>
                    <div style={{ background: COLORS.accent, width: `${pct}%`, height: 6 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ border: `1px solid ${COLORS.border}`, background: COLORS.white }}>
          <div style={{ background: "#ffffff", borderBottom: `2px solid ${COLORS.border}`, padding: "8px 12px", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, color: COLORS.muted }}>Recent Transactions</div>
          <div style={{ padding: "6px 14px" }}>
            {recentTx.map(tx => (
              <div key={tx.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${COLORS.border}`, fontSize: 13 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{tx.itemName}</div>
                  <div style={{ color: COLORS.muted, fontSize: 11 }}>{tx.date} · {tx.note}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Badge label={tx.type==="stock-in"?"IN":"OUT"} />
                  <div className="num" style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>qty: {tx.qty}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function InventoryPage({ inventory, setInventory, setTransactions }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});

  const filtered = inventory.filter(i =>
    (filter==="All" || i.category===filter) &&
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm({ category:"Chicken", name:"", unit:"pcs", qty:0, minQty:0, price:0 }); setModal("add"); };
  const openEdit = (i) => { setSelected(i); setForm({...i}); setModal("edit"); };
  const openTx = (i, type) => { setSelected(i); setForm({ qty:1, note:"", price:i.price }); setModal(type); };

  const saveItem = () => {
    if (!form.name) return;
    if (modal==="add") {
      setInventory(prev => [...prev, { ...form, id: ++nextId, qty:+form.qty, minQty:+form.minQty, price:+form.price }]);
      saveStorage("jre_nextId", nextId);
    } else {
      setInventory(prev => prev.map(i => i.id===selected.id ? { ...i, ...form, qty:+form.qty, minQty:+form.minQty, price:+form.price } : i));
    }
    setModal(null);
  };

  const doTransaction = () => {
    const qty = +form.qty;
    if (!qty) return;
    const type = modal;
    const item = selected;
    const newQty = type==="stock-in" ? item.qty + qty : item.qty - qty;
    if (newQty < 0) return alert("Insufficient stock!");
    setInventory(prev => prev.map(i => i.id===item.id ? { ...i, qty: newQty } : i));
    setTransactions(prev => [...prev, {
      id: ++nextId, date: today(), type,
      itemId: item.id, itemName: item.name,
      qty, price: item.price, total: qty * item.price,
      note: form.note || "",
    }]);
    saveStorage("jre_nextId", nextId);
    setModal(null);
  };

  const deleteItem = (id) => {
    if (window.confirm("Delete this item?")) setInventory(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <SectionTitle>Inventory</SectionTitle>
        <Btn variant="primary" onClick={openAdd}>+ Add Item</Btn>
      </div>

      <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:10, alignItems:"center" }}>
        {["All",...CATS].map(c => <FilterBtn key={c} label={c} active={filter===c} onClick={() => setFilter(c)} />)}
        <input
          placeholder="Search item..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ marginLeft:"auto", border:`1px solid ${COLORS.border}`, padding:"5px 10px", fontSize:12, color:COLORS.text, fontFamily:"'Carlito','Calibri',Arial,sans-serif", width:180 }}
        />
      </div>

      <Table
        headers={["Category","Item Name","Unit",{label:"Qty",right:true},{label:"Min Qty",right:true},{label:"Unit Price",right:true},"Status","Actions"]}
        empty={filtered.length===0 ? "No items found." : null}
      >
        {filtered.map((item, idx) => {
          const low = item.qty <= item.minQty;
          return (
            <tr key={item.id} style={{ background: idx%2===0 ? COLORS.white : COLORS.rowAlt }}>
              <Td>{item.category}</Td>
              <Td bold>{item.name}</Td>
              <Td muted>{item.unit}</Td>
              <Td right red={low} bold>{item.qty}</Td>
              <Td right muted>{item.minQty}</Td>
              <Td right>{fmt(item.price)}</Td>
              <td style={{ padding:"7px 12px", borderBottom:`1px solid ${COLORS.border}` }}>
                <Badge label={low?"LOW STOCK":"OK"} />
              </td>
              <td style={{ padding:"7px 12px", borderBottom:`1px solid ${COLORS.border}`, whiteSpace:"nowrap" }}>
                <div style={{ display:"flex", gap:4 }}>
                  <Btn onClick={()=>openTx(item,"stock-in")} variant="primary" style={{ padding:"3px 8px", fontSize:11 }}>+IN</Btn>
                  <Btn onClick={()=>openTx(item,"stock-out")} variant="warning" style={{ padding:"3px 8px", fontSize:11 }}>-OUT</Btn>
                  <Btn onClick={()=>openEdit(item)} variant="muted" style={{ padding:"3px 8px", fontSize:11 }}>Edit</Btn>
                  <Btn onClick={()=>deleteItem(item.id)} variant="danger" style={{ padding:"3px 8px", fontSize:11 }}>Delete</Btn>
                </div>
              </td>
            </tr>
          );
        })}
      </Table>

      {(modal==="add"||modal==="edit") && (
        <Modal title={modal==="add"?"Add Inventory Item":"Edit Item"} onClose={()=>setModal(null)}>
          <FSelect label="Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
            {CATS.map(c=><option key={c}>{c}</option>)}
          </FSelect>
          <FInput label="Item Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Broiler Chicken" />
          <FInput label="Unit" value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} placeholder="heads / trays / sacks ..." />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
            <FInput label="Quantity" type="number" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} />
            <FInput label="Min Qty" type="number" value={form.minQty} onChange={e=>setForm({...form,minQty:e.target.value})} />
            <FInput label="Unit Price (₱)" type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
          </div>
          <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:8 }}>
            <Btn variant="muted" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn variant="primary" onClick={saveItem}>Save</Btn>
          </div>
        </Modal>
      )}

      {(modal==="stock-in"||modal==="stock-out") && selected && (
        <Modal title={(modal==="stock-in"?"Stock In":"Stock Out")+" — "+selected.name} onClose={()=>setModal(null)}>
          <div style={{ background: COLORS.accentLight, border:`1px solid #90caf9`, padding:"8px 12px", marginBottom:12, fontSize:13 }}>
            Current stock: <strong>{selected.qty} {selected.unit}</strong>
          </div>
          <FInput label="Quantity" type="number" min="1" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} />
          <FInput label="Note (optional)" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="e.g. Sold to market, delivery from supplier..." />
          <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:8 }}>
            <Btn variant="muted" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn variant={modal==="stock-in"?"primary":"warning"} onClick={doTransaction}>
              Confirm {modal==="stock-in"?"Stock In":"Stock Out"}
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

function TransactionsPage({ transactions }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = [...transactions]
    .sort((a,b)=>b.id-a.id)
    .filter(t => (filter==="all" || t.type===filter) && t.itemName.toLowerCase().includes(search.toLowerCase()));

  const totalIn  = transactions.filter(t=>t.type==="stock-in").reduce((s,t)=>s+t.total,0);
  const totalOut = transactions.filter(t=>t.type==="stock-out").reduce((s,t)=>s+t.total,0);

  return (
    <div>
      <SectionTitle>Transactions</SectionTitle>
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:14 }}>
        <StatCard label="Total Stock-In Value" value={fmt(totalIn)} color={COLORS.accent} />
        <StatCard label="Total Sales Value" value={fmt(totalOut)} color={COLORS.gold} />
        <StatCard label="Total Records" value={transactions.length} color={COLORS.blue} />
      </div>
      <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:10, alignItems:"center" }}>
        {[["all","All"],["stock-in","Stock In"],["stock-out","Stock Out"]].map(([val,lab]) => (
          <FilterBtn key={val} label={lab} active={filter===val} onClick={() => setFilter(val)} />
        ))}
        <input
          placeholder="Search item..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ marginLeft:"auto", border:`1px solid ${COLORS.border}`, padding:"5px 10px", fontSize:12, color:COLORS.text, fontFamily:"'Carlito','Calibri',Arial,sans-serif", width:180 }}
        />
      </div>
      <Table
        headers={["#","Date","Type","Item Name",{label:"Qty",right:true},{label:"Unit Price",right:true},{label:"Total",right:true},"Note"]}
        empty={filtered.length===0 ? "No transactions found." : null}
      >
        {filtered.map((tx,idx) => (
          <tr key={tx.id} style={{ background: idx%2===0 ? COLORS.white : COLORS.rowAlt }}>
            <Td muted>{tx.id}</Td>
            <Td>{tx.date}</Td>
            <td style={{ padding:"7px 12px", borderBottom:`1px solid ${COLORS.border}` }}>
              <Badge label={tx.type==="stock-in"?"STOCK IN":"STOCK OUT"} />
            </td>
            <Td bold>{tx.itemName}</Td>
            <Td right>{tx.qty}</Td>
            <Td right>{fmt(tx.price)}</Td>
            <Td right bold>{fmt(tx.total)}</Td>
            <Td muted>{tx.note||"—"}</Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

function ReportsPage({ inventory, transactions }) {
  const months = [...new Set(transactions.map(t=>t.date.slice(0,7)))].sort().reverse();
  const [month, setMonth] = useState(months[0]||"");

  const monthTx    = transactions.filter(t=>t.date.startsWith(month));
  const salesTotal = monthTx.filter(t=>t.type==="stock-out").reduce((s,t)=>s+t.total,0);
  const inTotal    = monthTx.filter(t=>t.type==="stock-in").reduce((s,t)=>s+t.total,0);
  const txCount    = monthTx.length;
  const byItem = {};
  monthTx.filter(t=>t.type==="stock-out").forEach(t=>{ byItem[t.itemName]=(byItem[t.itemName]||0)+t.total; });
  const topItems = Object.entries(byItem).sort((a,b)=>b[1]-a[1]);
  const totalInvValue = inventory.reduce((s,i)=>s+i.qty*i.price,0);

  return (
    <div>
      <SectionTitle>Reports</SectionTitle>
      <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:14 }}>
        <span style={{ fontSize:12, color:COLORS.muted, fontWeight:700, textTransform:"uppercase", letterSpacing:0.5 }}>Select Month:</span>
        <select value={month} onChange={e=>setMonth(e.target.value)} style={{ border:`1px solid ${COLORS.border}`, padding:"6px 10px", fontSize:13, color:COLORS.text, fontFamily:"'Carlito','Calibri',Arial,sans-serif", background:COLORS.white }}>
          {months.map(m=><option key={m}>{m}</option>)}
        </select>
      </div>

      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:16 }}>
        <StatCard label="Sales (Stock-Out)" value={fmt(salesTotal)} color={COLORS.gold} />
        <StatCard label="Purchases (Stock-In)" value={fmt(inTotal)} color={COLORS.accent} />
        <StatCard label="Transactions" value={txCount} color={COLORS.blue} />
        <StatCard label="Inventory Value" value={fmt(totalInvValue)} color={COLORS.accentMid} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
        <div style={{ border:`1px solid ${COLORS.border}`, background:COLORS.white }}>
          <div style={{ background: "#ffffff", borderBottom: `2px solid ${COLORS.border}`, padding:"8px 12px", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:0.6, color:COLORS.muted }}>Top Selling Items — {month}</div>
          <div style={{ padding:"8px 14px" }}>
            {topItems.length===0 && <div style={{ color:COLORS.muted, fontSize:13, padding:"8px 0" }}>No sales this month.</div>}
            {topItems.map(([name,val],i)=>(
              <div key={name} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:`1px solid ${COLORS.border}`, fontSize:13 }}>
                <span>{i+1}. {name}</span>
                <span className="num" style={{ fontWeight:700, color:COLORS.accent }}>{fmt(val)}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ border:`1px solid ${COLORS.border}`, background:COLORS.white }}>
          <div style={{ background: "#ffffff", borderBottom: `2px solid ${COLORS.border}`, padding:"8px 12px", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:0.6, color:COLORS.muted }}>Current Stock Summary</div>
          <div style={{ padding:"8px 14px" }}>
            {CATS.map(cat=>{
              const items=inventory.filter(i=>i.category===cat);
              const val=items.reduce((s,i)=>s+i.qty*i.price,0);
              const low=items.filter(i=>i.qty<=i.minQty).length;
              return (
                <div key={cat} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"7px 0", borderBottom:`1px solid ${COLORS.border}`, fontSize:13 }}>
                  <span>{cat}</span>
                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    {low>0 && <Badge label={`${low} low`} />}
                    <span className="num" style={{ color:COLORS.muted }}>{fmt(val)}</span>
                  </div>
                </div>
              );
            })}
            <div style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", fontWeight:700, fontSize:14, borderTop:`2px solid ${COLORS.border}`, marginTop:2 }}>
              <span>TOTAL</span>
              <span className="num" style={{ color:COLORS.accent }}>{fmt(totalInvValue)}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ border:`1px solid ${COLORS.border}`, background:COLORS.white }}>
        <div style={{ background: "#ffffff", borderBottom: `2px solid ${COLORS.border}`, padding:"8px 12px", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:0.6, color:COLORS.muted }}>Transaction Details — {month}</div>
        <Table headers={["Date","Type","Item Name",{label:"Qty",right:true},{label:"Total",right:true},"Note"]} empty={monthTx.length===0?"No transactions for this month.":null}>
          {monthTx.sort((a,b)=>a.date.localeCompare(b.date)).map((tx,idx)=>(
            <tr key={tx.id} style={{ background: idx%2===0 ? COLORS.white : COLORS.rowAlt }}>
              <Td>{tx.date}</Td>
              <td style={{ padding:"7px 12px", borderBottom:`1px solid ${COLORS.border}` }}>
                <Badge label={tx.type==="stock-in"?"IN":"OUT"} />
              </td>
              <Td bold>{tx.itemName}</Td>
              <Td right>{tx.qty}</Td>
              <Td right bold>{fmt(tx.total)}</Td>
              <Td muted>{tx.note||"—"}</Td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}

// ─── USERS DATA ────────────────────────────────────────────────
const INIT_USERS = [
  { userId:"USR-001", username:"admin",     password:"admin123",   role:"Admin"     },
  { userId:"USR-002", username:"owner",     password:"owner123",   role:"Owner"     },
  { userId:"USR-003", username:"worker1",   password:"worker123",  role:"Worker"    },
  { userId:"USR-004", username:"worker2",   password:"worker456",  role:"Worker"    },
  { userId:"USR-005", username:"worker3",   password:"worker789",  role:"Worker"    },
  { userId:"USR-006", username:"devteam",   password:"dev123",     role:"Developer" },
];

const ROLE_COLORS = {
  Admin:     { bg:"#e3f2fd", color:"#1565c0", border:"#90caf9" },
  Owner:     { bg:"#e8f5e9", color:"#2e7d32", border:"#a5d6a7" },
  Worker:    { bg:"#fff8e1", color:"#f57f17", border:"#ffe082" },
  Developer: { bg:"#f3e5f5", color:"#6a1b9a", border:"#ce93d8" },
};

// ─── ROLE DISPLAY COMPONENT ───────────────────────────────────
function RoleDisplay({ username }) {
  const u = INIT_USERS.find(usr => usr.username === username);
  const rc = u ? ROLE_COLORS[u.role] : null;
  return (
    <div style={{ marginBottom:18 }}>
      <label style={{ fontSize:11, fontWeight:700, color:COLORS.muted, display:"block", marginBottom:4, textTransform:"uppercase", letterSpacing:0.5 }}>Role</label>
      <div style={{
        padding:"8px 10px",
        background: rc ? rc.bg : "#f6f8fa",
        border: `1px solid ${rc ? rc.border : COLORS.border}`,
        fontSize:13,
        color: rc ? rc.color : COLORS.muted,
        fontWeight: rc ? 700 : 400,
        minHeight: 36,
      }}>
        {u ? u.role : "—"}
      </div>
    </div>
  );
}

// ─── LOGIN PAGE ────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [showPass, setShowPass] = useState(false);

  const handleLogin = () => {
    if (!username || !password) { setError("Please enter username and password."); return; }
    const user = INIT_USERS.find(
      u => u.username === username && u.password === password
    );
    if (user) {
      setError("");
      onLogin(user);
    } else {
      setError("Invalid username or password.");
    }
  };

  return (
    <div style={{
      minHeight:"100vh", background:"#f0f4f8",
      display:"flex", alignItems:"center", justifyContent:"center",
      fontFamily:"'Carlito','Calibri',Arial,sans-serif",
    }}>
      <div style={{ width:"100%", maxWidth:400 }}>
        {/* Logo / Header */}
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ fontSize:22, fontWeight:700, color:COLORS.accent, letterSpacing:0.3 }}>JRE Poultry Farm</div>
          <div style={{ fontSize:12, color:COLORS.muted, marginTop:4, letterSpacing:1, textTransform:"uppercase" }}>Inventory Management System</div>
        </div>

        {/* Card */}
        <div style={{ background:"#fff", border:`1px solid ${COLORS.border}`, padding:0 }}>
          {/* Card header */}
          <div style={{ background:COLORS.accent, padding:"14px 20px" }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#fff" }}>Sign In to Your Account</div>
            <div style={{ fontSize:11, color:"#bbdefb", marginTop:2 }}>Enter your credentials to continue</div>
          </div>

          {/* Form */}
          <div style={{ padding:"24px 20px" }}>
            {/* User ID display (auto-fills after login attempt) */}
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:COLORS.muted, display:"block", marginBottom:4, textTransform:"uppercase", letterSpacing:0.5 }}>User ID</label>
              <input
                value={
                  INIT_USERS.find(u => u.username === username)?.userId || ""
                }
                readOnly
                placeholder="Auto-filled"
                style={{
                  width:"100%", background:"#f6f8fa", border:`1px solid ${COLORS.border}`,
                  padding:"8px 10px", fontSize:13, color:COLORS.muted,
                  fontFamily:"'Carlito','Calibri',Arial,sans-serif",
                }}
              />
            </div>

            {/* Username */}
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:COLORS.muted, display:"block", marginBottom:4, textTransform:"uppercase", letterSpacing:0.5 }}>Username</label>
              <input
                value={username}
                onChange={e => { setUsername(e.target.value); setError(""); }}
                onKeyDown={e => e.key==="Enter" && handleLogin()}
                placeholder="Enter username"
                autoFocus
                style={{
                  width:"100%", background:"#fff", border:`1px solid ${COLORS.border}`,
                  padding:"8px 10px", fontSize:13, color:COLORS.text,
                  fontFamily:"'Carlito','Calibri',Arial,sans-serif",
                }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:COLORS.muted, display:"block", marginBottom:4, textTransform:"uppercase", letterSpacing:0.5 }}>Password</label>
              <div style={{ display:"flex", border:`1px solid ${COLORS.border}`, background:"#fff" }}>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(""); }}
                  onKeyDown={e => e.key==="Enter" && handleLogin()}
                  placeholder="Enter password"
                  style={{
                    flex:1, background:"transparent", border:"none",
                    padding:"8px 10px", fontSize:13, color:COLORS.text,
                    fontFamily:"'Carlito','Calibri',Arial,sans-serif", outline:"none",
                  }}
                />
                <button
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    background:"none", border:"none", borderLeft:`1px solid ${COLORS.border}`,
                    cursor:"pointer", color:COLORS.muted, fontSize:12,
                    padding:"0 12px", fontFamily:"'Carlito','Calibri',Arial,sans-serif",
                    fontWeight:600, flexShrink:0,
                  }}
                >{showPass ? "Hide" : "Show"}</button>
              </div>
            </div>

            {/* Role display */}
            <RoleDisplay username={username} />

            {/* Error */}
            {error && (
              <div style={{ background:COLORS.redBg, border:`1px solid #f5c6c6`, padding:"8px 10px", marginBottom:14, fontSize:12, color:COLORS.red, fontWeight:600 }}>
                {error}
              </div>
            )}

            {/* Login button */}
            <button
              onClick={handleLogin}
              style={{
                width:"100%", background:COLORS.accent, border:"none", color:"#fff",
                padding:"10px", fontSize:14, fontWeight:700, cursor:"pointer",
                fontFamily:"'Carlito','Calibri',Arial,sans-serif", letterSpacing:0.5,
              }}
            >Sign In</button>
          </div>
        </div>

        <div style={{ textAlign:"center", marginTop:14, fontSize:11, color:COLORS.muted }}>RTU CENG 2026 · JRE Poultry IMS v1.0</div>
      </div>
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [inventory, setInventory] = useState(() => loadStorage("jre_inventory", INIT_INVENTORY));
  const [transactions, setTransactions] = useState(() => loadStorage("jre_transactions", INIT_TRANSACTIONS));
  const [currentUser, setCurrentUser] = useState(() => loadStorage("jre_user", null));

  useEffect(() => { saveStorage("jre_inventory", inventory); }, [inventory]);
  useEffect(() => { saveStorage("jre_transactions", transactions); }, [transactions]);

  const handleLogin = (user) => {
    setCurrentUser(user);
    saveStorage("jre_user", user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveStorage("jre_user", null);
    setPage("dashboard");
  };

  // Show login page if not logged in
  if (!currentUser) return <LoginPage onLogin={handleLogin} />;

  const rc = ROLE_COLORS[currentUser.role];

  const NAV = [
    { id:"dashboard",    label:"Dashboard"    },
    { id:"inventory",    label:"Inventory"    },
    { id:"transactions", label:"Transactions" },
    { id:"reports",      label:"Reports"      },
  ];

  return (
    <>
      <style>{STYLE}</style>
      <div style={{ display:"flex", minHeight:"100vh" }}>
        {/* Sidebar */}
        <div style={{
          width:220, background:"#ffffff", color:COLORS.text,
          display:"flex", flexDirection:"column", padding:"0",
          position:"sticky", top:0, height:"100vh",
          borderRight:`2px solid ${COLORS.border}`,
        }}>
          <div style={{ padding:"20px 18px 16px", borderBottom:`1px solid ${COLORS.border}` }}>
            <div style={{ fontSize:16, fontWeight:700, letterSpacing:0.3, color:COLORS.accent }}>JRE Poultry Farm</div>
            <div style={{ fontSize:11, color:COLORS.muted, marginTop:2, letterSpacing:1 }}>INVENTORY MANAGEMENT</div>
          </div>
          <div style={{ flex:1, paddingTop:8 }}>
            {NAV.map(n => (
              <button key={n.id} onClick={()=>setPage(n.id)} style={{
                display:"block", width:"100%", textAlign:"left",
                background: page===n.id ? COLORS.accentLight : "transparent",
                borderLeft: page===n.id ? `3px solid ${COLORS.accent}` : "3px solid transparent",
                border:"none", borderLeft: page===n.id ? `3px solid ${COLORS.accent}` : "3px solid transparent",
                color: page===n.id ? COLORS.accent : COLORS.muted,
                fontFamily:"'Carlito','Calibri',Arial,sans-serif",
                fontWeight: page===n.id ? 700 : 400,
                padding:"11px 18px", cursor:"pointer", fontSize:14,
              }}>
                {n.label}
              </button>
            ))}
          </div>

          {/* User info + Logout at bottom */}
          <div style={{ borderTop:`1px solid ${COLORS.border}` }}>
            <div style={{ padding:"12px 18px 8px" }}>
              <div style={{ fontSize:11, color:COLORS.muted, marginBottom:4, textTransform:"uppercase", letterSpacing:0.5, fontWeight:700 }}>Logged In As</div>
              <div style={{ fontSize:13, fontWeight:700, color:COLORS.text }}>{currentUser.username}</div>
              <div style={{ fontSize:11, color:COLORS.muted }}>{currentUser.userId}</div>
              <span style={{
                display:"inline-block", marginTop:5,
                background:rc.bg, color:rc.color, border:`1px solid ${rc.border}`,
                padding:"1px 8px", fontSize:10, fontWeight:700,
              }}>{currentUser.role}</span>
            </div>
            <div style={{ padding:"0 18px 14px" }}>
              <button
                onClick={handleLogout}
                style={{
                  width:"100%", background:"transparent", border:`1px solid ${COLORS.border}`,
                  color:COLORS.muted, padding:"6px 0", fontSize:12, cursor:"pointer",
                  fontFamily:"'Carlito','Calibri',Arial,sans-serif", fontWeight:600,
                }}
              >Sign Out</button>
            </div>
          </div>

          <div style={{ padding:"10px 18px", fontSize:11, color:COLORS.muted, lineHeight:1.7, borderTop:`1px solid ${COLORS.border}` }}>
            <div>Inventory Management System v1.0</div>
            <div>RTU CENG 2026</div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex:1, padding:28, overflowY:"auto", background:"#ffffff" }}>
          {page==="dashboard"    && <Dashboard inventory={inventory} transactions={transactions} />}
          {page==="inventory"    && <InventoryPage inventory={inventory} setInventory={setInventory} setTransactions={setTransactions} />}
          {page==="transactions" && <TransactionsPage transactions={transactions} />}
          {page==="reports"      && <ReportsPage inventory={inventory} transactions={transactions} />}
        </div>
      </div>
    </>
  );
}
