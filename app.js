const STORAGE_KEY = "constructionEmployees";
let employees = [];
let statusChart = null;
let departmentChart = null;

const $ = id => document.getElementById(id);

const defaultEmployees = [
  {id:1,code:"EMP-001",name:"أحمد محمد",job:"مهندس موقع",department:"الهندسة",project:"مشروع القاهرة",phone:"01000000001",hireDate:"2024-01-10",salary:15000,attendance:"08:00",leaving:"18:00",status:"حاضر"},
  {id:2,code:"EMP-002",name:"محمد علي",job:"مشرف موقع",department:"التشغيل",project:"مشروع طنطا",phone:"01000000002",hireDate:"2023-08-15",salary:11000,attendance:"08:10",leaving:"18:00",status:"حاضر"},
  {id:3,code:"EMP-003",name:"محمود حسن",job:"مساح",department:"الهندسة",project:"مشروع المنصورة",phone:"01000000003",hireDate:"2024-03-20",salary:9000,attendance:"08:05",leaving:"18:00",status:"غائب"},
  {id:4,code:"EMP-004",name:"عمر خالد",job:"محاسب",department:"المالية",project:"الإدارة",phone:"01000000004",hireDate:"2022-11-05",salary:12000,attendance:"08:00",leaving:"16:00",status:"حاضر"},
  {id:5,code:"EMP-005",name:"يوسف إبراهيم",job:"فني كهرباء",department:"الكهرباء",project:"مشروع القاهرة",phone:"01000000005",hireDate:"2025-02-12",salary:8500,attendance:"08:20",leaving:"18:00",status:"إجازة"}
];

function loadData(){
  const saved = localStorage.getItem(STORAGE_KEY);
  employees = saved ? JSON.parse(saved) : defaultEmployees;
  saveData();
}

function saveData(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
}

function statusBadge(status){
  const cls = status === "حاضر" ? "present" : status === "غائب" ? "absent" : "leave";
  return `<span class="badge ${cls}">${status}</span>`;
}

function updateDashboard(){
  $("totalEmployees").textContent = employees.length;
  $("presentEmployees").textContent = employees.filter(e=>e.status==="حاضر").length;
  $("absentEmployees").textContent = employees.filter(e=>e.status==="غائب").length;
  $("leaveEmployees").textContent = employees.filter(e=>e.status==="إجازة").length;

  $("recentTable").innerHTML = employees.slice(-5).reverse().map(e=>`
    <tr><td>${e.code}</td><td><b>${e.name}</b></td><td>${e.job}</td><td>${e.project}</td><td>${statusBadge(e.status)}</td></tr>
  `).join("");

  renderCharts();
}

function renderEmployees(){
  const search = $("searchInput").value.trim().toLowerCase();
  const status = $("statusFilter").value;
  const project = $("projectFilter").value;

  const filtered = employees.filter(e=>{
    const text = `${e.code} ${e.name} ${e.job} ${e.department} ${e.project}`.toLowerCase();
    return text.includes(search) && (!status || e.status === status) && (!project || e.project === project);
  });

  $("employeeTable").innerHTML = filtered.length ? filtered.map(e=>`
    <tr>
      <td>${e.code}</td>
      <td><b>${e.name}</b></td>
      <td>${e.job}</td>
      <td>${e.department}</td>
      <td>${e.project}</td>
      <td>${e.attendance || "—"}</td>
      <td>${e.leaving || "—"}</td>
      <td>${statusBadge(e.status)}</td>
      <td class="actions">
        <button onclick="editEmployee(${e.id})">✏️</button>
        <button class="delete" onclick="deleteEmployee(${e.id})">🗑️</button>
      </td>
    </tr>
  `).join("") : `<tr><td colspan="9" style="text-align:center;padding:35px">لا توجد نتائج</td></tr>`;

  fillProjectFilter();
}

function fillProjectFilter(){
  const current = $("projectFilter").value;
  const projects = [...new Set(employees.map(e=>e.project))].sort();
  $("projectFilter").innerHTML = `<option value="">كل المشاريع</option>` +
    projects.map(p=>`<option value="${p}">${p}</option>`).join("");
  if(projects.includes(current)) $("projectFilter").value = current;
}

function renderAttendance(){
  $("attendanceTable").innerHTML = employees.map(e=>`
    <tr>
      <td><b>${e.name}</b></td><td>${e.department}</td><td>${e.project}</td>
      <td>${e.attendance || "—"}</td><td>${e.leaving || "—"}</td><td>${statusBadge(e.status)}</td>
    </tr>
  `).join("");
  $("today").textContent = new Date().toLocaleDateString("ar-EG",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
}

function renderProjects(){
  const map = {};
  employees.forEach(e=>map[e.project]=(map[e.project]||0)+1);

  $("projectGrid").innerHTML = Object.entries(map).map(([project,count])=>`
    <article class="project-card">
      <div class="project-icon">🏗️</div>
      <h3>${project}</h3>
      <p>عدد الموظفين في المشروع</p>
      <div class="project-count">${count}</div>
    </article>
  `).join("");
}

function renderCharts(){
  const statuses = ["حاضر","غائب","إجازة"];
  const statusData = statuses.map(s=>employees.filter(e=>e.status===s).length);
  const departments = [...new Set(employees.map(e=>e.department))];
  const departmentData = departments.map(d=>employees.filter(e=>e.department===d).length);

  if(statusChart) statusChart.destroy();
  if(departmentChart) departmentChart.destroy();

  statusChart = new Chart($("statusChart"),{
    type:"doughnut",
    data:{labels:statuses,datasets:[{data:statusData}]},
    options:{responsive:true,plugins:{legend:{position:"bottom",rtl:true}}}
  });

  departmentChart = new Chart($("departmentChart"),{
    type:"bar",
    data:{labels:departments,datasets:[{label:"عدد الموظفين",data:departmentData}]},
    options:{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{stepSize:1}}}}
  });
}

function openModal(employee=null){
  $("employeeModal").classList.add("show");
  $("modalTitle").textContent = employee ? "تعديل بيانات الموظف" : "إضافة موظف";
  $("employeeForm").reset();
  $("employeeId").value = employee?.id || "";

  if(employee){
    $("code").value = employee.code;
    $("name").value = employee.name;
    $("job").value = employee.job;
    $("department").value = employee.department;
    $("project").value = employee.project;
    $("phone").value = employee.phone || "";
    $("hireDate").value = employee.hireDate || "";
    $("salary").value = employee.salary || "";
    $("attendance").value = employee.attendance || "";
    $("leaving").value = employee.leaving || "";
    $("status").value = employee.status;
  }
}

function closeModal(){
  $("employeeModal").classList.remove("show");
}

function showToast(message){
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(()=>toast.classList.remove("show"),2500);
}

function refresh(){
  updateDashboard();
  renderEmployees();
  renderAttendance();
  renderProjects();
}

$("addEmployeeBtn").onclick = ()=>openModal();
$("closeModal").onclick = closeModal;
$("employeeModal").onclick = e=>{if(e.target === $("employeeModal")) closeModal()};

$("employeeForm").onsubmit = e=>{
  e.preventDefault();

  const data = {
    code:$("code").value.trim(),
    name:$("name").value.trim(),
    job:$("job").value.trim(),
    department:$("department").value.trim(),
    project:$("project").value.trim(),
    phone:$("phone").value.trim(),
    hireDate:$("hireDate").value,
    salary:Number($("salary").value || 0),
    attendance:$("attendance").value,
    leaving:$("leaving").value,
    status:$("status").value
  };

  const id = Number($("employeeId").value);

  if(id){
    const index = employees.findIndex(e=>e.id===id);
    if(index !== -1) employees[index] = {...employees[index],...data};
    showToast("تم تعديل بيانات الموظف ✓");
  }else{
    data.id = Date.now();
    employees.push(data);
    showToast("تمت إضافة الموظف ✓");
  }

  saveData();
  refresh();
  closeModal();
};

window.editEmployee = id=>{
  const employee = employees.find(e=>e.id===id);
  if(employee) openModal(employee);
};

window.deleteEmployee = id=>{
  const employee = employees.find(e=>e.id===id);
  if(!employee) return;
  if(confirm(`هل تريد حذف الموظف "${employee.name}"؟`)){
    employees = employees.filter(e=>e.id!==id);
    saveData();
    refresh();
    showToast("تم حذف الموظف");
  }
};

$("searchInput").oninput = renderEmployees;
$("statusFilter").onchange = renderEmployees;
$("projectFilter").onchange = renderEmployees;

document.querySelectorAll(".nav-link").forEach(btn=>{
  btn.onclick = ()=>{
    document.querySelectorAll(".nav-link").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");

    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
    $(btn.dataset.page).classList.add("active");

    const titles = {
      dashboard:"لوحة التحكم",
      employees:"إدارة الموظفين",
      attendance:"الحضور والانصراف",
      projects:"المشاريع"
    };
    $("pageTitle").textContent = titles[btn.dataset.page];
  };
});

$("viewEmployees").onclick = ()=>{
  document.querySelector('[data-page="employees"]').click();
};

$("themeBtn").onclick = ()=>{
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  $("themeBtn").textContent = dark ? "☀️ الوضع النهاري" : "🌙 الوضع الليلي";
  localStorage.setItem("dashboardTheme",dark ? "dark" : "light");
};

loadData();

if(localStorage.getItem("dashboardTheme")==="dark"){
  document.body.classList.add("dark");
  $("themeBtn").textContent = "☀️ الوضع النهاري";
}

refresh();