import { redirect } from "next/navigation";
import { googleReady, startGoogle } from "@/lib/auth/google";

export async function GET() {
  redirect(googleReady() ? await startGoogle() : "/admin/login?google=setup");
}
