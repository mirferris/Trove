import { useState, useRef } from 'react';
import { Upload, X, Link, Image as ImageIcon } from 'lucide-react';
import { uploadApi } from '../../api';
import Spinner from './Spinner';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  shape?: 'circle' | 'square';
  label?: string;
}

export default function ImageUpload({ value, onChange, shape = 'square', label }: ImageUploadProps) {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Maximum size is 5MB.');
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Only JPEG, PNG, WebP, and GIF images are allowed.');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const res = await uploadApi.upload(file);
      onChange(res.data.url);
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      onChange(urlInput.trim());
      setUrlInput('');
    }
  };

  const handleRemove = () => {
    onChange('');
  };

  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';
  const sizeClass = shape === 'circle' ? 'w-24 h-24' : 'w-32 h-32';

  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}

      {/* Preview */}
      {value ? (
        <div className="relative inline-block">
          <img
            src={value}
            alt="Preview"
            className={`${sizeClass} ${shapeClass} object-cover border-2 border-gray-200`}
            onError={() => {
              setError('Image failed to load. Please try a different URL.');
              onChange('');
            }}
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-2 -right-2 bg-white border border-gray-200 rounded-full p-1 shadow-sm hover:bg-gray-50 transition-colors"
          >
            <X size={14} className="text-gray-500" />
          </button>
        </div>
      ) : (
        <div>
          {/* Mode toggle */}
          <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg w-fit mb-3">
            <button
              type="button"
              onClick={() => setMode('upload')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                mode === 'upload' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Upload size={12} /> Upload
            </button>
            <button
              type="button"
              onClick={() => setMode('url')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                mode === 'url' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Link size={12} /> Paste URL
            </button>
          </div>

          {mode === 'upload' ? (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className={`${sizeClass} ${shapeClass} border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1.5 hover:border-gray-400 hover:bg-gray-50 transition-all cursor-pointer`}
            >
              {uploading ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <ImageIcon size={20} className="text-gray-400" />
                  <span className="text-xs text-gray-400">Choose file</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleUrlSubmit())}
                placeholder="https://example.com/image.jpg"
                className="input text-sm flex-1"
              />
              <button
                type="button"
                onClick={handleUrlSubmit}
                disabled={!urlInput.trim()}
                className="btn-primary text-sm px-3"
              >
                Add
              </button>
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
