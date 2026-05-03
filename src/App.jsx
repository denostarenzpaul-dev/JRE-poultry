import { useState, useEffect } from "react";

const COLORS = {
  bg: "#0f1a0f",
  surface: "#162016",
  card: "#1c2b1c",
  border: "#2a3d2a",
  accent: "#4caf50",
  accentDark: "#2e7d32",
  accentLight: "#81c784",
  gold: "#ffc107",
  red: "#ef5350",
  text: "#e8f5e9",
  muted: "#78909c",
  white: "#ffffff",
};

const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  body { background:${COLORS.bg}; color:${COLORS.text}; font-family:'Syne',sans-serif; }
  ::-webkit-scrollbar { width:6px; }
  ::-webkit-scrollbar-track { background:${COLORS.bg}; }
  ::-webkit-scrollbar-thumb { background:${COLORS.border}; border-radius:3px; }
  input, select { font-family:'Syne',sans-serif; outline:none; }
`;

// ─── INITIAL DATA ──────────────────────────────────────────────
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
  { id:2, date:"2026-04-29", type:"stock-in",  itemId:4, itemName:"Starter Feed (50kg)", qty:10, price:1350, total:13500, note:"Delivery from supplier" },
  { id:3, date:"2026-04-30", type:"stock-out", itemId:3, itemName:"Fresh Eggs (tray)", qty:15, price:220, total:3300, note:"Retail sale" },
  { id:4, date:"2026-05-01", type:"stock-in",  itemId:1, itemName:"Broiler Chicken", qty:50, price:150, total:7500, note:"New batch" },
  { id:5, date:"2026-05-02", type:"stock-out", itemId:2, itemName:"Layer Chicken", qty:10, price:220, total:2200, note:"Sold to buyer" },
];

let nextId = 100;

// ─── HELPERS ───────────────────────────────────────────────────
const fmt = (n) => `₱${Number(n).toLocaleString("en-PH", { minimumFractionDigits:2 })}`;
const today = () => new Date().toISOString().slice(0,10);
const CATS = ["Chicken","Egg","Feeds","Vitamins","Cages","Equipment"];

// ─── COMPONENTS ────────────────────────────────────────────────
function Badge({ label, color }) {
  return (
    <span style={{
      background: color + "22", color, border:`1px solid ${color}44`,
      borderRadius:4, padding:"2px 8px", fontSize:11, fontWeight:600,
      fontFamily:"'DM Mono',monospace", letterSpacing:1,
    }}>{label}</span>
  );
}

function StatCard({ icon, label, value, sub, color="#4caf50" }) {
  return (
    <div style={{
      background:COLORS.card, border:`1px solid ${COLORS.border}`,
      borderRadius:12, padding:"20px 24px", flex:1, minWidth:160,
      borderLeft:`3px solid ${color}`,
    }}>
      <div style={{ fontSize:22, marginBottom:6 }}>{icon}</div>
      <div style={{ fontSize:13, color:COLORS.muted, marginBottom:4 }}>{label}</div>
      <div style={{ fontSize:26, fontWeight:800, color:COLORS.white }}>{value}</div>
      {sub && <div style={{ fontSize:12, color:COLORS.muted, marginTop:2 }}>{sub}</div>}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position:"fixed", inset:0, background:"#00000088", zIndex:999,
      display:"flex", alignItems:"center", justifyContent:"center", padding:16,
    }}>
      <div style={{
        background:COLORS.card, border:`1px solid ${COLORS.border}`,
        borderRadius:16, width:"100%", maxWidth:480, padding:28,
      }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <span style={{ fontWeight:700, fontSize:16 }}>{title}</span>
          <button onClick={onClose} style={{ background:"none", border:"none", color:COLORS.muted, fontSize:20, cursor:"pointer" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ fontSize:12, color:COLORS.muted, display:"block", marginBottom:4 }}>{label}</label>
      <input {...props} style={{
        width:"100%", background:COLORS.surface, border:`1px solid ${COLORS.border}`,
        borderRadius:8, padding:"10px 12px", color:COLORS.text, fontSize:14,
      }} />
    </div>
  );
}

function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ fontSize:12, color:COLORS.muted, display:"block", marginBottom:4 }}>{label}</label>
      <select {...props} style={{
        width:"100%", background:COLORS.surface, border:`1px solid ${COLORS.border}`,
        borderRadius:8, padding:"10px 12px", color:COLORS.text, fontSize:14,
      }}>
        {children}
      </select>
    </div>
  );
}

function Btn({ children, onClick, color=COLORS.accent, outline=false, style={} }) {
  return (
    <button onClick={onClick} style={{
      background: outline ? "transparent" : color,
      border: `1px solid ${color}`,
      color: outline ? color : "#000",
      fontWeight:700, fontFamily:"'Syne',sans-serif",
      borderRadius:8, padding:"10px 20px", cursor:"pointer", fontSize:13,
      ...style,
    }}>{children}</button>
  );
}

// ─── PAGES ─────────────────────────────────────────────────────

function Dashboard({ inventory, transactions }) {
  const lowStock = inventory.filter(i => i.qty <= i.minQty);
  const totalValue = inventory.reduce((s,i) => s + i.qty * i.price, 0);
  const todaySales = transactions
    .filter(t => t.type==="stock-out" && t.date===today())
    .reduce((s,t) => s+t.total, 0);
  const monthlySales = transactions
    .filter(t => t.type==="stock-out" && t.date.startsWith("2026-05"))
    .reduce((s,t) => s+t.total, 0);

  const catTotals = CATS.map(cat => ({
    cat,
    value: inventory.filter(i=>i.category===cat).reduce((s,i)=>s+i.qty*i.price,0)
  })).filter(c=>c.value>0);

  const recentTx = [...transactions].sort((a,b)=>b.id-a.id).slice(0,5);

  return (
    <div>
      <h2 style={{ fontWeight:800, fontSize:22, marginBottom:20, color:COLORS.white }}>
        📊 Dashboard
      </h2>

      {/* Stats */}
      <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:24 }}>
        <StatCard icon="🐔" label="Total Stock Items" value={inventory.length} sub={`${lowStock.length} low stock`} />
        <StatCard icon="💰" label="Inventory Value" value={fmt(totalValue)} sub="current stocks" color={COLORS.gold} />
        <StatCard icon="📦" label="Today's Sales" value={fmt(todaySales)} sub="stock-out total" color={COLORS.accentLight} />
        <StatCard icon="📈" label="May 2026 Sales" value={fmt(monthlySales)} sub="this month" color="#42a5f5" />
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div style={{
          background:"#ef535022", border:"1px solid #ef535044",
          borderRadius:12, padding:"14px 18px", marginBottom:24,
        }}>
          <div style={{ color:COLORS.red, fontWeight:700, marginBottom:8 }}>⚠️ Low Stock Alert ({lowStock.length} items)</div>
          {lowStock.map(i => (
            <div key={i.id} style={{ fontSize:13, color:COLORS.text, marginBottom:3 }}>
              • {i.name} — <span style={{ color:COLORS.red }}>{i.qty} {i.unit}</span> (min: {i.minQty})
            </div>
          ))}
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {/* Category Breakdown */}
        <div style={{ background:COLORS.card, border:`1px solid ${COLORS.border}`, borderRadius:12, padding:20 }}>
          <div style={{ fontWeight:700, marginBottom:14 }}>📂 Stock Value by Category</div>
          {catTotals.map((c,i) => {
            const pct = Math.round(c.value / totalValue * 100);
            return (
              <div key={c.cat} style={{ marginBottom:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:4 }}>
                  <span>{c.cat}</span>
                  <span style={{ color:COLORS.muted, fontFamily:"'DM Mono',monospace" }}>{fmt(c.value)} ({pct}%)</span>
                </div>
                <div style={{ background:COLORS.surface, borderRadius:4, height:6 }}>
                  <div style={{ background:COLORS.accent, width:`${pct}%`, height:6, borderRadius:4, transition:"width 0.5s" }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Transactions */}
        <div style={{ background:COLORS.card, border:`1px solid ${COLORS.border}`, borderRadius:12, padding:20 }}>
          <div style={{ fontWeight:700, marginBottom:14 }}>🕒 Recent Transactions</div>
          {recentTx.map(tx => (
            <div key={tx.id} style={{
              display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"8px 0", borderBottom:`1px solid ${COLORS.border}`, fontSize:13,
            }}>
              <div>
                <div style={{ color:COLORS.white }}>{tx.itemName}</div>
                <div style={{ color:COLORS.muted, fontSize:11 }}>{tx.date} · {tx.note}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <Badge label={tx.type==="stock-in"?"IN":"OUT"} color={tx.type==="stock-in"?COLORS.accent:COLORS.gold} />
                <div style={{ fontSize:12, color:COLORS.muted, marginTop:3 }}>qty: {tx.qty}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InventoryPage({ inventory, setInventory, setTransactions }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "add" | "edit" | "stock-in" | "stock-out"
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
      id: ++nextId,
      date: today(),
      type,
      itemId: item.id,
      itemName: item.name,
      qty,
      price: item.price,
      total: qty * item.price,
      note: form.note || "",
    }]);
    setModal(null);
  };

  const deleteItem = (id) => {
    if (confirm("Delete this item?")) setInventory(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h2 style={{ fontWeight:800, fontSize:22, color:COLORS.white }}>📦 Inventory</h2>
        <Btn onClick={openAdd}>+ Add Item</Btn>
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
        {["All",...CATS].map(c => (
          <button key={c} onClick={() => setFilter(c)} style={{
            background: filter===c ? COLORS.accent : "transparent",
            border:`1px solid ${filter===c ? COLORS.accent : COLORS.border}`,
            color: filter===c ? "#000" : COLORS.muted,
            borderRadius:6, padding:"6px 14px", cursor:"pointer", fontFamily:"'Syne',sans-serif",
            fontSize:12, fontWeight:700,
          }}>{c}</button>
        ))}
        <input
          placeholder="Search item..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            marginLeft:"auto", background:COLORS.surface, border:`1px solid ${COLORS.border}`,
            borderRadius:8, padding:"6px 14px", color:COLORS.text, fontSize:13, fontFamily:"'Syne',sans-serif",
          }}
        />
      </div>

      {/* Table */}
      <div style={{ background:COLORS.card, border:`1px solid ${COLORS.border}`, borderRadius:12, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:COLORS.surface, color:COLORS.muted, textAlign:"left" }}>
              {["Category","Item","Unit","Qty","Min Qty","Unit Price","Status","Actions"].map(h => (
                <th key={h} style={{ padding:"12px 16px", fontWeight:600, fontSize:11, letterSpacing:1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((item, idx) => {
              const low = item.qty <= item.minQty;
              return (
                <tr key={item.id} style={{ borderTop:`1px solid ${COLORS.border}`, background: idx%2===0?"transparent":"#ffffff05" }}>
                  <td style={{ padding:"12px 16px" }}><Badge label={item.category} color={COLORS.accent} /></td>
                  <td style={{ padding:"12px 16px", color:COLORS.white, fontWeight:600 }}>{item.name}</td>
                  <td style={{ padding:"12px 16px", color:COLORS.muted }}>{item.unit}</td>
                  <td style={{ padding:"12px 16px", fontFamily:"'DM Mono',monospace", color: low ? COLORS.red : COLORS.text, fontWeight:700 }}>{item.qty}</td>
                  <td style={{ padding:"12px 16px", color:COLORS.muted, fontFamily:"'DM Mono',monospace" }}>{item.minQty}</td>
                  <td style={{ padding:"12px 16px", fontFamily:"'DM Mono',monospace" }}>{fmt(item.price)}</td>
                  <td style={{ padding:"12px 16px" }}>
                    <Badge label={low?"LOW STOCK":"OK"} color={low?COLORS.red:COLORS.accent} />
                  </td>
                  <td style={{ padding:"12px 16px" }}>
                    <div style={{ display:"flex", gap:6 }}>
                      <Btn onClick={()=>openTx(item,"stock-in")} color={COLORS.accent} style={{ padding:"5px 10px", fontSize:11 }}>+IN</Btn>
                      <Btn onClick={()=>openTx(item,"stock-out")} color={COLORS.gold} style={{ padding:"5px 10px", fontSize:11, color:"#000" }}>−OUT</Btn>
                      <Btn onClick={()=>openEdit(item)} outline color={COLORS.muted} style={{ padding:"5px 10px", fontSize:11 }}>✎</Btn>
                      <Btn onClick={()=>deleteItem(item.id)} outline color={COLORS.red} style={{ padding:"5px 10px", fontSize:11 }}>✕</Btn>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{ padding:30, textAlign:"center", color:COLORS.muted }}>No items found.</div>}
      </div>

      {/* ADD / EDIT MODAL */}
      {(modal==="add"||modal==="edit") && (
        <Modal title={modal==="add"?"Add Inventory Item":"Edit Item"} onClose={()=>setModal(null)}>
          <Select label="Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
            {CATS.map(c=><option key={c}>{c}</option>)}
          </Select>
          <Input label="Item Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Broiler Chicken" />
          <Input label="Unit" value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} placeholder="heads / trays / sacks ..." />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
            <Input label="Quantity" type="number" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} />
            <Input label="Min Qty" type="number" value={form.minQty} onChange={e=>setForm({...form,minQty:e.target.value})} />
            <Input label="Unit Price (₱)" type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
          </div>
          <div style={{ display:"flex", justifyContent:"flex-end", gap:10, marginTop:8 }}>
            <Btn outline color={COLORS.muted} onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn onClick={saveItem}>Save</Btn>
          </div>
        </Modal>
      )}

      {/* STOCK IN / OUT MODAL */}
      {(modal==="stock-in"||modal==="stock-out") && selected && (
        <Modal title={modal==="stock-in"?"Stock In — "+selected.name:"Stock Out — "+selected.name} onClose={()=>setModal(null)}>
          <div style={{ background:COLORS.surface, borderRadius:8, padding:"12px 14px", marginBottom:16, fontSize:13 }}>
            <span style={{ color:COLORS.muted }}>Current stock: </span>
            <span style={{ color:COLORS.white, fontWeight:700 }}>{selected.qty} {selected.unit}</span>
          </div>
          <Input label="Quantity" type="number" min="1" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} />
          <Input label="Note (optional)" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="e.g. Sold to market, delivery from supplier..." />
          <div style={{ display:"flex", justifyContent:"flex-end", gap:10, marginTop:8 }}>
            <Btn outline color={COLORS.muted} onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn onClick={doTransaction} color={modal==="stock-in"?COLORS.accent:COLORS.gold}>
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
    .filter(t =>
      (filter==="all" || t.type===filter) &&
      t.itemName.toLowerCase().includes(search.toLowerCase())
    );

  const totalIn = transactions.filter(t=>t.type==="stock-in").reduce((s,t)=>s+t.total,0);
  const totalOut = transactions.filter(t=>t.type==="stock-out").reduce((s,t)=>s+t.total,0);

  return (
    <div>
      <h2 style={{ fontWeight:800, fontSize:22, color:COLORS.white, marginBottom:20 }}>🔄 Transactions</h2>

      <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:20 }}>
        <StatCard icon="📥" label="Total Stock-In Value" value={fmt(totalIn)} color={COLORS.accent} />
        <StatCard icon="📤" label="Total Sales Value" value={fmt(totalOut)} color={COLORS.gold} />
        <StatCard icon="📋" label="Total Records" value={transactions.length} color="#42a5f5" />
      </div>

      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
        {[["all","All"],["stock-in","Stock In"],["stock-out","Stock Out"]].map(([val,lab]) => (
          <button key={val} onClick={()=>setFilter(val)} style={{
            background: filter===val ? COLORS.accent : "transparent",
            border:`1px solid ${filter===val ? COLORS.accent : COLORS.border}`,
            color: filter===val ? "#000" : COLORS.muted,
            borderRadius:6, padding:"6px 14px", cursor:"pointer",
            fontFamily:"'Syne',sans-serif", fontSize:12, fontWeight:700,
          }}>{lab}</button>
        ))}
        <input
          placeholder="Search item..."
          value={search}
          onChange={e=>setSearch(e.target.value)}
          style={{
            marginLeft:"auto", background:COLORS.surface, border:`1px solid ${COLORS.border}`,
            borderRadius:8, padding:"6px 14px", color:COLORS.text, fontSize:13, fontFamily:"'Syne',sans-serif",
          }}
        />
      </div>

      <div style={{ background:COLORS.card, border:`1px solid ${COLORS.border}`, borderRadius:12, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:COLORS.surface, color:COLORS.muted }}>
              {["#","Date","Type","Item","Qty","Unit Price","Total","Note"].map(h=>(
                <th key={h} style={{ padding:"12px 16px", fontWeight:600, fontSize:11, letterSpacing:1, textAlign:"left" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx,idx) => (
              <tr key={tx.id} style={{ borderTop:`1px solid ${COLORS.border}`, background:idx%2===0?"transparent":"#ffffff05" }}>
                <td style={{ padding:"12px 16px", color:COLORS.muted, fontFamily:"'DM Mono',monospace" }}>{tx.id}</td>
                <td style={{ padding:"12px 16px", fontFamily:"'DM Mono',monospace" }}>{tx.date}</td>
                <td style={{ padding:"12px 16px" }}>
                  <Badge label={tx.type==="stock-in"?"STOCK IN":"STOCK OUT"} color={tx.type==="stock-in"?COLORS.accent:COLORS.gold} />
                </td>
                <td style={{ padding:"12px 16px", color:COLORS.white, fontWeight:600 }}>{tx.itemName}</td>
                <td style={{ padding:"12px 16px", fontFamily:"'DM Mono',monospace" }}>{tx.qty}</td>
                <td style={{ padding:"12px 16px", fontFamily:"'DM Mono',monospace" }}>{fmt(tx.price)}</td>
                <td style={{ padding:"12px 16px", fontFamily:"'DM Mono',monospace", fontWeight:700, color:COLORS.white }}>{fmt(tx.total)}</td>
                <td style={{ padding:"12px 16px", color:COLORS.muted }}>{tx.note||"—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{ padding:30, textAlign:"center", color:COLORS.muted }}>No transactions found.</div>}
      </div>
    </div>
  );
}

function ReportsPage({ inventory, transactions }) {
  const months = [...new Set(transactions.map(t=>t.date.slice(0,7)))].sort().reverse();
  const [month, setMonth] = useState(months[0]||"");

  const monthTx = transactions.filter(t=>t.date.startsWith(month));
  const salesTotal = monthTx.filter(t=>t.type==="stock-out").reduce((s,t)=>s+t.total,0);
  const inTotal   = monthTx.filter(t=>t.type==="stock-in").reduce((s,t)=>s+t.total,0);
  const txCount   = monthTx.length;

  const byItem = {};
  monthTx.filter(t=>t.type==="stock-out").forEach(t=>{
    byItem[t.itemName] = (byItem[t.itemName]||0) + t.total;
  });
  const topItems = Object.entries(byItem).sort((a,b)=>b[1]-a[1]);

  const totalInvValue = inventory.reduce((s,i)=>s+i.qty*i.price,0);
  const lowStock = inventory.filter(i=>i.qty<=i.minQty);

  return (
    <div>
      <h2 style={{ fontWeight:800, fontSize:22, color:COLORS.white, marginBottom:20 }}>📑 Reports</h2>

      <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:20 }}>
        <span style={{ color:COLORS.muted, fontSize:13 }}>Select Month:</span>
        <select value={month} onChange={e=>setMonth(e.target.value)} style={{
          background:COLORS.surface, border:`1px solid ${COLORS.border}`,
          borderRadius:8, padding:"8px 14px", color:COLORS.text, fontSize:13, fontFamily:"'Syne',sans-serif",
        }}>
          {months.map(m=><option key={m}>{m}</option>)}
        </select>
      </div>

      <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:24 }}>
        <StatCard icon="📤" label="Sales (Stock-Out)" value={fmt(salesTotal)} color={COLORS.gold} />
        <StatCard icon="📥" label="Purchases (Stock-In)" value={fmt(inTotal)} color={COLORS.accent} />
        <StatCard icon="🧮" label="Total Transactions" value={txCount} color="#42a5f5" />
        <StatCard icon="📦" label="Current Inventory Value" value={fmt(totalInvValue)} color={COLORS.accentLight} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {/* Top Selling Items */}
        <div style={{ background:COLORS.card, border:`1px solid ${COLORS.border}`, borderRadius:12, padding:20 }}>
          <div style={{ fontWeight:700, marginBottom:14 }}>🏆 Top Selling Items ({month})</div>
          {topItems.length===0 && <div style={{ color:COLORS.muted, fontSize:13 }}>No sales this month.</div>}
          {topItems.map(([name,val],i)=>(
            <div key={name} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${COLORS.border}`, fontSize:13 }}>
              <span style={{ color:COLORS.white }}>{i+1}. {name}</span>
              <span style={{ color:COLORS.gold, fontFamily:"'DM Mono',monospace", fontWeight:700 }}>{fmt(val)}</span>
            </div>
          ))}
        </div>

        {/* Inventory Status */}
        <div style={{ background:COLORS.card, border:`1px solid ${COLORS.border}`, borderRadius:12, padding:20 }}>
          <div style={{ fontWeight:700, marginBottom:14 }}>📋 Current Stock Summary</div>
          {CATS.map(cat=>{
            const items = inventory.filter(i=>i.category===cat);
            const val = items.reduce((s,i)=>s+i.qty*i.price,0);
            const low = items.filter(i=>i.qty<=i.minQty).length;
            return (
              <div key={cat} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${COLORS.border}`, fontSize:13 }}>
                <span style={{ color:COLORS.white }}>{cat}</span>
                <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                  {low>0 && <Badge label={`${low} low`} color={COLORS.red} />}
                  <span style={{ color:COLORS.muted, fontFamily:"'DM Mono',monospace" }}>{fmt(val)}</span>
                </div>
              </div>
            );
          })}
          <div style={{ marginTop:12, display:"flex", justifyContent:"space-between", fontWeight:700, fontSize:14 }}>
            <span>TOTAL</span>
            <span style={{ color:COLORS.accent, fontFamily:"'DM Mono',monospace" }}>{fmt(totalInvValue)}</span>
          </div>
        </div>
      </div>

      {/* Monthly Transactions Detail */}
      <div style={{ background:COLORS.card, border:`1px solid ${COLORS.border}`, borderRadius:12, padding:20, marginTop:20 }}>
        <div style={{ fontWeight:700, marginBottom:14 }}>📅 Transactions for {month}</div>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ color:COLORS.muted }}>
              {["Date","Type","Item","Qty","Total","Note"].map(h=>(
                <th key={h} style={{ padding:"8px 12px", fontWeight:600, fontSize:11, letterSpacing:1, textAlign:"left" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthTx.sort((a,b)=>a.date.localeCompare(b.date)).map((tx,idx)=>(
              <tr key={tx.id} style={{ borderTop:`1px solid ${COLORS.border}` }}>
                <td style={{ padding:"8px 12px", fontFamily:"'DM Mono',monospace" }}>{tx.date}</td>
                <td style={{ padding:"8px 12px" }}>
                  <Badge label={tx.type==="stock-in"?"IN":"OUT"} color={tx.type==="stock-in"?COLORS.accent:COLORS.gold} />
                </td>
                <td style={{ padding:"8px 12px", color:COLORS.white }}>{tx.itemName}</td>
                <td style={{ padding:"8px 12px", fontFamily:"'DM Mono',monospace" }}>{tx.qty}</td>
                <td style={{ padding:"8px 12px", fontFamily:"'DM Mono',monospace", fontWeight:700 }}>{fmt(tx.total)}</td>
                <td style={{ padding:"8px 12px", color:COLORS.muted }}>{tx.note||"—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {monthTx.length===0 && <div style={{ padding:20, textAlign:"center", color:COLORS.muted }}>No transactions for this month.</div>}
      </div>
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [inventory, setInventory] = useState(INIT_INVENTORY);
  const [transactions, setTransactions] = useState(INIT_TRANSACTIONS);

  const NAV = [
    { id:"dashboard", label:"Dashboard", icon:"📊" },
    { id:"inventory",  label:"Inventory",  icon:"📦" },
    { id:"transactions", label:"Transactions", icon:"🔄" },
    { id:"reports",   label:"Reports",    icon:"📑" },
  ];

  return (
    <>
      <style>{STYLE}</style>
      <div style={{ display:"flex", minHeight:"100vh" }}>
        {/* Sidebar */}
        <div style={{
          width:230, background:COLORS.surface, borderRight:`1px solid ${COLORS.border}`,
          display:"flex", flexDirection:"column", padding:"24px 0",
          position:"sticky", top:0, height:"100vh",
        }}>
          {/* Logo */}
          <div style={{ padding:"0 20px 24px" }}>
            <div style={{ fontSize:22, fontWeight:800, color:COLORS.accent, letterSpacing:-1 }}>🐔 JRE</div>
            <div style={{ fontSize:11, color:COLORS.muted, letterSpacing:2, marginTop:2 }}>POULTRY IMS</div>
          </div>
          <div style={{ height:1, background:COLORS.border, margin:"0 20px 20px" }} />

          {NAV.map(n => (
            <button key={n.id} onClick={()=>setPage(n.id)} style={{
              display:"flex", alignItems:"center", gap:10,
              background: page===n.id ? COLORS.card : "transparent",
              border: "none",
              borderLeft: page===n.id ? `3px solid ${COLORS.accent}` : "3px solid transparent",
              color: page===n.id ? COLORS.white : COLORS.muted,
              fontFamily:"'Syne',sans-serif", fontWeight: page===n.id ? 700 : 400,
              padding:"12px 20px", cursor:"pointer", fontSize:14, width:"100%", textAlign:"left",
              transition:"all 0.2s",
            }}>
              <span>{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}

          <div style={{ marginTop:"auto", padding:"20px", fontSize:11, color:COLORS.muted, lineHeight:1.6 }}>
            <div style={{ fontWeight:700, marginBottom:4, color:COLORS.text }}>JRE Poultry Farm</div>
            <div>Inventory Management</div>
            <div>System v1.0</div>
            <div style={{ marginTop:8, color:COLORS.border }}>RTU CENG 2026</div>
          </div>
        </div>

        {/* Main */}
        <div style={{ flex:1, padding:32, overflowY:"auto" }}>
          {page==="dashboard"    && <Dashboard inventory={inventory} transactions={transactions} />}
          {page==="inventory"    && <InventoryPage inventory={inventory} setInventory={setInventory} setTransactions={setTransactions} />}
          {page==="transactions" && <TransactionsPage transactions={transactions} />}
          {page==="reports"      && <ReportsPage inventory={inventory} transactions={transactions} />}
        </div>
      </div>
    </>
  );
}
