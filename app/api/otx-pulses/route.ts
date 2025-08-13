import { NextResponse } from "next/server";
import axios from "axios";

export async function GET() {
  const OTX_API_KEY = process.env.OTX_API_KEY || "";
  try {
    const response = await axios.get("https://otx.alienvault.com/api/v1/pulses/subscribed", {
      headers: { "X-OTX-API-KEY": OTX_API_KEY },
      params: { sort: "-created", limit: 5 },
      timeout: 10000,
    });
    return NextResponse.json(response.data);
  } catch (error: any) {
    return NextResponse.json({ error: `Failed to fetch OTX pulses: ${error.message}` }, { status: 500 });
  }
}