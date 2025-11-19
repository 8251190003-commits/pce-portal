const API_BASE = 'https://script.google.com/a/macros/st.uew.edu.gh/s/AKfycbyDG-gRRwBnjU2JYg4daYOGUGjkF-JrWQpTe1HLoi-4F47jfIJXsL6LvwA0Yr3VMRlN/exec';

const loginBtn = document.getElementById('adminLoginBtn');
const emailInput = document.getElementById('adminEmail');
const passInput = document.getElementById('adminPassword');
const loginMsg = document.getElementById('loginMsg');
const dashboard = document.getElementById('adminDashboard');
const adminNameSpan = document.getElementById('adminName');
const totalStudentsSpan = document.getElementById('totalStudents');
const totalCoursesSpan = document.getElementById('totalCourses');

loginBtn.addEventListener('click', async () => {
  const email = emailInput.value.trim();
  const password = passInput.value.trim();
  if(!email || !password){ loginMsg.textContent='Enter email & password'; return; }
  loginMsg.textContent='Verifying...';
  try {
    const res = await fetch(`${API_BASE}?action=adminLogin&email=${email}&password=${password}`);
    const data = await res.json();
    if(data.success){
      loginMsg.textContent='';
      dashboard.classList.remove('hidden');
      adminNameSpan.textContent = data.name;
      loadStats();
    } else loginMsg.textContent = data.message;
  } catch(err){ loginMsg.textContent='Error connecting to server'; console.error(err); }
});

async function loadStats(){
  try {
    const res = await fetch(`${API_BASE}?action=getStats`);
    const data = await res.json();
    totalStudentsSpan.textContent = data.totalStudents;
    totalCoursesSpan.textContent = data.totalCourses;
  } catch(err){ console.error(err); }
}

// View registrations
document.getElementById('viewRegistrationsBtn').addEventListener('click', async ()=>{
  const listDiv = document.getElementById('registrationsList');
  listDiv.innerHTML='Loading...';
  try {
    const res = await fetch(`${API_BASE}?action=getAllRegistrations`);
    const data = await res.json();
    if(!data.rows || data.rows.length===0){ listDiv.innerHTML='No registrations yet'; return; }
    let html = '<h4>All Registrations</h4>';
    data.rows.forEach(r=>{
      html+=`<div class="registration-row">${r.join(' | ')}</div>`;
    });
    listDiv.innerHTML = html;
  } catch(err){ listDiv.innerHTML='Error loading registrations'; console.error(err); }
});

// Show add course form
document.getElementById('addCourseBtn').addEventListener('click', ()=>{
  document.getElementById('addCourseForm').classList.toggle('hidden');
});

// Submit new course
document.getElementById('submitCourseBtn').addEventListener('click', async ()=>{
  const code = document.getElementById('courseCode').value.trim();
  const title = document.getElementById('courseTitle').value.trim();
  const level = document.getElementById('courseLevel').value.trim();
  const semester = document.getElementById('courseSemester').value.trim();
  const program = document.getElementById('courseProgram').value.trim();
  const specialisation = document.getElementById('courseSpecialisation').value.trim();
  const credit = document.getElementById('courseCredit').value.trim();
  const msg = document.getElementById('courseMsg');

  if(!code || !title){ msg.textContent='Code & Title required'; return; }
  msg.textContent='Adding...';
  try {
    const res = await fetch(`${API_BASE}?action=addCourse&code=${code}&title=${title}&level=${level}&semester=${semester}&program=${program}&specialisation=${specialisation}&credit=${credit}`);
    const data = await res.json();
    msg.textContent = data.success ? 'Course added successfully' : data.message;
    if(data.success) loadStats();
  } catch(err){ msg.textContent='Error adding course'; console.error(err); }
});

// Export CSV
document.getElementById('exportCSVBtn').addEventListener('click', async ()=>{
  try {
    const res = await fetch(`${API_BASE}?action=exportRegistrationsCSV`);
    const data = await res.json();
    const blob = new Blob([data.csv], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'registrations.csv';
    a.click();
    URL.revokeObjectURL(url);
  } catch(err){ console.error(err); }
});
