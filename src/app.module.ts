import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { HealthModule } from './health';
import { envVarsSchema } from './libs/helpers';
import { MailModule } from './mail';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validationSchema: envVarsSchema,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const isLocal = config.get<string>('NODE_ENV') === 'local';
        const timezone = config.get<string>('TZ') || 'UTC';

        return {
          type: 'postgres',
          host: config.get<string>('DB_HOST'),
          port: Number(config.get<number>('DB_PORT')),
          username: config.get<string>('DB_USERNAME'),
          password: config.get<string>('DB_PASSWORD'),
          database: config.get<string>('DB_NAME'),
          autoLoadEntities: true,
          migrations: [join(__dirname, 'migrations', '*.js')],
          migrationsRun: true,
          logging: ['migration', 'error', 'schema'],
          synchronize: false,
          extra: {
            options: `-c timezone=${timezone}`,
            max: 20,
            min: 5,
            idleTimeoutMillis: 120000,
            connectionTimeoutMillis: 120000,
          },
          ssl: isLocal ? false : { rejectUnauthorized: false },
          migrationsTransactionMode: 'each',
        };
      },
    }),
    {
      ...JwtModule.registerAsync({
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          secret: config.get<string>('JWT_SECRET'),
          signOptions: { expiresIn: '3h' },
        }),
      }),
      global: true,
    },
    HealthModule,
    MailModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
