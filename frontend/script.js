// ===================================
// JuiceTube - Frontend JavaScript
// ===================================

// API Configuration
const API_BASE_URL = 'http://localhost:5000';

// DOM Elements
const urlInput = document.getElementById('urlInput');
const fetchBtn = document.getElementById('fetchBtn');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');
const videoInfo = document.getElementById('videoInfo');
const videoThumbnail = document.getElementById('videoThumbnail');
const videoTitle = document.getElementById('videoTitle');
const videoSection = document.getElementById('videoSection');
const audioSection = document.getElementById('audioSection');
const videoFormatsList = document.getElementById('videoFormatsList');
const audioFormatsList = document.getElementById('audioFormatsList');

// State
let currentVideoUrl = '';

// Event Listeners
fetchBtn.addEventListener('click', handleFetchFormats);
urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleFetchFormats();
    }
});

// Clear error when user types
urlInput.addEventListener('input', () => {
    hideError();
});

/**
 * Handle fetch formats button click
 */
async function handleFetchFormats() {
    const url = urlInput.value.trim();

    // Validate URL
    if (!url) {
        showError('Please enter a YouTube URL');
        return;
    }

    if (!isValidYouTubeUrl(url)) {
        showError('Please enter a valid YouTube URL');
        return;
    }

    currentVideoUrl = url;

    // Show loading state
    showLoading();
    hideError();
    hideVideoInfo();
    hideSections();

    try {
        const response = await fetch(`${API_BASE_URL}/api/formats`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch formats');
        }

        // Display video info and formats
        displayVideoInfo(data);
        displayVideoFormats(data.video_formats);
        displayAudioFormats(data.audio_formats);

    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

/**
 * Display video information
 */
function displayVideoInfo(data) {
    videoThumbnail.src = data.thumbnail;
    videoTitle.textContent = data.title;
    videoInfo.classList.remove('hidden');
}

/**
 * Display video formats
 */
function displayVideoFormats(formats) {
    // Clear previous formats
    videoFormatsList.innerHTML = '';

    if (!formats || formats.length === 0) {
        videoSection.classList.add('hidden');
        return;
    }

    // Create format cards with staggered animation
    formats.forEach((format, index) => {
        const card = createFormatCard(format);
        card.style.animationDelay = `${index * 0.05}s`;
        videoFormatsList.appendChild(card);
    });

    videoSection.classList.remove('hidden');
}

/**
 * Display audio formats
 */
function displayAudioFormats(formats) {
    // Clear previous formats
    audioFormatsList.innerHTML = '';

    if (!formats || formats.length === 0) {
        audioSection.classList.add('hidden');
        return;
    }

    // Create format cards with staggered animation
    formats.forEach((format, index) => {
        const card = createFormatCard(format);
        card.style.animationDelay = `${index * 0.05}s`;
        audioFormatsList.appendChild(card);
    });

    audioSection.classList.remove('hidden');
}

/**
 * Create a format card element
 */
function createFormatCard(format) {
    const card = document.createElement('div');
    card.className = 'format-card';

    // Format info section
    const infoDiv = document.createElement('div');
    infoDiv.className = 'format-info';

    const quality = document.createElement('div');
    quality.className = 'format-quality';
    quality.textContent = format.quality;

    const details = document.createElement('div');
    details.className = 'format-details';

    // Format type badge
    const typeBadge = document.createElement('span');
    typeBadge.className = 'format-badge';
    typeBadge.textContent = format.format_type;
    details.appendChild(typeBadge);

    // Extension badge
    const extBadge = document.createElement('span');
    extBadge.className = 'format-badge';
    extBadge.textContent = format.ext.toUpperCase();
    details.appendChild(extBadge);

    // File size (if available)
    if (format.filesize_mb) {
        const sizeBadge = document.createElement('span');
        sizeBadge.className = 'format-badge';
        sizeBadge.textContent = `${format.filesize_mb} MB`;
        details.appendChild(sizeBadge);
    }

    infoDiv.appendChild(quality);
    infoDiv.appendChild(details);

    // Download button
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'download-btn';
    downloadBtn.textContent = 'Download';
    downloadBtn.onclick = () => handleDownload(format.format_id);

    card.appendChild(infoDiv);
    card.appendChild(downloadBtn);

    return card;
}

/**
 * Handle download button click
 */
async function handleDownload(formatId) {
    try {
        // Show loading state on the button
        const btn = event.target;
        const originalText = btn.textContent;
        btn.textContent = 'Downloading...';
        btn.disabled = true;

        const response = await fetch(`${API_BASE_URL}/api/download`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: currentVideoUrl,
                format_id: formatId,
            }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || 'Download failed');
        }

        // Get the filename from Content-Disposition header
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = 'video.mp4';
        if (contentDisposition) {
            const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
            if (filenameMatch) {
                filename = filenameMatch[1];
            }
        }

        // Download the file
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        // Reset button
        btn.textContent = '✓ Downloaded';
        setTimeout(() => {
            btn.textContent = originalText;
            btn.disabled = false;
        }, 2000);

    } catch (error) {
        showError(error.message);
        event.target.textContent = 'Download';
        event.target.disabled = false;
    }
}

/**
 * Validate YouTube URL
 */
function isValidYouTubeUrl(url) {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    return youtubeRegex.test(url);
}

/**
 * Show loading indicator
 */
function showLoading() {
    loadingIndicator.classList.remove('hidden');
    fetchBtn.disabled = true;
}

/**
 * Hide loading indicator
 */
function hideLoading() {
    loadingIndicator.classList.add('hidden');
    fetchBtn.disabled = false;
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

/**
 * Hide error message
 */
function hideError() {
    errorMessage.classList.add('hidden');
}

/**
 * Hide video info
 */
function hideVideoInfo() {
    videoInfo.classList.add('hidden');
}

/**
 * Hide format sections
 */
function hideSections() {
    videoSection.classList.add('hidden');
    audioSection.classList.add('hidden');
}
