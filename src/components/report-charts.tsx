"use client";

import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type IntelligenceReport } from "@/types/report";

const COLORS = ["#7c3aed", "#a855f7", "#d8b4fe", "#c084fc", "#8b5cf6"];

function formatCompact(value: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function formatPercent(value: number) {
  return `${value.toFixed(2)}%`;
}

export function ReportCharts({ report }: { report: IntelligenceReport }) {
  const companies = report.companies;

  const engagementData = companies.map((company) => ({
    name: company.companyName,
    engagementRate: company.engagementRate,
    averageViews: company.averageViews,
  }));

  const cadenceData = companies.map((company) => ({
    name: company.companyName,
    daysBetween: company.averageDaysBetweenUploads ?? 0,
    consistency: company.consistencyScore,
  }));

  const rankingData = report.comparison.ranking.map((entry) => ({
    name: entry.companyName,
    score: entry.score,
  }));

  const themeMix = companies.map((company) => ({
    name: company.companyName,
    value: company.contentThemes[0]?.share ?? 0,
    theme: company.contentThemes[0]?.theme ?? "other",
  }));

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Card className="overflow-hidden border-violet-200 bg-white/90">
          <CardHeader>
            <CardTitle>Channel Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.10)" />
                  <XAxis dataKey="name" stroke="#7c3aed" tick={{ fill: "#5b21b6", fontSize: 12 }} />
                  <YAxis stroke="#7c3aed" tick={{ fill: "#5b21b6", fontSize: 12 }} tickFormatter={formatCompact} />
                  <Tooltip
                    contentStyle={{ background: "#ffffff", border: "1px solid rgba(167,139,250,0.35)", borderRadius: 16, color: "#2e1065" }}
                    formatter={((value: unknown, name: unknown) => [
                      name === "engagementRate" ? formatPercent(Number(value)) : formatCompact(Number(value)),
                      String(name),
                    ]) as never}
                  />
                  <Bar dataKey="averageViews" fill="#7c3aed" radius={[10, 10, 0, 0]} />
                  <Bar dataKey="engagementRate" fill="#a855f7" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="overflow-hidden border-violet-200 bg-white/90">
          <CardHeader>
            <CardTitle>Upload Cadence and Consistency</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cadenceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.10)" />
                  <XAxis dataKey="name" stroke="#7c3aed" tick={{ fill: "#5b21b6", fontSize: 12 }} />
                  <YAxis stroke="#7c3aed" tick={{ fill: "#5b21b6", fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid rgba(167,139,250,0.35)", borderRadius: 16, color: "#2e1065" }} />
                  <Line type="monotone" dataKey="daysBetween" stroke="#a855f7" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="consistency" stroke="#7c3aed" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Card className="overflow-hidden border-violet-200 bg-white/90">
          <CardHeader>
            <CardTitle>Weighted Ranking</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rankingData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.10)" />
                  <XAxis type="number" stroke="#7c3aed" tick={{ fill: "#5b21b6", fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" stroke="#7c3aed" tick={{ fill: "#5b21b6", fontSize: 12 }} width={110} />
                  <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid rgba(167,139,250,0.35)", borderRadius: 16, color: "#2e1065" }} />
                  <Bar dataKey="score" fill="#7c3aed" radius={[0, 12, 12, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <Card className="overflow-hidden border-violet-200 bg-white/90">
          <CardHeader>
            <CardTitle>Dominant Theme by Company</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={themeMix} dataKey="value" nameKey="name" outerRadius={120} innerRadius={64} paddingAngle={4}>
                    {themeMix.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "#ffffff", border: "1px solid rgba(167,139,250,0.35)", borderRadius: 16, color: "#2e1065" }}
                    formatter={(value: unknown) => formatPercent(Number(value) * 100)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
