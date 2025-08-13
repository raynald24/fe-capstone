"use client";

import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, RefreshCcw } from "lucide-react";
import { ScanSummary } from "./ScanSummary";
import SavedIOCTable from "./SavedIOCTable";
import { useAuth } from "@/hooks/useAuth";
import api from "@/services/api";
import { cleanIOCValue, detectIOCType } from "@/lib/utils";

type ScanResult = {
  source: string;
  result: any;
  risk_level: "low" | "medium" | "high";
  timestamp: string;
};

type Notification = {
  message: string;
  type: "error" | "success";
};

function IOCScanner() {
  const { user, token, isLoading } = useAuth({ redirectTo: "/login" });

  const [iocValue, setIocValue] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [tableRefreshKey, setTableRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const iocType = iocValue ? detectIOCType(iocValue) : null;

  const handleScan = async (source: string) => {
    if (!iocValue.trim() || !token) return;

    setIsScanning(true);
    setNotification(null);
    setScanResult(null);

    const cleanValue = cleanIOCValue(iocValue);
    const type = detectIOCType(cleanValue);

    if (type === "unknown") {
      setNotification({
        message:
          "Format IOC tidak dikenali. Pastikan format IP, domain, URL, atau hash benar.",
        type: "error",
      });
      setIsScanning(false);
      return;
    }

    if (source === "abuseipdb" && type !== "ip_addresses") {
      setNotification({
        message: "AbuseIPDB hanya mendukung alamat IP.",
        type: "error",
      });
      setIsScanning(false);
      return;
    }

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ioc: cleanValue, source, iocType: type }),
      });

      if (!response.ok) {
        const dataError = await response.json();
        throw new Error(
          dataError.error || `Gagal memindai IOC: ${response.status}`
        );
      }
      const result = await response.json();
      setScanResult(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan tak terduga saat memindai.";
      setNotification({ message, type: "error" });
    } finally {
      setIsScanning(false);
      setIsAlertOpen(false);
    }
  };

  const handleSearch = () => {
    setSearchQuery(iocValue); // Set searchQuery dari iocValue
    setIsAlertOpen(false); // Tutup pop-up setelah klik Search
  };

  const handleRefresh = () => {
    setIocValue(""); // Reset input
    setSearchQuery(""); // Reset search query
    setTableRefreshKey((prevKey) => prevKey + 1); // Refresh tabel
  };

  const getEngineDetection = (results: any, engineName: string) => {
    if (!results) return "Tak Terdeteksi";
    const matchedEngine = Object.keys(results).find((key) =>
      key.toLowerCase().includes(engineName.toLowerCase())
    );
    return matchedEngine && results[matchedEngine].category === "malicious"
      ? "Terdeteksi"
      : "Tak Terdeteksi";
  };

  const handleSaveIOC = async () => {
    if (!scanResult || !token || !user) {
      setNotification({
        message: "Tidak ada data scan atau sesi pengguna untuk disimpan.",
        type: "error",
      });
      return;
    }
    setIsSaving(true);
    setNotification(null);
    try {
      const { result } = scanResult;
      const payload = {
        indicator: cleanIOCValue(iocValue),
        description: result.names?.[0] || "Tidak Diketahui",
        verdictMalicious: result.last_analysis_stats?.malicious || 0,
        fortinet: getEngineDetection(result.last_analysis_results, "fortinet"),
        kaspersky: getEngineDetection(
          result.last_analysis_results,
          "kaspersky"
        ),
        eset: getEngineDetection(result.last_analysis_results, "eset"),
        userId: user.id,
      };
      await api.put(`/api/ioc/scan/${payload.indicator}/indicator`, payload);
      setNotification({ message: "IOC berhasil disimpan!", type: "success" });
      setTableRefreshKey((prevKey) => prevKey + 1);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan tak terduga saat menyimpan.";
      setNotification({ message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const NotificationDisplay = () => {
    if (!notification) return null;
    const baseClasses = "p-3 border rounded-md text-sm";
    const typeClasses =
      notification.type === "error"
        ? "bg-destructive/10 border-destructive/20 text-destructive"
        : "bg-green-500/10 border-green-500/20 text-green-700 dark:text-green-400";
    return (
      <div className={`${baseClasses} ${typeClasses}`}>
        <p>{notification.message}</p>
      </div>
    );
  };

  return (
    <div className="space-y-6 p-4 max-w-full">
      <Card className="w-full overflow-hidden shadow-md"> {/* Kembali ke full width, hapus mx-auto dan max-w-4xl */}
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Scan IOC (Indicator of Compromise)</CardTitle>
            <CardDescription>
              Masukkan alamat IP, domain, URL, atau hash (MD5/SHA1/SHA256) untuk
              memindai ancaman.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCcw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex gap-4 items-start">
              <Input
                placeholder="Contoh: 714b31629c37dee57038ca4e52ef65ac, google.com, atau hash file"
                value={iocValue}
                onChange={(e) => setIocValue(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && iocValue && setIsAlertOpen(true)
                }
                className="flex-1"
                disabled={isScanning}
              />
              <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
                <AlertDialogTrigger asChild>
                  <Button
                    disabled={!iocValue || isScanning}
                    className="shrink-0"
                  >
                    {isScanning ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Memindai...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4 mr-2" />
                        Scan
                      </>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="max-w-2xl"> {/* Kembali ke lebar default, tapi batasi biar nggak kelewat */}
                  <AlertDialogHeader>
                    <AlertDialogTitle>Pilih Sumber Scan</AlertDialogTitle>
                    <AlertDialogDescription>
                      Pilih layanan untuk memindai IOC:{" "}
                      <strong className="break-all whitespace-normal">{cleanIOCValue(iocValue)}</strong>
                      {iocType && iocType !== "unknown" && (
                        <p className="mt-2">
                          <Badge variant="outline" className="break-all whitespace-normal">
                            Terdeteksi sebagai: {iocType.replace("_", " ")}
                          </Badge>
                        </p>
                      )}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="flex gap-4 justify-end pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsAlertOpen(false)}
                    >
                      Batal
                    </Button>
                    <Button onClick={() => handleScan("virustotal")}>
                      VirusTotal
                    </Button>
                    <Button onClick={handleSearch}>Search</Button>
                  </div>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
          <NotificationDisplay />
        </CardContent>
      </Card>
      {scanResult && (
        <Card className="w-full overflow-hidden shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Ringkasan Scan</CardTitle>
          </CardHeader>
          <CardContent>
            <ScanSummary
              totalVotes={
                scanResult.result.total_votes || { harmless: 0, malicious: 0 }
              }
              reputation={scanResult.result.reputation || 0}
              lastAnalysisStats={scanResult.result.last_analysis_stats}
              lastAnalysisResults={
                scanResult.result.last_analysis_results || {}
              }
              fileName={iocValue}
              names={scanResult.result.names}
            />
            <Button
              onClick={handleSaveIOC}
              disabled={isSaving}
              className="mt-4"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Menyimpan...
                </>
              ) : (
                "Tambah / Update IOC"
              )}
            </Button>
          </CardContent>
        </Card>
      )}
      {token && (
        <SavedIOCTable
          token={token}
          refreshKey={tableRefreshKey}
          searchQuery={searchQuery}
        />
      )}
    </div>
  );
}

export { IOCScanner };