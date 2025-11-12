/**
 * Secure File Upload Component
 * Implements client-side validation, size checks, type checks, and secure upload
 */

import React, { useState, useRef } from 'react';
import { validateFile } from '@/utils/security';
import { secureUpload } from '@/utils/apiClient';
import { Upload, X, CheckCircle, AlertCircle, FileIcon } from 'lucide-react';

const SecureFileUpload = ({
  endpoint,
  maxSize = 10 * 1024 * 1024, // 10MB default
  allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
  allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.pdf'],
  onSuccess,
  onError,
  multiple = false,
  accept,
}) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  /**
   * Handle file selection
   */
  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setError('');

    // Validate each file
    const validatedFiles = selectedFiles.map((file) => {
      const validation = validateFile(file, {
        maxSize,
        allowedTypes,
        allowedExtensions,
      });

      return {
        file,
        valid: validation.valid,
        error: validation.message,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      };
    });

    // Check if all files are valid
    const invalidFiles = validatedFiles.filter((f) => !f.valid);
    if (invalidFiles.length > 0) {
      setError(invalidFiles.map((f) => f.error).join(', '));
      return;
    }

    setFiles(multiple ? validatedFiles : [validatedFiles[0]]);
  };

  /**
   * Remove file from list
   */
  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setError('');
  };

  /**
   * Upload files
   */
  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');

    try {
      // Upload each file
      const uploadPromises = files.map((fileObj) =>
        secureUpload(endpoint, fileObj.file, {
          onProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
          },
        })
      );

      const results = await Promise.all(uploadPromises);

      // Success
      setFiles([]);
      setProgress(100);
      if (onSuccess) onSuccess(results);

      // Reset after delay
      setTimeout(() => {
        setProgress(0);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 2000);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
      if (onError) onError(err);
    } finally {
      setUploading(false);
    }
  };

  /**
   * Format file size
   */
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="secure-file-upload w-full max-w-2xl mx-auto">
      {/* File Input */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          multiple={multiple}
          accept={accept || allowedExtensions.join(',')}
          className="hidden"
          id="file-upload-input"
        />
        
        <label
          htmlFor="file-upload-input"
          className="cursor-pointer flex flex-col items-center"
        >
          <Upload className="w-12 h-12 text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-700 mb-2">
            Click to upload or drag and drop
          </p>
          <p className="text-sm text-gray-500">
            {allowedExtensions.join(', ')} (Max {formatFileSize(maxSize)})
          </p>
        </label>
      </div>

      {/* Security Info */}
      <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertCircle className="w-5 h-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">🔒 Security Checks Active:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>File type validation</li>
              <li>File size limit ({formatFileSize(maxSize)})</li>
              <li>Extension verification</li>
              <li>Secure HTTPS upload</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Selected Files */}
      {files.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="text-sm font-medium text-gray-700">Selected Files:</h3>
          {files.map((fileObj, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex items-center flex-1 min-w-0">
                {fileObj.preview ? (
                  <img
                    src={fileObj.preview}
                    alt="Preview"
                    className="w-12 h-12 object-cover rounded mr-4"
                  />
                ) : (
                  <FileIcon className="w-12 h-12 text-gray-400 mr-4" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {fileObj.file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(fileObj.file.size)} • {fileObj.file.type}
                  </p>
                </div>
                {fileObj.valid && (
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                )}
              </div>
              <button
                onClick={() => removeFile(index)}
                className="ml-4 p-2 text-gray-400 hover:text-red-500 transition-colors"
                disabled={uploading}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Progress */}
      {uploading && (
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Uploading...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Upload Button */}
      {files.length > 0 && !uploading && (
        <button
          onClick={handleUpload}
          className="mt-6 w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Upload {files.length} {files.length === 1 ? 'File' : 'Files'}
        </button>
      )}

      {/* Success Message */}
      {progress === 100 && !uploading && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
            <p className="text-sm text-green-800 font-medium">
              Upload successful!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SecureFileUpload;
