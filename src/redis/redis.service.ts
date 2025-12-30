import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: RedisClientType;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.get<string>('REDIS_URL');
    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = this.configService.get<number>('REDIS_PORT', 6379);
    const password = this.configService.get<string>('REDIS_PASSWORD');
    const databaseValue = this.configService.get<string>('REDIS_DB');
    const parsedDatabase =
      databaseValue !== undefined ? Number(databaseValue) : undefined;
    const database =
      parsedDatabase !== undefined && !Number.isNaN(parsedDatabase)
        ? parsedDatabase
        : undefined;

    this.client = createClient({
      url: url ?? `redis://${host}:${port}`,
      password: password || undefined,
      database,
    });

    this.client.on('error', (error) => {
      this.logger.error(`Redis error: ${error.message}`);
    });
  }

  async onModuleInit(): Promise<void> {
    if (!this.client.isOpen) {
      await this.client.connect();
      this.logger.log('Redis connected');
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client.isOpen) {
      await this.client.quit();
      this.logger.log('Redis disconnected');
    }
  }

  getClient(): RedisClientType {
    return this.client;
  }
}
