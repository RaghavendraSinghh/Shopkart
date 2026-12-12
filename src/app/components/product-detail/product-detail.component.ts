import { Component, computed, inject, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProductImageComponent } from '../product-image/product-image.component';
import { CartService } from '../../core/cart.service';
import { ProductService, discountPct } from '../../core/product.service';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, RouterLink, MatButtonModule, MatIconModule, ProductImageComponent],
  template: `
    @if (product(); as p) {
      <section class="detail">
        <div class="hero"><app-product-image [product]="p" /></div>
        <div class="info">
          <a routerLink="/" class="crumb">← Back to {{ p.category }}</a>
          <h1>{{ p.name }}</h1>
          <span class="rating">{{ p.rating }} ★</span>
          <div class="price big">
            <b>{{ p.price | currency:'INR':'symbol':'1.0-0' }}</b>
            <s>{{ p.mrp | currency:'INR':'symbol':'1.0-0' }}</s>
            <span class="off">{{ off(p) }}% off</span>
          </div>
          <p>{{ p.description }}</p>
          <div class="cta">
            <button mat-flat-button class="add" (click)="cart.add(p.id)"><mat-icon>shopping_cart</mat-icon> Add to cart</button>
            <button mat-flat-button class="buy" (click)="buy(p.id)"><mat-icon>bolt</mat-icon> Buy now</button>
          </div>
        </div>
      </section>
    } @else { <p class="none">Product not found. <a routerLink="/">Go home</a></p> }`
})
export class ProductDetailComponent {
  readonly id = input.required<string>();
  readonly cart = inject(CartService);
  private readonly svc = inject(ProductService);
  private readonly router = inject(Router);
  readonly product = computed(() => this.svc.byId(+this.id()));
  off = discountPct;
  buy(id: number): void { this.cart.add(id); this.router.navigate(['/cart']); }
}
