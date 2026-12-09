import type { Folder, Repository } from '../types/entities';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service giả lập API kho tài liệu & thư mục FastAPI: /api/v1/repositories & /api/v1/folders
 */
export const folderService = {
  async createRepository(payload: {
    name: string;
    code: string;
    description: string;
    ownerId: string;
    ownerName: string;
    visibility: Repository['visibility'];
    color: string;
  }): Promise<Repository> {
    await delay(250);
    if (!payload.name.trim()) {
      throw new Error('Tên kho tài liệu không được để trống.');
    }
    const now = new Date().toISOString();
    return {
      id: `repo-${Date.now()}`,
      organizationId: 'org-1',
      name: payload.name.trim(),
      code: payload.code.trim().toUpperCase() || `KHO-${String(Date.now()).slice(-3)}`,
      description: payload.description.trim() || 'Kho lưu trữ tài liệu nội bộ theo chuyên đề.',
      ownerId: payload.ownerId,
      ownerName: payload.ownerName,
      color: payload.color || 'indigo',
      documentCount: 0,
      storageSizeMb: 0,
      visibility: payload.visibility,
      createdAt: now,
      updatedAt: now,
    };
  },

  async createFolder(payload: {
    repositoryId: string;
    parentId: string | null;
    name: string;
    createdBy: string;
  }): Promise<Folder> {
    await delay(200);
    if (!payload.name.trim()) {
      throw new Error('Tên thư mục không được để trống.');
    }
    return {
      id: `f-${Date.now()}`,
      repositoryId: payload.repositoryId,
      parentId: payload.parentId,
      name: payload.name.trim(),
      createdBy: payload.createdBy,
      createdAt: new Date().toISOString().slice(0, 10),
    };
  },
};
