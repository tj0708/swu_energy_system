import BuildingPermission, {
  BuildingPermissionAttributes,
  BuildingPermissionCreationAttributes,
} from '../models/BuildingPermission';
import User from '../models/User';
import Building from '../models/Building';
import Campus from '../models/Campus';

export class BuildingPermissionRepository {
  async findByUserId(userId: number): Promise<BuildingPermission[]> {
    return await BuildingPermission.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Building,
          as: 'building',
          include: [{ model: Campus, as: 'campus' }],
        },
      ],
      order: [['permission_id', 'ASC']],
    });
  }

  async findByBuildingId(buildingId: string): Promise<BuildingPermission[]> {
    return await BuildingPermission.findAll({
      where: { building_id: buildingId },
      include: [{ model: User, as: 'user', attributes: { exclude: ['password'] } }],
      order: [['permission_id', 'ASC']],
    });
  }

  async findByUserAndBuilding(userId: number, buildingId: string): Promise<BuildingPermission | null> {
    return await BuildingPermission.findOne({
      where: { user_id: userId, building_id: buildingId },
    });
  }

  async create(data: BuildingPermissionCreationAttributes): Promise<BuildingPermission> {
    return await BuildingPermission.create(data);
  }

  async update(id: number, data: Partial<BuildingPermissionAttributes>): Promise<BuildingPermission> {
    const permission = await BuildingPermission.findByPk(id);
    if (!permission) {
      throw new Error('Permission not found');
    }
    return await permission.update(data);
  }

  async delete(id: number): Promise<void> {
    await BuildingPermission.destroy({
      where: { permission_id: id },
    });
  }
}

export default new BuildingPermissionRepository();
