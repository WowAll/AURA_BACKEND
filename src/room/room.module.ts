import { Module, forwardRef } from '@nestjs/common';
import { RoomService } from './room.service';
import { RoomController } from './room.controller';
import { BotModule } from '../bot/bot.module';
import { MediaModule } from '../media/media.module';
import { PeerModule } from '../peer/peer.module';
import { RedisService } from '../redis/redis.service';

@Module({
  imports: [
    MediaModule,
    PeerModule,
    forwardRef(() => BotModule),
  ],
  controllers: [RoomController],
  providers: [RoomService, RedisService],
  exports: [RoomService],
})
export class RoomModule { }
