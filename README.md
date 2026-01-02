# Mac Mobile - E-Commerce Platform

A production-ready, full-stack e-commerce platform built with Next.js 14+, TypeScript, MongoDB, Stripe, and modern technologies.

## 🚀 Features

### Customer Features

- **Product Catalog**: Browse products with filtering, sorting, and search
- **Product Details**: High-quality images, variants, specifications, reviews
- **Shopping Cart**: Persistent cart with quantity management
- **Wishlist**: Save favorite products for later
- **Secure Checkout**: Stripe-powered payment processing
- **Order Tracking**: Real-time order status updates
- **User Accounts**: Profile management, order history, addresses

### Admin Features

- **Dashboard**: Analytics overview with revenue, orders, users stats
- **Product Management**: CRUD operations with image uploads
- **Category Management**: Hierarchical categories
- **Order Management**: Status updates, fulfillment tracking
- **User Management**: Customer accounts overview
- **Coupon Management**: Discount codes and promotions

### Technical Features

- **Authentication**: JWT with access/refresh token rotation
- **Role-Based Access Control**: USER and ADMIN roles
- **Responsive Design**: Mobile-first approach
- **GSAP Animations**: Smooth scroll-triggered animations
- **Real-time Updates**: Optimistic UI with TanStack Query
- **Type Safety**: End-to-end TypeScript

## 🛠 Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Payments**: Stripe
- **State Management**: Zustand
- **Data Fetching**: TanStack Query v5
- **Forms**: React Hook Form + Zod
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI (shadcn/ui pattern)
- **Animations**: GSAP with ScrollTrigger
- **Icons**: Lucide React

## 🚦 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account
- Stripe account

### Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up environment variables** - Copy `.env.example` to `.env` and fill in values

3. **Run the development server**

   ```bash
   npm run dev
   ```

4. **Open** [http://localhost:3000](http://localhost:3000)

### Stripe Webhook (Local Development)

```bash
stripe listen --forward-to localhost:3000/api/payments/webhook
```

## 📝 API Routes

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token

### Products

- `GET /api/products` - List products (with filters)
- `POST /api/products` - Create product (Admin)
- `GET /api/products/[id]` - Get product by ID
- `PUT /api/products/[id]` - Update product (Admin)
- `DELETE /api/products/[id]` - Delete product (Admin)

### Categories

- `GET /api/categories` - List categories
- `POST /api/categories` - Create category (Admin)

### Orders

- `GET /api/orders` - List user orders
- `PATCH /api/orders/[id]` - Update order status (Admin)

### Payments

- `POST /api/payments/create-checkout` - Create Stripe checkout session
- `POST /api/payments/webhook` - Stripe webhook handler

## 🔐 Authentication Flow

1. User registers/logs in
2. Server generates access token (15min) and refresh token (7d)
3. Tokens stored in httpOnly cookies
4. Refresh token used to get new access token when expired

## 💳 Payment Flow

1. User adds items to cart
2. Proceeds to checkout with shipping info
3. Stripe Checkout session created
4. User redirected to Stripe payment page
5. On success, webhook creates order in database

## 📄 License

This project is licensed under the MIT License

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
