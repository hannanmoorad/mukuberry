import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export function json(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ error: "Not signed in" }, { status: 401 });
}

export function serverError(): NextResponse {
  return NextResponse.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 },
  );
}

/** Guard for admin API routes. Returns the username or a 401 response. */
export async function adminOr401(): Promise<string | NextResponse> {
  const user = await requireAdmin();
  return user ?? unauthorized();
}
