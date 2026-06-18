"use client";
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileUploader = FileUploader;
const React = __importStar(require("react"));
const react_dropzone_1 = require("react-dropzone");
const lucide_react_1 = require("lucide-react");
const utils_1 = require("@/lib/utils");
function FileUploader({ onUpload, maxSize = 5242880, accept }) {
    const [files, setFiles] = React.useState([]);
    const { getRootProps, getInputProps, isDragActive } = (0, react_dropzone_1.useDropzone)({
        maxSize,
        accept,
        onDrop: (acceptedFiles) => {
            setFiles(acceptedFiles);
            onUpload(acceptedFiles);
        },
    });
    const removeFile = (index) => {
        const newFiles = [...files];
        newFiles.splice(index, 1);
        setFiles(newFiles);
    };
    return (<div className="w-full max-w-xl mx-auto space-y-4">
      <div {...getRootProps()} className={(0, utils_1.cn)("border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors", isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary")}>
        <input {...getInputProps()}/>
        <lucide_react_1.UploadCloud className="mx-auto h-12 w-12 text-muted-foreground"/>
        <p className="mt-2 text-sm font-medium">
          {isDragActive ? "Drop the files here ..." : "Drag & drop files here, or click to select"}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Max file size: {(maxSize / 1024 / 1024).toFixed(0)}MB
        </p>
      </div>

      {files.length > 0 && (<ul className="divide-y divide-border rounded-md border bg-card">
          {files.map((file, index) => (<li key={index} className="flex items-center justify-between p-3 text-sm">
              <div className="flex items-center space-x-3 truncate">
                <lucide_react_1.File className="h-5 w-5 text-muted-foreground shrink-0"/>
                <span className="truncate font-medium">{file.name}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  ({(file.size / 1024).toFixed(1)} KB)
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <lucide_react_1.CheckCircle2 className="h-4 w-4 text-green-500"/>
                <button type="button" onClick={() => removeFile(index)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <lucide_react_1.X className="h-4 w-4"/>
                </button>
              </div>
            </li>))}
        </ul>)}
    </div>);
}
