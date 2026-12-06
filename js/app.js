/* LIC Agent Portal - frontend-only educational demonstration */
"use strict";

const KEYS = ["lic_users","lic_session","lic_clients","lic_policies","lic_premiums","lic_commissions","lic_renewals","lic_claims","lic_leads","lic_settings"];

function getData(key, fallback = []) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`.toUpperCase();
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[c]));
}
function formatCurrency(value) {
  const currency = getSettings().currency || "INR";
  return new Intl.NumberFormat("en-IN", { style:"currency", currency, maximumFractionDigits:0 }).format(Number(value || 0));
}
function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const format = dateFormat();
  return d.toLocaleDateString(format.locale, { year:"numeric", month:"2-digit", day:"2-digit" });
}
function dateFormat() {
  const format = getSettings().dateFormat || "DD/MM/YYYY";
  if (format === "MM/DD/YYYY") return { year:"numeric", month:"2-digit", day:"2-digit", locale:"en-US" };
  if (format === "YYYY-MM-DD") return { year:"numeric", month:"2-digit", day:"2-digit", locale:"en-CA" };
  return { year:"numeric", month:"2-digit", day:"2-digit", locale:"en-IN" };
}
function formatDateSimple(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(dateFormat().locale);
}
function getSettings() {
  return getData("lic_settings", {
    agentName:"Aarav Sharma", agentEmail:"agent@demo.local", agentPhone:"+91 98765 43210",
    theme:"light", currency:"INR", dateFormat:"DD/MM/YYYY",
    commissionRates:{ firstYear:25, secondYear:15, thirdToFifth:10, renewal:5 }
  });
}
function toast(message, type="success") {
  const el = document.createElement("div");
  el.className = `toast ${type === "error" ? "error" : ""}`;
  el.textContent = message;
  document.getElementById("toast-root").appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
function confirmDelete(message, callback) {
  openModal("Confirm deletion", `<p>${escapeHtml(message)}</p><p style="color:var(--muted)">This action cannot be undone.</p>`,
    [{ label:"Cancel", cls:"btn-secondary", action:closeModal }, { label:"Delete", cls:"btn-danger", action:() => { callback(); closeModal(); } }]);
}

function seedDemoData() {
  const empty = key => {
    const value = getData(key, null);
    return value === null || (Array.isArray(value) && value.length === 0);
  };
  const mergeDemo = (key, demos) => {
    const current = getData(key, []);
    if (!Array.isArray(current)) {
      saveData(key, demos);
      return;
    }
    const existingIds = new Set(current.map(record => record.id));
    const additions = demos.filter(record => !existingIds.has(record.id));
    if (additions.length) saveData(key, [...current, ...additions]);
  };
  if (empty("lic_users")) saveData("lic_users", [
    {id:"USR-ADMIN", name:"Nisha Kapoor", email:"admin@demo.local", password:"admin123", role:"Admin"},
    {id:"USR-MANAGER", name:"Rahul Mehta", email:"manager@demo.local", password:"manager123", role:"Manager"},
    {id:"USR-AGENT", name:"Aarav Sharma", email:"agent@demo.local", password:"agent123", role:"Agent"}
  ]);
  mergeDemo("lic_clients", [
    {id:"CLI-001",name:"Priya Verma",dob:"1990-05-18",gender:"Female",phone:"9876543210",email:"priya@example.com",address:"42 Lake Road",city:"Mumbai",state:"Maharashtra",pin:"400001",nominee:"Rohan Verma",relationship:"Spouse",registrationDate:"2026-01-10",status:"Active"},
    {id:"CLI-002",name:"Arjun Nair",dob:"1985-09-22",gender:"Male",phone:"9811122233",email:"arjun@example.com",address:"18 Green Avenue",city:"Bengaluru",state:"Karnataka",pin:"560001",nominee:"Meera Nair",relationship:"Spouse",registrationDate:"2026-02-14",status:"Active"},
    {id:"CLI-003",name:"Sana Khan",dob:"1994-03-08",gender:"Female",phone:"9898989898",email:"sana@example.com",address:"7 Park Street",city:"Pune",state:"Maharashtra",pin:"411001",nominee:"Imran Khan",relationship:"Spouse",registrationDate:"2026-04-03",status:"Active"},
    {id:"CLI-004",name:"Vikram Singh",dob:"1978-11-30",gender:"Male",phone:"9765432109",email:"vikram@example.com",address:"33 Civil Lines",city:"Jaipur",state:"Rajasthan",pin:"302001",nominee:"Anita Singh",relationship:"Spouse",registrationDate:"2026-06-12",status:"Active"},
    {id:"CLI-005",name:"Diya Iyer",dob:"1992-07-16",gender:"Female",phone:"9876501234",email:"diya@example.com",address:"12 Residency Road",city:"Chennai",state:"Tamil Nadu",pin:"600001",nominee:"Kiran Iyer",relationship:"Spouse",registrationDate:"2026-07-18",status:"Active"},
    {id:"CLI-006",name:"Kabir Malhotra",dob:"1988-12-05",gender:"Male",phone:"9822012345",email:"kabir@example.com",address:"88 MG Road",city:"Delhi",state:"Delhi",pin:"110001",nominee:"Riya Malhotra",relationship:"Spouse",registrationDate:"2026-08-02",status:"Active"},
    {id:"CLI-007",name:"Fatima Sheikh",dob:"1996-02-21",gender:"Female",phone:"9760012345",email:"fatima@example.com",address:"15 Jubilee Hills",city:"Hyderabad",state:"Telangana",pin:"500033",nominee:"Adil Sheikh",relationship:"Father",registrationDate:"2026-09-11",status:"Inactive"},
    {id:"CLI-008",name:"Rohit Agarwal",dob:"1982-10-14",gender:"Male",phone:"9930012345",email:"rohit@example.com",address:"24 Salt Lake",city:"Kolkata",state:"West Bengal",pin:"700091",nominee:"Anjali Agarwal",relationship:"Spouse",registrationDate:"2026-10-06",status:"Active"}
  ]);
  mergeDemo("lic_policies", [
    {id:"POL-001",number:"LIC-Demo-1001",clientId:"CLI-001",clientName:"Priya Verma",type:"Endowment",name:"Future Secure Plan",premium:24000,sumAssured:800000,frequency:"Annual",startDate:"2026-01-10",term:10,maturityDate:"2036-01-10",status:"Active",agent:"Aarav Sharma"},
    {id:"POL-002",number:"LIC-Demo-1002",clientId:"CLI-002",clientName:"Arjun Nair",type:"Term Insurance",name:"Pure Protection Plan",premium:18000,sumAssured:2000000,frequency:"Annual",startDate:"2026-02-14",term:20,maturityDate:"2046-02-14",status:"Active",agent:"Aarav Sharma"},
    {id:"POL-003",number:"LIC-Demo-1003",clientId:"CLI-003",clientName:"Sana Khan",type:"Money Back",name:"Periodic Benefit Plan",premium:42000,sumAssured:500000,frequency:"Half-Yearly",startDate:"2025-11-20",term:15,maturityDate:"2040-11-20",status:"Active",agent:"Rahul Mehta"},
    {id:"POL-004",number:"LIC-Demo-1004",clientId:"CLI-004",clientName:"Vikram Singh",type:"Pension",name:"Retirement Income Plan",premium:60000,sumAssured:1200000,frequency:"Annual",startDate:"2024-08-05",term:15,maturityDate:"2039-08-05",status:"Matured",agent:"Aarav Sharma"},
    {id:"POL-005",number:"LIC-Demo-1005",clientId:"CLI-005",clientName:"Diya Iyer",type:"Child Plan",name:"Bright Future Child Plan",premium:36000,sumAssured:1000000,frequency:"Annual",startDate:"2026-07-18",term:18,maturityDate:"2044-07-18",status:"Active",agent:"Aarav Sharma"},
    {id:"POL-006",number:"LIC-Demo-1006",clientId:"CLI-006",clientName:"Kabir Malhotra",type:"Whole Life",name:"Lifetime Assurance Plan",premium:48000,sumAssured:1500000,frequency:"Quarterly",startDate:"2026-08-02",term:25,maturityDate:"2051-08-02",status:"Active",agent:"Nisha Kapoor"},
    {id:"POL-007",number:"LIC-Demo-1007",clientId:"CLI-007",clientName:"Fatima Sheikh",type:"Term Insurance",name:"Family Term Protection",premium:15000,sumAssured:2500000,frequency:"Annual",startDate:"2026-09-11",term:30,maturityDate:"2056-09-11",status:"Inactive",agent:"Aarav Sharma"},
    {id:"POL-008",number:"LIC-Demo-1008",clientId:"CLI-008",clientName:"Rohit Agarwal",type:"Money Back",name:"Wealth Benefit Plan",premium:28000,sumAssured:750000,frequency:"Half-Yearly",startDate:"2026-10-06",term:20,maturityDate:"2046-10-06",status:"Active",agent:"Rahul Mehta"}
  ]);
  mergeDemo("lic_premiums", [
    {id:"PAY-001",policyId:"POL-001",policyNumber:"LIC-Demo-1001",clientName:"Priya Verma",amount:24000,dueDate:"2026-12-01",paymentDate:"2026-11-28",method:"UPI (demo)",reference:"TXN-DEMO-1001",status:"Paid"},
    {id:"PAY-002",policyId:"POL-002",policyNumber:"LIC-Demo-1002",clientName:"Arjun Nair",amount:18000,dueDate:"2026-12-10",paymentDate:"",method:"",reference:"",status:"Pending"},
    {id:"PAY-003",policyId:"POL-003",policyNumber:"LIC-Demo-1003",clientName:"Sana Khan",amount:21000,dueDate:"2026-10-20",paymentDate:"",method:"",reference:"",status:"Overdue"},
    {id:"PAY-004",policyId:"POL-004",policyNumber:"LIC-Demo-1004",clientName:"Vikram Singh",amount:60000,dueDate:"2026-11-20",paymentDate:"2026-11-18",method:"Net Banking (demo)",reference:"TXN-DEMO-1004",status:"Paid"},
    {id:"PAY-005",policyId:"POL-005",policyNumber:"LIC-Demo-1005",clientName:"Diya Iyer",amount:36000,dueDate:"2026-12-18",paymentDate:"",method:"",reference:"",status:"Pending"},
    {id:"PAY-006",policyId:"POL-006",policyNumber:"LIC-Demo-1006",clientName:"Kabir Malhotra",amount:12000,dueDate:"2026-12-02",paymentDate:"2026-12-01",method:"Bank Transfer (demo)",reference:"TXN-DEMO-1006",status:"Paid"},
    {id:"PAY-007",policyId:"POL-007",policyNumber:"LIC-Demo-1007",clientName:"Fatima Sheikh",amount:15000,dueDate:"2026-11-11",paymentDate:"",method:"",reference:"",status:"Overdue"},
    {id:"PAY-008",policyId:"POL-008",policyNumber:"LIC-Demo-1008",clientName:"Rohit Agarwal",amount:14000,dueDate:"2026-12-06",paymentDate:"2026-12-05",method:"UPI (demo)",reference:"TXN-DEMO-1008",status:"Paid"}
  ]);
  if (empty("lic_commissions")) saveData("lic_commissions", [
    {id:"COM-001",policyId:"POL-001",clientName:"Priya Verma",eligiblePremium:24000,percentage:25,amount:6000,type:"First Year",date:"2026-01-10",status:"Paid"},
    {id:"COM-002",policyId:"POL-002",clientName:"Arjun Nair",eligiblePremium:18000,percentage:25,amount:4500,type:"First Year",date:"2026-02-14",status:"Pending"},
    {id:"COM-003",policyId:"POL-003",clientName:"Sana Khan",eligiblePremium:42000,percentage:15,amount:6300,type:"Second Year",date:"2026-11-20",status:"Paid"}
  ]);
  if (empty("lic_renewals")) saveData("lic_renewals", [
    {id:"REN-001",policyId:"POL-001",clientName:"Priya Verma",dueDate:"2026-12-10",premiumAmount:24000,status:"Upcoming",lastReminder:""},
    {id:"REN-002",policyId:"POL-002",clientName:"Arjun Nair",dueDate:"2026-12-04",premiumAmount:18000,status:"Due Soon",lastReminder:"2026-11-28"},
    {id:"REN-003",policyId:"POL-003",clientName:"Sana Khan",dueDate:"2026-10-20",premiumAmount:42000,status:"Overdue",lastReminder:"2026-10-22"}
  ]);
  if (empty("lic_claims")) saveData("lic_claims", [
    {id:"CLM-001",policyId:"POL-002",clientName:"Arjun Nair",type:"Critical Illness",amount:250000,submissionDate:"2026-10-25",description:"Demonstration claim record",status:"Under Review",remarks:"Documents requested"},
    {id:"CLM-002",policyId:"POL-001",clientName:"Priya Verma",type:"Maturity",amount:800000,submissionDate:"2026-08-14",description:"Demonstration maturity claim",status:"Submitted",remarks:"Awaiting verification"}
  ]);
  if (empty("lic_leads")) saveData("lic_leads", [
    {id:"LED-001",name:"Kavya Rao",phone:"9123456780",email:"kavya@example.com",policyType:"Child Plan",budget:50000,source:"Website",followUp:"2026-12-03",status:"Interested",notes:"Interested in education planning"},
    {id:"LED-002",name:"Mohit Jain",phone:"9234567890",email:"mohit@example.com",policyType:"Term Insurance",budget:12000,source:"Referral",followUp:"2026-12-01",status:"Follow-up",notes:"Call regarding 20-year term"},
    {id:"LED-003",name:"Neha Das",phone:"9345678901",email:"neha@example.com",policyType:"Money Back",budget:30000,source:"Campaign",followUp:"2026-12-08",status:"New",notes:"Requested a callback"}
  ]);
  if (!localStorage.getItem("lic_settings")) saveData("lic_settings", getSettings());
}

function currentUser() { return getData("lic_session", null); }
function loginPage() {
  document.body.classList.remove("dark");
  document.getElementById("app").innerHTML = `
    <main class="login-page"><section class="login-card">
      <div class="brand"><div class="brand-mark"><i class="fa-solid fa-shield-halved"></i></div><h1>LIC Agent Portal</h1><p>Independent educational demonstration</p></div>
      <div class="demo-banner"><strong>Demo only:</strong> This portal is not official LIC software and stores sample data in browser LocalStorage.</div>
      <form id="login-form">
        <div class="field"><label for="email">Email address</label><input id="email" type="email" value="admin@demo.local" required></div>
        <div class="field"><label for="password">Password</label><div class="password-wrap"><input id="password" type="password" value="admin123" required><button type="button" id="toggle-password" aria-label="Show password"><i class="fa-regular fa-eye"></i></button></div></div>
        <div class="login-options"><label><input id="remember" type="checkbox" checked> Remember me</label></div>
        <button class="btn btn-primary btn-block" type="submit">Sign in <i class="fa-solid fa-arrow-right"></i></button>
      </form>
      <div class="demo-accounts">
        <button data-user="admin@demo.local" data-pass="admin123">Admin</button>
        <button data-user="agent@demo.local" data-pass="agent123">Agent</button>
        <button data-user="manager@demo.local" data-pass="manager123">Manager</button>
      </div>
    </section></main>`;
  document.getElementById("toggle-password").onclick = () => {
    const input=document.getElementById("password"), icon=document.querySelector("#toggle-password i");
    input.type=input.type==="password"?"text":"password"; icon.className=input.type==="password"?"fa-regular fa-eye":"fa-regular fa-eye-slash";
  };
  document.querySelectorAll(".demo-accounts button").forEach(button => button.onclick=()=>{ document.getElementById("email").value=button.dataset.user; document.getElementById("password").value=button.dataset.pass; });
  document.getElementById("login-form").onsubmit=e=>{
    e.preventDefault();
    const email=document.getElementById("email").value.trim().toLowerCase();
    const password=document.getElementById("password").value;
    const user=getData("lic_users",[]).find(u=>u.email.toLowerCase()==email && u.password==password);
    if(!user){toast("Invalid demo email or password","error");return;}
    const session={id:user.id,name:user.name,email:user.email,role:user.role};
    saveData("lic_session",session);
    toast(`Welcome, ${user.name}`);
    renderApp();
  };
}

const NAV = [
  ["dashboard","Dashboard","fa-chart-pie"],
  ["clients","Client Management","fa-users"],
  ["policies","Policy Management","fa-file-shield"],
  ["premiums","Premium Tracking","fa-indian-rupee-sign"],
  ["commissions","Commission Management","fa-coins"],
  ["renewals","Renewal Management","fa-calendar-check"],
  ["claims","Claims Management","fa-file-circle-check"],
  ["leads","Lead Management","fa-user-plus"],
  ["reports","Performance Reports","fa-chart-line"],
  ["settings","Settings","fa-gear"]
];

function renderApp() {
  const user=currentUser();
  if(!user){loginPage();return;}
  const settings=getSettings();
  document.body.classList.toggle("dark", settings.theme==="dark");
  let nav=NAV;
  if(user.role==="Agent") nav=NAV.filter(([key])=>["dashboard","clients","policies","premiums","commissions","renewals","claims","leads"].includes(key));
  if(user.role==="Manager") nav=NAV.filter(([key])=>["dashboard","policies","premiums","commissions","renewals","claims","leads","reports"].includes(key));
  document.getElementById("app").innerHTML=`
    <div class="shell"><aside class="sidebar" id="sidebar"><div class="sidebar-brand"><i class="fa-solid fa-shield-halved"></i><div><strong>Agent Portal</strong><small>Demo workspace</small></div></div>
      ${nav.map(([key,label,icon])=>`<button class="nav-item" data-page="${key}"><i class="fa-solid ${icon}"></i><span>${label}</span></button>`).join("")}
      <button class="nav-item logout" id="logout"><i class="fa-solid fa-arrow-right-from-bracket"></i><span>Logout</span></button>
    </aside><header class="topbar"><div style="display:flex;align-items:center;gap:10px"><button class="icon-btn menu-toggle" id="menu-toggle"><i class="fa-solid fa-bars"></i></button><strong>LIC Agent Management Portal</strong></div>
      <div class="top-actions"><button class="icon-btn" id="theme-toggle" title="Toggle theme"><i class="fa-solid ${settings.theme==="dark"?"fa-sun":"fa-moon"}"></i></button><div class="user-chip"><div class="avatar">${escapeHtml(user.name.charAt(0))}</div><div><strong>${escapeHtml(user.name)}</strong><br><small>${escapeHtml(user.role)}</small></div></div></div>
    </header><main class="main" id="main-content"></main></div>`;
  document.querySelectorAll(".nav-item[data-page]").forEach(button=>button.onclick=()=>navigate(button.dataset.page));
  document.getElementById("logout").onclick=()=>{localStorage.removeItem("lic_session");toast("Signed out");renderApp();};
  document.getElementById("menu-toggle").onclick=()=>document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("theme-toggle").onclick=()=>{const s=getSettings();s.theme=s.theme==="dark"?"light":"dark";saveData("lic_settings",s);renderApp();navigate(location.hash.slice(1)||"dashboard");};
  navigate(location.hash.slice(1)||"dashboard");
}
function navigate(page) {
  if(!location.hash || location.hash.slice(1)!==page) location.hash=page;
  const moduleNames=["clients","policies","premiums","commissions","renewals","claims","leads"];
  if(moduleNames.includes(page)){crudState={page:1,size:8,search:"",filter:""};}
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.page===page));
  document.getElementById("sidebar")?.classList.remove("open");
  const renderers={dashboard:renderDashboard,clients:()=>renderCrud("clients"),policies:()=>renderCrud("policies"),premiums:()=>renderCrud("premiums"),commissions:()=>renderCrud("commissions"),renewals:()=>renderCrud("renewals"),claims:()=>renderCrud("claims"),leads:()=>renderCrud("leads"),reports:renderReports,settings:renderSettings};
  (renderers[page]||renderDashboard)();
}
window.addEventListener("hashchange",()=>navigate(location.hash.slice(1)||"dashboard"));

function titleCase(key) {
  return key.replace(/([A-Z])/g," $1").replace(/^./,c=>c.toUpperCase());
}
function openModal(title, body, footer=[] ) {
  document.getElementById("modal-root").innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-header"><h2>${escapeHtml(title)}</h2><button class="modal-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div><div class="modal-body">${body}</div><div class="modal-footer">${footer.map((x,i)=>`<button class="btn ${x.cls||"btn-primary"}" data-footer="${i}">${escapeHtml(x.label)}</button>`).join("")}</div></div></div>`;
  document.querySelector(".modal-close").onclick=closeModal;
  document.querySelector(".modal-backdrop").onclick=e=>{if(e.target.classList.contains("modal-backdrop"))closeModal();};
  footer.forEach((x,i)=>document.querySelector(`[data-footer="${i}"]`).onclick=x.action);
}
function closeModal(){document.getElementById("modal-root").innerHTML="";}
function pageHeader(title, subtitle, actionLabel, action) {
  return `<div class="page-title"><div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p></div>${actionLabel?`<button class="btn btn-primary" id="page-action"><i class="fa-solid fa-plus"></i>${escapeHtml(actionLabel)}</button>`:""}</div>`;
}
function badge(status) {
  const value=String(status||"");
  let cls="badge-info";
  if(/active|paid|approved|settled|renewed|converted|interested/i.test(value))cls="badge-success";
  if(/pending|upcoming|due soon|submitted|new|contacted|follow-up/i.test(value))cls="badge-warning";
  if(/overdue|rejected|lapsed|lost|inactive/i.test(value))cls="badge-danger";
  return `<span class="badge ${cls}">${escapeHtml(value)}</span>`;
}

function renderDashboard() {
  const clients=getData("lic_clients"), policies=getData("lic_policies"), premiums=getData("lic_premiums");
  const commissions=getData("lic_commissions"), renewals=getData("lic_renewals"), claims=getData("lic_claims"), leads=getData("lic_leads");
  const paid=premiums.filter(p=>p.status==="Paid").reduce((s,p)=>s+Number(p.amount||0),0);
  const earned=commissions.reduce((s,c)=>s+Number(c.amount||0),0);
  const cards=[
    ["Total Clients",clients.length,"fa-users"],
    ["Active Policies",policies.filter(p=>p.status==="Active").length,"fa-file-shield"],
    ["Premium Collected",formatCurrency(paid),"fa-indian-rupee-sign"],
    ["Pending Payments",premiums.filter(p=>p.status==="Pending"||p.status==="Overdue").length,"fa-clock"],
    ["Commission Earned",formatCurrency(earned),"fa-coins"],
    ["Upcoming Renewals",renewals.filter(r=>r.status==="Upcoming"||r.status==="Due Soon").length,"fa-calendar-check"],
    ["Total Leads",leads.length,"fa-user-plus"],
    ["Pending Claims",claims.filter(c=>!["Approved","Rejected","Settled"].includes(c.status)).length,"fa-file-circle-check"]
  ];
  const recentClients=[...clients].sort((a,b)=>String(b.registrationDate||"").localeCompare(String(a.registrationDate||""))).slice(0,5);
  const recentPayments=[...premiums].sort((a,b)=>String(b.paymentDate||b.dueDate||"").localeCompare(String(a.paymentDate||a.dueDate||""))).slice(0,5);
  const upcomingRenewals=[...renewals].filter(r=>r.status==="Upcoming"||r.status==="Due Soon").sort((a,b)=>String(a.dueDate||"").localeCompare(String(b.dueDate||""))).slice(0,5);
  const paymentAlerts=[...premiums].filter(p=>p.status==="Pending"||p.status==="Overdue").sort((a,b)=>String(a.dueDate||"").localeCompare(String(b.dueDate||""))).slice(0,5);
  document.getElementById("main-content").innerHTML=pageHeader("Dashboard","Independent insurance CRM demonstration","Refresh Dashboard",()=>renderDashboard())+`
    <section class="stats-grid">${cards.map(([label,value,icon])=>`<article class="stat-card"><div><small>${label}</small><strong>${value}</strong></div><div class="stat-icon"><i class="fa-solid ${icon}"></i></div></article>`).join("")}</section>
    <section class="card" style="margin-bottom:16px"><h3>Quick actions</h3><div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-secondary" data-go="clients"><i class="fa-solid fa-user-plus"></i> Add/View Client</button>
      <button class="btn btn-secondary" data-go="policies"><i class="fa-solid fa-file-shield"></i> Manage Policies</button>
      <button class="btn btn-secondary" data-go="premiums"><i class="fa-solid fa-indian-rupee-sign"></i> Record Payment</button>
      <button class="btn btn-secondary" data-go="leads"><i class="fa-solid fa-address-book"></i> Manage Leads</button>
      <button class="btn btn-secondary" data-go="reports"><i class="fa-solid fa-chart-line"></i> Open Reports</button>
    </div></section>
    <section class="grid-2" style="margin-bottom:16px"><div class="card"><h3>Monthly premium collection</h3><div class="chart-wrap"><canvas id="premiumChart"></canvas></div></div><div class="card"><h3>Monthly policy sales</h3><div class="chart-wrap"><canvas id="policyChart"></canvas></div></div></section>
    <section class="grid-2" style="margin-bottom:16px"><div class="card"><h3>Commission analytics</h3><div class="chart-wrap"><canvas id="commissionChart"></canvas></div></div><div class="card"><h3>Policy type distribution</h3><div class="chart-wrap"><canvas id="typeChart"></canvas></div></div></section>
    <section class="grid-2"><div class="card"><h3>Recent client registrations</h3>${simpleTable(["Client","City","Registered"],recentClients.map(c=>[c.name,c.city,formatDateSimple(c.registrationDate)]))}</div><div class="card"><h3>Recent payment activities</h3>${simpleTable(["Policy","Amount","Status"],recentPayments.map(p=>[p.policyNumber,formatCurrency(p.amount),badge(p.status)]))}</div></section>
    <section class="grid-2" style="margin-top:16px"><div class="card"><h3>Upcoming renewals</h3>${simpleTable(["Client","Due Date","Status"],upcomingRenewals.map(r=>[r.clientName,formatDateSimple(r.dueDate),badge(r.status)]))}</div><div class="card"><h3>Pending payment alerts</h3>${simpleTable(["Policy","Due Date","Status"],paymentAlerts.map(p=>[p.policyNumber,formatDateSimple(p.dueDate),badge(p.status)]))}</div></section>
    <div style="color:var(--muted);font-size:12px;text-align:right;margin-top:12px">Last refreshed: ${new Date().toLocaleString("en-IN")}</div>`;
  document.getElementById("page-action").onclick=()=>renderDashboard();
  document.querySelectorAll("[data-go]").forEach(button=>button.onclick=()=>navigate(button.dataset.go));
  drawCharts(clients,policies,premiums,commissions);
}
function simpleTable(headers, rows) {
  if(!rows.length)return `<div class="empty">No records available</div>`;
  return `<div class="table-wrap"><table class="table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function monthLabels(count=6) {
  const labels=[]; const now=new Date();
  for(let i=count-1;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);labels.push(d.toLocaleString("en-IN",{month:"short"}));}
  return labels;
}
function monthKey(value) {
  if(!value)return "";
  const d=new Date(value);return Number.isNaN(d)?`${d.getFullYear()}-${d.getMonth()+1}`:"";
}
function drawCharts(clients,policies,premiums,commissions) {
  if(!window.Chart)return;
  Chart.defaults.font.family="Inter";
  ["premiumChart","policyChart","commissionChart","typeChart"].forEach(id=>{
    const canvas=document.getElementById(id);
    if(canvas){
      const existing=Chart.getChart(canvas);
      if(existing)existing.destroy();
    }
  });
  const labels=monthLabels();
  const now=new Date();
  const months=Array.from({length:6},(_,i)=>new Date(now.getFullYear(),now.getMonth()-5+i,1));
  const paidData=months.map(month=>premiums.filter(p=>{
    const d=new Date(p.paymentDate||p.dueDate);
    return p.status==="Paid"&&!Number.isNaN(d.getTime())&&d.getMonth()==month.getMonth()&&d.getFullYear()==month.getFullYear();
  }).reduce((s,p)=>s+Number(p.amount||0),0));
  const salesData=months.map(month=>policies.filter(p=>{
    const d=new Date(p.startDate);
    return !Number.isNaN(d.getTime())&&d.getMonth()==month.getMonth()&&d.getFullYear()==month.getFullYear();
  }).length);
  const commissionData=months.map(month=>commissions.filter(c=>{
    const d=new Date(c.date);
    return !Number.isNaN(d.getTime())&&d.getMonth()==month.getMonth()&&d.getFullYear()==month.getFullYear();
  }).reduce((s,c)=>s+Number(c.amount||0),0));
  const types={};policies.forEach(p=>types[p.type]=(types[p.type]||0)+1);
  const common={responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}}};
  new Chart(document.getElementById("premiumChart"),{type:"line",data:{labels,datasets:[{data:paidData,borderColor:"#2563eb",backgroundColor:"#2563eb22",fill:true,tension:.35}]},options:common});
  new Chart(document.getElementById("policyChart"),{type:"bar",data:{labels,datasets:[{data:salesData,backgroundColor:"#2563eb",borderRadius:6}]},options:common});
  new Chart(document.getElementById("commissionChart"),{type:"line",data:{labels,datasets:[{data:commissionData,borderColor:"#15803d",backgroundColor:"#15803d22",fill:true,tension:.35}]},options:common});
  new Chart(document.getElementById("typeChart"),{type:"doughnut",data:{labels:Object.keys(types),datasets:[{data:Object.values(types),backgroundColor:["#2563eb","#0ea5e9","#22c55e","#f59e0b","#8b5cf6","#ef4444"]}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom"}}}});
}

const CRUD_CONFIG={
  clients:{key:"lic_clients",title:"Client Management",subtitle:"Manage customer profiles and relationships",prefix:"CLI",action:"Add Client",
    fields:[
      ["id","Client ID","text",true],["name","Full Name","text"],["dob","Date of Birth","date"],["gender","Gender","select",false,"Male,Female,Other"],
      ["phone","Phone Number","tel"],["email","Email Address","email"],["address","Address","textarea"],["city","City","text"],["state","State","text"],["pin","PIN Code","text"],
      ["nominee","Nominee Name","text"],["relationship","Nominee Relationship","text"],["registrationDate","Registration Date","date"],["status","Status","select",false,"Active,Inactive"]
    ],columns:["id","name","phone","email","city","registrationDate","status"],search:["id","name","phone"]},
  policies:{key:"lic_policies",title:"Policy Management",subtitle:"Track policy records and maturities",prefix:"POL",action:"Add Policy",
    fields:[
      ["id","Policy ID","text",true],["number","Policy Number","text"],["clientId","Client","select"],["clientName","Client Name","text",true],
      ["type","Policy Type","select",false,"Endowment,Term Insurance,Money Back,Whole Life,Pension,Child Plan"],["name","Policy Name","text"],["premium","Premium Amount","number"],["sumAssured","Sum Assured","number"],
      ["frequency","Payment Frequency","select",false,"Monthly,Quarterly,Half-Yearly,Annual"],["startDate","Start Date","date"],["term","Policy Term (years)","number"],["maturityDate","Maturity Date","text",true],["status","Policy Status","select",false,"Active,Inactive,Lapsed,Matured"],["agent","Assigned Agent","text"]
    ],columns:["number","clientName","type","premium","sumAssured","frequency","maturityDate","status"],search:["number","clientName","id"]},
  premiums:{key:"lic_premiums",title:"Premium Tracking",subtitle:"Record and monitor premium payments",prefix:"PAY",action:"Record Payment",
    fields:[
      ["id","Premium Record ID","text",true],["policyId","Policy","select"],["policyNumber","Policy Number","text",true],["clientName","Client Name","text",true],["amount","Premium Amount","number"],
      ["dueDate","Due Date","date"],["paymentDate","Payment Date","date"],["method","Payment Method","select",false,"Cash,Cheque,Bank Transfer,UPI (demo),Net Banking (demo),Card (demo)"],["reference","Transaction Reference","text"],["status","Payment Status","select",false,"Paid,Pending,Overdue"]
    ],columns:["policyNumber","clientName","amount","dueDate","paymentDate","method","status"],search:["policyNumber","clientName","reference"]},
  commissions:{key:"lic_commissions",title:"Commission Management",subtitle:"Calculate and track sample commission records",prefix:"COM",action:"Calculate Commission",
    fields:[
      ["id","Commission ID","text",true],["policyId","Policy","select"],["clientName","Client Name","text",true],["eligiblePremium","Eligible Premium","number"],
      ["percentage","Commission Percentage","number"],["amount","Commission Amount","number",true],["type","Commission Type","select",false,"First Year,Second Year,Third to Fifth Year,Renewal"],["date","Commission Date","date"],["status","Commission Status","select",false,"Paid,Pending"]
    ],columns:["policyId","clientName","eligiblePremium","percentage","amount","type","date","status"],search:["policyId","clientName","type"]},
  renewals:{key:"lic_renewals",title:"Renewal Management",subtitle:"Monitor policy renewals and in-app reminders",prefix:"REN",action:"Add Renewal",
    fields:[
      ["id","Renewal ID","text",true],["policyId","Policy","select"],["clientName","Client Name","text",true],["dueDate","Renewal Due Date","date"],["premiumAmount","Premium Amount","number"],["status","Renewal Status","select",false,"Upcoming,Due Soon,Overdue,Renewed"],["lastReminder","Last Reminder Date","date"]
    ],columns:["policyId","clientName","dueDate","premiumAmount","lastReminder","status"],search:["policyId","clientName","status"]},
  claims:{key:"lic_claims",title:"Claims Management",subtitle:"Simulated claim tracking - not a real claim submission service",prefix:"CLM",action:"Register Claim",
    fields:[
      ["id","Claim ID","text",true],["policyId","Policy","select"],["clientName","Client Name","text",true],["type","Claim Type","text"],["amount","Claim Amount","number"],["submissionDate","Submission Date","date"],["description","Description","textarea"],["status","Claim Status","select",false,"Submitted,Under Review,Approved,Rejected,Settled"],["remarks","Remarks","textarea"]
    ],columns:["id","policyId","clientName","type","amount","submissionDate","status"],search:["id","policyId","clientName","status"]},
  leads:{key:"lic_leads",title:"Lead Management",subtitle:"Schedule follow-ups and convert prospects",prefix:"LED",action:"Add Lead",
    fields:[
      ["id","Lead ID","text",true],["name","Full Name","text"],["phone","Phone Number","tel"],["email","Email","email"],["policyType","Interested Policy Type","select",false,"Endowment,Term Insurance,Money Back,Whole Life,Pension,Child Plan"],["budget","Expected Budget","number"],
      ["source","Lead Source","select",false,"Website,Referral,Campaign,Walk-in,Social Media"],["followUp","Follow-up Date","date"],["status","Lead Status","select",false,"New,Contacted,Interested,Follow-up,Converted,Lost"],["notes","Notes","textarea"]
    ],columns:["id","name","phone","policyType","budget","source","followUp","status"],search:["id","name","phone","email"]}
};

let crudState={page:1,size:8,search:"",filter:""};
function moduleMetrics(type,records) {
  const count=records.length;
  const sum=(field,subset=records)=>subset.reduce((total,row)=>total+Number(row[field]||0),0);
  const byStatus=status=>records.filter(row=>row.status===status).length;
  const money=(label,value,icon)=>[label,formatCurrency(value),icon];
  if(type==="clients")return [["Total clients",count,"fa-users"],["Active",byStatus("Active"),"fa-user-check"],["Inactive",byStatus("Inactive"),"fa-user-slash"],["Added this month",records.filter(c=>String(c.registrationDate||"").slice(0,7)===new Date().toISOString().slice(0,7)).length,"fa-calendar-plus"]];
  if(type==="policies")return [["Total policies",count,"fa-file-shield"],["Active",byStatus("Active"),"fa-circle-check"],["Matured",byStatus("Matured"),"fa-award"],["Total sum assured",formatCurrency(sum("sumAssured")),"fa-shield-halved"]];
  if(type==="premiums")return [money("Collected",sum("amount",records.filter(p=>p.status==="Paid")),"fa-circle-check"),["Pending",byStatus("Pending"),"fa-clock"],["Overdue",byStatus("Overdue"),"fa-triangle-exclamation"],money("Outstanding",sum("amount",records.filter(p=>p.status==="Pending"||p.status==="Overdue")),"fa-indian-rupee-sign")];
  if(type==="commissions")return [money("Total commission",sum("amount"),"fa-coins"),money("Paid",sum("amount",records.filter(c=>c.status==="Paid")),"fa-circle-check"),money("Pending",sum("amount",records.filter(c=>c.status==="Pending")),"fa-clock"),["Commission records",count,"fa-list-check"]];
  if(type==="renewals")return [["Total renewals",count,"fa-calendar-check"],["Upcoming / Due soon",records.filter(r=>r.status==="Upcoming"||r.status==="Due Soon").length,"fa-clock"],["Overdue",byStatus("Overdue"),"fa-triangle-exclamation"],["Renewed",byStatus("Renewed"),"fa-circle-check"]];
  if(type==="claims")return [["Total claims",count,"fa-file-circle-check"],["Under review",byStatus("Under Review"),"fa-magnifying-glass"],["Approved",byStatus("Approved"),"fa-circle-check"],["Settled",byStatus("Settled"),"fa-handshake"]];
  return [["Total leads",count,"fa-user-plus"],["New",byStatus("New"),"fa-star"],["Follow-ups",byStatus("Follow-up"),"fa-phone"],["Converted",byStatus("Converted"),"fa-user-check"]];
}
function renderCell(field,value) {
  if(value===undefined||value===null||value==="")return "-";
  if(["premium","amount","eligiblePremium","premiumAmount","sumAssured","budget"].includes(field))return formatCurrency(value);
  if(field==="percentage")return `${escapeHtml(value)}%`;
  if(["status"].includes(field))return badge(value);
  if(["dueDate","paymentDate","maturityDate","date","lastReminder","submissionDate","registrationDate","followUp"].includes(field))return escapeHtml(formatDateSimple(value));
  if(field==="type"&&["Endowment","Term Insurance","Money Back","Whole Life","Pension","Child Plan"].includes(value))return badge(value);
  return escapeHtml(value);
}
function renderCrud(type) {
  const config=CRUD_CONFIG[type];
  const records=getData(config.key,[]);
  let rows=records.filter(r=>{
    const text=Object.entries(r).filter(([k])=>config.search.includes(k)).map(([,v])=>v).join(" ").toLowerCase();
    const matches=!crudState.search||text.includes(crudState.search.toLowerCase());
    const matchesFilter=!crudState.filter||Object.values(r).some(v=>String(v).toLowerCase().includes(crudState.filter.toLowerCase()));
    return matches&&matchesFilter;
  });
  // reset stale state when switching modules
  const maxPage=Math.max(1,Math.ceil(rows.length/crudState.size));
  crudState.page=Math.min(crudState.page,maxPage);
  const start=(crudState.page-1)*crudState.size;
  const pageRows=rows.slice(start,start+crudState.size);
  const statusField=config.fields.find(field=>["status","paymentStatus"].includes(field[0]));
  const filterOptions=statusField?.[4]?.split(",")||[];
  const metrics=moduleMetrics(type,records);
  document.getElementById("main-content").innerHTML=pageHeader(config.title,config.subtitle,config.action,null)+`
    <section class="stats-grid module-stats">${metrics.map(([label,value,icon])=>`<article class="stat-card"><div><small>${escapeHtml(label)}</small><strong>${value}</strong></div><div class="stat-icon"><i class="fa-solid ${icon}"></i></div></article>`).join("")}</section>
    <section class="card"><div class="toolbar"><div class="toolbar-left"><input class="search-input search-box" id="crud-search" placeholder="Search records..." value="${escapeHtml(crudState.search)}">${filterOptions.length?`<select id="crud-status-filter" aria-label="Filter by status"><option value="">All statuses</option>${filterOptions.map(option=>`<option value="${escapeHtml(option)}" ${crudState.filter===option?"selected":""}>${escapeHtml(option)}</option>`).join("")}</select>`:""}</div><button class="btn btn-secondary" id="clear-filter">Clear filter</button></div>
    <div class="table-wrap"><table class="table"><thead><tr>${config.columns.map(c=>`<th>${titleCase(c)}</th>`).join("")}<th>Actions</th></tr></thead><tbody>${pageRows.length?pageRows.map(r=>`<tr>${config.columns.map(c=>`<td>${renderCell(c,r[c])}</td>`).join("")}<td><div class="actions"><button class="icon-action" title="View" data-view="${escapeHtml(r.id)}"><i class="fa-solid fa-eye"></i></button><button class="icon-action" title="Edit" data-edit="${escapeHtml(r.id)}"><i class="fa-solid fa-pencil"></i></button>${type==="clients"||type==="policies"?`<button class="icon-action" title="${type==="clients"?"View customer history":"View policy details"}" data-history="${escapeHtml(r.id)}"><i class="fa-solid fa-clock-rotate-left"></i></button>`:""}${type==="renewals"?`<button class="icon-action" title="Create reminder" data-reminder="${escapeHtml(r.id)}"><i class="fa-solid fa-bell"></i></button>`:""}<button class="icon-action" title="Delete" data-delete="${escapeHtml(r.id)}"><i class="fa-solid fa-trash"></i></button>${type==="leads"?`<button class="icon-action" title="Convert lead" data-convert="${escapeHtml(r.id)}"><i class="fa-solid fa-user-check"></i></button>`:""}</div></td></tr>`).join(""):`<tr><td colspan="${config.columns.length+1}" class="empty">No records found</td></tr>`}</tbody></table></div>
    <div class="table-summary">Showing ${rows.length?start+1:0}–${Math.min(start+crudState.size,rows.length)} of ${rows.length} records</div>
    <div class="pagination">${Array.from({length:maxPage},(_,i)=>`<button class="${i+1===crudState.page?"active":""}" data-page-number="${i+1}">${i+1}</button>`).join("")}</div></section>`;
  document.getElementById("page-action").onclick=()=>openCrudForm(type);
  document.getElementById("crud-search").oninput=e=>{crudState.search=e.target.value;crudState.page=1;renderCrud(type);e.target.focus();};
  document.getElementById("crud-status-filter")?.addEventListener("change",e=>{crudState.filter=e.target.value;crudState.page=1;renderCrud(type);});
  document.getElementById("clear-filter").onclick=()=>{crudState.search="";crudState.filter="";renderCrud(type);};
  document.querySelectorAll(".pagination [data-page-number]").forEach(b=>b.onclick=()=>{crudState.page=Number(b.dataset.pageNumber);renderCrud(type);});
  document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>viewRecord(type,b.dataset.view));
  document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openCrudForm(type,b.dataset.edit));
  document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>confirmDelete("Delete this record?",()=>{saveData(config.key,getData(config.key,[]).filter(r=>r.id!==b.dataset.delete));toast("Record deleted");renderCrud(type);}));
  document.querySelectorAll("[data-convert]").forEach(b=>b.onclick=()=>convertLead(b.dataset.convert));
  document.querySelectorAll("[data-history]").forEach(b=>b.onclick=()=>viewHistory(type,b.dataset.history));
  document.querySelectorAll("[data-reminder]").forEach(b=>b.onclick=()=>createRenewalReminder(b.dataset.reminder));
}

function fieldOptions(field, record) {
  const [name,label,type,readonly,options]=field;
  if(type==="select"){
    let choices=[];
    if(name==="clientId") choices=getData("lic_clients",[]).map(c=>({value:c.id,label:`${c.id} - ${c.name}`}));
    if(name==="policyId") choices=getData("lic_policies",[]).map(p=>({value:p.id,label:`${p.id} - ${p.number}`}));
    if(options) choices=options.split(",").map(v=>({value:v,label:v}));
    return `<div class="field"><label>${escapeHtml(label)}</label><select id="form-${name}" ${readonly?"disabled":""}>${choices.map(x=>`<option value="${escapeHtml(x.value)}" ${record?.[name]==x.value?"selected":""}>${escapeHtml(x.label)}</option>`).join("")}</select></div>`;
  }
  if(type==="textarea") return `<div class="field full"><label>${escapeHtml(label)}</label><textarea id="form-${name}" ${readonly?"readonly":""}>${escapeHtml(record?.[name]||"")}</textarea></div>`;
  return `<div class="field"><label>${escapeHtml(label)}</label><input id="form-${name}" type="${type}" value="${escapeHtml(record?.[name]||"")}" ${readonly?"readonly":""} ${!record&&["id"].includes(name)?'required':(!readonly?"required":"")}></div>`;
}
function openCrudForm(type, id=null) {
  const config=CRUD_CONFIG[type], records=getData(config.key,[]), record=id?records.find(r=>r.id===id):null;
  const defaults={};
  if(!record){defaults.id=uid(config.prefix);if(type==="clients")defaults.registrationDate=new Date().toISOString().slice(0,10);if(type==="claims")defaults.submissionDate=new Date().toISOString().slice(0,10);if(type==="leads")defaults.followUp=new Date().toISOString().slice(0,10);}
  const values={...defaults,...(record||{})};
  const formFields=config.fields.map(field=>fieldOptions(field,values)).join("");
  openModal(record?`Edit ${titleCase(type.slice(0,-1))}`:`Add ${titleCase(type.slice(0,-1))}`,`<form id="crud-form"><div class="form-grid">${formFields}</div></form>`,[
    {label:"Cancel",cls:"btn-secondary",action:closeModal},
    {label:record?"Save Changes":"Create",cls:"btn-primary",action:()=>submitCrud(type,id)}
  ]);
  if(type==="policies"){
    const sync=()=>syncPolicyDerived(values);
    ["startDate","term"].forEach(name=>document.getElementById(`form-${name}`).addEventListener("input",sync));
  }
  if(type==="commissions"){
    const updateCommission=()=>calculateCommissionPreview();
    ["policyId","type","eligiblePremium"].forEach(name=>document.getElementById(`form-${name}`)?.addEventListener("change",updateCommission));
  }
  if(type==="premiums"){
    const policy=document.getElementById("form-policyId");
    if(policy)policy.addEventListener("change",()=>syncPremiumFromPolicy(type));
  }
  if(type==="renewals"){
    const policy=document.getElementById("form-policyId");
    policy?.addEventListener("change",()=>syncRenewalFromPolicy());
  }
  if(type==="claims"){
    const policy=document.getElementById("form-policyId");
    policy?.addEventListener("change",()=>syncClaimFromPolicy());
  }
  if(type==="leads"){
    const form=document.getElementById("crud-form");
  }
  syncEntityFields(type);
  if(type==="policies")syncPolicyDerived(values);
  if(type==="commissions")calculateCommissionPreview();
}
function syncEntityFields(type) {
  const clientSelect=document.getElementById("form-clientId");
  if(clientSelect)clientSelect.addEventListener("change",()=>{const c=getData("lic_clients",[]).find(x=>x.id===clientSelect.value);const name=document.getElementById("form-clientName");if(name&&c)name.value=c.name;});
  const policyIds=["form-policyId"];
  policyIds.forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("change",()=>{
    const p=getData("lic_policies",[]).find(x=>x.id===el.value);
    const name=document.getElementById("form-clientName");if(name&&p)name.value=p.clientName;
  });});
}
function syncPolicyDerived(values) {
  const start=document.getElementById("form-startDate")?.value;
  const term=Number(document.getElementById("form-term")?.value||0);
  if(start&&term){
    const d=new Date(start+"T00:00:00");d.setFullYear(d.getFullYear()+term);
    const maturity=document.getElementById("form-maturityDate");if(maturity)maturity.value=d.toISOString().slice(0,10);
  }
  const client=document.getElementById("form-clientId");
  if(client){
    const c=getData("lic_clients",[]).find(x=>x.id===client.value);const name=document.getElementById("form-clientName");if(c&&name)name.value=c.name;
  }
}
function syncPremiumFromPolicy() {
  const p=getData("lic_policies",[]).find(x=>x.id===document.getElementById("form-policyId").value);
  if(!p)return;
  document.getElementById("form-policyNumber").value=p.number;
  document.getElementById("form-clientName").value=p.clientName;
  document.getElementById("form-amount").value=p.premium;
  const due=document.getElementById("form-dueDate");
  if(due&&!due.value){
    const start=new Date(p.startDate+"T00:00:00");
    const today=new Date();
    let next=new Date(start);
    const months={Monthly:1,Quarterly:3,"Half-Yearly":6,Annual:12}[p.frequency]||12;
    while(next<today)next.setMonth(next.getMonth()+months);
    due.value=next.toISOString().slice(0,10);
  }
}
function syncRenewalFromPolicy() {
  const p=getData("lic_policies",[]).find(x=>x.id===document.getElementById("form-policyId").value);
  if(!p)return;document.getElementById("form-clientName").value=p.clientName;document.getElementById("form-premiumAmount").value=p.premium;
}
function syncClaimFromPolicy() {
  const p=getData("lic_policies",[]).find(x=>x.id===document.getElementById("form-policyId").value);
  if(p)document.getElementById("form-clientName").value=p.clientName;
}
function calculateCommissionPreview() {
  const policyId=document.getElementById("form-policyId")?.value;
  const p=getData("lic_policies",[]).find(x=>x.id===policyId);
  if(p)document.getElementById("form-eligiblePremium").value=p.premium;
  const type=document.getElementById("form-type")?.value||"First Year";
  const rates=getSettings().commissionRates;
  const percentage=type==="First Year"?rates.firstYear:type==="Second Year"?rates.secondYear:type==="Third to Fifth Year"?rates.thirdToFifth:rates.renewal;
  document.getElementById("form-percentage").value=percentage;
  const eligible=Number(document.getElementById("form-eligiblePremium")?.value||0);
  document.getElementById("form-amount").value=(eligible*percentage/100).toFixed(2);
}
function submitCrud(type,id) {
  const config=CRUD_CONFIG[type];
  const form=document.getElementById("crud-form");
  if(!form.checkValidity()){form.reportValidity();return;}
  const record={};
  config.fields.forEach(([name])=>{const el=document.getElementById(`form-${name}`);if(el)record[name]=el.value;});
  record.id=record.id||uid(config.prefix);
  if(type==="policies"){
    const client=getData("lic_clients",[]).find(c=>c.id===record.clientId);
    if(!client){toast("Select an existing client","error");return;}
    record.clientName=client.name;record.premium=Number(record.premium||0);record.sumAssured=Number(record.sumAssured||0);record.term=Number(record.term||0);
  }
  if(type==="clients"){if(!/^[6-9]\d{9}$/.test(record.phone)){toast("Enter a valid 10-digit Indian phone number","error");return;}if(!/^\d{6}$/.test(record.pin)){toast("PIN code must contain 6 digits","error");return;}record.status=record.status||"Active";}
  if(type==="commissions"){
    record.eligiblePremium=Number(record.eligiblePremium||0);record.percentage=Number(record.percentage||0);record.amount=Number(record.amount||0);
    const duplicate=getData(config.key,[]).some(r=>r.id!==id&&r.policyId===record.policyId&&r.type===record.type);
    if(duplicate){toast("Duplicate commission period for this policy","error");return;}
  }
  ["premium","amount","sumAssured","budget","eligiblePremium","premiumAmount"].forEach(k=>{if(record[k]!==undefined)record[k]=Number(record[k]);});
  const records=getData(config.key,[]);
  if(id){const i=records.findIndex(r=>r.id===id);if(i>=0)records[i]={...records[i],...record};}
  else records.push(record);
  saveData(config.key,records);
  closeModal();toast(id?"Record updated":"Record created");renderCrud(type);
}
function viewRecord(type,id) {
  const config=CRUD_CONFIG[type],record=getData(config.key,[]).find(r=>r.id===id);
  if(!record)return;
  const body=`<div class="detail-grid">${Object.entries(record).map(([k,v])=>`<div><small>${escapeHtml(titleCase(k))}</small><strong>${["status"].includes(k)?badge(v):escapeHtml(v??"-")}</strong></div>`).join("")}</div>`;
  openModal(`${titleCase(type.slice(0,-1))} Details`,body,[{label:"Close",cls:"btn-primary",action:closeModal}]);
}
function viewHistory(type,id) {
  if(type==="clients"){
    const client=getData("lic_clients",[]).find(r=>r.id===id);
    if(!client)return;
    const policies=getData("lic_policies",[]).filter(p=>p.clientId===id);
    const premiums=getData("lic_premiums",[]).filter(p=>p.clientName===client.name);
    openModal(`${client.name} - Customer History`,
      `<div class="grid-2"><div><h3>Associated Policies</h3>${policies.length?simpleTable(["Policy","Type","Status"],policies.map(p=>[p.number,p.type,badge(p.status)])):"<div class=\"empty\">No policies found</div>"}</div><div><h3>Premium History</h3>${premiums.length?simpleTable(["Policy","Amount","Status"],premiums.map(p=>[p.policyNumber,formatCurrency(p.amount),badge(p.status)])):"<div class=\"empty\">No payments found</div>"}</div></div>`,
      [{label:"Close",cls:"btn-primary",action:closeModal}]
    );
  }else{
    const policy=getData("lic_policies",[]).find(r=>r.id===id);
    if(!policy)return;
    const premiums=getData("lic_premiums",[]).filter(p=>p.policyId===id);
    const commissions=getData("lic_commissions",[]).filter(c=>c.policyId===id);
    const claims=getData("lic_claims",[]).filter(c=>c.policyId===id);
    openModal(`${policy.number} - Policy Details`,
      `<div class="detail-grid">${Object.entries(policy).map(([k,v])=>`<div><small>${escapeHtml(titleCase(k))}</small><strong>${k==="status"?badge(v):escapeHtml(v??"-")}</strong></div>`).join("")}</div>
      <div class="grid-2" style="margin-top:16px"><div><h3>Premium History</h3>${premiums.length?simpleTable(["Due Date","Amount","Status"],premiums.map(p=>[formatDateSimple(p.dueDate),formatCurrency(p.amount),badge(p.status)])):"<div class=\"empty\">No payments found</div>"}</div><div><h3>Claims & Commissions</h3>${simpleTable(["Type","Amount","Status"],[...commissions.map(c=>["Commission",formatCurrency(c.amount),badge(c.status)]),...claims.map(c=>["Claim",formatCurrency(c.amount),badge(c.status)])])}</div></div>`,
      [{label:"Close",cls:"btn-primary",action:closeModal}]
    );
  }
}
function createRenewalReminder(id) {
  const renewals=getData("lic_renewals",[]);
  const renewal=renewals.find(r=>r.id===id);
  if(!renewal)return;
  renewal.lastReminder=new Date().toISOString().slice(0,10);
  if(renewal.status==="Upcoming")renewal.status="Due Soon";
  saveData("lic_renewals",renewals);
  toast(`In-app reminder created for ${renewal.clientName}`);
  renderCrud("renewals");
}
function convertLead(id) {
  const leads=getData("lic_leads",[]),lead=leads.find(l=>l.id===id);
  if(!lead)return;
  if(lead.status==="Converted"){toast("This lead is already converted","error");return;}
  const clients=getData("lic_clients",[]);
  const exists=clients.find(c=>c.phone===lead.phone||c.email?.toLowerCase()===lead.email?.toLowerCase());
  if(exists){lead.status="Converted";saveData("lic_leads",leads);toast("Lead linked to an existing client");renderCrud("leads");return;}
  confirmDelete("Convert this lead into a registered client?",()=>{
    clients.push({id:uid("CLI"),name:lead.name,dob:"",gender:"",phone:lead.phone,email:lead.email,address:"",city:"",state:"",pin:"",nominee:"",relationship:"",registrationDate:new Date().toISOString().slice(0,10),status:"Active"});
    lead.status="Converted";saveData("lic_clients",clients);saveData("lic_leads",leads);toast("Lead converted to client");
  });
}

function renderReports() {
  const from=new Date(new Date().getFullYear(),0,1).toISOString().slice(0,10);
  const to=new Date().toISOString().slice(0,10);
  document.getElementById("main-content").innerHTML=pageHeader("Performance Reports","Filter, analyze, export and print current LocalStorage records","Print Report",()=>window.print())+
    `<div class="card"><div class="report-filters"><div class="field"><label>From</label><input id="report-from" type="date" value="${from}"></div><div class="field"><label>To</label><input id="report-to" type="date" value="${to}"></div><div class="field"><label>View</label><select id="report-type"><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></div></div>
    <div class="grid-2">
      <div><h3>Policy sales</h3><div class="chart-wrap"><canvas id="reportPolicyChart"></canvas></div></div>
      <div><h3>Premium collection</h3><div class="chart-wrap"><canvas id="reportPremiumChart"></canvas></div></div>
    </div></div>
    <div class="card" style="margin-top:16px"><h3>Export records</h3><div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-secondary" data-export="lic_clients">Export Clients CSV</button><button class="btn btn-secondary" data-export="lic_policies">Export Policies CSV</button>
      <button class="btn btn-secondary" data-export="lic_commissions">Export Commissions CSV</button><button class="btn btn-secondary" data-export="lic_premiums">Export Premiums CSV</button>
    </div></div>`;
  document.getElementById("page-action").onclick=()=>window.print();
  document.querySelectorAll("[data-export]").forEach(b=>b.onclick=()=>exportCSV(b.dataset.export));
  const redraw=()=>drawReportCharts();
  document.getElementById("report-from").onchange=redraw;
  document.getElementById("report-to").onchange=redraw;
  document.getElementById("report-type").onchange=redraw;
  drawReportCharts();
}
function drawReportCharts() {
  if(!window.Chart)return;
  ["reportPolicyChart","reportPremiumChart"].forEach(id=>{
    const canvas=document.getElementById(id);
    if(canvas){
      const existing=Chart.getChart(canvas);
      if(existing)existing.destroy();
    }
  });
  const from=document.getElementById("report-from")?.value;
  const to=document.getElementById("report-to")?.value;
  const reportType=document.getElementById("report-type")?.value||"monthly";
  const start=from?new Date(from+"T00:00:00"):new Date(0);
  const end=to?new Date(to+"T23:59:59"):new Date(8640000000000000);
  const labels=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const policies=getData("lic_policies",[]),premiums=getData("lic_premiums",[]);
  const filteredPolicies=policies.filter(p=>{const d=new Date(p.startDate+"T00:00:00");return d>=start&&d<=end;});
  const filteredPremiums=premiums.filter(p=>{const d=new Date((p.paymentDate||p.dueDate)+"T00:00:00");return p.status==="Paid"&&d>=start&&d<=end;});
  const sales=labels.map((_,i)=>filteredPolicies.filter(p=>new Date(p.startDate+"T00:00:00").getMonth()==i).length);
  const collected=labels.map((_,i)=>filteredPremiums.filter(p=>new Date((p.paymentDate||p.dueDate)+"T00:00:00").getMonth()==i).reduce((s,p)=>s+Number(p.amount||0),0));
  new Chart(document.getElementById("reportPolicyChart"),{type:"bar",data:{labels,datasets:[{data:sales,backgroundColor:"#2563eb",borderRadius:6}]},options:{responsive:true,maintainAspectRatio:false}});
  new Chart(document.getElementById("reportPremiumChart"),{type:"line",data:{labels,datasets:[{data:collected,borderColor:"#15803d",backgroundColor:"#15803d22",fill:true,tension:.35}]},options:{responsive:true,maintainAspectRatio:false}});
}
function exportCSV(key) {
  const rows=getData(key,[]);
  if(!rows.length){toast("No records to export","error");return;}
  const headers=Object.keys(rows[0]);
  const csv=[headers.join(","),...rows.map(row=>headers.map(h=>`"${String(row[h]??"").replace(/"/g,'""')}"`).join(","))].join("\n");
  downloadBlob(csv,"text/csv;charset=utf-8",`${key.replace("lic_","")}.csv`);
  toast("CSV exported");
}
function downloadBlob(content,type,filename) {
  const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
function renderSettings() {
  const s=getSettings();
  document.getElementById("main-content").innerHTML=pageHeader("Settings","Manage profile, demo preferences and local data","",null)+`
    <div class="settings-grid">
      <div class="card"><h3>Agent profile</h3><div class="field"><label>Agent name</label><input id="setting-name" value="${escapeHtml(s.agentName)}"></div><div class="field"><label>Email</label><input id="setting-email" type="email" value="${escapeHtml(s.agentEmail)}"></div><div class="field"><label>Phone</label><input id="setting-phone" value="${escapeHtml(s.agentPhone)}"></div></div>
      <div class="card"><h3>Application preferences</h3><div class="field"><label>Theme</label><select id="setting-theme"><option value="light" ${s.theme==="light"?"selected":""}>Light</option><option value="dark" ${s.theme==="dark"?"selected":""}>Dark</option></select></div><div class="field"><label>Currency</label><select id="setting-currency"><option value="INR" ${s.currency==="INR"?"selected":""}>INR</option></select></div><div class="field"><label>Date format</label><select id="setting-date"><option value="DD/MM/YYYY" ${s.dateFormat==="DD/MM/YYYY"?"selected":""}>DD/MM/YYYY</option><option value="MM/DD/YYYY" ${s.dateFormat==="MM/DD/YYYY"?"selected":""}>MM/DD/YYYY</option><option value="YYYY-MM-DD" ${s.dateFormat==="YYYY-MM-DD"?"selected":""}>YYYY-MM-DD</option></select></div></div>
      <div class="card"><h3>Demonstration commission rates</h3><p style="color:var(--muted);font-size:12px">Configurable example rates, not verified official LIC commission rates.</p><div class="form-grid"><div class="field"><label>First Year (%)</label><input id="rate-first" type="number" value="${s.commissionRates.firstYear}"></div><div class="field"><label>Second Year (%)</label><input id="rate-second" type="number" value="${s.commissionRates.secondYear}"></div><div class="field"><label>Third to Fifth (%)</label><input id="rate-third" type="number" value="${s.commissionRates.thirdToFifth}"></div><div class="field"><label>Renewal (%)</label><input id="rate-renewal" type="number" value="${s.commissionRates.renewal}"></div></div></div>
      <div class="card"><h3>Local data</h3><button class="btn btn-secondary" id="save-settings" style="margin-bottom:8px;width:100%">Save Settings</button><button class="btn btn-secondary" id="export-json" style="margin-bottom:8px;width:100%">Export All Data JSON</button><label class="btn btn-secondary" style="width:100%;margin-bottom:8px"><i class="fa-solid fa-upload"></i> Import JSON<input id="import-json" type="file" accept=".json,application/json" hidden></label><button class="btn btn-danger" id="reset-data" style="width:100%">Reset Demonstration Data</button></div>
    </div>`;
  document.getElementById("save-settings").onclick=()=>{
    const rates={firstYear:Number(document.getElementById("rate-first").value),secondYear:Number(document.getElementById("rate-second").value),thirdToFifth:Number(document.getElementById("rate-third").value),renewal:Number(document.getElementById("rate-renewal").value)};
    if(Object.values(rates).some(v=>v<0||v>100)){toast("Commission rates must be between 0 and 100","error");return;}
    saveData("lic_settings",{agentName:document.getElementById("setting-name").value.trim(),agentEmail:document.getElementById("setting-email").value.trim(),agentPhone:document.getElementById("setting-phone").value.trim(),theme:document.getElementById("setting-theme").value,currency:document.getElementById("setting-currency").value,dateFormat:document.getElementById("setting-date").value,commissionRates:rates});
    toast("Settings saved");renderApp();
  };
  document.getElementById("export-json").onclick=()=>{const data={};KEYS.forEach(k=>data[k]=getData(k,null));downloadBlob(JSON.stringify(data,null,2),"application/json","lic-agent-portal-data.json");toast("Application data exported");};
  document.getElementById("import-json").onchange=e=>{
    const file=e.target.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const data=JSON.parse(reader.result);
        for(const key of KEYS){if(key==="lic_session")continue;if(data[key]!==undefined&&!Array.isArray(data[key])&&key!=="lic_settings"&&key!=="lic_session")throw new Error(`Invalid data type for ${key}`);if(key==="lic_settings"&&(typeof data[key]!=="object"||Array.isArray(data[key])))throw new Error("Invalid settings");}
        KEYS.forEach(k=>{if(k!=="lic_session"&&data[k]!==undefined)saveData(k,data[k]);});toast("Application data imported");renderSettings();
      }catch(error){toast(error.message||"Invalid JSON data","error");}
    };reader.readAsText(file);
  };
  document.getElementById("reset-data").onclick=()=>openModal("Reset demonstration data","All LocalStorage records will be replaced with the original sample dataset.",[
    {label:"Cancel",cls:"btn-secondary",action:closeModal},
    {label:"Reset Everything",cls:"btn-danger",action:()=>{KEYS.forEach(k=>localStorage.removeItem(k));seedDemoData();closeModal();toast("Demonstration data reset");renderApp();}}
  ]);
}

seedDemoData();
renderApp();
