import { DateTime, DurationLike } from 'luxon';

const DEFAULT_TIMEZONE = process.env.TZ || 'UTC';

export class DateHelper {
  static addToCurrent(duration: DurationLike): Date {
    return DateTime.now().plus(duration).toJSDate();
  }

  static isPast(date: Date): boolean {
    return DateTime.fromJSDate(date).diffNow().milliseconds < 0;
  }

  static convertToStartDate(dateStr: string, zone = DEFAULT_TIMEZONE): Date {
    return DateTime.fromISO(dateStr, { zone }).startOf('day').toUTC().toJSDate();
  }

  static convertToEndDate(dateStr: string, zone = DEFAULT_TIMEZONE): Date {
    return DateTime.fromISO(dateStr, { zone }).endOf('day').toUTC().toJSDate();
  }

  static firstDayOfMonth(zone = DEFAULT_TIMEZONE): Date {
    return DateTime.now().setZone(zone).startOf('month').toUTC().toJSDate();
  }

  static lastDayOfMonth(zone = DEFAULT_TIMEZONE): Date {
    return DateTime.now().setZone(zone).endOf('month').toUTC().toJSDate();
  }
}
