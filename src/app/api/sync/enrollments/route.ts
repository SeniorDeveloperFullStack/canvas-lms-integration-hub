import { NextRequest, NextResponse } from "next/server";
import { syncRealEnrollments } from "@/lib/canvas/sync";
import { syncEnrollments } from "@/lib/sync/canvas-sync";

export async function POST(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("source") ?? "mock";
  const result = source === "real" ? await syncRealEnrollments() : await syncEnrollments();
  const status = result.status === "FAILED" ? 500 : 200;

  return NextResponse.json(result, { status });
}
