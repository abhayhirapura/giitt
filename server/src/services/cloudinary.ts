import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';
import { logger } from '../config/logger';

let isCloudinaryConfigured = false;

if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
  isCloudinaryConfigured = true;
  logger.info('Cloudinary SDK configured successfully.');
} else {
  logger.warn('Cloudinary config missing. Fallback local file storage will be utilized.');
}

export const uploadToCloudinary = async (
  fileBuffer: Buffer,
  folder: string
): Promise<{ secure_url: string; public_id: string } | null> => {
  if (!isCloudinaryConfigured) {
    return null;
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) {
          logger.error(`Cloudinary upload error: ${error.message}`);
          return reject(error);
        }
        if (result) {
          return resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
        reject(new Error('Cloudinary upload result undefined'));
      }
    );
    uploadStream.end(fileBuffer);
  });
};
