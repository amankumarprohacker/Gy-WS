# Gy WS - Media Files Placement

## Required Media Files

### 1. Logo File
**Location**: `frontend/public/gyws-logo.png`

**Specifications**:
- Size: 512x512 pixels (minimum)
- Format: PNG with transparency
- Usage: Home page logo, favicon

**Current Status**: Placeholder referenced in Home.js

### 2. Intro Video
**Location**: `frontend/public/intro.mp4`

**Specifications**:
- Duration: 1-3 minutes recommended
- Format: MP4 (H.264 encoding)
- Resolution: 1920x1080 (Full HD)
- Size: Maximum 50MB for web

**Content**: 
- Introduction to Gy WS features
- AI capabilities showcase
- Games and tools preview
- Developer message

**Current Status**: Placeholder referenced in Home.js

---

## How to Add Media Files

1. Place `gyws-logo.png` in `frontend/public/` folder
2. Place `intro.mp4` in `frontend/public/` folder
3. Restart the development server

---

## Creating Placeholder Files

If you don't have the actual files yet, you can create simple placeholders:

### Logo Placeholder
```bash
# Use any 512x512 PNG image and rename to gyws-logo.png
copy path/to/your/logo.png frontend/public/gyws-logo.png
```

### Video Placeholder
```bash
# Use any MP4 video and rename to intro.mp4
copy path/to/your/video.mp4 frontend/public/intro.mp4
```

---

## After Adding Media Files

The website will automatically:
- Display the logo on the home page
- Enable the intro video dialog
- Use the logo as favicon (if configured)

---

**Note**: The website will work even without these files, but they will show as broken images/videos until added.