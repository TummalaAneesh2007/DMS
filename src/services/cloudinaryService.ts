/**
 * Cloudinary Client-Side Upload Service with Secure Signature Generation
 */

interface CloudinaryUploadResponse {
  secure_url: string;
  error?: {
    message: string;
  };
}

/**
 * Generate a SHA-1 hex hash using browser-native Web Crypto APIs.
 * This is performant and bypasses the need for external hashing packages.
 */
async function generateSha1(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-1', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

export const cloudinaryService = {
  /**
   * Uploads a File object or a base64 DataURL directly to Cloudinary using signed upload.
   * Handles user credentials from env or falls back gracefully to the provided keys.
   */
  async uploadPhoto(fileOrBase64: File | string): Promise<string> {
    // Sanitize credentials by removing any accidental wrappers like angle brackets < > or whitespace
    const cloudName = (
      (import.meta as any).env.VITE_CLOUDINARY_CLOUD_NAME || 
      'dss88jc7v'
    ).replace(/[<>]/g, '').trim();

    const apiKey = (
      (import.meta as any).env.VITE_CLOUDINARY_API_KEY || 
      '233946725455514'
    ).replace(/[<>]/g, '').trim();

    const apiSecret = (
      (import.meta as any).env.VITE_CLOUDINARY_API_SECRET || 
      'nORRdfr2PfbnIXN0L15hJV0FBcs'
    ).replace(/[<>]/g, '').trim();

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error('Cloudinary credentials are not properly configured.');
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'disaster_management';

    // Cloudinary signature parameters must be sorted alphabetically:
    // "folder" (< folder_name >) and "timestamp" (< timestamp >).
    // Sorting: "folder=..." comes before "timestamp=..." alphabetically.
    const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = await generateSha1(stringToSign);

    const formData = new FormData();
    formData.append('file', fileOrBase64);
    formData.append('api_key', apiKey);
    formData.append('timestamp', timestamp.toString());
    formData.append('folder', folder);
    formData.append('signature', signature);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      console.error('Cloudinary API upload error:', errData);
      throw new Error(errData?.error?.message || 'Cloudinary upload failed.');
    }

    const data: CloudinaryUploadResponse = await response.json();
    return data.secure_url;
  }
};
