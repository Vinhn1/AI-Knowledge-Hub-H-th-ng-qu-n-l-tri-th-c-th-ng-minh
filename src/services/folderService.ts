import type { Folder, Repository, RepositoryVisibilityMode } from '../types/entities';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service giả lập API kho tài liệu & thư mục FastAPI: /api/v1/repositories & /api/v1/folders
 */
export const folderService = {
  async createRepository(payload: {
    workspaceId: string;
    name: string;
    code: string;
    description: string;
    ownerId: string;
    ownerName: string;
    visibility: Repository['visibility'];
    visibilityMode?: RepositoryVisibilityMode;
    color: string;
  }): Promise<Repository> {
    await delay(180);
    if (!payload.name.trim()) {
      throw new Error('Tên kho tài liệu không được để trống.');
    }
    const now = new Date().toISOString();
    return {
      id: `repo-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      workspaceId: payload.workspaceId,
      organizationId: payload.workspaceId,
      name: payload.name.trim(),
      code: payload.code.trim().toUpperCase() || `KHO-${String(Date.now()).slice(-3)}`,
      description: payload.description.trim() || 'Kho lưu trữ tài liệu nội bộ theo chuyên đề.',
      ownerId: payload.ownerId,
      ownerName: payload.ownerName,
      color: payload.color || 'umber',
      documentCount: 0,
      storageSizeMb: 0,
      visibility: payload.visibility,
      visibilityMode:
        payload.visibilityMode ?? (payload.visibility === 'restricted' ? 'rieng_tu' : 'ca_kgl'),
      createdAt: now,
      updatedAt: now,
    };
  },

  async createFolder(payload: {
    workspaceId: string;
    repositoryId: string;
    parentId: string | null;
    name: string;
    createdBy: string;
  }): Promise<Folder> {
    await delay(150);
    if (!payload.name.trim()) {
      throw new Error('Tên thư mục không được để trống.');
    }
    return {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      workspaceId: payload.workspaceId,
      repositoryId: payload.repositoryId,
      parentId: payload.parentId,
      name: payload.name.trim(),
      createdBy: payload.createdBy,
      createdAt: new Date().toISOString().slice(0, 10),
    };
  },
};
