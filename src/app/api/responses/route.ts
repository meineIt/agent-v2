import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

// Test endpoint to check if server is responding
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'API endpoint is working',
    timestamp: new Date().toISOString()
  });
}

// Proxy endpoint for the OpenAI Responses API
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    if (body.text?.format?.type === 'json_schema') {
      return await structuredResponse(openai, body);
    } else {
      return await textResponse(openai, body);
    }
  } catch (err: any) {
    return NextResponse.json({ error: 'Internal server error', details: err.message }, { status: 500 });
  }
}

async function structuredResponse(openai: OpenAI, body: any) {
  try {
    const response = await openai.responses.parse({
      ...(body as any),
      stream: false,
    });
    return NextResponse.json(response);
  } catch (err: any) {
    return NextResponse.json({
      error: 'OpenAI API error',
      details: err.message,
      status: err.status
    }, { status: 500 });
  }
}

async function textResponse(openai: OpenAI, body: any) {
  try {
    const response = await openai.responses.create({
      ...(body as any),
      stream: false,
    });
    return NextResponse.json(response);
  } catch (err: any) {
    return NextResponse.json({
      error: 'OpenAI API error',
      details: err.message,
      status: err.status
    }, { status: 500 });
  }
}
  