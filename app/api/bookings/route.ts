import { NextResponse } from "next/server";
import { currentCustomer } from "@/lib/auth/customer";
import { parseSubmission } from "@/lib/booking/parse";
import { saveBooking } from "@/lib/booking/store";
import { validateBooking } from "@/lib/booking/validate";
import { getVehicle } from "@/lib/data/fleet";
import { withinLimit } from "@/lib/db";
import { clientAddress } from "@/lib/request";

const MAX_LENGTH = 20_000;
const invalid = () => NextResponse.json({ error: "Invalid booking" }, { status: 400 });

/** بيستقبل كل الحجوزات: من الموقع ومن زرار الواتساب */
export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return invalid();
  const body = await request.text();
  if (body.length > MAX_LENGTH) return invalid();
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return invalid();
  }

  const submission = parseSubmission(json);
  if (!submission) return invalid();
  const { booking, source, reference } = submission;
  const vehicle = booking.vehicle ? await getVehicle(booking.vehicle) : null;
  if (booking.vehicle && !vehicle) return invalid();
  const errors = validateBooking(booking, { seats: vehicle?.seats, contact: source === "site" });
  if (Object.keys(errors).length > 0) return NextResponse.json({ errors }, { status: 400 });

  try {
    // ضد الحجوزات الوهمية: 10 طلبات كل 10 دقايق من نفس الزائر
    if (!(await withinLimit(`booking:${clientAddress(request.headers)}`, 10, 10))) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    const saved = await saveBooking(submission, vehicle?.name.ar ?? "", (await currentCustomer())?.id);
    return saved
      ? NextResponse.json({ reference }, { status: 201 })
      : NextResponse.json({ error: "Reference already used" }, { status: 409 });
  } catch (error) {
    console.error("Saving booking failed:", error);
    return NextResponse.json({ error: "Booking not saved" }, { status: 500 });
  }
}
