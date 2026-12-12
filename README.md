# ShopKart: Flipkart-style store (Angular 20 + Angular Material)
Demo admin login: admin@shopkart.com / Admin@123 (role "admin" opens /admin). Registered users get role "user".


    npm install
    npm start

Features: login and register, account dashboard with orders, real product photos (loremflickr, needs internet; replace the `img` URLs in products.json with your own), product grid, category chips, search, sorting, pagination, product detail, cart with quantity
and price details, Buy now, Place order. Products come from `public/data/products.json`;
the cart is saved in localStorage.

Deploy to GitHub Pages (use your repository name):

    ng build --base-href /YOUR-REPO-NAME/
    npx angular-cli-ghpages --dir=dist/app/browser
