import { BadRequestException, Injectable } from '@nestjs/common';
import { extname, join } from 'path';
import { renameSync } from 'fs';
import type { UploadedProductFile } from '../types/uploaded-product-file';

@Injectable()
export class ProductImageUploadService {
  getImageUrl(file: UploadedProductFile): string {
    this.assertImage(file);
    const filename = this.getStoredFileName(file);
    const nextPath = join(process.cwd(), 'uploads', 'products', filename);

    renameSync(file.path, nextPath);

    return `/uploads/products/${filename}`;
  }

  private assertImage(
    file?: UploadedProductFile,
  ): asserts file is UploadedProductFile {
    if (!file) {
      throw new BadRequestException('Chưa upload ảnh sản phẩm');
    }

    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('File upload phai la anh');
    }
  }

  private getStoredFileName(file: UploadedProductFile): string {
    const extension = extname(file.originalname).toLowerCase() || '.jpg';

    return `${file.filename}${extension}`;
  }
}
