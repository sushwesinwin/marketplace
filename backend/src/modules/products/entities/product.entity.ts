import { BaseEntity } from '@/core/base/base.entity';

/**
 * Product domain entity with business logic
 */
export class Product extends BaseEntity {
  name: string;
  slug: string;
  description: string | null;
  price: number;
  comparePrice: number | null;
  stock: number;
  images: string[];
  sellerId: string;
  categoryId: string | null;
  isActive: boolean;
  isFeatured: boolean;

  constructor(partial?: Partial<Product>) {
    super(partial);
    if (partial) {
      Object.assign(this, partial);
    }
  }

  /**
   * Check if product is in stock
   */
  isInStock(): boolean {
    return this.stock > 0;
  }

  /**
   * Check if can purchase given quantity
   */
  canPurchase(quantity: number): boolean {
    return this.isActive && this.stock >= quantity;
  }

  /**
   * Reduce stock after purchase
   */
  reduceStock(quantity: number): void {
    if (!this.canPurchase(quantity)) {
      throw new Error('Insufficient stock');
    }
    this.stock -= quantity;
  }

  /**
   * Calculate discount percentage
   */
  getDiscountPercentage(): number {
    if (!this.comparePrice || this.comparePrice <= this.price) return 0;
    return Math.round(((this.comparePrice - this.price) / this.comparePrice) * 100);
  }

  /**
   * Check if product has discount
   */
  hasDiscount(): boolean {
    return this.getDiscountPercentage() > 0;
  }
}
