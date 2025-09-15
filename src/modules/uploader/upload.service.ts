import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { FileDataDto } from './common/upload-file.dto';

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
    const key = `${Date.now()}-${filename}`;

    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: buffer,
      ACL: 'public-read',
    });

    await this.s3.send(command);
    return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  }

  async handleFileUpload(fileData: FileDataDto): Promise<string> {
    const { buffer, filename, mimetype } = fileData;

    // Validate file type
    this.validateFileType(mimetype, filename);

    // Validate file size 10MB limit
    this.validateFileSize(buffer);

    const uniqueFilename = `${Date.now()}-${filename}`;

    return this.uploadFile(buffer, uniqueFilename);
  }

  private validateFileType(mimetype: string, filename: string): void {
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

    const extension = filename
      .toLowerCase()
      .substring(filename.lastIndexOf('.'));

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
