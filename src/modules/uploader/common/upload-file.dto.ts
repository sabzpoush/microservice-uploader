import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class FileDataDto {
  @IsNotEmpty()
  buffer: Buffer;

  @IsString()
  @IsNotEmpty()
  filename: string;

  @IsString()
  @IsNotEmpty()
  mimetype: string;

  @IsString()
  @IsOptional()
  originalname?: string;
}
