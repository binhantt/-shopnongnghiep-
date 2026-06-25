import { Body, Controller, Headers, Logger, Post, Req, UnauthorizedException } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import type { SePayWebhookDto } from './dto/pay.dto';
import { PayService } from './pay.service';
import { SePayWebhookAuthService } from './services/sepay-webhook-auth.service';

@Controller()
export class SePayRootWebhookController {
  private readonly logger = new Logger(SePayRootWebhookController.name);

  constructor(
    private readonly pay: PayService,
    private readonly sePayAuth: SePayWebhookAuthService,
  ) {}

  @Post()
  async sePayWebhook(
    @Req() request: RawBodyRequest<Request>,
    @Body() body: SePayWebhookDto,
    @Headers('x-sepay-api-key') apiKey?: string,
    @Headers('authorization') authorization?: string,
    @Headers('x-secret-key') secretKey?: string,
    @Headers('x-sepay-signature') signature?: string,
    @Headers('x-sepay-timestamp') timestamp?: string,
  ): Promise<{ ok: true }> {
    try {
      this.sePayAuth.assertAuthorized({
        apiKey,
        authorization,
        rawBody: request.rawBody,
        secretKey,
        signature,
        timestamp,
      });
      await this.pay.handleSePayWebhook(body);

      return { ok: true };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      this.logger.error(
        `[SePayRootWebhook] Webhook processing failed: ${error instanceof Error ? error.message : error}`,
        error instanceof Error ? error.stack : undefined,
      );
      throw error;
    }
  }
}
