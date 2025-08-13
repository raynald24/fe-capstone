import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { ioc, source, iocType } = await req.json();

  if (!ioc || !source || !iocType) {
    return new Response(JSON.stringify({ error: "IOC, sumber, atau tipe IOC tidak ditemukan" }), {
      status: 400,
    });
  }

  const VT_API_KEY = process.env.VT_API_KEY;
  const ABUSEIPDB_API_KEY = process.env.ABUSEIPDB_API_KEY;

  if (!VT_API_KEY || !ABUSEIPDB_API_KEY) {
    return new Response(
      JSON.stringify({ error: "API key tidak ditemukan dalam environment variables" }),
      { status: 500 }
    );
  }

  try {
    let result;
    if (source === "virustotal") {
      result = await scanWithVirusTotal(ioc, iocType, VT_API_KEY);
    } else if (source === "abuseipdb") {
      result = await scanWithAbuseIPDB(ioc, ABUSEIPDB_API_KEY);
    } else {
      throw new Error("Sumber pemindaian tidak dikenali");
    }

    return new Response(JSON.stringify(result), { status: 200 });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Gagal memproses pemindaian" }),
      { status: 500 }
    );
  }
}

async function scanWithVirusTotal(ioc: string, iocType: string, apiKey: string) {
  let apiUrl = "";

  switch (iocType) {
    case "ip_addresses":
      apiUrl = `https://www.virustotal.com/api/v3/ip_addresses/${ioc}`;
      break;
    case "domains":
      apiUrl = `https://www.virustotal.com/api/v3/domains/${ioc}`;
      break;
    case "files":
      apiUrl = `https://www.virustotal.com/api/v3/files/${ioc}`;
      break;
    case "urls":
      const urlId = btoa(ioc).replace(/=/g, "");
      apiUrl = `https://www.virustotal.com/api/v3/urls/${urlId}`;
      break;
    default:
      throw new Error(`Tipe IOC tidak didukung: ${iocType}`);
  }

  const response = await fetch(apiUrl, {
    method: "GET",
    headers: {
      "x-apikey": apiKey,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();

  const attributes = data.data?.attributes || {};
  const stats = attributes.last_analysis_stats || {
    harmless: 0,
    malicious: 0,
    suspicious: 0,
    undetected: 0,
    timeout: 0,
  };

  const riskLevel = stats.malicious > 0 ? "high" : stats.suspicious > 0 ? "medium" : "low";

  return {
    source: "VirusTotal",
    result: {
      last_analysis_stats: stats,
      last_analysis_results: attributes.last_analysis_results || {},
      total_votes: attributes.total_votes || { harmless: 0, malicious: 0 },
      reputation: attributes.reputation || 0,
      categories: attributes.categories || {},
      names: attributes.names || [],
    },
    risk_level: riskLevel,
    timestamp: new Date().toISOString(),
  };
}

async function scanWithAbuseIPDB(ip: string, apiKey: string) {
  const params = new URLSearchParams({
    ipAddress: ip,
    maxAgeInDays: "90",
    verbose: "true",
  });

  const response = await fetch(`https://api.abuseipdb.com/api/v2/check?${params}`, {
    method: "GET",
    headers: {
      "Key": apiKey,
      "Accept": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.errors?.[0]?.detail || `HTTP ${response.status}`);
  }

  const data = await response.json();

  const abuseData = data.data || {};
  const abuseScore = abuseData.abuseConfidenceScore || 0;
  const riskLevel = abuseScore > 75 ? "high" : abuseScore > 25 ? "medium" : "low";

  return {
    source: "AbuseIPDB",
    result: {
      abuseConfidenceScore: abuseScore,
      ipAddress: abuseData.ipAddress,
      countryCode: abuseData.countryCode,
      countryName: abuseData.countryName,
      totalReports: abuseData.totalReports,
      numDistinctUsers: abuseData.numDistinctUsers,
      lastReportedAt: abuseData.lastReportedAt,
      whitelisted: abuseData.whitelisted,
      usageType: abuseData.usageType,
      isp: abuseData.isp,
    },
    risk_level: riskLevel,
    timestamp: new Date().toISOString(),
  };
}