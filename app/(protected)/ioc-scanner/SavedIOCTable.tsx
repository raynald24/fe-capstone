"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { Loader2 } from "lucide-react";
import ScanSummary from "./ScanSummary";

interface IOC {
  id: number;
  indicator: string;
  description: string;
  verdictMalicious: number;
  fortinet: string;
  kaspersky: string;
  eset: string;
}

interface SavedIOCTableProps {
  token: string | null;
  refreshKey: number;
  searchQuery?: string;
}

export default function SavedIOCTable({
  token,
  refreshKey,
  searchQuery,
}: SavedIOCTableProps) {
  const [iocs, setIocs] = useState<IOC[]>([]);
  const [filteredIocs, setFilteredIocs] = useState<IOC[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIOC, setSelectedIOC] = useState<IOC | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  useEffect(() => {
    const fetchIOCs = async () => {
      if (!token) {
        setIsLoading(false);
        setError("Token autentikasi tidak ditemukan.");
        return;
      }

      setIsLoading(true);
      try {
        const response = await api.get("/api/ioc", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const fetchedIocs = response.data || [];
        if (searchQuery) {
          const matchedIocs = fetchedIocs.filter((ioc: IOC) =>
            ioc.indicator.toLowerCase().includes(searchQuery.toLowerCase())
          );
          setFilteredIocs(matchedIocs);
        } else {
          setFilteredIocs(fetchedIocs);
        }
        setIocs(fetchedIocs);
        setError(null);
        setCurrentPage(1); // Reset ke halaman pertama tiap fetch
      } catch (err) {
        console.error("Error fetching IOCs:", err);
        setError("Gagal mengambil daftar IOC.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchIOCs();
  }, [token, refreshKey, searchQuery]);

  const deleteIOC = async (id: number) => {
    if (!token) {
      setError("Token autentikasi tidak ditemukan.");
      return;
    }

    if (window.confirm("Apakah Anda yakin ingin menghapus IOC ini?")) {
      try {
        await api.delete(`/api/ioc/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const updatedIocs = iocs.filter((ioc) => ioc.id !== id);
        const updatedFiltered = filteredIocs.filter((ioc) => ioc.id !== id);
        setIocs(updatedIocs);
        setFilteredIocs(updatedFiltered);
        if (selectedIOC?.id === id) {
          setSelectedIOC(null);
        }
      } catch (err) {
        console.error("Error deleting IOC:", err);
        setError("Gagal menghapus IOC.");
      }
    }
  };

  const getVerdictBadge = (value: number | string) => {
    if (typeof value === "number") {
      const badgeClass = `inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold ${
        value > 0
          ? "bg-red-200 text-red-800 dark:bg-red-700 dark:text-red-100"
          : "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
      }`;
      return <span className={badgeClass}>{value}</span>;
    } else {
      const isDetected = value === "Terdeteksi";
      const badgeClass = `inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold ${
        isDetected
          ? "bg-red-200 text-red-800 dark:bg-red-700 dark:text-red-100"
          : "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
      }`;
      return <span className={badgeClass}>{value}</span>;
    }
  };

  const mapIOCToScanSummaryProps = (ioc: IOC) => {
    const maliciousCount = ioc.verdictMalicious;
    const harmlessCount = maliciousCount > 0 ? 0 : 1;
    return {
      totalVotes: {
        harmless: harmlessCount,
        malicious: maliciousCount,
      },
      reputation: 0,
      lastAnalysisStats: {
        harmless: harmlessCount,
        malicious: maliciousCount,
        suspicious: 0,
        undetected:
          ioc.fortinet === "Tidak Terdeteksi" &&
          ioc.kaspersky === "Tidak Terdeteksi" &&
          ioc.eset === "Tidak Terdeteksi"
            ? 1
            : 0,
        timeout: 0,
      },
      lastAnalysisResults: {
        fortinet: {
          result: ioc.fortinet,
          category: ioc.fortinet === "Terdeteksi" ? "malicious" : "undetected",
        },
        kaspersky: {
          result: ioc.kaspersky,
          category: ioc.kaspersky === "Terdeteksi" ? "malicious" : "undetected",
        },
        eset: {
          result: ioc.eset,
          category: ioc.eset === "Terdeteksi" ? "malicious" : "undetected",
        },
      },
      fileName: ioc.indicator,
      names: [ioc.description],
    };
  };

  // Hitung data yang tampil per halaman
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredIocs.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(filteredIocs.length / itemsPerPage);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-10">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {selectedIOC && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Detail IOC</h2>
            <Button variant="outline" onClick={() => setSelectedIOC(null)}>
              Tutup
            </Button>
          </div>
          <ScanSummary {...mapIOCToScanSummaryProps(selectedIOC)} />
        </div>
      )}

      {error && <p className="text-destructive mb-4">{error}</p>}
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">No</TableHead>
              <TableHead className="w-48">Indikator</TableHead>
              <TableHead className="w-64">Deskripsi</TableHead>
              <TableHead className="w-20">Verdict</TableHead>
              <TableHead className="w-24">Fortinet</TableHead>
              <TableHead className="w-24">Kaspersky</TableHead>
              <TableHead className="w-20">ESET</TableHead>
              <TableHead className="w-20">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentItems.length > 0 ? (
              currentItems.map((ioc, index) => (
                <TableRow
                  key={ioc.id}
                  onClick={() => setSelectedIOC(ioc)}
                  className="cursor-pointer hover:bg-muted"
                >
                  <TableCell className="text-center">
                    {indexOfFirstItem + index + 1}
                  </TableCell>
                  <TableCell className="break-all max-w-48 whitespace-normal">
                    {ioc.indicator}
                  </TableCell>
                  <TableCell className="break-words max-w-64 whitespace-normal">
                    {ioc.description}
                  </TableCell>
                  <TableCell>{getVerdictBadge(ioc.verdictMalicious)}</TableCell>
                  <TableCell>{getVerdictBadge(ioc.fortinet)}</TableCell>
                  <TableCell>{getVerdictBadge(ioc.kaspersky)}</TableCell>
                  <TableCell>{getVerdictBadge(ioc.eset)}</TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteIOC(ioc.id);
                      }}
                    >
                      Hapus
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  {searchQuery
                    ? `Tidak ada IOC dengan indikator "${searchQuery}" ditemukan.`
                    : "Tidak ada data IOC yang tersimpan."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 space-x-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
          >
            Prev
          </Button>
          {[...Array(totalPages)].map((_, idx) => (
            <Button
              key={idx}
              variant={currentPage === idx + 1 ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentPage(idx + 1)}
            >
              {idx + 1}
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
