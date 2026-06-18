"use client"

import * as React from "react"
import { useDropzone } from "react-dropzone"
import { UploadCloud, File, X, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileUploaderProps {
  onUpload: (files: File[]) => void
  maxSize?: number // in bytes
  accept?: Record<string, string[]>
}

export function FileUploader({ onUpload, maxSize = 5242880, accept }: FileUploaderProps) {
  const [files, setFiles] = React.useState<File[]>([])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    maxSize,
    accept,
    onDrop: (acceptedFiles) => {
      setFiles(acceptedFiles)
      onUpload(acceptedFiles)
    },
  })

  const removeFile = (index: number) => {
    const newFiles = [...files]
    newFiles.splice(index, 1)
    setFiles(newFiles)
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
          isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary"
        )}
      >
        <input {...getInputProps()} />
        <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
        <p className="mt-2 text-sm font-medium">
          {isDragActive ? "Drop the files here ..." : "Drag & drop files here, or click to select"}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Max file size: {(maxSize / 1024 / 1024).toFixed(0)}MB
        </p>
      </div>

      {files.length > 0 && (
        <ul className="divide-y divide-border rounded-md border bg-card">
          {files.map((file, index) => (
            <li key={index} className="flex items-center justify-between p-3 text-sm">
              <div className="flex items-center space-x-3 truncate">
                <File className="h-5 w-5 text-muted-foreground shrink-0" />
                <span className="truncate font-medium">{file.name}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  ({(file.size / 1024).toFixed(1)} KB)
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}