'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { Upload, Loader2, X, ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  value: string | null;
  onChange: (url: string | null) => void;
  bucket?: string;
  folder?: string;
}

export function ImageUpload({ value, onChange, bucket = 'product-images', folder = 'products' }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(value || null);
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  function handleClick() {
    inputRef.current?.click();
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Alleen afbeeldingsbestanden zijn toegestaan.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Bestand is te groot. Maximaal 5MB.');
      return;
    }

    setUploading(true);
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 10)}.${ext}`;

    const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      alert('Upload mislukt: ' + error.message);
      setUploading(false);
      URL.revokeObjectURL(objectUrl);
      setPreview(value || null);
      return;
    }

    const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
    onChange(publicUrlData.publicUrl);
    setUploading(false);
  }

  function handleRemove() {
    onChange(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
        disabled={uploading}
      />

      {preview ? (
        <div className="relative w-full max-w-xs aspect-square rounded-lg border border-white/10 overflow-hidden bg-zinc-900">
          <img src={preview} alt="Voorbeeld" className="w-full h-full object-contain p-2" />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1 bg-black/70 hover:bg-black rounded-full text-white"
            aria-label="Verwijder afbeelding"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={handleClick}
          className="w-full max-w-xs aspect-square rounded-lg border border-dashed border-white/20 bg-zinc-900/50 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#c8102e]/50 hover:bg-zinc-900 transition-colors"
        >
          <ImageIcon className="w-10 h-10 text-zinc-600" />
          <span className="text-sm text-zinc-500">Klik om afbeelding te uploaden</span>
          <span className="text-xs text-zinc-600">Max 5MB</span>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClick}
          disabled={uploading}
          className="border-white/20 text-white hover:bg-white/5"
        >
          {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
          {uploading ? 'Uploaden...' : preview ? 'Andere afbeelding' : 'Afbeelding uploaden'}
        </Button>
      </div>
    </div>
  );
}
