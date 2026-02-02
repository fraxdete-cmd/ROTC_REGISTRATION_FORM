// 11RCDG Registration System - Main Script
// Handles form submission, validation, and Firebase integration

// Signature Pad Setup
const canvas = document.getElementById('signatureCanvas');
const ctx = canvas.getContext('2d');
let isDrawing = false;
let hasSignature = false;

// Set canvas background
ctx.fillStyle = 'white';
ctx.fillRect(0, 0, canvas.width, canvas.height);

// Drawing functions
function startDrawing(e) {
    isDrawing = true;
    hasSignature = true;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
}

function draw(e) {
    if (!isDrawing) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;
    
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
    ctx.lineTo(x, y);
    ctx.stroke();
}

function stopDrawing() {
    isDrawing = false;
}

// Canvas event listeners
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

// Touch events for mobile
canvas.addEventListener('touchstart', startDrawing);
canvas.addEventListener('touchmove', draw);
canvas.addEventListener('touchend', stopDrawing);

// Clear signature button
document.getElementById('clearSignature').addEventListener('click', function() {
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    hasSignature = false;
});

// Photo Upload Handler
const photoUpload = document.getElementById('photoUpload');
const photoPreview = document.getElementById('photoPreview');
const photoLabel = document.querySelector('.photo-label');

photoUpload.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            photoPreview.src = event.target.result;
            photoPreview.style.display = 'block';
            photoLabel.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }
});

// Form Submission Handler
const form = document.getElementById('registrationForm');
const submitBtn = document.getElementById('submitBtn');
const submitMessage = document.getElementById('submitMessage');

form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Validate signature
    if (!hasSignature) {
        showMessage('Please provide your signature before submitting.', 'error');
        return;
    }
    
    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'SUBMITTING...';
    
    try {
        // Collect form data
        const formData = new FormData(form);
        const data = {
            personalData: {
                retRank: formData.get('retRank'),
                familyName: formData.get('familyName'),
                firstName: formData.get('firstName'),
                middleInitial: formData.get('middleInitial'),
                afpsnBrSvc: formData.get('afpsnBrSvc'),
                dateOfBirth: formData.get('dateOfBirth'),
                status: formData.get('status'),
                spouseName: formData.get('spouseName') || 'N/A',
                homeAddress: formData.get('homeAddress'),
                cellPhone: formData.get('cellPhone'),
                email: formData.get('email')
            },
            militaryService: {
                dateEnteredMil: formData.get('dateEnteredMil'),
                milLocation: formData.get('milLocation'),
                rcduHdu: formData.get('rcduHdu'),
                rcdg: formData.get('rcdg'),
                lastUnitAssignment: formData.get('lastUnitAssignment'),
                unitLocation: formData.get('unitLocation'),
                retirementDate: formData.get('retirementDate')
            },
            certification: {
                dateOfAdmission: formData.get('dateOfAdmission'),
                signatureDate: formData.get('signatureDate')
            },
            submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'pending'
        };
        
        // Upload photo if provided
        if (photoUpload.files[0]) {
            const photoFile = photoUpload.files[0];
            const photoRef = storage.ref(`photos/${Date.now()}_${photoFile.name}`);
            const photoSnapshot = await photoRef.put(photoFile);
            data.photoURL = await photoSnapshot.ref.getDownloadURL();
        }
        
        // Upload signature
        const signatureBlob = await new Promise(resolve => canvas.toBlob(resolve));
        const signatureRef = storage.ref(`signatures/${Date.now()}_signature.png`);
        const signatureSnapshot = await signatureRef.put(signatureBlob);
        data.signatureURL = await signatureSnapshot.ref.getDownloadURL();
        
        // Upload retirement order if provided
        const retirementOrder = document.getElementById('retirementOrder').files[0];
        if (retirementOrder) {
            const docRef = storage.ref(`documents/${Date.now()}_${retirementOrder.name}`);
            const docSnapshot = await docRef.put(retirementOrder);
            data.retirementOrderURL = await docSnapshot.ref.getDownloadURL();
        }
        
        // Save to Firestore
        const docRef = await db.collection('registrations').add(data);
        
        // Show success message
        showMessage(`Registration submitted successfully! Reference ID: ${docRef.id}`, 'success');
        
        // Reset form after delay
        setTimeout(() => {
            form.reset();
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            hasSignature = false;
            photoPreview.style.display = 'none';
            photoLabel.style.display = 'flex';
            submitMessage.style.display = 'none';
        }, 5000);
        
    } catch (error) {
        console.error('Submission error:', error);
        showMessage('Error submitting form. Please check your internet connection and try again. Error: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = 'SUBMIT REGISTRATION';
    }
});

// Helper function to show messages
function showMessage(message, type) {
    submitMessage.textContent = message;
    submitMessage.className = `submit-message ${type}`;
    submitMessage.style.display = 'block';
    
    // Auto-hide error messages after 10 seconds
    if (type === 'error') {
        setTimeout(() => {
            submitMessage.style.display = 'none';
        }, 10000);
    }
}

// Form validation
form.querySelectorAll('input[required]').forEach(input => {
    input.addEventListener('invalid', function(e) {
        e.preventDefault();
        this.style.borderColor = '#8b0000';
        showMessage('Please fill in all required fields.', 'error');
    });
    
    input.addEventListener('input', function() {
        this.style.borderColor = '';
    });
});

console.log('11RCDG Registration System loaded successfully');
