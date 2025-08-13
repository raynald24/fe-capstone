// "use client";

// import { useState, useEffect } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { AddCase } from "./addCase"; // Pastikan path ini benar
// import { EditCase } from "./editCase";
// import { DeleteCase } from "./deleteCase";
// import { Pencil, Trash2, Eye } from "lucide-react";

// interface ThreatCase {
//   id: string;
//   name: string;
//   description: string;
//   impactedOS: string;
//   impactedServices: string;
//   mitreTechniques: { id: string; name: string; description: string }[];
//   iocs: string;
//   mitigation: string;
//   reference: string;
//   createdAt: string;
// }

// interface IOC {
//   id: string;
//   value: string;
// }

// export function ThreatCases() {
//   const [cases, setCases] = useState<ThreatCase[]>([]);
//   const [filteredCases, setFilteredCases] = useState<ThreatCase[]>([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [filterType, setFilterType] = useState("all");
//   const [selectedCase, setSelectedCase] = useState<ThreatCase | null>(null);
//   const [isAddOpen, setIsAddOpen] = useState(false); // State untuk modal
//   const [isEditOpen, setIsEditOpen] = useState(false);
//   const [isDeleteOpen, setIsDeleteOpen] = useState(false);
//   const [scannedIOCs] = useState<IOC[]>([{ id: "1", value: "192.168.1.1" }, { id: "2", value: "example.com" }]);

//   useEffect(() => {
//     const initialCases = [
//       {
//         id: "1",
//         name: "Ransomware Attack",
//         description: "New ransomware detected.",
//         impactedOS: "Windows",
//         impactedServices: "Active Directory",
//         mitreTechniques: [{ id: "T1059", name: "Command and Control", description: "Remote execution" }],
//         iocs: "192.168.1.1",
//         mitigation: "Update firewalls",
//         reference: "https://example.com",
//         createdAt: "2025-07-18",
//       },
//     ];
//     setCases(initialCases);
//     setFilteredCases(initialCases);
//   }, []);

//   const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setSearchTerm(e.target.value);
//     filterCases(e.target.value, filterType);
//   };

//   const handleFilterChange = (value: string) => {
//     setFilterType(value);
//     filterCases(searchTerm, value);
//   };

//   const filterCases = (search: string, filter: string) => {
//     let result = [...cases];
//     if (search) {
//       result = result.filter((c) =>
//         c.name.toLowerCase().includes(search.toLowerCase()) ||
//         c.description.toLowerCase().includes(search.toLowerCase())
//       );
//     }
//     if (filter !== "all") {
//       result = result.filter((c) => c.impactedOS.toLowerCase() === filter.toLowerCase());
//     }
//     setFilteredCases(result);
//   };

//   const handleAddSave = (data: any) => {
//     const newCase = { ...data, id: Date.now().toString(), createdAt: new Date().toISOString().split("T")[0] };
//     setCases([...cases, newCase]);
//     setFilteredCases([...cases, newCase]);
//     console.log("New case added:", newCase);
//   };

//   const handleEditSave = (data: any) => {
//     const updatedCases = cases.map((c) => (c.id === data.id ? data : c));
//     setCases(updatedCases);
//     setFilteredCases(updatedCases);
//   };

//   const handleDeleteConfirm = () => {
//     if (selectedCase) {
//       const updatedCases = cases.filter((c) => c.id !== selectedCase.id);
//       setCases(updatedCases);
//       setFilteredCases(updatedCases);
//       setSelectedCase(null);
//     }
//   };

//   // Debug tambahan
//   const handleAddClick = () => {
//     console.log("Add button clicked, setting isAddOpen to true");
//     setIsAddOpen(true);
//   };

//   console.log("Current isAddOpen:", isAddOpen); // Debug state

//   return (
//     <div className="container mx-auto p-4 space-y-6">
//       <h2 className="text-3xl font-bold">Threat Cases</h2>
//       <div className="flex gap-4">
//         <Input
//           placeholder="Search by name or description..."
//           value={searchTerm}
//           onChange={handleSearch}
//           className="w-full max-w-sm"
//         />
//         <Select onValueChange={handleFilterChange} value={filterType}>
//           <SelectTrigger className="w-[180px]">
//             <SelectValue placeholder="Filter by OS" />
//           </SelectTrigger>
//           <SelectContent>
//             <SelectItem value="all">All</SelectItem>
//             <SelectItem value="windows">Windows</SelectItem>
//             <SelectItem value="linux">Linux</SelectItem>
//           </SelectContent>
//         </Select>
//         <Button onClick={handleAddClick}>Add Case</Button> {/* Gunakan fungsi terpisah untuk debug */}
//       </div>
//       <div className="overflow-x-auto">
//         <table className="w-full text-left border-collapse">
//           <thead>
//             <tr className="bg-gray-100">
//               <th className="p-2 border">Name of Threat</th>
//               <th className="p-2 border">Date</th>
//               <th className="p-2 border">Actions</th>
//             </tr>
//           </thead>
//                     <thead>
//             <tr className="bg-gray-100">
//               <th className="p-2 border">Name of Threat</th>
//               <th className="p-2 border">Date</th>
//               <th className="p-2 border">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredCases.map((c) => (
//               <tr key={c.id} className="border">
//                 <td className="p-2">{c.name}</td>
//                 <td className="p-2">{c.createdAt}</td>
//                 <td className="p-2 flex gap-2">
//                   <Button variant="ghost" size="sm" onClick={() => { setSelectedCase(c); setIsEditOpen(true); }}>
//                     <Pencil className="h-4 w-4" />
//                   </Button>
//                   <Button variant="ghost" size="sm" onClick={() => { setSelectedCase(c); setIsDeleteOpen(true); }}>
//                     <Trash2 className="h-4 w-4" />
//                   </Button>
//                   <Button variant="ghost" size="sm" onClick={() => setSelectedCase(c)}>
//                     <Eye className="h-4 w-4" />
//                   </Button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//       {selectedCase && (
//         <Card>
//           <CardHeader>
//             <CardTitle>Threat Details: {selectedCase.name}</CardTitle>
//           </CardHeader>
//           <CardContent>
//             <p><strong>Description:</strong> {selectedCase.description}</p>
//             <p><strong>Impacted OS:</strong> {selectedCase.impactedOS}</p>
//             <p><strong>Impacted Services:</strong> {selectedCase.impactedServices}</p>
//             <p><strong>MITRE Techniques:</strong> {selectedCase.mitreTechniques.map(t => `${t.name} (${t.id})`).join(", ")}</p>
//             <p><strong>IOCs:</strong> {selectedCase.iocs}</p>
//             <p><strong>Mitigation:</strong> {selectedCase.mitigation}</p>
//             <p><strong>Reference:</strong> <a href={selectedCase.reference} target="_blank">{selectedCase.reference}</a></p>
//             <Button onClick={() => setSelectedCase(null)} className="mt-4">Close</Button>
//           </CardContent>
//         </Card>
//       )}
//       <AddCase isOpen={isAddOpen} onClose={() => { setIsAddOpen(false); console.log("Modal closed"); }} onSave={handleAddSave} scannedIOCs={scannedIOCs} />
//       <EditCase isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} onSave={handleEditSave} initialData={selectedCase || { mitreTechniques: [] }} scannedIOCs={scannedIOCs} />
//       <DeleteCase isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} onConfirm={handleDeleteConfirm} caseName={selectedCase?.name || ""} />
//     </div>
//   );
// }