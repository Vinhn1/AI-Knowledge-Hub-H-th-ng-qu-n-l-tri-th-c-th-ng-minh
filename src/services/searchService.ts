import type { Chunk, Document, Folder, Repository, SearchMode, SearchResult } from '../types/entities';
import { runSmartSearch, type SearchFilterOptions } from '../utils/knowledgeEngine';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service giả lập API tìm kiếm thông minh FastAPI: /api/v1/search
 */
export const searchService = {
  async search(params: {
    query: string;
    mode: SearchMode;
    documents: Document[];
    chunks: Chunk[];
    repositories: Repository[];
    folders: Folder[];
    filters?: SearchFilterOptions;
  }): Promise<{ results: SearchResult[]; elapsedMs: number }> {
    const start = performance.now();
    await delay(240);
    const results = runSmartSearch(
      params.query,
      params.mode,
      params.documents,
      params.chunks,
      params.repositories,
      params.folders,
      params.filters
    );
    const elapsedMs = Math.max(118, Math.round(performance.now() - start));
    return { results, elapsedMs };
  },
};
