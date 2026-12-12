import { Component, inject, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductImageComponent } from '../product-image/product-image.component';
import { CartService } from '../../core/cart.service';
import { Product, discountPct } from '../../core/product.service';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, RouterLink, MatCardModule, MatButtonModule, ProductImageComponent],
  template: `
    <mat-card class="pcard">
      <a [routerLink]="['/product', product().id]" class="thumb"><app-product-image [product]="product()" /></a>
      <mat-card-content>
        <a [routerLink]="['/product', product().id]" class="pname">{{ product().name }}</a>
        <span class="rating">{{ product().rating }} ★</span>
        <div class="price">
          <b>{{ product().price | currency:'INR':'symbol':'1.0-0' }}</b>
          <s>{{ product().mrp | currency:'INR':'symbol':'1.0-0' }}</s>
          <span class="off">{{ off() }}% off</span>
        </div>
      </mat-card-content>
      <mat-card-actions><button mat-flat-button class="add" (click)="add()">Add to cart</button></mat-card-actions>
    </mat-card>`
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  private readonly cart = inject(CartService);
  private readonly snack = inject(MatSnackBar);
  off = () => discountPct(this.product());
  add(): void { this.cart.add(this.product().id); this.snack.open('Added to cart', 'OK', { duration: 1500 }); }
}
