// // app/api/wazuh/[...slug]/route.ts

// import { NextResponse } from "next/server";

// export async function GET(
//   req: Request,
//   { params }: { params: { slug: string[] } }
// ) {
//   const path = params.slug.join("/");
//   const url = new URL(req.url);
//   // Pastikan URL ini sudah benar
//   const wazuhBaseUrl = "https://occasional-conversion-indonesia-integrate.trycloudflare.com";
  
//   const query = url.searchParams.toString();
//   const targetUrl = `${wazuhBaseUrl}/${path}${query ? `?${query}` : ''}`;

//   try {
//     const response = await fetch(targetUrl, {
//       headers: {
//         "Accept": req.headers.get("Accept") || "*/*",
//         "User-Agent": req.headers.get("User-Agent") || "Next.js Proxy",
//         "Host": "occasional-conversion-indonesia-integrate.trycloudflare.com",
//       },
//       method: "GET",
//     });

//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error(`HTTP Error: ${response.status} - ${errorText}`);
//       return NextResponse.json(
//         { error: `Gagal memuat dashboard: Server Wazuh mengembalikan status ${response.status}: ${errorText}` },
//         { status: 500 }
//       );
//     }

//     const headers = new Headers(response.headers);
//     headers.delete("Content-Security-Policy");
//     headers.delete("X-Frame-Options");
//     headers.delete("Content-Encoding");
//     headers.delete("Transfer-Encoding");

//     const contentType = response.headers.get("Content-Type") || "";

//     if (contentType.includes("text/html")) {
//       let data = await response.text();

//       data = data.replaceAll(/(href|src|action|data)=["'](\/?.*?)(["'])/g, (match, p1, p2, p3) => {
//         if (p2.startsWith('http') || p2.startsWith('/api/wazuh')) {
//           return match;
//         }
//         const proxiedUrl = `/api/wazuh/${p2.startsWith('/') ? p2.substring(1) : p2}`;
//         return `${p1}="${proxiedUrl}"`;
//       });
      
//       data = data.replaceAll(wazuhBaseUrl, "/api/wazuh");

//       return new NextResponse(data, {
//         status: response.status,
//         headers: headers,
//       });
//     }

//     const data = await response.arrayBuffer();

//     return new NextResponse(data, {
//       status: response.status,
//       headers: headers,
//     });
//   } catch (error) {
//     console.error("Error proxying Wazuh:", error);
//     const errorMessage = error instanceof Error ? error.message : "Unknown error";
//     return NextResponse.json(
//       { error: `Gagal memuat dashboard: ${errorMessage}` },
//       { status: 500 }
//     );
//   }
// }