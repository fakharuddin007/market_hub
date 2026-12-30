import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { Role } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { ApplyVendorDto } from './dto/apply-vendor.dto';
import { Vendor, VendorStatus } from './vendor.entity';

@Injectable()
export class VendorsService {
  constructor(private readonly dataSource: DataSource) {}

  async apply(userId: string, dto: ApplyVendorDto) {
    const vendors = this.dataSource.getRepository(Vendor);
    try {
      const vendor = await vendors.save(vendors.create({ ...dto, owner: { id: userId } }));
      return { id: vendor.id, status: vendor.status };
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
        throw new ConflictException('You have already applied');
      }
      throw error;
    }
  }

  listPending() {
    return this.dataSource.getRepository(Vendor).find({
      where: { status: VendorStatus.PENDING },
      order: { createdAt: 'ASC' },
      take: 20,
    });
  }

  // A transaction: both changes succeed together, or neither does
  approve(vendorId: string,adminId: string) {
    return this.dataSource.transaction(async (manager) => {
      const result = await manager.update(
        Vendor,
        { id: vendorId, status: VendorStatus.PENDING },
        { status: VendorStatus.APPROVED },
      );
      if (!result.affected) {
        throw new NotFoundException('No pending application with this id');
      }

      const vendor = await manager.findOneOrFail(Vendor, {
        where: { id: vendorId },
        relations: { owner: true },
      });
      const role = await manager.findOneByOrFail(Role, { code: 'VENDOR' });
      await manager.createQueryBuilder().relation(User, 'roles').of(vendor.owner.id).add(role.id);
            await manager.insert(AuditEvent, {
        actorId: adminId,
        action: 'VENDOR_APPROVED',
        objectType: 'vendor',
        objectId: vendor.id,
      });

      return { id: vendor.id, status: vendor.status };
    });
  }
}