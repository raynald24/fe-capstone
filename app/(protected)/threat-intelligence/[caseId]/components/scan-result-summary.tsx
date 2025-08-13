import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, CheckCircle, Shield } from "lucide-react";

export const ScanResultSummary = ({
  result,
  indicator,
}: {
  result: any;
  indicator: string;
}) => {
  const lastAnalysisStats = result.last_analysis_stats || {
    harmless: 0,
    malicious: 0,
    suspicious: 0,
    undetected: 0,
    timeout: 0,
  };
  const totalVotes = result.total_votes || { harmless: 0, malicious: 0 };
  const lastAnalysisResults = result.last_analysis_results || {};
  const names = result.names || [];
  const reputation = result.reputation || 0;

  const totalEngines = Object.values(lastAnalysisStats).reduce(
    (sum: number, val: any) => sum + val,
    0
  );
  const securityScore =
    totalEngines > 0
      ? Math.round((lastAnalysisStats.harmless / totalEngines) * 100)
      : 0;

  const getSecurityIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="h-6 w-6 text-green-500" />;
    if (score >= 50) return <Shield className="h-6 w-6 text-yellow-500" />;
    return <AlertTriangle className="h-6 w-6 text-red-500" />;
  };

  const getEngineDetection = (engineName: string) => {
    const normalizedEngineName = engineName.toLowerCase();
    const matchedEngineKey = Object.keys(lastAnalysisResults).find((key) =>
      key.toLowerCase().includes(normalizedEngineName)
    );
    const engineResult = matchedEngineKey
      ? lastAnalysisResults[matchedEngineKey]
      : { category: "undetected" };
    return engineResult.category === "malicious"
      ? "Terdeteksi"
      : "Tidak Terdeteksi";
  };

  return (
    <Card className="w-full border-0 shadow-none">
      <CardHeader className="px-1">
        <CardTitle>Scan Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-1">
        <div className="flex items-center justify-between">
          <span className="font-medium">Security Score</span>
          <Badge
            variant={
              securityScore >= 80
                ? "secondary"
                : securityScore >= 50
                ? "default"
                : "destructive"
            }
            className="flex items-center gap-2"
          >
            {getSecurityIcon(securityScore)}
            <span className="ml-2">{securityScore}%</span>
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-medium">Reputation</span>
          <Badge variant={reputation >= 0 ? "secondary" : "destructive"}>
            {reputation}
          </Badge>
        </div>
        <div className="text-sm text-muted-foreground space-y-1">
          <p>
            Total Votes: {totalVotes.harmless} Harmless, {totalVotes.malicious}{" "}
            Malicious
          </p>
          <p>
            Analysis: {lastAnalysisStats.malicious} Malicious,{" "}
            {lastAnalysisStats.suspicious} Suspicious,{" "}
            {lastAnalysisStats.harmless} Harmless
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse border border-border">
            <thead>
              <tr className="bg-muted">
                <th className="border p-2 text-left">Indicator</th>
                <th className="border p-2 text-left">Description</th>
                <th className="border p-2 text-left">Verdict</th>
                <th className="border p-2 text-left">Fortinet</th>
                <th className="border p-2 text-left">Kaspersky</th>
                <th className="border p-2 text-left">ESET</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border p-2 font-mono text-xs">{indicator}</td>
                <td className="border p-2">
                  {names.length > 0 ? names[0] : "N/A"}
                </td>
                <td className="border p-2">
                  <Badge
                    variant={
                      lastAnalysisStats.malicious > 0
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {lastAnalysisStats.malicious}
                  </Badge>
                </td>
                <td className="border p-2">
                  <Badge
                    variant={
                      getEngineDetection("fortinet") === "Terdeteksi"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {getEngineDetection("fortinet")}
                  </Badge>
                </td>
                <td className="border p-2">
                  <Badge
                    variant={
                      getEngineDetection("kaspersky") === "Terdeteksi"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {getEngineDetection("kaspersky")}
                  </Badge>
                </td>
                <td className="border p-2">
                  <Badge
                    variant={
                      getEngineDetection("eset") === "Terdeteksi"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {getEngineDetection("eset")}
                  </Badge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
