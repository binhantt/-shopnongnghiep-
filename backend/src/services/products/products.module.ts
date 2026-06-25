import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { CdcModule } from '../cdc/cdc.module';
import { IdentityModule } from '../identity/identity.module';
import { SagasModule } from '../sagas/sagas.module';
import { AddProductImageHandler } from './commands/handlers/add-product-image.handler';
import { CreateProductHandler } from './commands/handlers/create-product.handler';
import { DeleteProductHandler } from './commands/handlers/delete-product.handler';
import { DeleteProductImageHandler } from './commands/handlers/delete-product-image.handler';
import { UpdateProductHandler } from './commands/handlers/update-product.handler';
import { ProductsController } from './controllers/products.controller';
import { ProductCreatedHandler } from './events/handlers/product-created.handler';
import { ProductDeletedHandler } from './events/handlers/product-deleted.handler';
import { ProductImageAddedHandler } from './events/handlers/product-image-added.handler';
import { ProductImageDeletedHandler } from './events/handlers/product-image-deleted.handler';
import { ProductUpdatedHandler } from './events/handlers/product-updated.handler';
import { GetProductHandler } from './queries/handlers/get-product.handler';
import { GetProductsHandler } from './queries/handlers/get-products.handler';
import { PRODUCT_REPOSITORY } from './repositories/product-repository.port';
import { ProductRepository } from './repositories/product.repository';
import { ProductImageUploadService } from './services/product-image-upload.service';

@Module({
  imports: [CdcModule, DatabaseModule, IdentityModule, SagasModule],
  controllers: [ProductsController],
  providers: [
    AddProductImageHandler,
    CreateProductHandler,
    DeleteProductHandler,
    DeleteProductImageHandler,
    GetProductHandler,
    GetProductsHandler,
    ProductCreatedHandler,
    ProductDeletedHandler,
    ProductImageAddedHandler,
    ProductImageDeletedHandler,
    ProductImageUploadService,
    ProductUpdatedHandler,
    UpdateProductHandler,
    { provide: PRODUCT_REPOSITORY, useClass: ProductRepository },
  ],
})
export class ProductsModule {}
