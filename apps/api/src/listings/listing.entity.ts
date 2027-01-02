import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Vendor } from '../vendors/vendor.entity';
import { Category } from './category.entity';
import { ListingImage } from './listing-image.entity';
export enum ListingStatus {
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  PUBLISHED = 'PUBLISHED',
  REJECTED = 'REJECTED',
  ARCHIVED = 'ARCHIVED',
}

@Entity('listings')
@Check('stock_qty >= 0') // the database itself refuses negative stock
export class Listing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Vendor, { nullable: false }) // many listings, one vendor
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @ManyToOne(() => Category, { nullable: false })
  @JoinColumn({ name: 'category_id' })
  category: Category;
  @OneToMany(() => ListingImage, (image) => image.listing) // one product, many photos
  images: ListingImage[];
  @Column({ length: 150 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'price_minor', type: 'integer' }) // Rs 1,500.50 = 150050
  priceMinor: number;

  @Column({ length: 3, default: 'PKR' })
  currency: string;

  @Column({ type: 'enum', enum: ListingStatus, default: ListingStatus.DRAFT })
  status: ListingStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
    @Column({ name: 'stock_qty', type: 'integer', default: 0 })
  stockQty: number;
}