"use client";

import React, { useMemo, useState } from "react";
import {
  Bot,
  CheckCircle2,
  FlaskConical,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTracker } from "@/components/providers/tracker-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const TOOLTIP_STYLE = {
  backgroundColor: "#0e1929",
  border: "1px solid #26364e",
  borderRadius: "10px",
  fontSize: "12px",
  color: "#edf3fb",
};

export function EvaluationsView() {
  const {
    data,
    metrics,
    addRagExperiment,
    deleteRagExperiment,
    addAgentEvalCase,
    deleteAgentEvalCase,
  } = useTracker();

  const [tab, setTab] = useState<"rag" | "agent">("rag");

  // RAG Experiment Form State
  const [ragForm, setRagForm] = useState({
    name: "",
    dataset: "",
    embeddingModel: "text-embedding-3-small",
    chunkingStrategy: "RecursiveCharacter",
    chunkSize: "512",
    overlap: "64",
    retrievalMethod: "Hybrid (BM25 + Dense RRF)",
    topK: "5",
    reranker: "None",
    faithfulness: "0.0",
    answerRelevancy: "0.0",
    contextPrecision: "0.0",
    contextRecall: "0.0",
    latencyMs: "0",
    costUsd: "0.00",
    notes: "",
  });

  const [compareIds, setCompareIds] = useState<string[]>([]);

  // Agent Evaluation Form State
  const [agentForm, setAgentForm] = useState({
    testCase: "",
    expectedBehaviour: "",
    actualBehaviour: "",
    toolCallsMade: "",
    passed: true,
    evaluationScore: "100",
    taskSuccess: true,
    goalCompletion: true,
    toolSelectionAccuracy: "100",
    toolCallAccuracy: "100",
    toolArgumentCorrectness: "100",
    trajectoryQuality: "100",
    planningQuality: "100",
    workflowCorrectness: "100",
    errorRecovery: true,
    humanApprovalUsed: false,
    completionTimeSec: "5",
    errorDetails: "",
    notes: "",
  });

  function toggleCompare(id: string) {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const comparedExperiments = useMemo(() => {
    if (compareIds.length > 0) {
      return data.ragExperiments.filter((e) => compareIds.includes(e.id));
    }
    return data.ragExperiments.slice(0, 4);
  }, [data.ragExperiments, compareIds]);

  const ragChartData = useMemo(
    () =>
      comparedExperiments.map((e) => ({
        name: e.name,
        faithfulness: Math.round(e.faithfulness * 100),
        relevancy: Math.round(e.answerRelevancy * 100),
        precision: Math.round(e.contextPrecision * 100),
        recall: Math.round(e.contextRecall * 100),
      })),
    [comparedExperiments]
  );

  const agentTrendData = useMemo(
    () =>
      [...data.agentEvalCases]
        .reverse()
        .map((c, idx) => ({
          name: c.testCase.slice(0, 14) || `T${idx + 1}`,
          score: c.evaluationScore,
          toolSelection: c.toolSelectionAccuracy,
          trajectory: c.trajectoryQuality,
        })),
    [data.agentEvalCases]
  );

  const agentStats = useMemo(() => {
    const cases = data.agentEvalCases;
    if (cases.length === 0) {
      return {
        avgScore: 0,
        taskSuccessRate: 0,
        avgToolAccuracy: 0,
        avgTrajectory: 0,
      };
    }
    const n = cases.length;
    return {
      avgScore: Math.round(
        cases.reduce((s, c) => s + c.evaluationScore, 0) / n
      ),
      taskSuccessRate: Math.round(
        (cases.filter((c) => c.taskSuccess).length / n) * 100
      ),
      avgToolAccuracy: Math.round(
        cases.reduce((s, c) => s + c.toolSelectionAccuracy, 0) / n
      ),
      avgTrajectory: Math.round(
        cases.reduce((s, c) => s + c.trajectoryQuality, 0) / n
      ),
    };
  }, [data.agentEvalCases]);

  async function handleAddRag(e: React.FormEvent) {
    e.preventDefault();
    if (!ragForm.name.trim()) return;
    await addRagExperiment({
      name: ragForm.name.trim(),
      dataset: ragForm.dataset.trim() || "Golden Dataset",
      embeddingModel: ragForm.embeddingModel.trim(),
      chunkingStrategy: ragForm.chunkingStrategy.trim(),
      chunkSize: Number(ragForm.chunkSize) || 512,
      overlap: Number(ragForm.overlap) || 0,
      retrievalMethod: ragForm.retrievalMethod.trim(),
      topK: Number(ragForm.topK) || 5,
      reranker: ragForm.reranker.trim() || "None",
      faithfulness: Math.min(1, Math.max(0, Number(ragForm.faithfulness) || 0)),
      answerRelevancy: Math.min(
        1,
        Math.max(0, Number(ragForm.answerRelevancy) || 0)
      ),
      contextPrecision: Math.min(
        1,
        Math.max(0, Number(ragForm.contextPrecision) || 0)
      ),
      contextRecall: Math.min(
        1,
        Math.max(0, Number(ragForm.contextRecall) || 0)
      ),
      latencyMs: Math.max(0, Number(ragForm.latencyMs) || 0),
      costUsd: Math.max(0, Number(ragForm.costUsd) || 0),
      notes: ragForm.notes.trim(),
    });
    setRagForm((p) => ({ ...p, name: "", notes: "" }));
  }

  async function handleAddAgentCase(e: React.FormEvent) {
    e.preventDefault();
    if (!agentForm.testCase.trim()) return;
    await addAgentEvalCase({
      testCase: agentForm.testCase.trim(),
      expectedBehaviour: agentForm.expectedBehaviour.trim(),
      actualBehaviour: agentForm.actualBehaviour.trim(),
      toolCallsMade: agentForm.toolCallsMade.trim(),
      passed: agentForm.passed,
      evaluationScore: Math.min(
        100,
        Math.max(0, Number(agentForm.evaluationScore) || 0)
      ),
      taskSuccess: agentForm.taskSuccess,
      goalCompletion: agentForm.goalCompletion,
      toolSelectionAccuracy: Math.min(
        100,
        Math.max(0, Number(agentForm.toolSelectionAccuracy) || 0)
      ),
      toolCallAccuracy: Math.min(
        100,
        Math.max(0, Number(agentForm.toolCallAccuracy) || 0)
      ),
      toolArgumentCorrectness: Math.min(
        100,
        Math.max(0, Number(agentForm.toolArgumentCorrectness) || 0)
      ),
      trajectoryQuality: Math.min(
        100,
        Math.max(0, Number(agentForm.trajectoryQuality) || 0)
      ),
      planningQuality: Math.min(
        100,
        Math.max(0, Number(agentForm.planningQuality) || 0)
      ),
      workflowCorrectness: Math.min(
        100,
        Math.max(0, Number(agentForm.workflowCorrectness) || 0)
      ),
      errorRecovery: agentForm.errorRecovery,
      humanApprovalUsed: agentForm.humanApprovalUsed,
      completionTimeSec: Math.max(0, Number(agentForm.completionTimeSec) || 0),
      errorDetails: agentForm.errorDetails.trim(),
      notes: agentForm.notes.trim(),
    });
    setAgentForm((p) => ({
      ...p,
      testCase: "",
      expectedBehaviour: "",
      actualBehaviour: "",
      toolCallsMade: "",
      errorDetails: "",
      notes: "",
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#45c49a]">
            Very High Priority Specialization
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            RAG & Agent Evaluation Lab
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Record real RAGAS/retrieval experiments and agent trajectory test
            cases. Zero fabricated metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={tab === "rag" ? "default" : "secondary"}
            onClick={() => setTab("rag")}
          >
            <FlaskConical className="h-4 w-4" />
            RAG Experiments ({data.ragExperiments.length})
          </Button>
          <Button
            variant={tab === "agent" ? "default" : "secondary"}
            onClick={() => setTab("agent")}
          >
            <Bot className="h-4 w-4" />
            Agent Evaluation ({data.agentEvalCases.length})
          </Button>
        </div>
      </div>

      {tab === "rag" ? (
        <div className="space-y-5">
          {/* Record RAG Experiment */}
          <Card>
            <CardHeader>
              <CardTitle>Record RAG Evaluation Experiment</CardTitle>
              <CardDescription>
                Enter RAGAS / retrieval metrics (0.00 to 1.00), latency, and
                token cost from your own pipeline runs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddRag} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Experiment Name *</span>
                    <Input
                      required
                      value={ragForm.name}
                      onChange={(e) =>
                        setRagForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g. Hybrid-RRF-Cohere-v2"
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Dataset</span>
                    <Input
                      value={ragForm.dataset}
                      onChange={(e) =>
                        setRagForm((p) => ({ ...p, dataset: e.target.value }))
                      }
                      placeholder="e.g. TechDocs-Golden-30"
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Embedding Model</span>
                    <Input
                      value={ragForm.embeddingModel}
                      onChange={(e) =>
                        setRagForm((p) => ({
                          ...p,
                          embeddingModel: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Chunking Strategy</span>
                    <Input
                      value={ragForm.chunkingStrategy}
                      onChange={(e) =>
                        setRagForm((p) => ({
                          ...p,
                          chunkingStrategy: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Chunk Size</span>
                    <Input
                      type="number"
                      value={ragForm.chunkSize}
                      onChange={(e) =>
                        setRagForm((p) => ({ ...p, chunkSize: e.target.value }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Overlap</span>
                    <Input
                      type="number"
                      value={ragForm.overlap}
                      onChange={(e) =>
                        setRagForm((p) => ({ ...p, overlap: e.target.value }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Retrieval Method</span>
                    <Input
                      value={ragForm.retrievalMethod}
                      onChange={(e) =>
                        setRagForm((p) => ({
                          ...p,
                          retrievalMethod: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Top-K & Reranker</span>
                    <div className="flex gap-1.5">
                      <Input
                        type="number"
                        value={ragForm.topK}
                        onChange={(e) =>
                          setRagForm((p) => ({ ...p, topK: e.target.value }))
                        }
                        className="w-16"
                        title="Top-K"
                      />
                      <Input
                        value={ragForm.reranker}
                        onChange={(e) =>
                          setRagForm((p) => ({
                            ...p,
                            reranker: e.target.value,
                          }))
                        }
                        placeholder="Reranker"
                      />
                    </div>
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Faithfulness (0–1)</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={ragForm.faithfulness}
                      onChange={(e) =>
                        setRagForm((p) => ({
                          ...p,
                          faithfulness: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Answer Relevancy (0–1)</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={ragForm.answerRelevancy}
                      onChange={(e) =>
                        setRagForm((p) => ({
                          ...p,
                          answerRelevancy: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Context Precision (0–1)</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={ragForm.contextPrecision}
                      onChange={(e) =>
                        setRagForm((p) => ({
                          ...p,
                          contextPrecision: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Context Recall (0–1)</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={ragForm.contextRecall}
                      onChange={(e) =>
                        setRagForm((p) => ({
                          ...p,
                          contextRecall: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Latency (ms)</span>
                    <Input
                      type="number"
                      min="0"
                      value={ragForm.latencyMs}
                      onChange={(e) =>
                        setRagForm((p) => ({ ...p, latencyMs: e.target.value }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Cost (USD)</span>
                    <Input
                      type="number"
                      step="0.0001"
                      min="0"
                      value={ragForm.costUsd}
                      onChange={(e) =>
                        setRagForm((p) => ({ ...p, costUsd: e.target.value }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)] sm:col-span-2">
                    <span>Notes</span>
                    <Input
                      value={ragForm.notes}
                      onChange={(e) =>
                        setRagForm((p) => ({ ...p, notes: e.target.value }))
                      }
                      placeholder="Key failure observations or tuning takeaways..."
                    />
                  </label>
                </div>
                <Button type="submit">
                  <Plus className="h-4 w-4" /> Save RAG Experiment
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Comparison Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Experiment Comparison Chart</CardTitle>
              <CardDescription>
                {compareIds.length > 0
                  ? `Comparing ${compareIds.length} selected experiment(s)`
                  : "Showing up to 4 most recent experiments (check rows below to filter comparison)"}
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              {ragChartData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                  No RAG experiments recorded yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ragChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(154,171,193,0.14)"
                      vertical={false}
                    />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9aabc1" }} />
                    <YAxis
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fontSize: 11, fill: "#9aabc1" }}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend />
                    <Bar dataKey="faithfulness" name="Faithfulness %" fill="#45c49a" />
                    <Bar dataKey="relevancy" name="Relevancy %" fill="#78a9ff" />
                    <Bar dataKey="precision" name="Ctx Precision %" fill="#e6bd68" />
                    <Bar dataKey="recall" name="Ctx Recall %" fill="#a78bfa" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Experiments Table */}
          <Card>
            <CardHeader>
              <CardTitle>
                Recorded RAG Experiments ({data.ragExperiments.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {data.ragExperiments.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                  Add your first experiment above when benchmarking your Week 6–8
                  or Capstone RAG pipeline.
                </p>
              ) : (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-2 pr-2">Cmp</th>
                      <th className="py-2 pr-3">Experiment</th>
                      <th className="py-2 pr-3">Dataset</th>
                      <th className="py-2 pr-3">Chunk / Retrieval</th>
                      <th className="py-2 pr-3">Faithfulness</th>
                      <th className="py-2 pr-3">Relevancy</th>
                      <th className="py-2 pr-3">Precision</th>
                      <th className="py-2 pr-3">Recall</th>
                      <th className="py-2 pr-3">Latency / Cost</th>
                      <th className="py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.ragExperiments.map((exp) => (
                      <tr
                        key={exp.id}
                        className="border-b border-[var(--border-subtle)]/60"
                      >
                        <td className="py-2.5 pr-2">
                          <input
                            type="checkbox"
                            checked={compareIds.includes(exp.id)}
                            onChange={() => toggleCompare(exp.id)}
                            className="accent-[#45c49a] cursor-pointer"
                          />
                        </td>
                        <td className="py-2.5 pr-3 font-semibold">
                          <div>{exp.name}</div>
                          <div className="text-[10px] text-[var(--text-muted)]">
                            {exp.embeddingModel}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3">{exp.dataset}</td>
                        <td className="py-2.5 pr-3">
                          <div>
                            {exp.chunkingStrategy} ({exp.chunkSize}/{exp.overlap})
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)]">
                            {exp.retrievalMethod} · k={exp.topK} · {exp.reranker}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[#45c49a]">
                          {exp.faithfulness.toFixed(2)}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[#78a9ff]">
                          {exp.answerRelevancy.toFixed(2)}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[#e6bd68]">
                          {exp.contextPrecision.toFixed(2)}
                        </td>
                        <td className="py-2.5 pr-3 font-mono">
                          {exp.contextRecall.toFixed(2)}
                        </td>
                        <td className="py-2.5 pr-3 font-mono">
                          {exp.latencyMs}ms · ${exp.costUsd}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => void deleteRagExperiment(exp.id)}
                            className="p-1 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Agent Eval KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Pass Rate
              </p>
              <p className="mt-1 text-2xl font-extrabold font-mono text-[#45c49a]">
                {metrics.agentEvalPassRate}%
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Task Success Rate
              </p>
              <p className="mt-1 text-2xl font-extrabold font-mono text-[#78a9ff]">
                {agentStats.taskSuccessRate}%
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Avg Tool Selection
              </p>
              <p className="mt-1 text-2xl font-extrabold font-mono text-[#e6bd68]">
                {agentStats.avgToolAccuracy}%
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Avg Trajectory Quality
              </p>
              <p className="mt-1 text-2xl font-extrabold font-mono">
                {agentStats.avgTrajectory}%
              </p>
            </Card>
          </div>

          {/* Record Agent Eval Case */}
          <Card>
            <CardHeader>
              <CardTitle>Record Agent Evaluation Test Case</CardTitle>
              <CardDescription>
                Track task success, goal completion, tool accuracy, trajectory,
                planning, error recovery, and HITL approval
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddAgentCase} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Test Case *</span>
                    <Input
                      required
                      value={agentForm.testCase}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          testCase: e.target.value,
                        }))
                      }
                      placeholder="e.g. Multi-step research + MCP lookup"
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Tool Calls Made</span>
                    <Input
                      value={agentForm.toolCallsMade}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          toolCallsMade: e.target.value,
                        }))
                      }
                      placeholder="e.g. search_docs, mcp_fetch"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                      <span>Result</span>
                      <Select
                        value={agentForm.passed ? "pass" : "fail"}
                        onChange={(e) =>
                          setAgentForm((p) => ({
                            ...p,
                            passed: e.target.value === "pass",
                          }))
                        }
                      >
                        <option value="pass">Pass</option>
                        <option value="fail">Fail</option>
                      </Select>
                    </label>
                    <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                      <span>Eval Score (0–100)</span>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={agentForm.evaluationScore}
                        onChange={(e) =>
                          setAgentForm((p) => ({
                            ...p,
                            evaluationScore: e.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Expected Behaviour</span>
                    <Textarea
                      rows={2}
                      value={agentForm.expectedBehaviour}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          expectedBehaviour: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Actual Behaviour</span>
                    <Textarea
                      rows={2}
                      value={agentForm.actualBehaviour}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          actualBehaviour: e.target.value,
                        }))
                      }
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
                  <label className="grid gap-1 text-[11px] text-[var(--text-secondary)]">
                    <span>Tool Selection %</span>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={agentForm.toolSelectionAccuracy}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          toolSelectionAccuracy: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-[11px] text-[var(--text-secondary)]">
                    <span>Tool Call %</span>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={agentForm.toolCallAccuracy}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          toolCallAccuracy: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-[11px] text-[var(--text-secondary)]">
                    <span>Arg Correctness %</span>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={agentForm.toolArgumentCorrectness}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          toolArgumentCorrectness: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-[11px] text-[var(--text-secondary)]">
                    <span>Trajectory %</span>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={agentForm.trajectoryQuality}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          trajectoryQuality: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-[11px] text-[var(--text-secondary)]">
                    <span>Planning %</span>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={agentForm.planningQuality}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          planningQuality: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-[11px] text-[var(--text-secondary)]">
                    <span>Workflow %</span>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={agentForm.workflowCorrectness}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          workflowCorrectness: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1 text-[11px] text-[var(--text-secondary)]">
                    <span>Time (sec)</span>
                    <Input
                      type="number"
                      min="0"
                      value={agentForm.completionTimeSec}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          completionTimeSec: e.target.value,
                        }))
                      }
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agentForm.taskSuccess}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          taskSuccess: e.target.checked,
                        }))
                      }
                      className="accent-[#45c49a]"
                    />
                    Task Success
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agentForm.goalCompletion}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          goalCompletion: e.target.checked,
                        }))
                      }
                      className="accent-[#45c49a]"
                    />
                    Goal Completion
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agentForm.errorRecovery}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          errorRecovery: e.target.checked,
                        }))
                      }
                      className="accent-[#45c49a]"
                    />
                    Error Recovery Verified
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agentForm.humanApprovalUsed}
                      onChange={(e) =>
                        setAgentForm((p) => ({
                          ...p,
                          humanApprovalUsed: e.target.checked,
                        }))
                      }
                      className="accent-[#45c49a]"
                    />
                    Human Approval Gate
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    value={agentForm.errorDetails}
                    onChange={(e) =>
                      setAgentForm((p) => ({
                        ...p,
                        errorDetails: e.target.value,
                      }))
                    }
                    placeholder="Error details (if any)"
                  />
                  <Input
                    value={agentForm.notes}
                    onChange={(e) =>
                      setAgentForm((p) => ({ ...p, notes: e.target.value }))
                    }
                    placeholder="Notes & fixes"
                  />
                </div>

                <Button type="submit">
                  <Plus className="h-4 w-4" /> Save Agent Test Case
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Agent Evaluation Score & Trajectory Trend</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              {agentTrendData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                  No agent evaluation test cases recorded yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={agentTrendData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(154,171,193,0.14)"
                      vertical={false}
                    />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9aabc1" }} />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 10, fill: "#9aabc1" }}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="score"
                      name="Overall Score"
                      stroke="#45c49a"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="toolSelection"
                      name="Tool Selection %"
                      stroke="#78a9ff"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="trajectory"
                      name="Trajectory %"
                      stroke="#e6bd68"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Cases List */}
          <Card>
            <CardHeader>
              <CardTitle>
                Agent Test Cases ({data.agentEvalCases.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.agentEvalCases.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                  Record agent test cases here during Week 11, Week 15, or
                  Capstone evaluation.
                </p>
              ) : (
                data.agentEvalCases.map((c) => (
                  <div
                    key={c.id}
                    className={cn(
                      "rounded-xl border p-3.5 text-xs space-y-1.5",
                      c.passed
                        ? "border-[#45c49a]/40 bg-[#45c49a]/8"
                        : "border-[#f18b8b]/40 bg-[#f18b8b]/8"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-semibold text-sm">
                        {c.passed ? (
                          <CheckCircle2 className="h-4 w-4 text-[#45c49a]" />
                        ) : (
                          <XCircle className="h-4 w-4 text-[#f18b8b]" />
                        )}
                        <span>{c.testCase}</span>
                        <span className="font-mono text-xs text-[#78a9ff]">
                          Score: {c.evaluationScore}/100
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteAgentEvalCase(c.id)}
                        className="p-1 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[var(--text-secondary)]">
                      <strong>Tools:</strong> {c.toolCallsMade || "None"} ·{" "}
                      <strong>Tool Sel:</strong> {c.toolSelectionAccuracy}% ·{" "}
                      <strong>Args:</strong> {c.toolArgumentCorrectness}% ·{" "}
                      <strong>Trajectory:</strong> {c.trajectoryQuality}% ·{" "}
                      <strong>Time:</strong> {c.completionTimeSec}s
                    </p>
                    {(c.expectedBehaviour || c.actualBehaviour) && (
                      <p className="text-[var(--text-secondary)]">
                        <strong>Expected:</strong> {c.expectedBehaviour} |{" "}
                        <strong>Actual:</strong> {c.actualBehaviour}
                      </p>
                    )}
                    {c.errorDetails && (
                      <p className="text-[#f18b8b]">
                        <strong>Error:</strong> {c.errorDetails}
                      </p>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
