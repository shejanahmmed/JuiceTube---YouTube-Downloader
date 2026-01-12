# 🎬 JuiceTube

<div align="center">

**Download Your Favorite Videos, Effortlessly**

A sleek YouTube video downloader with a Nothing Phone-inspired minimal dark UI

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://www.python.org/downloads/)
[![Flask](https://img.shields.io/badge/Flask-3.0.0-green.svg)](https://flask.palletsprojects.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-JuiceTube-black.svg)](https://github.com/shejanahmmed/JuiceTube---YouTube-Downloader)

[Features](#-features) • [Installation](#-installation) • [Usage](#-usage) • [API](#-api-endpoints) • [Screenshots](#-screenshots)

</div>

---

## ✨ Features

### 🎨 Design
- **Nothing Phone-Inspired UI** - Pure black background with minimal aesthetics
- **Tube Light Animation** - Cool flickering logo animation
- **Smooth Micro-Animations** - Subtle hover effects and transitions
- **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile

### 🎥 Functionality
- **Separated Sections** - Video and audio downloads organized separately
- **Multiple Formats** - Download in various resolutions (4K, 1080p, 720p, 480p, etc.)
- **Audio Extraction** - Download audio-only in M4A, WEBM formats with bitrate info
- **Format Details** - View file size, codec, and format type before downloading
- **Real-time Feedback** - Loading states and download confirmation
- **Error Handling** - Comprehensive error messages for invalid/blocked videos

### 🔒 Privacy
- **No Server Storage** - Videos stream directly to your browser
- **Client-Side Processing** - Minimal data sent to backend
- **Secure Downloads** - Direct streaming without file retention

---

## 🛠️ Tech Stack

**Frontend**
- HTML5
- CSS3 (Vanilla, Nothing Phone-inspired)
- JavaScript (Vanilla ES6+)

**Backend**
- Python 3.8+
- Flask 3.0.0
- yt-dlp (latest)
- flask-cors 4.0.0

---

## 📦 Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/shejanahmmed/JuiceTube---YouTube-Downloader.git
   cd JuiceTube---YouTube-Downloader
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Start the backend server**
   ```bash
   python app.py
   ```

4. **Open the frontend**
   - Navigate to `frontend/index.html` in your browser
   - Or use a local server: `python -m http.server 8000` (in frontend directory)

---

## � Usage

1. **Enter YouTube URL** - Paste any valid YouTube video URL
2. **Fetch Formats** - Click "Fetch Formats" to retrieve available options
3. **Choose Format** - Browse video and audio sections
4. **Download** - Click download on your preferred format
5. **Enjoy** - File downloads automatically to your device

### Video Downloads Section
- 4K, 1440p, 1080p, 720p, 480p, 360p, 240p, 144p
- Video + Audio combined formats
- Video-only formats

### Audio Downloads Section
- High-quality audio (128kbps+)
- Multiple formats (M4A, WEBM)
- Bitrate information displayed

---

## 🔧 API Endpoints

### `POST /api/formats`
Fetch available formats for a YouTube video

**Request:**
```json
{
  "url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

**Response:**
```json
{
  "title": "Video Title",
  "duration": 180,
  "thumbnail": "https://...",
  "video_formats": [...],
  "audio_formats": [...]
}
```

### `POST /api/download`
Download a specific format

**Request:**
```json
{
  "url": "https://www.youtube.com/watch?v=VIDEO_ID",
  "format_id": "22"
}
```

**Response:** File stream

### `GET /health`
Check backend server status

---

## 📸 Screenshots

### Main Interface
Clean, minimal design with Nothing Phone aesthetics

### Video Downloads
Organized video formats with quality and file size

### Audio Downloads
Separate section for audio-only downloads with bitrate info

---

## 📁 Project Structure

```
juicetube/
├── backend/
│   ├── app.py              # Flask REST API
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html          # Main HTML structure
│   ├── style.css           # Nothing Phone-inspired styles
│   └── script.js           # Frontend logic
└── README.md               # This file
```

---

## 🎨 Design Philosophy

JuiceTube follows the Nothing Phone design language:

- **Pure Black Background** - `#0a0a0a` for true minimal aesthetic
- **Thin Borders** - 1px borders with subtle gray tones (`#333`)
- **Soft Typography** - Gray (`#e0e0e0`) and white (`#ffffff`) text
- **Minimal Shadows** - Clean, flat design with subtle depth
- **Smooth Animations** - Tube light flickering, hover effects
- **Icon-Driven** - Minimal text, maximum clarity

---

## 🐛 Troubleshooting

### Backend Issues
- **Won't start**: Check Python version (`python --version`)
- **Port conflict**: Ensure port 5000 is available
- **Dependencies**: Run `pip install -r requirements.txt`

### Frontend Issues
- **CORS errors**: Ensure backend is running on `http://localhost:5000`
- **API connection**: Check `API_BASE_URL` in `script.js`

### Download Issues
- **No formats**: Video might be private or region-blocked
- **Download fails**: Check internet connection, try different format
- **Update yt-dlp**: `pip install --upgrade yt-dlp`

---

## 💡 Tips

- **Best Quality**: Choose "Video + Audio" formats for complete downloads
- **Smaller Files**: Select lower resolutions (480p, 360p)
- **Audio Only**: Perfect for music, podcasts, or audio content
- **Check File Size**: Review size before downloading to manage storage

---

## 🔄 Updates

Keep yt-dlp updated for best compatibility:

```bash
pip install --upgrade yt-dlp
```

---

## ⚠️ Disclaimer

This application is for **educational purposes only**.

- Respect YouTube's Terms of Service
- Respect copyright laws and content creators' rights
- Only download content you have permission to use
- Do not use for commercial purposes
- Do not redistribute downloaded content without permission

---

## 🙏 Credits

- **[yt-dlp](https://github.com/yt-dlp/yt-dlp)** - Powerful YouTube download engine
- **[Flask](https://flask.palletsprojects.com/)** - Lightweight Python web framework
- **[Nothing Phone](https://nothing.tech/)** - Design inspiration

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

<div align="center">

**© 2026 JuiceTube. All rights reserved.**

Made with ❤️ and minimal design principles

[⬆ Back to Top](#-juicetube)

</div>
