import * as OtpGenerator from 'otp-generator';

export class OtpHelper {
  static generateOTP(length = 6): string {
    return OtpGenerator.generate(length, {
      upperCaseAlphabets: false,
      specialChars: false,
      lowerCaseAlphabets: false,
      digits: true,
    });
  }

  static generateAlphanumericCode(length = 6, specialChars = false): string {
    return OtpGenerator.generate(length, {
      upperCaseAlphabets: true,
      specialChars,
      lowerCaseAlphabets: true,
      digits: true,
    });
  }

  static generatePassword(length = 12): string {
    return OtpHelper.generateAlphanumericCode(length, true);
  }
}
