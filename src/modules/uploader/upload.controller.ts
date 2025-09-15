import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UploadService } from './upload.service';
import { FileDataDto } from './common/upload-file.dto';

@Controller()
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @MessagePattern('upload_advertisement_file')
  async uploadAdvertisementFile(@Payload() payload: FileDataDto) {
    try {
      const imageUrl = await this.uploadService.handleFileUpload(payload);

      return {
        success: true,
        message: 'File uploaded successfully',
        imageUrl,
      };
    } catch (error) {
      return {
        success: false,
        message: 'File upload failed',
        error: error.message,
      };
    }
  }
}
