import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Abac } from '../../identity/guards/abac.decorator';
import { AbacGuard } from '../../identity/guards/abac.guard';
import { AuthCookieService } from '../../identity/services/auth-cookie.service';
import { AddCartItemCommand } from '../commands/add-cart-item.command';
import { CheckoutCartCommand } from '../commands/checkout-cart.command';
import { DeleteCartItemCommand } from '../commands/delete-cart-item.command';
import { AddCartItemHandler } from '../commands/handlers/add-cart-item.handler';
import { CheckoutCartHandler } from '../commands/handlers/checkout-cart.handler';
import { DeleteCartItemHandler } from '../commands/handlers/delete-cart-item.handler';
import { UpdateCartItemHandler } from '../commands/handlers/update-cart-item.handler';
import { UpdateCartItemCommand } from '../commands/update-cart-item.command';
import type {
  AddCartItemDto,
  CheckoutCartDto,
  UpdateCartItemDto,
} from '../dto/cart.dto';
import type { CartEntity } from '../entities/cart.entity';
import {
  AddCartItemPipe,
  CheckoutCartPipe,
  UpdateCartItemPipe,
} from '../pipes/cart-body.pipe';
import { GetCartHandler } from '../queries/handlers/get-cart.handler';
import { GetCartQuery } from '../queries/get-cart.query';

@Controller('cart')
@UseGuards(AbacGuard)
export class CartController {
  constructor(
    private readonly addCartItem: AddCartItemHandler,
    private readonly checkoutCart: CheckoutCartHandler,
    private readonly cookies: AuthCookieService,
    private readonly deleteCartItem: DeleteCartItemHandler,
    private readonly getCart: GetCartHandler,
    private readonly updateCartItem: UpdateCartItemHandler,
  ) {}

  @Get('me')
  @Abac('read', 'cart')
  getMyCart(@Req() request: Request): Promise<CartEntity> {
    return this.getCart.execute(
      new GetCartQuery(this.cookies.getUserId(request)),
    );
  }

  @Post('me/items')
  @Abac('update', 'cart')
  addMyItem(
    @Req() request: Request,
    @Body(AddCartItemPipe) body: AddCartItemDto,
  ): Promise<CartEntity> {
    return this.addCartItem.execute(
      new AddCartItemCommand(this.cookies.getUserId(request), body),
    );
  }

  @Patch('me/items/:id')
  @Abac('update', 'cart')
  updateMyItem(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(UpdateCartItemPipe) body: UpdateCartItemDto,
  ): Promise<CartEntity> {
    return this.updateCartItem.execute(
      new UpdateCartItemCommand(this.cookies.getUserId(request), id, body),
    );
  }

  @Delete('me/items/:id')
  @Abac('update', 'cart')
  async deleteMyItem(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ ok: true }> {
    await this.deleteCartItem.execute(
      new DeleteCartItemCommand(this.cookies.getUserId(request), id),
    );

    return { ok: true };
  }

  @Post('me/checkout')
  @Abac('update', 'cart')
  checkoutMyCart(
    @Req() request: Request,
    @Body(CheckoutCartPipe) body: CheckoutCartDto,
  ) {
    return this.checkoutCart.execute(
      new CheckoutCartCommand(this.cookies.getUserId(request), body),
    );
  }
}
