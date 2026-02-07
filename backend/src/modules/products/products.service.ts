import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ProductsRepository } from './products.repository';
import { SellersService } from '../sellers/sellers.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductDto } from './dto/search-product.dto';
import { generateSlug } from '@/shared/utils/helpers';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly sellersService: SellersService,
  ) {}

  /**
   * Create a new product (Seller only)
   */
  async create(userId: string, dto: CreateProductDto) {
    // Verify seller
    const seller = await this.sellersService.findByUserId(userId);

    if (!seller) {
      throw new ForbiddenException('You must be a seller to create products');
    }

    if (!seller.isApproved) {
      throw new ForbiddenException('Your seller account is not approved yet');
    }

    // Generate unique slug
    const slug = await this.generateUniqueSlug(dto.name);

    // Create product
    return this.productsRepository.create(seller.id, slug, dto);
  }

  /**
   * Get product by ID
   */
  async findById(id: string) {
    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  /**
   * Get product by slug (for public product page)
   */
  async findBySlug(slug: string) {
    const product = await this.productsRepository.findBySlug(slug);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  /**
   * Search and filter products
   */
  async search(dto: SearchProductDto) {
    return this.productsRepository.search(dto);
  }

  /**
   * Get featured products for homepage
   */
  async getFeatured(limit: number = 8) {
    return this.productsRepository.findFeatured(limit);
  }

  /**
   * Get seller's products
   */
  async findBySeller(userId: string) {
    const seller = await this.sellersService.findByUserId(userId);

    if (!seller) {
      throw new ForbiddenException('Seller profile not found');
    }

    return this.productsRepository.findBySeller(seller.id);
  }

  /**
   * Update product (Seller only, must own the product)
   */
  async update(id: string, userId: string, dto: UpdateProductDto) {
    const product = await this.findById(id);

    // Verify ownership
    await this.verifyOwnership(product.sellerId, userId);

    return this.productsRepository.update(id, dto);
  }

  /**
   * Delete product (Seller only, must own the product)
   */
  async delete(id: string, userId: string) {
    const product = await this.findById(id);

    // Verify ownership
    await this.verifyOwnership(product.sellerId, userId);

    await this.productsRepository.delete(id);

    return { message: 'Product deleted successfully' };
  }

  /**
   * Verify that the seller owns the product
   */
  private async verifyOwnership(sellerId: string, userId: string): Promise<void> {
    const seller = await this.sellersService.findByUserId(userId);

    if (!seller || seller.id !== sellerId) {
      throw new ForbiddenException('You do not own this product');
    }
  }

  /**
   * Generate a unique slug for the product
   */
  private async generateUniqueSlug(name: string): Promise<string> {
    let slug = generateSlug(name);
    let counter = 1;

    while (await this.productsRepository.slugExists(slug)) {
      slug = `${generateSlug(name)}-${counter}`;
      counter++;
    }

    return slug;
  }
}
