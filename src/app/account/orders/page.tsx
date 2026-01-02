// ===========================================
// ACCOUNT ORDERS PAGE
// ===========================================

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Package, ChevronRight, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useOrders } from '@/features/orders/api/use-orders';
import { formatCurrency, cn } from '@/lib/utils';

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  PROCESSING: 'bg-purple-100 text-purple-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-gray-100 text-gray-700',
};

export default function AccountOrdersPage() {
  const { data, isLoading } = useOrders({});

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Order History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : data?.items?.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No orders yet</h3>
              <p className="text-muted-foreground mb-4">
                Start shopping to see your orders here
              </p>
              <Button asChild>
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {data?.items?.map((order) => (
                <div
                  key={String(order._id)}
                  className="border rounded-lg p-4 hover:border-primary transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">
                          #{order.orderNumber}
                        </span>
                        <Badge
                          className={cn(
                            'font-medium',
                            statusColors[order.status as keyof typeof statusColors]
                          )}
                        >
                          {order.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Placed on{' '}
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatCurrency(order.total)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {order.items?.length || 0} items
                      </p>
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="flex items-center gap-2 mb-4">
                    {order.items?.slice(0, 4).map((item, index) => (
                      <div
                        key={index}
                        className="relative w-12 h-12 rounded-md overflow-hidden bg-gray-100"
                      >
                        <Image
                          src={item.image || '/placeholder.jpg'}
                          alt={item.name || 'Product'}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ))}
                    {(order.items?.length || 0) > 4 && (
                      <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center text-sm text-muted-foreground">
                        +{(order.items?.length || 0) - 4}
                      </div>
                    )}
                  </div>

                  {/* View Details */}
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/account/orders/${order._id}`}>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
