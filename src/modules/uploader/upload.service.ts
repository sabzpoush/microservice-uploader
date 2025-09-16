import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { FileDataDto } from './common/upload-file.dto';
import { Upload } from '@aws-sdk/lib-storage';

@Injectable()
export class UploadService {
  private s3: S3Client;

  constructor() {
    this.s3 = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });
  }

  async uploadFile(buffer: Buffer, filename: string): Promise<string> {
    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: filename,
      Body: buffer,
      ACL: 'public-read' as const,
    };
    try {
      const upload = new Upload({
        client: this.s3,
        params,
      });

      const result = await upload.done();
      // Return similar structure to AWS v2 for compatibility
      return result.Location;
    } catch (error) {
      console.log('Upload error:', error);
      throw new Error(`File upload failed: ${error.message}`);
    }
    // return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${filename}`;
  }

  async handleFileUpload(fileData: FileDataDto): Promise<string> {
    const { buffer, originalname, mimetype } = fileData;

    // Validate file type
    this.validateFileType(mimetype, originalname);

    // Validate file size 10MB limit
    this.validateFileSize(buffer);

    const uniqueFilename = `${Date.now()}-${originalname}`;

    return this.uploadFile(buffer, uniqueFilename);
  }

  private validateFileType(mimetype: string, originalname: string): void {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
    ];

    const allowedExtensions = [
      '.jpg',
      '.jpeg',
      '.png',
      '.mp4',
      '.mkv',
      '.gif',
      '.webp',
      '.pdf',
    ];

    const extension = originalname
      .toLowerCase()
      .substring(originalname.lastIndexOf('.'));

    if (
      !allowedMimeTypes.includes(mimetype) ||
      !allowedExtensions.includes(extension)
    ) {
      throw new Error(
        `File type not allowed. Allowed types: ${allowedExtensions.join(', ')}`,
      );
    }
  }

  private validateFileSize(buffer: Buffer, maxSizeMB: number = 10): void {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (buffer.length > maxSizeBytes) {
      throw new Error(`File size exceeds ${maxSizeMB}MB limit`);
    }
  }
}
