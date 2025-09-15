import { UploadModule } from 'src/modules/uploader/upload.modules';
import { TypeOrmHelperModule } from '../database/postgres/type-orm-helper.module';

export const staticModules = [TypeOrmHelperModule, UploadModule];
