import BuildingPermissionRepository from '../repositories/BuildingPermissionRepository';
import BuildingPermission from '../models/BuildingPermission';
import User from '../models/User';
import Building from '../models/Building';
import { NotFoundError, ConflictError } from '../types';
import { PermissionLevel } from '../types';

export class BuildingPermissionService {
  async getPermissionsByUser(userId: number): Promise<BuildingPermission[]> {
    // 检查用户是否存在
    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError(`用户 ID ${userId} 不存在`);
    }

    return await BuildingPermissionRepository.findByUserId(userId);
  }

  async getPermissionsByBuilding(buildingId: string): Promise<BuildingPermission[]> {
    // 检查建筑是否存在
    const building = await Building.findByPk(buildingId);
    if (!building) {
      throw new NotFoundError(`建筑 ID ${buildingId} 不存在`);
    }

    return await BuildingPermissionRepository.findByBuildingId(buildingId);
  }

  async createPermission(data: {
    user_id: number;
    building_id: string;
    permission_level: PermissionLevel;
  }): Promise<BuildingPermission> {
    // 检查用户是否存在
    const user = await User.findByPk(data.user_id);
    if (!user) {
      throw new NotFoundError(`用户 ID ${data.user_id} 不存在`);
    }

    // 检查建筑是否存在
    const building = await Building.findByPk(data.building_id);
    if (!building) {
      throw new NotFoundError(`建筑 ID ${data.building_id} 不存在`);
    }

    // 检查权限是否已存在
    const existing = await BuildingPermissionRepository.findByUserAndBuilding(
      data.user_id,
      data.building_id
    );
    if (existing) {
      throw new ConflictError(`用户 ${data.user_id} 对建筑 ${data.building_id} 的权限已存在`);
    }

    return await BuildingPermissionRepository.create(data);
  }

  async updatePermission(
    permissionId: number,
    data: { permission_level: PermissionLevel }
  ): Promise<BuildingPermission> {
    return await BuildingPermissionRepository.update(permissionId, data);
  }

  async deletePermission(permissionId: number): Promise<void> {
    await BuildingPermissionRepository.delete(permissionId);
  }

  async checkPermission(userId: number, buildingId: string): Promise<PermissionLevel | null> {
    const permission = await BuildingPermissionRepository.findByUserAndBuilding(userId, buildingId);
    return permission ? permission.permission_level : null;
  }
}

export default new BuildingPermissionService();
