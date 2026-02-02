// Admin Portal Script - Firebase Authentication & Database Management
// Handles login, data fetching, filtering, and CRUD operations

const auth = firebase.auth();
let currentUser = null;
let allRegistrations = [];
let filteredRegistrations = [];
let currentRegistrationId = null;

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const adminDashboard = document.getElementById('adminDashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');
const currentAdminEmail = document.getElementById('currentAdminEmail');
const detailModal = document.getElementById('detailModal');

// Check auth state
auth.onAuthStateChanged(user => {
    if (user) {
        currentUser = user;
        showDashboard();
    } else {
        showLogin();
    }
});

// Login Handler
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    
    try {
        await auth.signInWithEmailAndPassword(email, password);
        loginError.classList.remove('show');
    } catch (error) {
        loginError.textContent = 'Invalid credentials. Please try again.';
        loginError.classList.add('show');
        console.error('Login error:', error);
    }
});

// Logout Handler
logoutBtn.addEventListener('click', async () => {
    try {
        await auth.signOut();
        showLogin();
    } catch (error) {
        console.error('Logout error:', error);
    }
});

// Show/Hide Screens
function showLogin() {
    loginScreen.style.display = 'flex';
    adminDashboard.style.display = 'none';
}

function showDashboard() {
    loginScreen.style.display = 'none';
    adminDashboard.style.display = 'block';
    currentAdminEmail.textContent = currentUser.email;
    loadRegistrations();
}

// Load All Registrations
async function loadRegistrations() {
    try {
        const snapshot = await db.collection('registrations').orderBy('submittedAt', 'desc').get();
        allRegistrations = [];
        
        snapshot.forEach(doc => {
            allRegistrations.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        filteredRegistrations = [...allRegistrations];
        updateStatistics();
        displayRegistrations(filteredRegistrations);
    } catch (error) {
        console.error('Error loading registrations:', error);
        showTableError('Error loading data. Please check your connection.');
    }
}

// Update Statistics
function updateStatistics() {
    const total = allRegistrations.length;
    const pending = allRegistrations.filter(r => r.status === 'pending').length;
    const approved = allRegistrations.filter(r => r.status === 'approved').length;
    
    // Get today's registrations
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = allRegistrations.filter(r => {
        if (r.submittedAt && r.submittedAt.toDate) {
            const submitDate = r.submittedAt.toDate();
            submitDate.setHours(0, 0, 0, 0);
            return submitDate.getTime() === today.getTime();
        }
        return false;
    }).length;
    
    document.getElementById('totalRegistrations').textContent = total;
    document.getElementById('pendingCount').textContent = pending;
    document.getElementById('approvedCount').textContent = approved;
    document.getElementById('todayCount').textContent = todayCount;
}

// Display Registrations in Table
function displayRegistrations(registrations) {
    const tbody = document.getElementById('registrationsTableBody');
    
    if (registrations.length === 0) {
        tbody.innerHTML = '<tr class="loading-row"><td colspan="7">No registrations found.</td></tr>';
        return;
    }
    
    tbody.innerHTML = registrations.map(reg => {
        const date = reg.submittedAt && reg.submittedAt.toDate ? 
            reg.submittedAt.toDate().toLocaleDateString() : 'N/A';
        
        const fullName = `${reg.personalData.retRank} ${reg.personalData.firstName} ${reg.personalData.familyName}`;
        
        return `
            <tr data-id="${reg.id}">
                <td class="photo-cell">
                    ${reg.photoURL ? 
                        `<img src="${reg.photoURL}" alt="Photo">` : 
                        '<div style="width:60px;height:60px;background:#555;display:flex;align-items:center;justify-content:center;border:2px solid #d4af37;border-radius:4px;">👤</div>'}
                </td>
                <td>
                    <strong>${fullName}</strong><br>
                    <small>${reg.personalData.afpsnBrSvc}</small>
                </td>
                <td>
                    ${reg.personalData.cellPhone}<br>
                    <small>${reg.personalData.email}</small>
                </td>
                <td>
                    ${reg.militaryService.lastUnitAssignment}<br>
                    <small>Retired: ${reg.militaryService.retirementDate}</small>
                </td>
                <td>${date}</td>
                <td>
                    <span class="status-badge status-${reg.status || 'pending'}">
                        ${(reg.status || 'pending').toUpperCase()}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-view" onclick="viewDetails('${reg.id}')">VIEW</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// View Registration Details
window.viewDetails = function(id) {
    const registration = allRegistrations.find(r => r.id === id);
    if (!registration) return;
    
    currentRegistrationId = id;
    const p = registration.personalData;
    const m = registration.militaryService;
    const c = registration.certification;
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <div style="display: grid; gap: 30px;">
            <!-- Photos -->
            <div style="display: flex; gap: 20px; justify-content: center;">
                ${registration.photoURL ? 
                    `<div>
                        <p style="margin-bottom: 10px; font-weight: bold; color: #d4af37;">ID Photo</p>
                        <img src="${registration.photoURL}" style="width: 150px; height: 150px; object-fit: cover; border: 3px solid #d4af37; border-radius: 4px;">
                    </div>` : ''}
                ${registration.signatureURL ? 
                    `<div>
                        <p style="margin-bottom: 10px; font-weight: bold; color: #d4af37;">Signature</p>
                        <img src="${registration.signatureURL}" style="width: 300px; height: 100px; border: 2px solid #d4af37; background: white; border-radius: 4px;">
                    </div>` : ''}
            </div>
            
            <!-- Personal Data -->
            <div>
                <h3 style="color: #d4af37; margin-bottom: 15px; font-family: 'Oswald', sans-serif;">PERSONAL DATA</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Full Name:</td>
                        <td style="padding: 8px 0;"><strong>${p.retRank} ${p.firstName} ${p.middleInitial}. ${p.familyName}</strong></td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">AFPSN & Branch:</td>
                        <td style="padding: 8px 0;">${p.afpsnBrSvc}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Date of Birth:</td>
                        <td style="padding: 8px 0;">${p.dateOfBirth}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Status:</td>
                        <td style="padding: 8px 0;">${p.status}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Spouse:</td>
                        <td style="padding: 8px 0;">${p.spouseName || 'N/A'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Home Address:</td>
                        <td style="padding: 8px 0;">${p.homeAddress}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Cell Phone:</td>
                        <td style="padding: 8px 0;">${p.cellPhone}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Email:</td>
                        <td style="padding: 8px 0;">${p.email}</td>
                    </tr>
                </table>
            </div>
            
            <!-- Military Service -->
            <div>
                <h3 style="color: #d4af37; margin-bottom: 15px; font-family: 'Oswald', sans-serif;">MILITARY SERVICE RECORDS</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Date Entered Mil Svc:</td>
                        <td style="padding: 8px 0;">${m.dateEnteredMil}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Location:</td>
                        <td style="padding: 8px 0;">${m.milLocation}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">11RCDU/HDU:</td>
                        <td style="padding: 8px 0;">${m.rcduHdu}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">11RCDG:</td>
                        <td style="padding: 8px 0;">${m.rcdg}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Last Unit Assignment:</td>
                        <td style="padding: 8px 0;">${m.lastUnitAssignment}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Unit Location:</td>
                        <td style="padding: 8px 0;">${m.unitLocation}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: rgba(255,255,255,0.7);">Retirement Date:</td>
                        <td style="padding: 8px 0;">${m.retirementDate}</td>
                    </tr>
                </table>
            </div>
            
            <!-- Certification -->
            <div>
                <h3 style="color: #d4af37; margin-bottom: 15px; font-family: 'Oswald', sans-serif;">CERTIFICATION</h3>
                <p style="margin-bottom: 15px;">Date of Admission: ${c.dateOfAdmission}</p>
                <p style="margin-bottom: 15px;">Signature Date: ${c.signatureDate}</p>
                ${registration.retirementOrderURL ? 
                    `<p><a href="${registration.retirementOrderURL}" target="_blank" style="color: #d4af37;">📄 View Retirement Order</a></p>` : 
                    '<p style="color: rgba(255,255,255,0.5);">No retirement order attached</p>'}
            </div>
            
            <!-- Reference ID -->
            <div style="text-align: center; padding: 15px; background: rgba(0,0,0,0.2); border-radius: 4px;">
                <p style="color: rgba(255,255,255,0.7);">Reference ID</p>
                <p style="font-family: 'Share Tech Mono', monospace; color: #d4af37; font-size: 12px; margin-top: 5px;">${registration.id}</p>
            </div>
        </div>
    `;
    
    detailModal.classList.add('show');
};

// Modal Close
document.getElementById('closeModal').addEventListener('click', () => {
    detailModal.classList.remove('show');
});

detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) {
        detailModal.classList.remove('show');
    }
});

// Approve Registration
document.getElementById('approveBtn').addEventListener('click', async () => {
    if (!currentRegistrationId) return;
    
    if (confirm('Approve this registration?')) {
        try {
            await db.collection('registrations').doc(currentRegistrationId).update({
                status: 'approved',
                approvedBy: currentUser.email,
                approvedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            detailModal.classList.remove('show');
            loadRegistrations();
            alert('Registration approved successfully!');
        } catch (error) {
            console.error('Error approving:', error);
            alert('Error approving registration. Please try again.');
        }
    }
});

// Reject Registration
document.getElementById('rejectBtn').addEventListener('click', async () => {
    if (!currentRegistrationId) return;
    
    if (confirm('Reject this registration?')) {
        try {
            await db.collection('registrations').doc(currentRegistrationId).update({
                status: 'rejected',
                rejectedBy: currentUser.email,
                rejectedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            detailModal.classList.remove('show');
            loadRegistrations();
            alert('Registration rejected.');
        } catch (error) {
            console.error('Error rejecting:', error);
            alert('Error rejecting registration. Please try again.');
        }
    }
});

// Delete Registration
document.getElementById('deleteBtn').addEventListener('click', async () => {
    if (!currentRegistrationId) return;
    
    if (confirm('Are you sure you want to DELETE this registration? This action cannot be undone.')) {
        try {
            await db.collection('registrations').doc(currentRegistrationId).delete();
            detailModal.classList.remove('show');
            loadRegistrations();
            alert('Registration deleted successfully.');
        } catch (error) {
            console.error('Error deleting:', error);
            alert('Error deleting registration. Please try again.');
        }
    }
});

// Search Functionality
document.getElementById('searchBtn').addEventListener('click', () => {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredRegistrations = allRegistrations.filter(reg => {
        const fullName = `${reg.personalData.firstName} ${reg.personalData.familyName}`.toLowerCase();
        const rank = reg.personalData.retRank.toLowerCase();
        const email = reg.personalData.email.toLowerCase();
        
        return fullName.includes(searchTerm) || 
               rank.includes(searchTerm) || 
               email.includes(searchTerm);
    });
    
    displayRegistrations(filteredRegistrations);
});

document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('searchBtn').click();
    }
});

// Status Filter
document.getElementById('statusFilter').addEventListener('change', (e) => {
    const status = e.target.value;
    
    if (status === 'all') {
        filteredRegistrations = [...allRegistrations];
    } else {
        filteredRegistrations = allRegistrations.filter(reg => reg.status === status);
    }
    
    displayRegistrations(filteredRegistrations);
});

// Refresh Button
document.getElementById('refreshBtn').addEventListener('click', () => {
    loadRegistrations();
    document.getElementById('searchInput').value = '';
    document.getElementById('statusFilter').value = 'all';
});

// Export to CSV
document.getElementById('exportBtn').addEventListener('click', () => {
    if (filteredRegistrations.length === 0) {
        alert('No data to export.');
        return;
    }
    
    let csv = 'Name,Rank,AFPSN,Email,Phone,Status,Last Unit,Retirement Date,Submitted Date\n';
    
    filteredRegistrations.forEach(reg => {
        const p = reg.personalData;
        const m = reg.militaryService;
        const date = reg.submittedAt && reg.submittedAt.toDate ? 
            reg.submittedAt.toDate().toLocaleDateString() : 'N/A';
        
        csv += `"${p.firstName} ${p.familyName}","${p.retRank}","${p.afpsnBrSvc}","${p.email}","${p.cellPhone}","${reg.status || 'pending'}","${m.lastUnitAssignment}","${m.retirementDate}","${date}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `11RCDG_Registrations_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
});

// Helper Functions
function showTableError(message) {
    const tbody = document.getElementById('registrationsTableBody');
    tbody.innerHTML = `<tr class="loading-row"><td colspan="7" style="color: #ff6b6b;">${message}</td></tr>`;
}

console.log('Admin portal initialized successfully');
