// ===========================================
// ADMIN STATS API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Order, User, Product, Payment } from '@/models';
import { requireAdmin } from '@/lib';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    
    await connectDB();
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    
    // Current month stats
    const [
      totalRevenue,
      totalOrders,
      totalProducts,
      totalUsers,
      lastMonthRevenue,
      lastMonthOrders,
      lastMonthProducts,
      lastMonthUsers,
    ] = await Promise.all([
      // Current month
      Payment.aggregate([
        { $match: { status: 'SUCCEEDED', createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Product.countDocuments({ isActive: true, deletedAt: null }),
      User.countDocuments({ isActive: true, deletedAt: null, role: 'USER' }),
      
      // Last month
      Payment.aggregate([
        { $match: { status: 'SUCCEEDED', createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
      Product.countDocuments({ createdAt: { $lte: endOfLastMonth }, isActive: true, deletedAt: null }),
      User.countDocuments({ createdAt: { $lte: endOfLastMonth }, isActive: true, role: 'USER' }),
    ]);
    
    const currentRevenue = totalRevenue[0]?.total || 0;
    const prevRevenue = lastMonthRevenue[0]?.total || 0;
    
    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };
    
    // Sales chart data (last 7 days)
    const salesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
          paymentStatus: 'PAID',
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    
    // Top products
    const topProducts = await Order.aggregate([
      { $match: { paymentStatus: 'PAID' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          image: { $first: '$items.image' },
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
    ]);
    
    // Recent orders
    const recentOrders = await Order.find()
      .populate('user', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    
    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalRevenue: currentRevenue,
          totalOrders,
          totalProducts,
          totalUsers,
          revenueChange: calculateChange(currentRevenue, prevRevenue),
          ordersChange: calculateChange(totalOrders, lastMonthOrders),
          productsChange: calculateChange(totalProducts, lastMonthProducts),
          usersChange: calculateChange(totalUsers, lastMonthUsers),
        },
        salesChart: salesData.map((d) => ({
          date: d._id,
          revenue: d.revenue,
          orders: d.orders,
        })),
        topProducts,
        recentOrders: recentOrders.map((o) => {
          const user = o.user as unknown as { firstName: string; lastName: string } | null;
          return {
            _id: o._id,
            orderNumber: o.orderNumber,
            customer: user ? `${user.firstName} ${user.lastName}` : 'Unknown',
            total: o.total,
            status: o.status,
            createdAt: o.createdAt,
          };
        }),
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
