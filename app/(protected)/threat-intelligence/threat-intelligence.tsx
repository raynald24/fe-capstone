"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  RefreshCw,
  ExternalLink,
  Shield,
  Plus,
  Edit,
  Trash2,
  Search,
} from "lucide-react";
import axios from "axios";
import api from "@/services/api";
import { AddCase } from "./addCase";
import Link from "next/link";

// --- Interfaces ---
interface Pulse {
  id: string;
  name: string;
  description: string;
  url: string;
  created: string;
  ioc?: string;
}

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
}

interface IOC {
  id: number;
  indicator: string;
}

interface CaseData {
  id: number;
  title: string;
  malware: string;
  date: string;
  description: string;
  impacted_os: string;
  impacted_services: string;
  mitre_techniques: { name: string; description: string }[];
  iocs: IOC[];
  ioc_indicators?: string[]; // Used for creating/updating
  mitigation: string;
  reference_url: string;
}

// --- API Configuration ---
const OTX_API_KEY =
  "bd069c9e5e2a1bc92e231ed8c41f4da4f54c72a0461c51ec1761a9cc54c4bd16";
// const OTX_API_KEY =
//   "0dd86eb0957f530cee650c72460a483a42fb4341f68289967426efd8a45beb9e";
const OTX_BASE_URL = "https://otx.alienvault.com/api/v1";
const NEWS_API_KEY = "8546652ea62d46fdbc952cabceeb7f48";
const NEWS_BASE_URL = "https://newsapi.org/v2/everything";

export function ThreatIntelligence() {
  //Initial state 
  const router = useRouter();
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<CaseData | null>(null);
  const [cases, setCases] = useState<CaseData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  //--Data dummy if fetching erro for Pulse and News--
  const fallbackPulses: Pulse[] = [
    {
      id: "pulse1",
      name: "Ransomware Spike",
      description: "New ransomware detected with IOC 192.168.1.1.",
      url: "https://otx.alienvault.com",
      created: "2025-07-14",
      ioc: "192.168.1.1",
    },
  ];

  const fallbackNews: NewsArticle[] = [
    {
      title: "Sample Cyber News",
      description: "A sample news article about cybersecurity.",
      url: "https://example.com",
      publishedAt: "2025-08-11T00:00:00Z",
    },
  ];

  // ---Define read Data Fetching ---
  const fetchThreatCases = async () => {
    setLoading(true);
    try {
      const response = await api.get("/api/thread-cases"); //for take the data
      setCases(response.data);
    } catch (err) {
      setError("Failed to fetch threat cases.");
      console.error("Error fetching threat cases:", err);
    } finally {
      setLoading(false);
    }
  };


  const fetchPulses = async () => { //focusing get and prosses data
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${OTX_BASE_URL}/pulses/subscribed`, { //fetching get api
        headers: { "X-OTX-API-KEY": OTX_API_KEY },
        params: {
          limit: 15, // Fetch 15 pulses
          sort: "-created", // Sort by newest first
        },
        timeout: 10000,
      });
      const formattedPulses = response.data.results.map((pulse: any) => ({ //take the data and save to the state
        id: pulse.id,
        name: pulse.name || "Untitled",
        description: pulse.description || "No description",
        url: `https://otx.alienvault.com/pulse/${pulse.id}`,
        created: pulse.created.split("T")[0],
        ioc: extractIOC(pulse.description),
      }));
      setPulses(formattedPulses);
    } catch (err: any) {
      setError(
        `Failed to fetch OTX data. Displaying sample data. Details: ${err.message}` //send error if failed fetch data
      );
      setPulses(fallbackPulses); //if error call data dummmy and
      console.error("OTX API Error:", err); //send message err otx api
    }
    setLoading(false);
  };

  const fetchNews = async () => { //focusing get and prosses data
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(NEWS_BASE_URL, { //fetching get api
        params: {
          q: "cybersecurity OR threat OR malware OR phishing",
          sortBy: "publishedAt",
          pageSize: 15,
          apiKey: NEWS_API_KEY,
        },
        timeout: 10000,
      });
      const formattedNews = response.data.articles.map((article: any) => ({  //take the data and save to the state in map
        title: article.title || "Untitled",
        description: article.description || "No description",
        url: article.url,
        publishedAt: article.publishedAt,
      }));
      setNewsArticles(formattedNews);
    } catch (err: any) {
      setError(
        `Failed to fetch NewsAPI data. Displaying sample data. Details: ${err.message}` //send error if failed fetch data
      );
      setNewsArticles(fallbackNews); //if error call data dummmy and
      console.error("NewsAPI Error:", err);
    }
    setLoading(false);
  };

  useEffect(() => { // run fetching and set time every 1 hours
    fetchThreatCases();   //call the fetch
    fetchPulses();
    fetchNews();
    const pulseInterval = setInterval(fetchPulses, 3600000); // Refresh pulses every hour
    const newsInterval = setInterval(fetchNews, 3600000); // Refresh news every hour
    return () => {
      clearInterval(pulseInterval);
      clearInterval(newsInterval);
    };
  }, []);

  // --- Helper Functions ---
  const extractIOC = (text: string | null | undefined): string | undefined => {
    if (!text) return undefined;
    const ipRegex = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/;
    const domainRegex = /(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}/;
    const match = text.match(ipRegex) || text.match(domainRegex);
    return match ? match[0] : undefined;
  };

  // --- Event Handlers ---
  const handleAddSave = async (data: Omit<CaseData, "id" | "iocs">) => {
    setLoading(true);
    try {
      if (editingCase && editingCase.id) {
        await api.put(`/api/thread-cases/${editingCase.id}`, data);
      } else {
        await api.post("/api/thread-cases", data); //for req post to backend
      }
      fetchThreatCases();
      setIsAddOpen(false);
      setEditingCase(null);
    } catch (err) {
      setError("Failed to save the case.");
      console.error("Save case error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (caseData: CaseData) => {
    setEditingCase(caseData);
    setIsAddOpen(true);
  };

  const handleDelete = async (caseId: number) => {
    if (window.confirm("Are you sure you want to delete this case?")) {
      setLoading(true);
      try {
        await api.delete(`/api/thread-cases/${caseId}`);
        fetchThreatCases();
      } catch (err) {
        setError("Failed to delete the case.");
        console.error("Delete case error:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const openAddCaseModal = (ioc?: string) => {
    const initialData = ioc ? { ioc_indicators: [ioc] } : {};
    setEditingCase({ ...initialData } as any);
    setIsAddOpen(true);
  };

  // --- Search and Pagination Functionality ---
  const filteredCases = cases.filter((caseData) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      caseData.title.toLowerCase().includes(searchLower) ||
      caseData.malware.toLowerCase().includes(searchLower) ||
      caseData.description.toLowerCase().includes(searchLower) ||
      caseData.mitre_techniques.some(
        (tech) =>
          tech.name.toLowerCase().includes(searchLower) ||
          tech.description.toLowerCase().includes(searchLower)
      )
    );
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCases = filteredCases.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCases.length / itemsPerPage);
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Threat Intelligence</h2>
        <Button
          onClick={() => {
            fetchPulses();
            fetchNews();
            fetchThreatCases();
          }}
          disabled={loading}
        >
          <RefreshCw
            className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>
      {error && (
        <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>
      )}

      {/* Top Section: Pulses and News */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Cyber Threat News</CardTitle>
            <CardDescription>
              Latest threat intelligence from OTX
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {loading && pulses.length === 0 ? (
                <p>Loading...</p>
              ) : pulses.length === 0 ? (
                <p>No pulses available.</p>
              ) : (
                pulses.map((item) => (          //display that already save the data in the state
                  <div key={item.id} className="border rounded-lg p-4">
                    <h4 className="font-semibold">{item.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {item.description}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <Badge>{item.created}</Badge>
                      <div className="flex gap-2">
                        {item.ioc && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openAddCaseModal(item.ioc)}
                          >
                            <Plus className="h-3 w-3 mr-1" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" asChild>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Latest Cyber Security News</CardTitle>
            <CardDescription>Recent news from NewsAPI</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {loading && newsArticles.length === 0 ? (
                <p>Loading...</p>
              ) : newsArticles.length === 0 ? (
                <p>No news available.</p>
              ) : (
                newsArticles.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <h4 className="font-semibold">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {item.description}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <Badge>{item.publishedAt.split("T")[0]}</Badge>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" asChild>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section: Cases List */}
      <div>
        <Button
          onClick={() => {      //1. create report OPEN THE FORM FROM addcase
            setEditingCase(null);
            setIsAddOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-2" /> Create Cyber Threat
        </Button>
      </div>
      <div className="mt-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle>Threat Report News</CardTitle>
                <CardDescription>Summary of recorded threat report</CardDescription>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search cases..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Malware
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentCases.map((caseData, index) => ( //state react for save the data and display the data
                    <tr key={caseData.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td className="px-6 py-4 break-words max-w-xs text-sm text-gray-900">
                        {caseData.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {caseData.malware}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(caseData.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(caseData)} // trigger handleedit
                        >
                          <Edit className="h-4 w-4 mr-1" /> Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(caseData.id)} //trigger handleDelete
                        >
                          <Trash2 className="h-4 w-4 mr-1" /> Delete
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/threat-intelligence/${caseData.id}`}>
                            More Info
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {currentCases.length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  No cases found matching your search.
                </p>
              )}
            </div>
            {/* Pagination */}
            {filteredCases.length > itemsPerPage && (
              <div className="flex justify-center mt-4 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => paginate(page)}
                    >
                      {page}
                    </Button>
                  )
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Case Dialog */}
      <AddCase
        isOpen={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setEditingCase(null);
        }}
        onSave={handleAddSave} //go to 
        initialData={editingCase}
      />
    </div>
  );
}