import type { StoredBooking } from "./stored";
import type { Place } from "./types";

/** مشوار واحد على الطريق. حجز الذهاب والعودة مشوارين */
export interface Trip {
  record: StoredBooking;
  returning: boolean;
  date: string;
  time: string;
  pickup: Place | null;
  dropoff: Place | null;
}

/** الذهاب الأول، وبعده العودة لو فيه */
export function tripsOf(record: StoredBooking): Trip[] {
  const { date, time, pickup, dropoff, roundTrip, returnDate, returnTime } = record.booking;
  const going: Trip = { record, returning: false, date, time, pickup, dropoff };
  if (!roundTrip) return [going];
  return [going, { record, returning: true, date: returnDate, time: returnTime, pickup: dropoff, dropoff: pickup }];
}

/** "YYYY-MM-DD HH:mm" بتوقيت القاهرة، بيتقارن كنص */
export const tripAt = ({ date, time }: Pick<Trip, "date" | "time">) => `${date} ${time}`;
