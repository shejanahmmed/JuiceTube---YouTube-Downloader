from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import yt_dlp
import os
import tempfile
import re

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend requests

def is_valid_youtube_url(url):
    """Validate if the URL is a valid YouTube URL"""
    youtube_regex = r'(https?://)?(www\.)?(youtube\.com|youtu\.be)/.+'
    return re.match(youtube_regex, url) is not None

@app.route('/api/formats', methods=['POST'])
def get_formats():
    """
    Endpoint to fetch available formats for a YouTube video
    Request body: {"url": "youtube_url"}
    Returns: JSON with available formats
    """
    try:
        data = request.get_json()
        url = data.get('url', '').strip()
        
        # Validate URL
        if not url:
            return jsonify({'error': 'URL is required'}), 400
        
        if not is_valid_youtube_url(url):
            return jsonify({'error': 'Invalid YouTube URL'}), 400
        
        # Configure yt-dlp options
        ydl_opts = {
            'quiet': True,
            'no_warnings': True,
            'extract_flat': False,
        }
        
        # Extract video information
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            
            if not info:
                return jsonify({'error': 'Could not retrieve video information'}), 404
            
            # Process formats
            video_formats = []
            audio_formats = []
            seen_video_formats = set()
            seen_audio_formats = set()
            
            for fmt in info.get('formats', []):
                format_id = fmt.get('format_id')
                ext = fmt.get('ext', 'unknown')
                
                # Get resolution or quality
                resolution = fmt.get('resolution', 'audio only')
                if resolution == 'audio only':
                    quality = 'Audio Only'
                else:
                    height = fmt.get('height')
                    quality = f"{height}p" if height else resolution
                
                # Get file size
                filesize = fmt.get('filesize') or fmt.get('filesize_approx')
                filesize_mb = round(filesize / (1024 * 1024), 2) if filesize else None
                
                # Determine format type
                has_video = fmt.get('vcodec') != 'none'
                has_audio = fmt.get('acodec') != 'none'
                
                # Get audio bitrate for audio formats
                abr = fmt.get('abr', 0)
                
                format_data = {
                    'format_id': format_id,
                    'quality': quality,
                    'ext': ext,
                    'filesize_mb': filesize_mb,
                    'has_video': has_video,
                    'has_audio': has_audio,
                    'abr': abr
                }
                
                # Separate into video and audio categories
                if has_video and has_audio:
                    # Video + Audio combined formats
                    format_key = f"{quality}_{ext}"
                    if format_key not in seen_video_formats:
                        seen_video_formats.add(format_key)
                        format_data['format_type'] = 'Video + Audio'
                        video_formats.append(format_data)
                        
                elif has_video and not has_audio:
                    # Video only formats
                    format_key = f"{quality}_{ext}"
                    if format_key not in seen_video_formats:
                        seen_video_formats.add(format_key)
                        format_data['format_type'] = 'Video Only'
                        video_formats.append(format_data)
                        
                elif has_audio and not has_video:
                    # Audio only formats
                    audio_quality = f"{int(abr)}kbps" if abr else "Audio"
                    format_key = f"{audio_quality}_{ext}"
                    if format_key not in seen_audio_formats:
                        seen_audio_formats.add(format_key)
                        format_data['format_type'] = 'Audio Only'
                        format_data['quality'] = audio_quality
                        audio_formats.append(format_data)
            
            # Sort video formats by quality (highest first)
            video_formats.sort(key=lambda x: (
                0 if x['format_type'] == 'Video + Audio' else 1,
                -int(x['quality'].replace('p', '')) if x['quality'] != 'Audio Only' else 999
            ))
            
            # Sort audio formats by bitrate (highest first)
            audio_formats.sort(key=lambda x: -x.get('abr', 0))
            
            return jsonify({
                'title': info.get('title', 'Unknown'),
                'duration': info.get('duration', 0),
                'thumbnail': info.get('thumbnail', ''),
                'video_formats': video_formats,
                'audio_formats': audio_formats
            })
    
    except yt_dlp.utils.DownloadError as e:
        error_msg = str(e)
        if 'Private video' in error_msg:
            return jsonify({'error': 'This video is private'}), 403
        elif 'Video unavailable' in error_msg:
            return jsonify({'error': 'Video is unavailable'}), 404
        elif 'not available in your country' in error_msg:
            return jsonify({'error': 'Video is region-blocked'}), 403
        else:
            return jsonify({'error': 'Could not download video information'}), 500
    
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500

@app.route('/api/download', methods=['POST'])
def download_video():
    """
    Endpoint to download a specific format
    Request body: {"url": "youtube_url", "format_id": "format_id"}
    Returns: File stream for download
    """
    try:
        data = request.get_json()
        url = data.get('url', '').strip()
        format_id = data.get('format_id', '').strip()
        
        # Validate inputs
        if not url or not format_id:
            return jsonify({'error': 'URL and format_id are required'}), 400
        
        if not is_valid_youtube_url(url):
            return jsonify({'error': 'Invalid YouTube URL'}), 400
        
        # Create temporary directory for download
        temp_dir = tempfile.mkdtemp()
        
        # Configure yt-dlp for download
        ydl_opts = {
            'format': format_id,
            'outtmpl': os.path.join(temp_dir, '%(title)s.%(ext)s'),
            'quiet': True,
            'no_warnings': True,
        }
        
        # Download the video
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info)
            
            if not os.path.exists(filename):
                return jsonify({'error': 'Download failed'}), 500
            
            # Send file and clean up after
            return send_file(
                filename,
                as_attachment=True,
                download_name=os.path.basename(filename),
                mimetype='application/octet-stream'
            )
    
    except yt_dlp.utils.DownloadError as e:
        return jsonify({'error': f'Download error: {str(e)}'}), 500
    
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy'}), 200

if __name__ == '__main__':
    print("JuiceTube Backend Server Starting...")
    print("Server running on http://localhost:5000")
    print("Available endpoints:")
    print("   - POST /api/formats")
    print("   - POST /api/download")
    print("   - GET  /health")
    app.run(debug=True, host='0.0.0.0', port=5000)
