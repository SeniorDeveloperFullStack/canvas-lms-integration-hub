import { NextRequest, NextResponse } from "next/server";
import { syncRealUsers } from "@/lib/canvas/sync";
import { syncUsers } from "@/lib/sync/canvas-sync";

export async function POST(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("source") ?? "mock";
  const result = source === "real" ? await syncRealUsers() : await syncUsers();
  const status = result.status === "FAILED" ? 500 : 200;

  return NextResponse.json(result, { status });
}
