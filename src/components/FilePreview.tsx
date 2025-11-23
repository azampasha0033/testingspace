
import { useState, useEffect } from 'react';
import { X, File, Image, Video, Music, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

export interface FilePreviewProps {
  file: File;
  uploadProgress?: number;
  isUploading?: boolean;
  uploadedUrl?: string;
  onRemove: () => void;
  onUploadComplete?: (url: string) => void;
}

export const FilePreview = ({ 
  file, 
  uploadProgress = 0, 
  isUploading = false, 
  uploadedUrl,
  onRemove,
  onUploadComplete 
}: FilePreviewProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  const getFileIcon = () => {
    if (file.type.startsWith('image/')) return <Image className="w-4 h-4" />;
    if (file.type.startsWith('video/')) return <Video className="w-4 h-4" />;
    if (file.type.startsWith('audio/')) return <Music className="w-4 h-4" />;
    if (file.type.includes('pdf')) return <FileText className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="border rounded-lg p-3 bg-card">
      <div className="flex items-start space-x-3">
        {/* File Preview/Icon */}
        <div className="flex-shrink-0">
          {previewUrl ? (
            <img 
              src={previewUrl} 
              alt={file.name}
              className="w-12 h-12 object-cover rounded"
            />
          ) : (
            <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
              {getFileIcon()}
            </div>
          )}
        </div>

        {/* File Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-medium truncate">{file.name}</h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="h-6 w-6 p-0"
              disabled={isUploading}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
          
          <div className="flex items-center space-x-2 mb-2">
            <Badge variant="outline" className="text-xs">
              {formatFileSize(file.size)}
            </Badge>
            {uploadedUrl && (
              <Badge variant="default" className="text-xs bg-green-100 text-green-800">
                Uploaded
              </Badge>
            )}
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span className="text-xs text-muted-foreground">
                  Uploading... {uploadProgress}%
                </span>
              </div>
              <Progress value={uploadProgress} className="h-1" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
