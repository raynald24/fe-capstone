"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import api from "@/services/api";
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  CheckCircle,
  Calendar,
  Computer,
  Globe,
  FileText,
  Link,
  Target,
  Users,
  ArrowLeft,
  AlertTriangle,
  Search,
  Loader2,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { cleanIOCValue, detectIOCType } from "@/lib/utils";
import { ScanResultSummary } from "./components/scan-result-summary";

interface JwtPayload {
  id: number;
  email: string;
  role: "ADMIN" | "USER";
}

type ScanResultData = {
  source: string;
  result: any;
  risk_level: "low" | "medium" | "high";
  timestamp: string;
};

// --- Interfaces ---
interface IOC {
  id: number;
  indicator: string;
  description: string | null;
  verdictMalicious: number;
  fortinet: string | null;
  kaspersky: string | null;
  eset: string | null;
}

interface CaseData {
  id: number;
  title: number | string;
  malware: string;
  date: string;
  description: string;
  impacted_os: string;
  impacted_services: string;
  mitre_techniques: { name: string; description: string }[];
  iocs: IOC[];
  mitigation: string;
  reference_url: string;
}

// --- Helper Components & Functions ---

/**
 * Renders a styled badge based on the vendor's verdict string.
 * @param verdict - The verdict string (e.g., "Malicious", "Suspicious", "Clean").
 */
const VendorVerdictBadge = ({ verdict }: { verdict: string | null }) => {
  const normalizedVerdict = verdict?.toLowerCase() || "unknown";

  let colorClasses = "bg-gray-100 text-gray-800"; // Default for unknown/null
  if (normalizedVerdict.includes("malicious")) {
    colorClasses = "bg-red-100 text-red-800";
  } else if (normalizedVerdict.includes("suspicious")) {
    colorClasses = "bg-yellow-100 text-yellow-800";
  } else if (normalizedVerdict.includes("tak terdeteksi") || normalizedVerdict.includes("undetected") || normalizedVerdict.includes("clean")) {
    colorClasses = "bg-green-100 text-green-800";
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold ${colorClasses}`}
    >
      {verdict || ""}
    </span>
  );
};

function MoreInfoContent() {
  const searchParams = useParams();
  const caseId = searchParams.caseId;
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [selectedIocForScan, setSelectedIocForScan] = useState<IOC | null>(
    null
  );
  const [isMitreIframeOpen, setIsMitreIframeOpen] = useState(false); //initial state iframe

  const fetchCaseDetails = async () => {
    if (!caseId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/thread-cases/${caseId}`); //get teq to routes
      setCaseData(response.data);
    } catch (err) {
      setError("Failed to fetch case details. Please try again.");
      console.error("Fetch case details error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (caseId) {
      fetchCaseDetails(); //call fetchcasedetail
    } else {
      setError("No case ID provided.");
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId]);

  const handleScanComplete = () => {
    fetchCaseDetails(); // Re-fetch data to show updates
  };

  const openScanModal = (ioc: IOC) => {
    setSelectedIocForScan(ioc);
    setIsScanModalOpen(true);
  };

  const handleMitreLinkClick = () => {
    setIsMitreIframeOpen(true);
  };

  const closeMitreIframe = () => {
    setIsMitreIframeOpen(false);
  };

  if (loading) {
    return <div className="p-6">Loading case details...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  if (!caseData) {
    return <div className="p-6">No case data found.</div>;
  }

  const getThreatLevel = (iocs: IOC[]) => {
    const maliciousCount = iocs.filter(
      (ioc) => ioc.verdictMalicious > 0
    ).length;
    if (maliciousCount > 5) return { text: "Critical", color: "bg-red-500" };
    if (maliciousCount > 0) return { text: "High", color: "bg-orange-500" };
    return { text: "Medium", color: "bg-yellow-500" };
  };

  const threatLevel = getThreatLevel(caseData.iocs);
  const maliciousIOCs = caseData.iocs.filter(
    (ioc) => ioc.verdictMalicious > 0
  ).length;
  const cleanIOCs = caseData.iocs.length - maliciousIOCs;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Section 1: Case Details */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold">Detail Kasus</h2>
        </div>

        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Informasi Dasar
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-semibold text-gray-600">
                  Judul Berita
                </label>
                <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">
                  {caseData.title}
                </p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600">
                  Keluarga Malware
                </label>
                <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg font-mono">
                  {caseData.malware}
                </p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Tanggal Ditemukan
                </label>
                <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">
                  {new Date(caseData.date).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        <Card>
          <CardHeader>
            <CardTitle>Deskripsi</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed p-4 bg-gray-50 rounded-lg">
              {caseData.description}
            </p>
          </CardContent>
        </Card>

        {/* Impact Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Analisis Dampak
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-semibold text-gray-600 flex items-center gap-1 mb-3">
                  <Computer className="w-4 h-4" />
                  Sistem Operasi yang Terdampak
                </label>
                <div className="flex flex-wrap gap-2">
                  {caseData.impacted_os.split(",").map((os, i) => (
                    <Badge key={i} variant="secondary" className="mb-1">
                      {os.trim()}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 flex items-center gap-1 mb-3">
                  <Globe className="w-4 h-4" />
                  Layanan yang Terdampak
                </label>
                <div className="flex flex-wrap gap-2">
                  {caseData.impacted_services.split(",").map((service, i) => (
                    <Badge key={i} variant="secondary" className="mb-1">
                      {service.trim()}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* MITRE ATT&CK Techniques */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6" />
              Teknik MITRE ATT&CK
              <Button
                variant="outline"
                size="sm"
                className="ml-2 bg-black text-white hover:bg-gray-700 hover:text-"
                onClick={handleMitreLinkClick}
              >
                Go Threat Hunting
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">No</TableHead>
                    <TableHead className="w-20">ID Teknik</TableHead>
                    <TableHead>Nama Teknik</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {caseData.mitre_techniques.map((tech, index) => (
                    <TableRow key={index}>
                      <TableCell className="text-center">{index + 1}</TableCell>
                      <TableCell className="font-mono">{tech.name}</TableCell>
                      <TableCell>{tech.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* MITRE ATT&CK Iframe */}
        {isMitreIframeOpen && (
          <div className="fixed top-16 right-4 w-[45rem] h-[28rem] bg-white shadow-2xl rounded-lg overflow-hidden z-50 border border-gray-200">
            <div className="flex justify-end p-0 bg-gray-100">
              <Button
                variant="ghost"
                size="sm"
                onClick={closeMitreIframe}
                className="text-gray-600 hover:text-gray-800 hover:bg-gray-200"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <iframe
              src="https://attack.mitre.org/"
              className="w-full h-[calc(100%-2rem)] border-0"
              title="MITRE ATT&CK"
            />
          </div>
        )}

        {/* Mitigation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Strategi Mitigasi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
              <pre className="text-sm leading-relaxed whitespace-pre-wrap text-gray-700">
                {caseData.mitigation}
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* Reference */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link className="w-5 h-5" />
              Referensi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <a
              href={caseData.reference_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 underline text-sm break-all inline-flex items-center gap-1"
            >
              {caseData.reference_url}
              <Link className="w-3 h-3" />
            </a>
          </CardContent>
        </Card>
      </div>

      {/* Section 2: IOC Analysis */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-red-600" />
          <h2 className="text-2xl font-bold">Hasil Analisis IOC</h2>
        </div>

        {/* IOC Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="text-center p-4">
              <div className="text-2xl font-bold text-blue-600">
                {caseData.iocs.length}
              </div>
              <div className="text-sm text-gray-600">Total IOC</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-4">
              <div className="text-2xl font-bold text-red-600">
                {maliciousIOCs}
              </div>
              <div className="text-sm text-gray-600">Terdeteksi</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-4">
              <div className="text-2xl font-bold text-green-600">
                {cleanIOCs}
              </div>
              <div className="text-sm text-gray-600">Tak Terdeteksi</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-4">
              <div
                className={`text-2xl font-bold ${threatLevel.color.replace(
                  "bg-",
                  "text-"
                )}`}
              >
                {threatLevel.text}
              </div>
              <div className="text-sm text-gray-600">Tingkat Risiko</div>
            </CardContent>
          </Card>
        </div>

        {/* IOC Table */}
        <Card>
          <CardHeader>
            <CardTitle>Hasil Pindai IOC Terperinci</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No</TableHead>
                    <TableHead>Indikator</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead>Verdict</TableHead>
                    <TableHead>Fortinet</TableHead>
                    <TableHead>Kaspersky</TableHead>
                    <TableHead>ESET</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {caseData.iocs.map((ioc, index) => (
                    <TableRow key={ioc.id}>
                      <TableCell className="text-center">{index + 1}</TableCell>
                      <TableCell className="break-all max-w-48 whitespace-normal font-mono text-xs">
                        {ioc.indicator}
                      </TableCell>
                      <TableCell className="break-words max-w-64 whitespace-normal text-sm">
                        {ioc.description || ""}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold $$
                            {ioc.verdictMalicious > 0
                              ? "bg-red-100 text-red-800"
                              : "bg-green-100 text-green-800"}
                          }`.replace("$$", "")}
                        >
                          {ioc.verdictMalicious}
                        </span>
                      </TableCell>
                      <TableCell>
                        <VendorVerdictBadge verdict={ioc.fortinet} />
                      </TableCell>
                      <TableCell>
                        <VendorVerdictBadge verdict={ioc.kaspersky} />
                      </TableCell>
                      <TableCell>
                        <VendorVerdictBadge verdict={ioc.eset} />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openScanModal(ioc)}
                        >
                          <Search className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Additional Warnings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              Peringatan Tambahan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-yellow-700 bg-yellow-50 p-4 rounded-lg">
              Perhatikan bahwa IOC berbahaya dapat menyebar ke jaringan lain.
              Lakukan pemindaian lebih lanjut untuk mencegah penyebaran.
            </p>
          </CardContent>
        </Card>
      </div>

      <ScanIOCModal
        ioc={selectedIocForScan}
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        onScanComplete={handleScanComplete}
      />
    </div>
  );
}

const ScanIOCModal = ({
  ioc,
  isOpen,
  onClose,
  onScanComplete,
}: {
  ioc: IOC | null;
  isOpen: boolean;
  onClose: () => void;
  onScanComplete: () => void;
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const storedToken = Cookies.get("auth_token");
    if (storedToken) {
      setToken(storedToken);
      console.log("Token found in Cookies:", storedToken);
      try {
        const decoded = jwtDecode<JwtPayload>(storedToken);
        setUserId(decoded.id);
        console.log("Decoded User ID:", decoded.id);
      } catch (error) {
        console.error("Error decoding token:", error);
        setErrorMessage("Invalid token.");
        router.push("/login");
      }
    } else {
      console.log("No token in Cookies, redirecting to login");
      setErrorMessage("You need to login to save IOC.");
      router.push("/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    // Reset state when modal is opened or closed
    setScanResult(null);
    setError(null);
    setIsScanning(false);
  }, [isOpen]);

  const handleScan = async () => {
    if (!ioc) return;
    setIsScanning(true);
    setError(null);
    setScanResult(null);

    try {
      const source = "virustotal";
      const cleanValue = cleanIOCValue(ioc.indicator);
      const iocType = detectIOCType(cleanValue);

      if (iocType === "unknown") {
        throw new Error(
          "Format IOC tidak dikenali. Pastikan format IP, domain, URL, atau hash benar."
        );
      }

      // This endpoint needs to be created on your backend.
      // It should take an indicator and return a fresh scan result.
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ ioc: cleanValue, source, iocType }),
      });

      if (!response.ok) {
        const dataError = await response.json().catch(() => ({}));
        throw new Error(
          dataError.error || `Gagal memindai IOC: ${response.status}`
        );
      }

      const result = await response.json();

      console.log("RESULT DATA::", result);

      setScanResult(result);
    } catch (err) {
      setError(
        "Failed to scan the IOC. The external API might be unavailable."
      );
      console.error("Rescan error:", err);
    } finally {
      setIsScanning(false);
    }
  };

  const getEngineDetection = (results: any, engineName: string) => {
    if (!results) return "Tak Terdeteksi";
    const normalizedEngineName = engineName.toLowerCase();
    const matchedEngine = Object.keys(results).find((key) =>
      key.toLowerCase().includes(normalizedEngineName)
    );
    const engineResult = matchedEngine
      ? results[matchedEngine]
      : { category: "undetected" };
    return engineResult.category === "malicious" ? "Terdeteksi" : "Tak Terdeteksi";
  };

  const handleUpdate = async () => {
    if (!ioc || !scanResult) return;

    const updatedData = {
      description: scanResult.result.names?.[0] || ioc.description || "Tidak Diketahui",
      verdictMalicious: scanResult.result.last_analysis_stats?.malicious || 0,
      fortinet: getEngineDetection(
        scanResult.result.last_analysis_results,
        "fortinet"
      ),
      kaspersky: getEngineDetection(
        scanResult.result.last_analysis_results,
        "kaspersky"
      ),
      eset: getEngineDetection(scanResult.result.last_analysis_results, "eset"),
    };

    try {
      await api.put(`/api/ioc/scan/${ioc.id}`, updatedData);
      onScanComplete();
      onClose();
    } catch (err) {
      setError("Failed to update the IOC with new scan data.");
      console.error("Update IOC error:", err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {/* Fix utama: batasi tinggi modal dan aktifkan scrolling pada isi */}
      <DialogContent className="!max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="break-words">Scan IOC: {ioc?.indicator}</DialogTitle>
          <DialogDescription>
            Run a new scan to get the latest threat information for this
            indicator.
          </DialogDescription>
        </DialogHeader>

        {/* Konten modal dapat discroll tanpa memecah layout */}
        <div className="py-4 space-y-4 max-h-[60vh] overflow-auto">
          {!scanResult && !isScanning && (
            <Button onClick={handleScan} className="w-full">
              <Search className="w-4 h-4 mr-2" />
              Start Scan
            </Button>
          )}

          {isScanning && (
            <div className="flex justify-center items-center p-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="ml-4">Scanning in progress...</p>
            </div>
          )}

          {error && <p className="text-red-600 text-sm">{error}</p>}

          {scanResult && (
            <div className="space-y-4">
              {/* Bungkus ScanResultSummary agar tidak memecah modal */}
              <div className="max-h-[44vh] overflow-auto">
                <ScanResultSummary result={scanResult.result} indicator={ioc?.indicator || ""} />
              </div>

              <Button onClick={handleUpdate} className="w-full">
                Update IOC with these results
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function MoreInfoPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.history.back()}
            className="mr-2"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Kembali
          </Button>
          <h1 className="text-lg font-semibold">Informasi Lebih Lanjut</h1>
        </header>
        <Suspense fallback={<div className="p-6">Loading...</div>}>
          <MoreInfoContent />
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  );
}
