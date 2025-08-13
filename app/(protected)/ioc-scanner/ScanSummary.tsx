"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Shield } from "lucide-react";

type ScanSummaryProps = {
  totalVotes: { harmless: number; malicious: number };
  reputation: number;
  lastAnalysisStats: { harmless: number; malicious: number; suspicious: number; undetected: number; timeout: number };
  lastAnalysisResults?: Record<string, { result: string; category: string }>;
  fileName?: string;
  names?: string[];
};

export function ScanSummary({ totalVotes, reputation, lastAnalysisStats, lastAnalysisResults, fileName, names }: ScanSummaryProps) {
  const totalMesin = Object.values(lastAnalysisStats).reduce((sum, val) => sum + val, 0);
  const skorKeamanan = totalMesin > 0 ? Math.round((lastAnalysisStats.harmless / totalMesin) * 100) : 0;

  const dapatkanWarnaVerdict = (verdict: number) => {
    if (verdict >= 20) return "destructive";
    if (verdict >= 10) return "default";
    return "secondary";
  };

  const dapatkanIkonKeamanan = (skor: number) => {
    if (skor >= 80) return <CheckCircle className="h-6 w-6 text-green-500" />;
    if (skor >= 50) return <Shield className="h-6 w-6 text-yellow-500" />;
    return <AlertTriangle className="h-6 w-6 text-red-500" />;
  };

  const hitungVerdict = () => {
    return lastAnalysisStats.malicious;
  };

  const dapatkanDeteksiMesin = (namaMesin: string) => {
    if (!lastAnalysisResults) return { verdict: 0, terdeteksi: "Tidak Terdeteksi" };
    const namaMesinNormalisasi = namaMesin.toLowerCase();
    const kecocokanMesin = Object.keys(lastAnalysisResults).find((key) =>
      key.toLowerCase().includes(namaMesinNormalisasi)
    );
    const hasilMesin = kecocokanMesin
      ? lastAnalysisResults[kecocokanMesin]
      : { result: "N/A", category: "undetected" };
    return {
      verdict: hasilMesin.category === "malicious" ? hitungVerdict() : 0,
      terdeteksi: hasilMesin.category === "malicious" ? "Terdeteksi" : "Tidak Terdeteksi",
    };
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Ringkasan Pemindaian</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {fileName && (
          <div className="flex items-center justify-between">
            <span className="font-medium">Nama File</span>
            <Badge variant="outline" className="mb-1">
              {fileName}
            </Badge>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="font-medium">Skor Keamanan</span>
          <Badge
            variant={skorKeamanan >= 80 ? "secondary" : skorKeamanan >= 50 ? "default" : "destructive"}
            className="flex items-center"
          >
            {dapatkanIkonKeamanan(skorKeamanan)}
            <span className="ml-2">{skorKeamanan}%</span>
          </Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-medium">Reputasi komunitas</span>
          <Badge
            variant={reputation >= 500 ? "secondary" : reputation >= 0 ? "default" : "destructive"}
            className="flex items-center"
          >
            {reputation}
          </Badge>
        </div>

        <div className="text-sm text-muted-foreground space-y-1">
          <p>Total Suara: {totalVotes.harmless} Aman, {totalVotes.malicious} Berbahaya</p>
          <p>
            Analisis: {lastAnalysisStats.harmless} Aman, {lastAnalysisStats.malicious} Berbahaya,{" "}
            {lastAnalysisStats.suspicious} Mencurigakan, {lastAnalysisStats.undetected} Tidak Terdeteksi
          </p>
        </div>

        {fileName && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm border-collapse border border-border">
              <thead>
                <tr className="bg-muted">
                  <th className="border p-2 text-left min-w-[150px]">Indikator Kompromi</th>
                  <th className="border p-2 text-left min-w-[150px]">Deskripsi</th>
                  <th className="border p-2 text-left min-w-[120px]">Verdict Malicious</th>
                  <th className="border p-2 text-left min-w-[100px]">Fortinet</th>
                  <th className="border p-2 text-left min-w-[100px]">Kaspersky</th>
                  <th className="border p-2 text-left min-w-[100px]">ESET</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border p-2">{fileName}</td>
                  <td className="border p-2">{names && names.length > 0 ? names[0] : "File Tidak Diketahui"}</td>
                  <td className="border p-2">
                    <Badge variant={dapatkanWarnaVerdict(hitungVerdict())}>{hitungVerdict()}</Badge>
                  </td>
                  <td className="border p-2">
                    <Badge
                      variant={dapatkanDeteksiMesin("fortinet").terdeteksi === "Terdeteksi" ? "destructive" : "secondary"}
                    >
                      {dapatkanDeteksiMesin("fortinet").terdeteksi}
                    </Badge>
                  </td>
                  <td className="border p-2">
                    <Badge
                      variant={dapatkanDeteksiMesin("kaspersky").terdeteksi === "Terdeteksi" ? "destructive" : "secondary"}
                    >
                      {dapatkanDeteksiMesin("kaspersky").terdeteksi}
                    </Badge>
                  </td>
                  <td className="border p-2">
                    <Badge
                      variant={dapatkanDeteksiMesin("eset").terdeteksi === "Terdeteksi" ? "destructive" : "secondary"}
                    >
                      {dapatkanDeteksiMesin("eset").terdeteksi}
                    </Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default ScanSummary;