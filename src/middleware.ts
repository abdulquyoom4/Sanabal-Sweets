import { NextResponse, type NextRequest } from "next/server";

// Cheap gate: bounce visitors with no session cookie away from /admin.
// The real role check happens server-side in the admin layout and every API route.
export function middleware(req: NextRequest) {
  if (!req.cookies.get("jwt")) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*", "/account/:path*"] };
