import { NextRequest, NextResponse } from "next/server";

export function SendResponse<T extends object|string>(obj:T):NextResponse<T>
{
    return NextResponse.
    json(obj);
}

export function GetSearchParams(req:NextRequest):URLSearchParams
{
    return req.nextUrl.searchParams;
}
