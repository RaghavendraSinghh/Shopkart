import { Component, input, signal } from '@angular/core';
import { Product } from '../../core/product.service';

@Component({
  selector: 'app-product-image',
  template: `
    @if (product().img && !failed()) {
      <img [src]="product().img" [alt]="product().name" loading="lazy" (error)="failed.set(true)">
    } @else { <span class="emoji">{{ product().emoji }}</span> }`,
  styles: `:host { display:block; width:100%; height:100%; }
    img { width:100%; height:100%; object-fit:cover; border-radius:4px; display:block; }
    .emoji { display:grid; place-items:center; height:100%; font-size:inherit; }`
})
export class ProductImageComponent {
  readonly product = input.required<Product>();
  readonly failed = signal(false);
}
