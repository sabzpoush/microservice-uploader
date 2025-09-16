import { Module } from '@nestjs/common';
import { staticModules } from './config/static.modules';

@Module({
  imports: [...staticModules],
})
export class AppModule {}
