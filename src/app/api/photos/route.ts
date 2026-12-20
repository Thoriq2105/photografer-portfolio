import { NextRequest, NextResponse } from "next/server";
import { ARCHIVE_PAGE_SIZE, queryPublishedPhotos } from "@/lib/data";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? "all";
  const q = searchParams.get("q") ?? "";
  const limit = Number.parseInt(searchParams.get("limit") ?? String(ARCHIVE_PAGE_SIZE), 10);
  const offset = Number.parseInt(searchParams.get("offset") ?? "0", 10);

  const result = await queryPublishedPhotos({
    categorySlug: category,
    search: q,
    limit: Number.isNaN(limit) ? ARCHIVE_PAGE_SIZE : limit,
    offset: Number.isNaN(offset) ? 0 : offset,
  });

  return NextResponse.json(result);
}
