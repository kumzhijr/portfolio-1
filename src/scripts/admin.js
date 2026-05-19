// ============================================
// ADMIN DASHBOARD JAVASCRIPT
// Handles: Auth, project CRUD, settings management
// ============================================

const API_BASE = '/api';
let projectsData = [];
let siteData = {};
let currentEditId = null;

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initLogin();
  initNav();
  initProjectModal();
  initSettingsForm();
});

// ============================================
// AUTHENTICATION
// ============================================
function checkAuth() {
  const token = localStorage.getItem('adminToken');
  if (token) {
    showDashboard();
    loadData();
  } else {
    showLogin();
  }
}

function showLogin() {
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('admin-dashboard').classList.add('hidden');
}

function showDashboard() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('admin-dashboard').classList.remove('hidden');
}

function initLogin() {
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = document.getElementById('password').value;
    
    try {
      const response = await fetch(`${API_BASE}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        localStorage.setItem('adminToken', data.token);
        loginError.classList.add('hidden');
        showDashboard();
        loadData();
      } else {
        loginError.classList.remove('hidden');
      }
    } catch (error) {
      // For dev mode - accept any non-empty password
      if (password.trim()) {
        localStorage.setItem('adminToken', 'dev-token');
        showDashboard();
        loadLocalData();
      } else {
        loginError.classList.remove('hidden');
      }
    }
  });
  
  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('adminToken');
    showLogin();
  });
}

// ============================================
// DATA LOADING
// ============================================
async function loadData() {
  try {
    const [projectsRes, siteRes] = await Promise.all([
      fetch('/data/projects.json'),
      fetch('/data/site.json')
    ]);
    
    projectsData = await projectsRes.json();
    siteData = await siteRes.json();
    
    renderProjectsTable();
    populateSettingsForm();
  } catch (error) {
    console.error('Error loading data:', error);
    loadLocalData();
  }
}

function loadLocalData() {
  // Fallback for development
  projectsData = [];
  siteData = {};
  renderProjectsTable();
  populateSettingsForm();
}

// ============================================
// NAVIGATION
// ============================================
function initNav() {
  const navBtns = document.querySelectorAll('.admin-nav-btn');
  const views = document.querySelectorAll('.admin-view');
  
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      views.forEach(v => {
        v.classList.toggle('active', v.id === `${view}-view`);
        v.classList.toggle('hidden', v.id !== `${view}-view`);
      });
    });
  });
}

// ============================================
// PROJECTS TABLE
// ============================================
function renderProjectsTable() {
  const tbody = document.getElementById('projects-tbody');
  tbody.innerHTML = '';
  
  projectsData.sort((a, b) => a.sortOrder - b.sortOrder).forEach(project => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(project.title)}</td>
      <td>[${escapeHtml(project.category)}]</td>
      <td>${escapeHtml(project.client || '-')}</td>
      <td>${project.status}</td>
      <td>${project.featured ? '✓' : ''}</td>
      <td>${project.published ? '✓' : ''}</td>
      <td>
        <button class="btn btn--small edit-project" data-id="${project.id}">[EDIT]</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  
  // Add edit handlers
  document.querySelectorAll('.edit-project').forEach(btn => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.id));
  });
}

// ============================================
// PROJECT MODAL
// ============================================
function initProjectModal() {
  const modal = document.getElementById('project-modal');
  const closeBtn = modal.querySelector('.modal-close');
  const cancelBtn = modal.querySelector('.modal-cancel');
  const form = document.getElementById('project-form');
  
  closeBtn.addEventListener('click', closeModal);
  cancelBtn.addEventListener('click', closeModal);
  
  document.getElementById('new-project-btn').addEventListener('click', () => {
    openProjectModal(null);
  });
  
  document.getElementById('delete-project-btn').addEventListener('click', deleteProject);
  
  form.addEventListener('submit', saveProject);
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

function openProjectModal(projectId) {
  const modal = document.getElementById('project-modal');
  const form = document.getElementById('project-form');
  const title = document.getElementById('modal-title');
  
  currentEditId = projectId;
  
  if (projectId) {
    title.textContent = '>> EDIT PROJECT';
    const project = projectsData.find(p => p.id === projectId);
    if (project) {
      fillProjectForm(project);
    }
  } else {
    title.textContent = '>> NEW PROJECT';
    form.reset();
    document.getElementById('sortOrder').value = projectsData.length + 1;
  }
  
  modal.classList.remove('hidden');
}

function closeModal() {
  document.getElementById('project-modal').classList.add('hidden');
  currentEditId = null;
}

function fillProjectForm(project) {
  document.getElementById('projectId').value = project.id;
  document.getElementById('projectTitle').value = project.title;
  document.getElementById('projectCategory').value = project.category;
  document.getElementById('projectClient').value = project.client || '';
  document.getElementById('projectIndustry').value = project.industry || '';
  document.getElementById('projectCountry').value = project.country || '';
  document.getElementById('projectStatus').value = project.status;
  document.getElementById('coverImage').value = project.coverImage || '';
  document.getElementById('caseImages').value = (project.caseImages || []).join(', ');
  document.getElementById('projectBrief').value = project.brief || '';
  document.getElementById('projectSolution').value = project.solution || '';
  document.getElementById('projectResult').value = project.result || '';
  document.getElementById('projectFeatured').checked = project.featured || false;
  document.getElementById('projectPublished').checked = project.published !== false;
  document.getElementById('sortOrder').value = project.sortOrder || 1;
}

function getFormData() {
  const caseImagesStr = document.getElementById('caseImages').value;
  return {
    id: document.getElementById('projectId').value || slugify(document.getElementById('projectTitle').value),
    title: document.getElementById('projectTitle').value,
    category: document.getElementById('projectCategory').value,
    client: document.getElementById('projectClient').value,
    industry: document.getElementById('projectIndustry').value,
    country: document.getElementById('projectCountry').value,
    status: document.getElementById('projectStatus').value,
    coverImage: document.getElementById('coverImage').value,
    caseImages: caseImagesStr ? caseImagesStr.split(',').map(s => s.trim()).filter(Boolean) : [],
    brief: document.getElementById('projectBrief').value,
    solution: document.getElementById('projectSolution').value,
    result: document.getElementById('projectResult').value,
    featured: document.getElementById('projectFeatured').checked,
    published: document.getElementById('projectPublished').checked,
    sortOrder: parseInt(document.getElementById('sortOrder').value) || 1
  };
}

async function saveProject(e) {
  e.preventDefault();
  
  const formData = getFormData();
  const statusEl = document.getElementById('save-status');
  
  statusEl.textContent = 'Saving...';
  statusEl.className = 'save-status';
  
  try {
    const response = await fetch(`${API_BASE}/save`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
      },
      body: JSON.stringify({
        type: 'projects',
        data: currentEditId 
          ? projectsData.map(p => p.id === currentEditId ? formData : p)
          : [...projectsData, formData]
      })
    });
    
    if (response.ok) {
      statusEl.textContent = 'Saved! Rebuilding...';
      statusEl.classList.add('success');
      closeModal();
      
      if (currentEditId) {
        const index = projectsData.findIndex(p => p.id === currentEditId);
        projectsData[index] = formData;
      } else {
        projectsData.push(formData);
      }
      
      renderProjectsTable();
      
      setTimeout(() => {
        statusEl.textContent = '';
      }, 3000);
    } else {
      throw new Error('Save failed');
    }
  } catch (error) {
    // Dev mode fallback
    if (currentEditId) {
      const index = projectsData.findIndex(p => p.id === currentEditId);
      projectsData[index] = formData;
    } else {
      projectsData.push(formData);
    }
    renderProjectsTable();
    statusEl.textContent = 'Saved (dev mode)';
    statusEl.classList.add('success');
    closeModal();
  }
}

async function deleteProject() {
  if (!currentEditId || !confirm('Are you sure you want to delete this project?')) return;
  
  const statusEl = document.getElementById('save-status');
  statusEl.textContent = 'Deleting...';
  
  try {
    const newData = projectsData.filter(p => p.id !== currentEditId);
    
    const response = await fetch(`${API_BASE}/save`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
      },
      body: JSON.stringify({
        type: 'projects',
        data: newData
      })
    });
    
    if (response.ok) {
      projectsData = newData;
      renderProjectsTable();
      closeModal();
      statusEl.textContent = 'Deleted!';
      statusEl.classList.add('success');
    }
  } catch (error) {
    projectsData = projectsData.filter(p => p.id !== currentEditId);
    renderProjectsTable();
    closeModal();
    statusEl.textContent = 'Deleted (dev mode)';
  }
}

// ============================================
// SETTINGS FORM
// ============================================
function initSettingsForm() {
  document.getElementById('settings-form').addEventListener('submit', saveSettings);
}

function populateSettingsForm() {
  if (!siteData) return;
  
  document.getElementById('bio').value = siteData.bio || '';
  document.getElementById('photoUrl').value = siteData.photoUrl || '';
  document.getElementById('location').value = siteData.location || '';
  document.getElementById('established').value = siteData.established || '';
  document.getElementById('projectCount').value = siteData.projectCount || 0;
  document.getElementById('contactEmail').value = siteData.contactEmail || '';
  document.getElementById('instagram').value = siteData.instagram || '';
  document.getElementById('resumePdf').value = siteData.resumePdf || '';
  document.getElementById('portfolioPdf').value = siteData.portfolioPdf || '';
  document.getElementById('skills').value = (siteData.skills || []).join(', ');
  document.getElementById('software').value = (siteData.software || []).join(', ');
}

async function saveSettings(e) {
  e.preventDefault();
  
  const statusEl = document.getElementById('save-status');
  statusEl.textContent = 'Saving...';
  statusEl.className = 'save-status';
  
  const formData = {
    bio: document.getElementById('bio').value,
    photoUrl: document.getElementById('photoUrl').value,
    location: document.getElementById('location').value,
    established: document.getElementById('established').value,
    projectCount: parseInt(document.getElementById('projectCount').value) || 0,
    contactEmail: document.getElementById('contactEmail').value,
    instagram: document.getElementById('instagram').value,
    resumePdf: document.getElementById('resumePdf').value,
    portfolioPdf: document.getElementById('portfolioPdf').value,
    skills: document.getElementById('skills').value.split(',').map(s => s.trim()).filter(Boolean),
    software: document.getElementById('software').value.split(',').map(s => s.trim()).filter(Boolean),
    navLinks: siteData.navLinks || []
  };
  
  try {
    const response = await fetch(`${API_BASE}/save`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
      },
      body: JSON.stringify({
        type: 'site',
        data: formData
      })
    });
    
    if (response.ok) {
      statusEl.textContent = 'Saved! Rebuilding...';
      statusEl.classList.add('success');
      siteData = formData;
      
      setTimeout(() => {
        statusEl.textContent = '';
      }, 3000);
    }
  } catch (error) {
    siteData = formData;
    statusEl.textContent = 'Saved (dev mode)';
    statusEl.classList.add('success');
  }
}

// ============================================
// UTILITIES
// ============================================
function slugify(text) {
  return text.toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
