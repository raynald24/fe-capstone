"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, AlertCircle, AlertTriangle, CheckCircle, Clock, Flag, List } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useEffect, useState } from "react";
import api from "@/services/api";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import React from 'react';
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartJSTooltip,
  Legend as ChartJSLegend,
  registerables,
} from "chart.js";

// Register semua komponen yang diperlukan
ChartJS.register(...registerables);

const NEWS_API_KEY = "8546652ea62d46fdbc952cabceeb7f48";
const NEWS_BASE_URL = "https://newsapi.org/v2/everything";

enum CaseStatus {
  NEW = "NEW",
  TRIAGE = "TRIAGE",
  IN_PROGRESS = "IN_PROGRESS",
  ESCALATED = "ESCALATED",
  CLOSED = "CLOSED",
  FALSE_POSITIVE = "FALSE_POSITIVE",
}

enum CasePriority {
  P1 = "P1",
  P2 = "P2",
  P3 = "P3",
  P4 = "P4",
}

const COLORS = {
  status: {
    NEW: '#ef4444',
    TRIAGE: '#f97316',
    IN_PROGRESS: '#3b82f6',
    ESCALATED: '#f59e0b',
    CLOSED: '#64748b',
    FALSE_POSITIVE: '#10b981'
  },
  priority: {
    P1: '#ef4444',
    P2: '#f97316',
    P3: '#f59e0b',
    P4: '#10b981'
  },
  bar: ["#ef4444", "#f97316", "#3b82f6"],
};

export default function SOCDashboardContent() {
  const router = useRouter();
  const [caseStats, setCaseStats] = useState({
    status: [] as { name: string; value: number; icon: React.ReactNode }[],
    priority: [] as { name: string; value: number; color: string }[]
  });
  const [loading, setLoading] = useState(true);
  const [trendData, setTrendData] = useState({
    labels: ["Malware", "Phishing", "DDoS"],
    datasets: [
      {
        label: "Today's Threats",
        data: [0, 0, 0],
        backgroundColor: COLORS.bar,
      },
    ],
  });
  const [userDistribution, setUserDistribution] = useState([
    { role: "ADMIN", count: 1 },
    { role: "USER", count: 2 },
  ]);

  useEffect(() => {
    const fetchCaseStats = async () => {
      try {
        const response = await api.get<{ status: CaseStatus; priority: CasePriority }[]>("/api/cases");
        const cases = response.data;
        
        // Calculate status counts
        const statusCounts = {
          NEW: 0,
          TRIAGE: 0,
          IN_PROGRESS: 0,
          ESCALATED: 0,
          CLOSED: 0,
          FALSE_POSITIVE: 0
        };
        
        // Calculate priority counts
        const priorityCounts = {
          P1: 0,
          P2: 0,
          P3: 0,
          P4: 0
        };
        
        cases.forEach((caseItem) => {
          statusCounts[caseItem.status]++;
          priorityCounts[caseItem.priority]++;
        });
        
        setCaseStats({
          status: [
            { name: 'New', value: statusCounts.NEW, icon: <AlertCircle className="h-4 w-4" /> },
            { name: 'Triage', value: statusCounts.TRIAGE, icon: <List className="h-4 w-4" /> },
            { name: 'In Progress', value: statusCounts.IN_PROGRESS, icon: <Activity className="h-4 w-4" /> },
            { name: 'Escalated', value: statusCounts.ESCALATED, icon: <AlertTriangle className="h-4 w-4" /> },
            { name: 'Closed', value: statusCounts.CLOSED, icon: <Clock className="h-4 w-4" /> },
            { name: 'False Positive', value: statusCounts.FALSE_POSITIVE, icon: <CheckCircle className="h-4 w-4" /> }
          ],
          priority: [
            { name: 'P1 - Critical', value: priorityCounts.P1, color: COLORS.priority.P1 },
            { name: 'P2 - High', value: priorityCounts.P2, color: COLORS.priority.P2 },
            { name: 'P3 - Medium', value: priorityCounts.P3, color: COLORS.priority.P3 },
            { name: 'P4 - Low', value: priorityCounts.P4, color: COLORS.priority.P4 }
          ]
        });

        // Fetch threat trends from News API
        const threatResponse = await axios.get(NEWS_BASE_URL, {
          params: {
            q: "cybersecurity OR malware OR phishing OR DDoS",
            apiKey: NEWS_API_KEY,
            language: "en",
            sortBy: "relevancy",
            pageSize: 100,
          },
        });

        const articles = threatResponse.data.articles || [];
        const threatCounts = { Malware: 0, Phishing: 0, DDoS: 0 };

        articles.forEach((article: { title: string; description: string }) => {
          const text = `${article.title} ${article.description}`.toLowerCase();
          if (text.includes("malware") || text.includes("ransomware") || text.includes("virus")) {
            threatCounts.Malware++;
          }
          if (text.includes("phishing") || text.includes("spam") || text.includes("scam")) {
            threatCounts.Phishing++;
          }
          if (text.includes("ddos") || text.includes("denial of service")) {
            threatCounts.DDoS++;
          }
        });

        setTrendData((prev) => ({
          ...prev,
          datasets: [
            {
              ...prev.datasets[0],
              data: [threatCounts.Malware, threatCounts.Phishing, threatCounts.DDoS],
            },
          ],
        }));

        // User distribution statis
        setUserDistribution([
          { role: "ADMIN", count: 1 },
          { role: "USER", count: 2 },
        ]);
        
      } catch (error) {
        const err = error as AxiosError;
        console.error("Failed to fetch cases:", err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCaseStats();
  }, []);

  const handleStatusClick = (status: string) => {
    const searchMap: Record<string, string> = {
      'New': 'status:NEW',
      'Triage': 'status:TRIAGE',
      'In Progress': 'status:IN_PROGRESS',
      'Escalated': 'status:ESCALATED',
      'Closed': 'status:CLOSED',
      'False Positive': 'status:FALSE_POSITIVE'
    };
    
    router.push(`/case-management?search=${encodeURIComponent(searchMap[status] || status)}`);
  };

  const handlePriorityClick = (priority: string) => {
    const priorityKey = priority.split(' ')[0];
    router.push(`/case-management?search=priority:${priorityKey}`);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading case statistics...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Original Header Alignment */}
      <div className="text-left mb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-2">WardenX SOC</h1>
        <p className="text-xl text-muted-foreground">Advanced Security Operations Center</p>
      </div>

      {/* Two Main Graphical Sections */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Status Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Case Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={caseStats.status}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  onClick={(data) => handleStatusClick(data.name)}
                >
                  {caseStats.status.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS.status[entry.name.toUpperCase().replace(' ', '_') as keyof typeof COLORS.status]} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name, props) => [
                    value, 
                    <div key={name} className="flex items-center gap-2">
                      {caseStats.status.find(s => s.name === name)?.icon}
                      {name}
                    </div>
                  ]}
                />
                <Legend 
                  formatter={(value) => (
                    <div className="flex items-center gap-2">
                      {caseStats.status.find(s => s.name === value)?.icon}
                      <span>{value}</span>
                      <Badge variant="outline" className="ml-2">
                        {caseStats.status.find(s => s.name === value)?.value}
                      </Badge>
                    </div>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Priority Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Case Priority Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={caseStats.priority}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  onClick={(data) => handlePriorityClick(data.name)}
                >
                  {caseStats.priority.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend 
                  formatter={(value) => (
                    <div className="flex items-center gap-2">
                      <Flag className="h-4 w-4" style={{ 
                        color: caseStats.priority.find(p => p.name === value)?.color 
                      }} />
                      <span>{value}</span>
                      <Badge variant="outline" className="ml-2">
                        {caseStats.priority.find(p => p.name === value)?.value}
                      </Badge>
                    </div>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Threat Trends</CardTitle>
            <p className="text-sm text-muted-foreground">Distribution of threat types from recent news</p>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Bar
                data={trendData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "top" as const },
                    title: { display: true, text: "Threat Trends" },
                  },
                  scales: { y: { beginAtZero: true } },
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Distribution</CardTitle>
            <p className="text-sm text-muted-foreground">Number of users by role</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userDistribution.map((role, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span>{role.role}</span>
                  <Badge variant="secondary">{role.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}