import {NextRequest, NextResponse} from "next/server";

export function get_token(request: NextRequest): [string, NextResponse | undefined] {
    const token: string | undefined = request.cookies.get('token')?.value;
    if (!token) return ["", NextResponse.json({ error: 'Unauthorized' }, { status: 401 })];
    return [token, undefined];
}