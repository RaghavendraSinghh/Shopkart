import { Component, computed, inject, signal } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ProductService } from '../../core/product.service';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-home',
  imports: [MatChipsModule, MatFormFieldModule, MatSelectModule, MatPaginatorModule, ProductCardComponent],
  template: `
    <section class="bar">
      <mat-chip-listbox aria-label="Category" (change)="setCat($event.value)">
        @for (c of categories(); track c) { <mat-chip-option [value]="c" [selected]="c === cat()">{{ c }}</mat-chip-option> }
      </mat-chip-listbox>
      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>Sort by</mat-label>
        <mat-select [value]="sort()" (selectionChange)="sort.set($event.value); page.set(0)">
          <mat-option value="rel">Relevance</mat-option>
          <mat-option value="lh">Price: Low to High</mat-option>
          <mat-option value="hl">Price: High to Low</mat-option>
          <mat-option value="rt">Rating</mat-option>
        </mat-select>
      </mat-form-field>
    </section>

    <div class="grid">
      @for (p of visible(); track p.id) { <app-product-card [product]="p" /> }
      @empty { <p class="none">No products found for "{{ svc.query() }}".</p> }
    </div>

    <mat-paginator [length]="filtered().length" [pageSize]="size()" [pageIndex]="current()"
                   [pageSizeOptions]="[8, 16]" (page)="onPage($event)" />`
})
export class HomeComponent {
  readonly svc = inject(ProductService);
  readonly cat = signal('All');
  readonly sort = signal('rel');
  readonly page = signal(0);
  readonly size = signal(8);

  readonly categories = computed(() => ['All', ...new Set(this.svc.products().map(p => p.category))]);
  readonly filtered = computed(() => {
    const q = this.svc.query().trim().toLowerCase();
    const list = this.svc.products().filter(p =>
      (this.cat() === 'All' || p.category === this.cat()) && (!q || (p.name + p.category).toLowerCase().includes(q)));
    const by: Record<string, (a: any, b: any) => number> = {
      lh: (a, b) => a.price - b.price, hl: (a, b) => b.price - a.price, rt: (a, b) => b.rating - a.rating
    };
    return by[this.sort()] ? [...list].sort(by[this.sort()]) : list;
  });
  readonly current = computed(() => Math.min(this.page(), Math.max(0, Math.ceil(this.filtered().length / this.size()) - 1)));
  readonly visible = computed(() => this.filtered().slice(this.current() * this.size(), (this.current() + 1) * this.size()));

  setCat(v: string | undefined): void { this.cat.set(v ?? 'All'); this.page.set(0); }
  onPage(e: PageEvent): void { this.size.set(e.pageSize); this.page.set(e.pageIndex); }
}
