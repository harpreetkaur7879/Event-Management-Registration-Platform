import { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function ImageUpload({ label, value, onChange, hint }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(res.data.url);
      toast.success('Image uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {label && <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>}
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img src={value} alt="Uploaded preview" className="h-40 w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2 top-2 rounded-lg bg-slate-900/75 p-1.5 text-white transition hover:bg-slate-900"
            title="Remove image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30">
          {uploading ? (
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          ) : (
            <Upload className="h-7 w-7 text-slate-400" />
          )}
          <span className="mt-2 text-sm font-medium text-slate-700">
            {uploading ? 'Uploading...' : 'Click to upload image'}
          </span>
          <span className="mt-0.5 text-xs text-slate-400">{hint || 'PNG, JPG, WEBP up to 5MB'}</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
      )}
    </div>
  );
}
