import { IsEmail, IsOptional, IsString } from 'class-validator';

export class SendTestEmailDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  name?: string;
}
