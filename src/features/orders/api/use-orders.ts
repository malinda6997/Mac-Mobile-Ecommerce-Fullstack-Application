// ===========================================
// ORDERS API HOOKS
// ===========================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { IOrder, PaginatedResponse } from '@/types';

type Order = IOrder;

// Query Keys
export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) => [...orderKeys.lists(), filters] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
};

// Types
interface OrderFilters {
  page?: number;
  limit?: number;
  status?: string;
}

interface CreateCheckoutData {
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }[];
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
}

interface CheckoutResponse {
  sessionId: string;
  url: string;
}

// Hooks
export function useOrders(filters: OrderFilters = {}) {
  const queryParams = new URLSearchParams();
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, String(value));
    }
  });

  const queryString = queryParams.toString();

  return useQuery({
    queryKey: orderKeys.list(filters as Record<string, unknown>),
    queryFn: () =>
      api.get<PaginatedResponse<Order>>(
        `/orders${queryString ? `?${queryString}` : ''}`
      ),
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => api.get<Order>(`/orders/${id}`),
    enabled: !!id,
  });
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: (data: CreateCheckoutData) =>
      api.post<CheckoutResponse>('/payments/create-checkout', data),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch<Order>(`/orders/${id}`, { status }),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.setQueryData(orderKeys.detail(String(order._id)), order);
    },
  });
}
