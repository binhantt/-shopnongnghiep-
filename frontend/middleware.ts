import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  if (request.method !== "POST" || request.nextUrl.pathname !== "/") {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = "/api/pay/webhooks/sepay";

  return NextResponse.rewrite(url);
}

export const config = {
  matcher: "/",
};
