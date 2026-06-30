import { NextRequest, NextResponse } from "next/server";
import { syncRealFull } from "@/lib/canvas/sync";
import { syncFull } from "@/lib/sync/canvas-sync";

export async function POST(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("source") ?? "mock";
  const result = source === "real" ? await syncRealFull() : await syncFull();
  const status = result.status === "FAILED" ? 500 : 200;

  return NextResponse.json(result, { status });
}
