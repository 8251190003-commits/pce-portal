const API_BASE = 'https://script.google.com/a/macros/st.uew.edu.gh/s/AKfycbyDG-gRRwBnjU2JYg4daYOGUGjkF-JrWQpTe1HLoi-4F47jfIJXsL6LvwA0Yr3VMRlN/exec';

const studentLoginBtn = document.getElementById('studentLoginBtn');
const studentIndex = document.getElementById('studentIndex');
const loginMsg = document.getElementById('loginMsg');
const studentDashboard = document.getElementById('studentDashboard');
const studentNameSpan = document.getElementById('studentName');

studentLoginBtn.addEventListener('click', async () => {
  const index = studentIndex.value.trim();
  if(!index){ loginMsg.textContent='Enter your Index Number'; return; }
  loginMsg.textContent='Verifying...';
  try {
    const res = await fetch(`${API_BASE}?action=verifyStudent&index=${index}`);
    const data = await res.json();
    if(data.success){
      loginMsg.textContent='';
      studentDashboard.classList.remove('hidden');
      studentNameSpan.textContent = data.name;
      window.studentData = data;
    } else loginMsg.textContent = data.message;
  } catch(err){ loginMsg.textContent='Error connecting to server'; console.error(err); }
});

// Load courses when dropdowns change
['level','semester','program','specialisation'].forEach(id=>{
  document.getElementById(id).addEventListener('change', loadCourses);
});

async function loadCourses(){
  const level = document.getElementById('level').value;
  const semester = document.getElementById('semester').value;
  const program = document.getElementById('program').value;
  const specialisation = document.getElementById('specialisation').value;
  const coursesDiv = document.getElementById('coursesList');
  coursesDiv.innerHTML='';
  if(!level || !semester || !program || !specialisation) return;
  try {
    const res = await fetch(`${API_BASE}?action=getCourses&level=${level}&semester=${semester}&program=${program}&specialisation=${specialisation}`);
    const courses = await res.json();
    if(courses.length===0){ coursesDiv.innerHTML='<p>No courses found</p>'; return; }
    courses.forEach(c=>{
      const div = document.createElement('div');
      div.className='course-item';
      div.innerHTML=`<input type="checkbox" value="${c.code}"> ${c.code} - ${c.title} (${c.credit})`;
      coursesDiv.appendChild(div);
    });
  } catch(err){ coursesDiv.innerHTML='Error loading courses'; console.error(err); }
}

// Submit registration
document.getElementById('submitRegistrationBtn').addEventListener('click', async () => {
  const level = document.getElementById('level').value;
  const semester = document.getElementById('semester').value;
  const program = document.getElementById('program').value;
  const specialisation = document.getElementById('specialisation').value;
  const selectedCourses = Array.from(document.querySelectorAll('#coursesList input:checked')).map(i=>i.value);
  const submitMsg = document.getElementById('submitMsg');

  if(!level || !semester || !program || !specialisation || selectedCourses.length===0){
    submitMsg.textContent='Select all fields and at least one course'; return;
  }

  submitMsg.textContent='Submitting...';
  try {
    const res = await fetch(`${API_BASE}?action=submitRegistration&index=${window.studentData.index}&name=${window.studentData.name}&email=${window.studentData.email}&level=${level}&semester=${semester}&program=${program}&specialisation=${specialisation}&courses=${selectedCourses.join(',')}`);
    const data = await res.json();
    submitMsg.textContent = data.message;
  } catch(err){ submitMsg.textContent='Error submitting registration'; console.error(err); }
});
