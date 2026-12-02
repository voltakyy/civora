import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const apiBase = process.env.API_INTERNAL_URL || "http://127.0.0.1:8080";
  const targetUrl = new URL(`/uploads/${path.join("/")}`, apiBase);
  targetUrl.search = req.nextUrl.search;

  const upstream = await fetch(targetUrl.toString(), { cache: "no-store" });
  const resHeaders = new Headers();
  const contentType = upstream.headers.get("content-type");
  if (contentType) resHeaders.set("content-type", contentType);
  const cacheControl = upstream.headers.get("cache-control");
  if (cacheControl) resHeaders.set("cache-control", cacheControl);

  return new Response(upstream.body, {
    status: upstream.status,
    headers: resHeaders,
  });
}
