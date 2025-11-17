import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Upload, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import imageCompression from 'browser-image-compression';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface FileUploadProps {
  projectId: string;
  stage: string;
  onUploadComplete?: () => void;
  maxFiles?: number;
}

export const FileUpload = ({ projectId, stage, onUploadComplete, maxFiles = 3 }: FileUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);

  useEffect(() => {
    loadFileCount();
  }, [projectId, stage]);

  const loadFileCount = async () => {
    const { count, error } = await supabase
      .from('project_files')
      .select('*', { count: 'exact', head: true })
      .eq('project_id', projectId)
      .eq('stage', stage);

    if (!error) {
      setUploadCount(count || 0);
    }
  };

  const compressImage = async (file: File): Promise<File> => {
    if (file.type === 'application/pdf') {
      return file;
    }

    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      fileType: file.type,
    };

    try {
      const compressedFile = await imageCompression(file, options);
      return compressedFile;
    } catch (error) {
      console.error('Error compressing image:', error);
      return file;
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = maxFiles - uploadCount;
    if (files.length > remainingSlots) {
      toast.error(`Galite įkelti tik ${remainingSlots} failus(-ų)`);
      return;
    }

    setUploading(true);

    try {
      for (const file of Array.from(files)) {
        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
          toast.error(`Netinkamas failo tipas: ${file.name}`);
          continue;
        }

        // Compress if image
        const fileToUpload = await compressImage(file);

        // Generate unique file path
        const fileExt = fileToUpload.name.split('.').pop();
        const fileName = `${projectId}/${stage}/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

        // Upload to storage
        const { error: uploadError } = await supabase.storage
          .from('project-files')
          .upload(fileName, fileToUpload);

        if (uploadError) throw uploadError;

        // Save metadata to database
        const { error: dbError } = await supabase
          .from('project_files')
          .insert({
            project_id: projectId,
            stage: stage,
            file_path: fileName,
            file_name: file.name,
            file_type: file.type,
            file_size: fileToUpload.size,
          });

        if (dbError) throw dbError;
      }

      toast.success('Failai sėkmingai įkelti');
      loadFileCount();
      onUploadComplete?.();
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error('Klaida keliant failus: ' + error.message);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
        multiple
        onChange={handleFileUpload}
        disabled={uploading || uploadCount >= maxFiles}
        className="hidden"
        id={`file-upload-${projectId}-${stage}`}
      />
      <label htmlFor={`file-upload-${projectId}-${stage}`}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading || uploadCount >= maxFiles}
          asChild
        >
          <span className="cursor-pointer">
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Keliama...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                ({uploadCount}/{maxFiles})
              </>
            )}
          </span>
        </Button>
      </label>
    </div>
  );
};

interface FileListProps {
  projectId: string;
  stage: string;
  onFileDeleted?: () => void;
}

export const FileList = ({ projectId, stage, onFileDeleted }: FileListProps) => {
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fileToDelete, setFileToDelete] = useState<any>(null);

  const loadFiles = async () => {
    const { data, error } = await supabase
      .from('project_files')
      .select('*')
      .eq('project_id', projectId)
      .eq('stage', stage)
      .order('uploaded_at', { ascending: false });

    if (!error && data) {
      setFiles(data);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!fileToDelete) return;
    
    try {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('project-files')
        .remove([fileToDelete.file_path]);

      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from('project_files')
        .delete()
        .eq('id', fileToDelete.id);

      if (dbError) throw dbError;

      toast.success('Failas ištrintas');
      setFileToDelete(null);
      loadFiles();
      onFileDeleted?.();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error('Klaida trinant failą: ' + error.message);
    }
  };

  const getFileUrl = (filePath: string) => {
    const { data } = supabase.storage
      .from('project-files')
      .getPublicUrl(filePath);
    return data.publicUrl;
  };

  useEffect(() => {
    loadFiles();
  }, [projectId, stage]);

  if (loading) return null;
  if (files.length === 0) return null;

  return (
    <>
      <div className="mt-2 space-y-1">
        {files.map((file) => (
          <div key={file.id} className="flex items-center gap-2 text-[13px]">
            <a
              href={getFileUrl(file.file_path)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline flex-1 truncate"
            >
              {file.file_name}
            </a>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setFileToDelete(file)}
              className="h-6 w-6 p-0"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>

      <AlertDialog open={!!fileToDelete} onOpenChange={(open) => !open && setFileToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ar tikrai norite ištrinti šį failą?</AlertDialogTitle>
            <AlertDialogDescription>
              Šis veiksmas negrįžtamas. Failas "{fileToDelete?.file_name}" bus visam laikui ištrintas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Atšaukti</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Ištrinti</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
