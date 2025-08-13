// // app/api/virustotal/route.ts
// import { NextResponse } from "next/server";
// import axios from "axios";

// export async function GET(req: Request) {
//   const { searchParams } = new URL(req.url);
//   const ioc = searchParams.get("ioc");
//   if (!ioc) {
//     return NextResponse.json({ error: "IOC parameter is required" }, { status: 400 });
//   }
//   try {
//     const response = await axios.get(`https://www.virustotal.com/api/v3/ip_addresses/${ioc}`, {
//       headers: { "x-apikey": process.env.VIRUSTOTAL_API_KEY || "" },
//     });
//     return NextResponse.json(response.data.data.attributes.last_analysis_stats);
//   } catch (error: any) {
//     return NextResponse.json({ error: `Failed to verify IOC: ${error.message}` }, { status: 500 });
//   }
// }