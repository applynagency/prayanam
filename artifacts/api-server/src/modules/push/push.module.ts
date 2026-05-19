import { Module, forwardRef } from '@nestjs/common';
import { FirebaseProvider } from './firebase.provider';
import { PushNotificationService } from './push-notification.service';

@Module({
  providers: [FirebaseProvider, PushNotificationService],
  exports: [PushNotificationService, FirebaseProvider],
})
export class PushModule {}
