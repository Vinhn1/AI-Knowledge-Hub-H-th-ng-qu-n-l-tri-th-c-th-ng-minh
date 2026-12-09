import type { Chunk, Document, EvalRunResult, EvalTestCase, Folder, Repository } from '../types/entities';
import { evaluateBenchmarkRun } from '../utils/knowledgeEngine';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service giả lập API đánh giá chất lượng AI (Bước 8 luận văn): POST /api/v1/eval/run
 * Chạy tuần tự qua tập câu hỏi chuẩn (Golden Q&A Dataset) để tính Accuracy, Citation Precision,
 * Refusal Rate và Latency, sẵn sàng kết nối FastAPI + RAGAS/TruLens backend.
 */
export const evalService = {
  async runEvaluationSuite(params: {
    testCases: EvalTestCase[];
    documents: Document[];
    chunks: Chunk[];
    repositories: Repository[];
    folders: Folder[];
    modelName: string;
    confidenceThreshold: number;
    onProgress?: (completedCount: number, total: number, currentQuestion: string) => void;
  }): Promise<EvalRunResult> {
    const { testCases, documents, chunks, repositories, folders, modelName, confidenceThreshold, onProgress } = params;

    for (let i = 0; i < testCases.length; i += 1) {
      onProgress?.(i + 1, testCases.length, testCases[i].question);
      await delay(140);
    }

    return evaluateBenchmarkRun({
      runLabel: `Kiểm thử ${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`,
      embeddingModel: 'bge-m3-vietnamese',
      testCases,
      documents,
      chunks,
      repositories,
      folders,
      modelName,
      confidenceThreshold,
    });
  },
};
