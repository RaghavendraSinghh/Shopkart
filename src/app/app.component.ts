import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from './core/auth.service';
import { CartService } from './core/cart.service';
import { ProductService } from './core/product.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, MatToolbarModule, MatIconModule],
  template: `
    <mat-toolbar class="top">
      <a routerLink="/" class="logo">
        <span class="logo-main">ShopKart</span>
        <span class="plus">Explore <b>Plus</b>
          <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="#ffe500" d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6z"/></svg>
        </span>
      </a>
      <div class="search">
        <input type="search" placeholder="Search for products, brands and more" aria-label="Search"
               [value]="products.query()" (input)="onSearch($any($event.target).value)">
        <mat-icon>search</mat-icon>
      </div>
      <nav class="actions">
        @if (auth.user(); as u) {
          @if (u.role === 'admin') { <a routerLink="/admin" class="pill">Admin</a> }
          <a routerLink="/dashboard" class="pill">{{ u.name.split(' ')[0] }}</a>
          <button type="button" class="pill logout-pill" (click)="logout()">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 17v-3H3v-4h7V7l5 5-5 5zM12 3h7a2 2 0 012 2v14a2 2 0 01-2 2h-7v-2h7V5h-7V3z"/></svg>
            Logout
          </button>
        } @else {
          <a routerLink="/login" class="pill white">Login</a>
          <a routerLink="/register" class="pill">Sign up</a>
        }
        <a routerLink="/cart" class="pill cart">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7 18a2 2 0 100 4 2 2 0 000-4zm10 0a2 2 0 100 4 2 2 0 000-4zM1 2v2h2l3.6 7.6-1.4 2.4A2 2 0 007 17h12v-2H7.4l1.1-2h7.5a2 2 0 001.7-1l3.6-6.5A1 1 0 0020.4 4H5.2l-.9-2H1z"/></svg>
          Cart
          @if (cart.count()) { <b class="badge">{{ cart.count() }}</b> }
        </a>
      </nav>
    </mat-toolbar>
    <main><router-outlet /></main>`
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly products = inject(ProductService);
  private readonly router = inject(Router);
  onSearch(v: string): void { this.products.query.set(v); this.router.navigate(['/']); }
  logout(): void { this.auth.logout(); this.router.navigate(['/']); }
}
