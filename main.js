let announcementImage = null;

document.addEventListener('DOMContentLoaded', function() {
    initializeAnnouncementPage();
});

function initializeAnnouncementPage() {
    const imageInput = document.getElementById('announcementImage');
    const imageSlot = document.getElementById('imageSlot');
    
    // Setup image slot click
    if (imageSlot) {
        imageSlot.addEventListener('click', function() {
            imageInput.click();
        });
    }
    
    // Handle image selection
    if (imageInput) {
        imageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            if (!file.type.startsWith('image/')) {
                showNotification('Please select an image file', 'error');
                return;
            }
            
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                showNotification('Image size should be less than 5MB', 'error');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(e) {
                announcementImage = e.target.result;
                updateAnnouncementImageSlot();
            };
            reader.readAsDataURL(file);
        });
    }
    
    // Setup form submission
    const announcementForm = document.getElementById('announcementForm');
    if (announcementForm) {
        announcementForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitAnnouncement();
        });
    }
    
    // Load existing announcements
    displayAnnouncementsList();
}

function updateAnnouncementImageSlot() {
    const imageSlot = document.getElementById('imageSlot');
    if (!imageSlot) return;
    
    imageSlot.innerHTML = '<div class="placeholder">Click to add image</div>' +
                         '<button class="remove-btn" onclick="removePosterImage()">×</button>';
    
    if (announcementImage) {
        const img = document.createElement('img');
        img.src = announcementImage;
        img.alt = 'Announcement image';
        imageSlot.appendChild(img);
        imageSlot.classList.add('has-image');
    } else {
        imageSlot.classList.remove('has-image');
    }
}

function removePosterImage() {
    event.stopPropagation();
    announcementImage = null;
    document.getElementById('announcementImage').value = '';
    updateAnnouncementImageSlot();
}

function clearAnnouncementForm() {
    document.getElementById('announcementForm').reset();
    removePosterImage();
    showNotification('Form cleared', 'info');
}

function submitAnnouncement() {
    // Get form values
    const formData = {
        id: generateId(),
        title: document.getElementById('announcementTitle').value.trim(),
        description: document.getElementById('announcementDescription').value.trim(),
        type: document.getElementById('announcementType').value,
        image: announcementImage,
        expiryDate: document.getElementById('expiryDate').value || null,
        date: new Date().toLocaleDateString(),
        timestamp: new Date().toISOString()
    };
    
    // Validate form
    const errors = [];
    
    if (!formData.title || formData.title.length < 5) {
        errors.push('Title must be at least 5 characters');
    }
    
    if (!formData.description || formData.description.length < 20) {
        errors.push('Description must be at least 20 characters');
    }
    
    if (!formData.type) {
        errors.push('Please select announcement type');
    }
    
    if (errors.length > 0) {
        errors.forEach(error => showNotification(error, 'error'));
        return;
    }
    
    // Save to localStorage
    const announcements = getData('announcements');
    announcements.unshift(formData);
    saveData('announcements', announcements);
    
    // Show success message
    showNotification('Announcement posted successfully!', 'success');
    
    // Reset form
    clearAnnouncementForm();
    
    // Update displayed announcements
    displayAnnouncementsList();
}

function displayAnnouncementsList() {
    const container = document.getElementById('announcementsList');
    if (!container) return;
    
    const announcements = getData('announcements');
    const now = new Date();
    
    // Filter out expired announcements
    const activeAnnouncements = announcements.filter(ann => {
        if (!ann.expiryDate) return true;
        const expiry = new Date(ann.expiryDate);
        return expiry > now;
    });
    
    if (activeAnnouncements.length === 0) {
        container.innerHTML = '<div class="card"><p>No announcements yet. Be the first to post!</p></div>';
        return;
    }
    
    container.innerHTML = '';
    
    activeAnnouncements.forEach(announcement => {
        const card = document.createElement('div');
        card.className = 'announcement-card';
        
        let imageHTML = '';
        if (announcement.image) {
            imageHTML = `<img src="${announcement.image}" alt="Announcement image" loading="lazy">`;
        }
        
        let typeBadge = '';
        if (announcement.type) {
            typeBadge = `<span class="status" style="background-color: ${getTypeColor(announcement.type)}; color: white;">
                ${announcement.type.toUpperCase()}
            </span>`;
        }
        
        let expiryNotice = '';
        if (announcement.expiryDate) {
            const expiryDate = new Date(announcement.expiryDate);
            const daysLeft = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
            if (daysLeft <= 7) {
                expiryNotice = `<div class="status warning" style="background-color: #ffc107; color: #333;">
                    ⏳ Expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}
                </div>`;
            }
        }
        
        card.innerHTML = `
            ${typeBadge}
            ${expiryNotice}
            <h3>${announcement.title}</h3>
            <p>${announcement.description}</p>
            ${imageHTML}
            <div style="margin-top: 15px; display: flex; justify-content: space-between; align-items: center;">
                <small>Posted: ${announcement.date}</small>
                <button onclick="deleteAnnouncement('${announcement.id}')" 
                        style="padding: 5px 10px; font-size: 12px; background: #dc3545; color: white; border: none; border-radius: 3px; cursor: pointer;">
                    Delete
                </button>
            </div>
        `;
        
        container.appendChild(card);
    });
}

function deleteAnnouncement(id) {
    if (!confirm('Are you sure you want to delete this announcement?')) {
        return;
    }
    
    const announcements = getData('announcements');
    const filtered = announcements.filter(ann => ann.id !== id);
    saveData('announcements', filtered);
    
    showNotification('Announcement deleted', 'success');
    displayAnnouncementsList();
}

// Function to automatically clean expired announcements
function cleanExpiredAnnouncements() {
    const announcements = getData('announcements');
    const now = new Date();
    
    const activeAnnouncements = announcements.filter(ann => {
        if (!ann.expiryDate) return true;
        const expiry = new Date(ann.expiryDate);
        return expiry > now;
    });
    
    if (activeAnnouncements.length < announcements.length) {
        saveData('announcements', activeAnnouncements);
        displayAnnouncementsList();
    }
}

// Run cleanup on page load
cleanExpiredAnnouncements();