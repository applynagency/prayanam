import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OTP_PROVIDER } from './otp-provider.interface';
import { OtpService } from './otp.service';
import { DemoOtpProvider } from './providers/demo-otp.provider';
import { Msg91OtpProvider } from './providers/msg91-otp.provider';
import { TwilioOtpProvider } from './providers/twilio-otp.provider';
import { FirebaseOtpProvider } from './providers/firebase-otp.provider';

@Module({
  imports: [ConfigModule],
  providers: [
    OtpService,
    DemoOtpProvider,
    Msg91OtpProvider,
    TwilioOtpProvider,
    FirebaseOtpProvider,
    {
      provide: OTP_PROVIDER,
      inject: [ConfigService, DemoOtpProvider, Msg91OtpProvider, TwilioOtpProvider, FirebaseOtpProvider],
      useFactory: (
        config: ConfigService,
        demo: DemoOtpProvider,
        msg91: Msg91OtpProvider,
        twilio: TwilioOtpProvider,
        firebase: FirebaseOtpProvider,
      ) => {
        const provider = config.get<string>('otp.provider', 'demo');
        switch (provider) {
          case 'msg91':
            return msg91;
          case 'twilio':
            return twilio;
          case 'firebase':
            return firebase;
          default:
            return demo;
        }
      },
    },
  ],
  exports: [OtpService],
})
export class OtpModule {}
