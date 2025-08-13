// "use client";

// import { AppSidebar } from "@/components/app-sidebar";
// import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
// import { Separator } from "@/components/ui/separator";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { 
//   Shield, 
//   CheckCircle, 
//   Calendar, 
//   Computer, 
//   Globe, 
//   FileText,
//   Link,
//   Target,
//   Users,
//   ArrowLeft,
//   AlertTriangle,
//   Search
// } from "lucide-react";

// export default function MoreInfo() {
//   return (
//     <SidebarProvider>
//       <AppSidebar />
//       <SidebarInset>
//         <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
//           <SidebarTrigger className="-ml-1" />
//           <Separator orientation="vertical" className="mr-2 h-4" />
//           <Button 
//             variant="ghost" 
//             size="sm" 
//             onClick={() => window.history.back()}
//             className="mr-2"
//           >
//             <ArrowLeft className="w-4 h-4 mr-1" />
//             Kembali
//           </Button>
//           <h1 className="text-lg font-semibold">Informasi Lebih Lanjut</h1>
//         </header>
        
//         <div className="flex flex-1 flex-col gap-6 p-6">
//           {/* Bagian 1: Detail Kasus */}
//           <div className="space-y-6">
//             <div className="flex items-center gap-2 mb-4">
//               <Shield className="w-6 h-6 text-blue-600" />
//               <h2 className="text-2xl font-bold">Detail Kasus</h2>
//             </div>
            
//             {/* Informasi Dasar */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2">
//                   <FileText className="w-5 h-5" />
//                   Informasi Dasar
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div>
//                     <label className="text-sm font-semibold text-gray-600">Judul Berita</label>
//                     <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">Peringatan Serangan Ransomware</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-semibold text-gray-600">Keluarga Malware</label>
//                     <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg font-mono">WannaCry</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-semibold text-gray-600 flex items-center gap-1">
//                       <Calendar className="w-4 h-4" />
//                       Tanggal Ditemukan
//                     </label>
//                     <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">2025-07-17</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-semibold text-gray-600">Tingkat Ancaman</label>
//                     <div className="mt-1">
//                       <Badge className="bg-red-500 text-white text-sm px-3 py-1">Kritis</Badge>
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Deskripsi */}
//             <Card>
//               <CardHeader>
//                 <CardTitle>Deskripsi</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-sm leading-relaxed p-4 bg-gray-50 rounded-lg">
//                   Serangan ransomware WannaCry telah terdeteksi menyerang sistem berbasis Windows melalui protokol SMB. Ancaman ini menyebabkan enkripsi data dan meminta tebusan.
//                 </p>
//               </CardContent>
//             </Card>

//             {/* Analisis Dampak */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2">
//                   <Target className="w-5 h-5" />
//                   Analisis Dampak
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div>
//                     <label className="text-sm font-semibold text-gray-600 flex items-center gap-1 mb-3">
//                       <Computer className="w-4 h-4" />
//                       Sistem Operasi yang Terdampak
//                     </label>
//                     <div className="flex flex-wrap gap-2">
//                       <Badge variant="secondary" className="mb-1">Windows 7</Badge>
//                       <Badge variant="secondary" className="mb-1">Windows 10</Badge>
//                     </div>
//                   </div>
//                   <div>
//                     <label className="text-sm font-semibold text-gray-600 flex items-center gap-1 mb-3">
//                       <Globe className="w-4 h-4" />
//                       Layanan yang Terdampak
//                     </label>
//                     <div className="flex flex-wrap gap-2">
//                       <Badge variant="secondary" className="mb-1">SMB</Badge>
//                       <Badge variant="secondary" className="mb-1">File Sharing</Badge>
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Teknik MITRE ATT&CK */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2">
//                   <Users className="w-5 h-5" />
//                   Teknik MITRE ATT&CK
//                   <a 
//                     href="https://attack.mitre.org/" 
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="text-blue-600 hover:text-blue-800 underline text-sm inline-flex items-center gap-1"
//                   >
//                     <Link className="w-3 h-3" />
//                   </a>
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="overflow-x-auto">
//                   <Table>
//                     <TableHeader>
//                       <TableRow>
//                         <TableHead className="w-12">No</TableHead>
//                         <TableHead className="w-20">ID Teknik</TableHead>
//                         <TableHead className="w-48">Nama Teknik</TableHead>
//                         <TableHead className="w-64">Deskripsi</TableHead>
//                         <TableHead className="w-24">Aksi</TableHead>
//                       </TableRow>
//                     </TableHeader>
//                     <TableBody>
//                       <TableRow>
//                         <TableCell className="text-center">1</TableCell>
//                         <TableCell className="font-mono">T1486</TableCell>
//                         <TableCell>Data Encrypted for Impact</TableCell>
//                         <TableCell>Mengenkripsi data korban untuk menolak akses dan meminta tebusan.</TableCell>
//                         <TableCell>
//                           <Button variant="ghost" size="sm">
//                             <Search className="w-4 h-4" />
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                       <TableRow>
//                         <TableCell className="text-center">2</TableCell>
//                         <TableCell className="font-mono">T1078</TableCell>
//                         <TableCell>Valid Accounts</TableCell>
//                         <TableCell>Menggunakan akun yang sah untuk mendapatkan akses awal.</TableCell>
//                         <TableCell>
//                           <Button variant="ghost" size="sm">
//                             <Search className="w-4 h-4" />
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                       <TableRow>
//                         <TableCell className="text-center">3</TableCell>
//                         <TableCell className="font-mono">T1048</TableCell>
//                         <TableCell>Exfiltration Over Alternative Protocol</TableCell>
//                         <TableCell>Mengeluarkan data melalui protokol alternatif seperti FTP.</TableCell>
//                         <TableCell>
//                           <Button variant="ghost" size="sm">
//                             <Search className="w-4 h-4" />
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                     </TableBody>
//                   </Table>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Mitigasi */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2">
//                   <CheckCircle className="w-5 h-5 text-green-500" />
//                   Strategi Mitigasi
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
//                   <pre className="text-sm leading-relaxed whitespace-pre-wrap text-gray-700">
//                     - Perbarui sistem operasi ke versi terbaru.
//                     - Nonaktifkan SMBv1 pada server.
//                     - Lakukan pencadangan data secara rutin.
//                   </pre>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Referensi */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2">
//                   <Link className="w-5 h-5" />
//                   Referensi
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <a 
//                   href="https://example.com/wannacry" 
//                   target="_blank"
//                   className="text-blue-600 hover:text-blue-800 underline text-sm break-all inline-flex items-center gap-1"
//                 >
//                   Laporan Resmi WannaCry
//                   <Link className="w-3 h-3" />
//                 </a>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Bagian 2: Analisis IOC */}
//           <div className="space-y-4">
//             <div className="flex items-center gap-2">
//               <Shield className="w-6 h-6 text-red-600" />
//               <h2 className="text-2xl font-bold">Hasil Analisis IOC</h2>
//             </div>
            
//             {/* Ringkasan IOC */}
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
//               <Card>
//                 <CardContent className="text-center p-4">
//                   <div className="text-2xl font-bold text-blue-600">3</div>
//                   <div className="text-sm text-gray-600">Total IOC</div>
//                 </CardContent>
//               </Card>
//               <Card>
//                 <CardContent className="text-center p-4">
//                   <div className="text-2xl font-bold text-red-600">1</div>
//                   <div className="text-sm text-gray-600">Berbahaya</div>
//                 </CardContent>
//               </Card>
//               <Card>
//                 <CardContent className="text-center p-4">
//                   <div className="text-2xl font-bold text-green-600">2</div>
//                   <div className="text-sm text-gray-600">Bersih</div>
//                 </CardContent>
//               </Card>
//               <Card>
//                 <CardContent className="text-center p-4">
//                   <div className="text-2xl font-bold text-yellow-600">Medium</div>
//                   <div className="text-sm text-gray-600">Tingkat Risiko</div>
//                 </CardContent>
//               </Card>
//             </div>

//             {/* Tabel IOC */}
//             <Card>
//               <CardHeader>
//                 <CardTitle>Hasil Pindai IOC Terperinci</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="overflow-x-auto">
//                   <Table>
//                     <TableHeader>
//                       <TableRow>
//                         <TableHead className="w-12">No</TableHead>
//                         <TableHead className="w-48">Indikator</TableHead>
//                         <TableHead className="w-64">Deskripsi</TableHead>
//                         <TableHead className="w-20">Putusan</TableHead>
//                         <TableHead className="w-24">Fortinet</TableHead>
//                         <TableHead className="w-24">Kaspersky</TableHead>
//                         <TableHead className="w-20">ESET</TableHead>
//                         <TableHead className="w-24">Aksi</TableHead>
//                       </TableRow>
//                     </TableHeader>
//                     <TableBody>
//                       <TableRow>
//                         <TableCell className="text-center">1</TableCell>
//                         <TableCell className="break-all max-w-48 whitespace-normal font-mono text-xs">192.168.1.1</TableCell>
//                         <TableCell className="break-words max-w-64 whitespace-normal text-sm">IP terkait serangan ransomware</TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-red-100 text-red-800">Berbahaya</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-red-100 text-red-800">Malicious</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-yellow-100 text-yellow-800">Suspicious</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-green-100 text-green-800">Clean</span></TableCell>
//                         <TableCell>
//                           <Button variant="ghost" size="sm">
//                             <Search className="w-4 h-4" />
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                       <TableRow>
//                         <TableCell className="text-center">2</TableCell>
//                         <TableCell className="break-all max-w-48 whitespace-normal font-mono text-xs">example.com</TableCell>
//                         <TableCell className="break-words max-w-64 whitespace-normal text-sm">Domain terkait distribusi malware</TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-green-100 text-green-800">Bersih</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-green-100 text-green-800">Clean</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-green-100 text-green-800">Clean</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-green-100 text-green-800">Clean</span></TableCell>
//                         <TableCell>
//                           <Button variant="ghost" size="sm">
//                             <Search className="w-4 h-4" />
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                       <TableRow>
//                         <TableCell className="text-center">3</TableCell>
//                         <TableCell className="break-all max-w-48 whitespace-normal font-mono text-xs">malware.exe</TableCell>
//                         <TableCell className="break-words max-w-64 whitespace-normal text-sm">File eksekutable berbahaya</TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-green-100 text-green-800">Bersih</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-green-100 text-green-800">Clean</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-yellow-100 text-yellow-800">Suspicious</span></TableCell>
//                         <TableCell><span className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold bg-green-100 text-green-800">Clean</span></TableCell>
//                         <TableCell>
//                           <Button variant="ghost" size="sm">
//                             <Search className="w-4 h-4" />
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                     </TableBody>
//                   </Table>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Peringatan Tambahan */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2">
//                   <AlertTriangle className="w-5 h-5 text-yellow-600" />
//                   Peringatan Tambahan
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-sm text-yellow-700 bg-yellow-50 p-4 rounded-lg">
//                   Perhatikan bahwa IOC berbahaya dapat menyebar ke jaringan lain. Lakukan pemindaian lebih lanjut untuk mencegah penyebaran.
//                 </p>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </SidebarInset>
//     </SidebarProvider>
//   );
// }