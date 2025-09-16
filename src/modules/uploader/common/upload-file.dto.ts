import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class FileDataDto {
  @IsNotEmpty()
  buffer: Buffer;

  @IsString()
  @IsNotEmpty()
  mimetype: string;

  @IsString()
  @IsNotEmpty()
  originalname: string;
}
