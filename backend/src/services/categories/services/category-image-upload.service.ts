import { BadRequestException, Injectable } from '@nestjs/common';
import { renameSync } from 'fs';
import { extname, join } from 'path';
import type { UploadedCategoryFile } from '../types/uploaded-category-file';

@Injectable()
export class CategoryImageUploadService {
  getImageUrl(file: UploadedCategoryFile): string {
    this.assertImage(file);
    const filename = this.getStoredFileName(file);
    const nextPath = join(process.cwd(), 'uploads', 'categories', filename);

    renameSync(file.path, nextPath);

    return `/uploads/categories/${filename}`;
  }

  private assertImage(
    file?: UploadedCategoryFile,
  ): asserts file is UploadedCategoryFile {
    if (!file) {
      throw new BadRequestException('Chua upload anh danh muc');
    }

    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('File upload phai la anh');
    }
  }

  private getStoredFileName(file: UploadedCategoryFile): string {
    const extension = extname(file.originalname).toLowerCase() || '.jpg';

    return `${file.filename}${extension}`;
  }
}
