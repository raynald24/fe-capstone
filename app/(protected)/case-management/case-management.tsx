"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash, X, Search } from "lucide-react";
import api from "@/services/api";
import { AxiosError } from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSearchParams, useRouter } from "next/navigation";

enum CaseSeverity {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

enum CasePriority {
  P1 = "P1",
  P2 = "P2",
  P3 = "P3",
  P4 = "P4",
}

enum CaseStatus {
  NEW = "NEW",
  TRIAGE = "TRIAGE",
  IN_PROGRESS = "IN_PROGRESS",
  ESCALATED = "ESCALATED",
  CLOSED = "CLOSED",
  FALSE_POSITIVE = "FALSE_POSITIVE",
}

interface Case {
  id: number;
  title: string;
  description: string;
  severity: CaseSeverity;
  priority: CasePriority;
  status: CaseStatus;
  category: string;
  source: string;
  responsible?: string;
  assignedToId?: number;
  createdAt: string;
  updatedAt: string;
  assignedTo?: {
    id: number;
    name: string | null;
    email: string;
  };
}

interface CaseForm {
  title: string;
  description: string;
  severity: CaseSeverity;
  priority: CasePriority;
  status: CaseStatus;
  category: string;
  source: string;
  responsible?: string;
  assignedToId?: number | null;
}

interface ErrorResponse {
  message: string;
}

export function CaseManagement() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [newCase, setNewCase] = useState<CaseForm>({
    title: "",
    description: "",
    severity: CaseSeverity.MEDIUM,
    priority: CasePriority.P3,
    status: CaseStatus.NEW,
    category: "Suspicious Activity",
    source: "SIEM",
    responsible: "",
    assignedToId: null,
  });
  const [selectedCaseDetails, setSelectedCaseDetails] = useState<Case | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const casesPerPage = 10;

  useEffect(() => {
    // Initialize search term from URL parameters
    const search = searchParams.get('search');
    if (search) {
      setSearchTerm(search);
    }
    fetchCases();
  }, [searchParams]);

  const fetchCases = async () => {
    try {
      const response = await api.get<Case[]>("/api/cases");
      setCases(response.data);
    } catch (error: any) {
      const err = error as AxiosError<ErrorResponse>;
      console.error("Failed to fetch cases:", err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || "Failed to fetch cases");
    }
  };

  const handleCreateCase = async () => {
    try {
      await api.post("/api/cases", newCase);
      setIsCreateDialogOpen(false);
      setNewCase({
        title: "",
        description: "",
        severity: CaseSeverity.MEDIUM,
        priority: CasePriority.P3,
        status: CaseStatus.NEW,
        category: "Suspicious Activity",
        source: "SIEM",
        responsible: "",
        assignedToId: null,
      });
      fetchCases();
      toast.success("Case created successfully!");
    } catch (error: any) {
      const err = error as AxiosError<ErrorResponse>;
      console.error("Failed to create case:", err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || "Failed to create case");
    }
  };

  const handleEditCase = async () => {
    if (!selectedCase) return;
    try {
      await api.put(`/api/cases/${selectedCase.id}`, newCase);
      setIsEditDialogOpen(false);
      setSelectedCase(null);
      setNewCase({
        title: "",
        description: "",
        severity: CaseSeverity.MEDIUM,
        priority: CasePriority.P3,
        status: CaseStatus.NEW,
        category: "Suspicious Activity",
        source: "SIEM",
        responsible: "",
        assignedToId: null,
      });
      fetchCases();
      toast.success("Case updated successfully!");
    } catch (error: any) {
      const err = error as AxiosError<ErrorResponse>;
      console.error("Failed to update case:", err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || "Failed to update case");
    }
  };

  const handleDeleteCase = async (id: number) => {
    if (!confirm("Are you sure you want to delete this case?")) return;
    try {
      await api.delete(`/api/cases/${id}`);
      fetchCases();
      toast.success("Case deleted successfully!");
      if (selectedCaseDetails && selectedCaseDetails.id === id) {
        setSelectedCaseDetails(null);
      }
    } catch (error: any) {
      const err = error as AxiosError<ErrorResponse>;
      console.error("Failed to delete case:", err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || "Failed to delete case");
    }
  };

  const openEditDialog = (caseData: Case) => {
    setSelectedCase(caseData);
    setNewCase({
      title: caseData.title,
      description: caseData.description,
      severity: caseData.severity,
      priority: caseData.priority,
      status: caseData.status,
      category: caseData.category,
      source: caseData.source,
      responsible: caseData.responsible || "",
      assignedToId: caseData.assignedToId || null,
    });
    setIsEditDialogOpen(true);
  };

  const showCaseDetails = (caseData: Case) => {
    setSelectedCaseDetails(caseData);
  };

  const closeCaseDetails = () => {
    setSelectedCaseDetails(null);
  };

  const filteredCases = cases.filter((caseItem) => {
    if (!searchTerm) return true;

    // Handle field:value search format
    if (searchTerm.includes(':')) {
      const [field, value] = searchTerm.split(':');
      const searchValue = value.toLowerCase().trim();
      
      switch (field.toLowerCase()) {
        case 'status':
          return caseItem.status.toLowerCase().includes(searchValue);
        case 'priority':
          return caseItem.priority.toLowerCase().includes(searchValue);
        case 'category':
          return caseItem.category.toLowerCase().includes(searchValue);
        case 'title':
          return caseItem.title.toLowerCase().includes(searchValue);
        default:
          // Fallback to general search
          return Object.values(caseItem).some(
            (val) => val && val.toString().toLowerCase().includes(searchTerm.toLowerCase())
          );
      }
    } else {
      // General search across all fields
      const searchLower = searchTerm.toLowerCase();
      return (
        caseItem.title.toLowerCase().includes(searchLower) ||
        caseItem.description.toLowerCase().includes(searchLower) ||
        caseItem.status.toLowerCase().includes(searchLower) ||
        caseItem.priority.toLowerCase().includes(searchLower) ||
        caseItem.category.toLowerCase().includes(searchLower) ||
        caseItem.source.toLowerCase().includes(searchLower) ||
        (caseItem.responsible && caseItem.responsible.toLowerCase().includes(searchLower)) ||
        new Date(caseItem.createdAt).toLocaleDateString().includes(searchLower) ||
        new Date(caseItem.createdAt).toLocaleTimeString().includes(searchLower)
      );
    }
  });

  const indexOfLastCase = currentPage * casesPerPage;
  const indexOfFirstCase = indexOfLastCase - casesPerPage;
  const currentCases = filteredCases.slice(indexOfFirstCase, indexOfLastCase);
  const totalPages = Math.ceil(filteredCases.length / casesPerPage);

  const getSeverityBadge = (severity: CaseSeverity) => {
    switch (severity) {
      case CaseSeverity.CRITICAL:
        return <Badge variant="destructive">Critical</Badge>;
      case CaseSeverity.HIGH:
        return <Badge variant="destructive">High</Badge>;
      case CaseSeverity.MEDIUM:
        return <Badge variant="default">Medium</Badge>;
      case CaseSeverity.LOW:
        return <Badge variant="secondary">Low</Badge>;
      default:
        return <Badge variant="outline">{severity}</Badge>;
    }
  };

  const getStatusBadge = (status: CaseStatus) => {
    switch (status) {
      case CaseStatus.NEW:
        return <Badge variant="destructive">New</Badge>;
      case CaseStatus.TRIAGE:
        return <Badge variant="default">Triage</Badge>;
      case CaseStatus.IN_PROGRESS:
        return <Badge variant="default">In Progress</Badge>;
      case CaseStatus.ESCALATED:
        return <Badge variant="destructive">Escalated</Badge>;
      case CaseStatus.CLOSED:
        return <Badge variant="secondary">Closed</Badge>;
      case CaseStatus.FALSE_POSITIVE:
        return <Badge variant="outline">False Positive</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    setCurrentPage(1);
    
    // Update URL without page reload
    const params = new URLSearchParams();
    if (value) {
      params.set('search', value);
    }
    const newUrl = `/case-management${value ? `?${params.toString()}` : ''}`;
    router.replace(newUrl, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Case Management</h2>
          <p className="text-muted-foreground">Track and manage security incident cases</p>
        </div>
        <div className="flex flex-col md:flex-row w-full md:w-auto gap-2">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search cases (status:NEW, priority:P1)..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="pl-9 w-full"
            />
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full md:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                New Case
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Case</DialogTitle>
                <DialogDescription>Create a new incident case for investigation</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2 px-1">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    value={newCase.title}
                    onChange={(e) => setNewCase({ ...newCase, title: e.target.value })}
                    placeholder="Case title..."
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={newCase.description}
                    onChange={(e) => setNewCase({ ...newCase, description: e.target.value })}
                    placeholder="Case description..."
                    className="min-h-[100px]"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Severity</label>
                    <Select
                      value={newCase.severity}
                      onValueChange={(value: CaseSeverity) => setNewCase({ ...newCase, severity: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={CaseSeverity.LOW}>Low</SelectItem>
                        <SelectItem value={CaseSeverity.MEDIUM}>Medium</SelectItem>
                        <SelectItem value={CaseSeverity.HIGH}>High</SelectItem>
                        <SelectItem value={CaseSeverity.CRITICAL}>Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Priority</label>
                    <Select
                      value={newCase.priority}
                      onValueChange={(value: CasePriority) => setNewCase({ ...newCase, priority: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={CasePriority.P4}>P4 - Low</SelectItem>
                        <SelectItem value={CasePriority.P3}>P3 - Medium</SelectItem>
                        <SelectItem value={CasePriority.P2}>P2 - High</SelectItem>
                        <SelectItem value={CasePriority.P1}>P1 - Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Status</label>
                    <Select
                      value={newCase.status}
                      onValueChange={(value: CaseStatus) => setNewCase({ ...newCase, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={CaseStatus.NEW}>New</SelectItem>
                        <SelectItem value={CaseStatus.TRIAGE}>Triage</SelectItem>
                        <SelectItem value={CaseStatus.IN_PROGRESS}>In Progress</SelectItem>
                        <SelectItem value={CaseStatus.ESCALATED}>Escalated</SelectItem>
                        <SelectItem value={CaseStatus.CLOSED}>Closed</SelectItem>
                        <SelectItem value={CaseStatus.FALSE_POSITIVE}>False Positive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <Select
                      value={newCase.category}
                      onValueChange={(value: string) => setNewCase({ ...newCase, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Malware">Malware</SelectItem>
                        <SelectItem value="Phishing">Phishing</SelectItem>
                        <SelectItem value="Unauthorized Access">Unauthorized Access</SelectItem>
                        <SelectItem value="Data Leakage">Data Leakage</SelectItem>
                        <SelectItem value="Suspicious Activity">Suspicious Activity</SelectItem>
                        <SelectItem value="Policy Violation">Policy Violation</SelectItem>
                        <SelectItem value="System Compromise">System Compromise</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Source</label>
                    <Select
                      value={newCase.source}
                      onValueChange={(value: string) => setNewCase({ ...newCase, source: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SIEM">SIEM</SelectItem>
                        <SelectItem value="Email">Email</SelectItem>
                        <SelectItem value="Phone">Phone</SelectItem>
                        <SelectItem value="Manual">Manual</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Responsible</label>
                    <Input
                      value={newCase.responsible || ""}
                      onChange={(e) => setNewCase({ ...newCase, responsible: e.target.value })}
                      placeholder="Responsible person..."
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateCase}>Create Case</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Edit Case Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Case</DialogTitle>
            <DialogDescription>Edit the selected incident case</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2 px-1">
            {/* Edit form content (similar to create form) */}
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input
                value={newCase.title}
                onChange={(e) => setNewCase({ ...newCase, title: e.target.value })}
                placeholder="Case title..."
              />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={newCase.description}
                onChange={(e) => setNewCase({ ...newCase, description: e.target.value })}
                placeholder="Case description..."
                className="min-h-[100px]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Severity</label>
                <Select
                  value={newCase.severity}
                  onValueChange={(value: CaseSeverity) => setNewCase({ ...newCase, severity: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CaseSeverity.LOW}>Low</SelectItem>
                    <SelectItem value={CaseSeverity.MEDIUM}>Medium</SelectItem>
                    <SelectItem value={CaseSeverity.HIGH}>High</SelectItem>
                    <SelectItem value={CaseSeverity.CRITICAL}>Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Priority</label>
                <Select
                  value={newCase.priority}
                  onValueChange={(value: CasePriority) => setNewCase({ ...newCase, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CasePriority.P4}>P4 - Low</SelectItem>
                    <SelectItem value={CasePriority.P3}>P3 - Medium</SelectItem>
                    <SelectItem value={CasePriority.P2}>P2 - High</SelectItem>
                    <SelectItem value={CasePriority.P1}>P1 - Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={newCase.status}
                  onValueChange={(value: CaseStatus) => setNewCase({ ...newCase, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CaseStatus.NEW}>New</SelectItem>
                    <SelectItem value={CaseStatus.TRIAGE}>Triage</SelectItem>
                    <SelectItem value={CaseStatus.IN_PROGRESS}>In Progress</SelectItem>
                    <SelectItem value={CaseStatus.ESCALATED}>Escalated</SelectItem>
                    <SelectItem value={CaseStatus.CLOSED}>Closed</SelectItem>
                    <SelectItem value={CaseStatus.FALSE_POSITIVE}>False Positive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <Select
                  value={newCase.category}
                  onValueChange={(value: string) => setNewCase({ ...newCase, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Malware">Malware</SelectItem>
                    <SelectItem value="Phishing">Phishing</SelectItem>
                    <SelectItem value="Unauthorized Access">Unauthorized Access</SelectItem>
                    <SelectItem value="Data Leakage">Data Leakage</SelectItem>
                    <SelectItem value="Suspicious Activity">Suspicious Activity</SelectItem>
                    <SelectItem value="Policy Violation">Policy Violation</SelectItem>
                    <SelectItem value="System Compromise">System Compromise</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Source</label>
                <Select
                  value={newCase.source}
                  onValueChange={(value: string) => setNewCase({ ...newCase, source: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SIEM">SIEM</SelectItem>
                    <SelectItem value="Email">Email</SelectItem>
                    <SelectItem value="Phone">Phone</SelectItem>
                    <SelectItem value="Manual">Manual</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Responsible</label>
                <Input
                  value={newCase.responsible || ""}
                  onChange={(e) => setNewCase({ ...newCase, responsible: e.target.value })}
                  placeholder="Responsible person..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditCase}>Save Changes</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="min-h-[400px]">
          <CardHeader>
            <CardTitle>Cases</CardTitle>
            <CardDescription>All incident cases and their current status</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentCases.map((caseItem) => (
                  <TableRow 
                    key={caseItem.id} 
                    onClick={() => showCaseDetails(caseItem)} 
                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <TableCell className="font-medium">{caseItem.title}</TableCell>
                    <TableCell>{getStatusBadge(caseItem.status)}</TableCell>
                    <TableCell>{caseItem.priority}</TableCell>
                    <TableCell>{caseItem.category}</TableCell>
                    <TableCell>
                      {new Date(caseItem.createdAt).toLocaleDateString()} at{' '}
                      {new Date(caseItem.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filteredCases.length > casesPerPage && (
              <div className="mt-4 flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  Showing {indexOfFirstCase + 1}-{Math.min(indexOfLastCase, filteredCases.length)} of {filteredCases.length} cases
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="min-h-[400px]">
          <CardHeader>
            <CardTitle>Case Details</CardTitle>
            <CardDescription>View detailed information about the selected case</CardDescription>
            {selectedCaseDetails && (
              <div className="flex justify-between mt-2">
                <div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => openEditDialog(selectedCaseDetails)}
                  >
                    <Edit className="h-4 w-4 mr-1" /> Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteCase(selectedCaseDetails.id)}
                    className="ml-2"
                  >
                    <Trash className="h-4 w-4 mr-1" /> Delete
                  </Button>
                </div>
                <Button variant="ghost" size="sm" onClick={closeCaseDetails}>
                  <X className="h-4 w-4" /> Close
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="overflow-y-auto max-h-[calc(100vh-300px)]">
            {selectedCaseDetails ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input value={selectedCaseDetails.title} readOnly className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={selectedCaseDetails.description}
                    readOnly
                    className="mt-1 min-h-[100px]"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Severity</label>
                    <div className="mt-1">
                      {getSeverityBadge(selectedCaseDetails.severity)}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Priority</label>
                    <Input value={selectedCaseDetails.priority} readOnly className="mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Status</label>
                    <div className="mt-1">
                      {getStatusBadge(selectedCaseDetails.status)}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <Input value={selectedCaseDetails.category} readOnly className="mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Source</label>
                    <Input value={selectedCaseDetails.source} readOnly className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Responsible</label>
                    <Input 
                      value={selectedCaseDetails.responsible || "Not assigned"} 
                      readOnly 
                      className="mt-1" 
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Created At</label>
                    <Input
                      value={new Date(selectedCaseDetails.createdAt).toLocaleString()}
                      readOnly
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Updated At</label>
                    <Input
                      value={new Date(selectedCaseDetails.updatedAt).toLocaleString()}
                      readOnly
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <Search className="h-8 w-8 mb-2" />
                <p>Select a case from the table to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}