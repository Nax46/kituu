import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { fetchMyOrders, fetchOrderById } from "@/lib/ordersApi";
import { orderKeys } from "@/lib/orderKeys";

export { orderKeys };

export function useMyOrders() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const enabled = isAuthenticated && !authLoading;

  const query = useQuery({
    queryKey: orderKeys.list(),
    queryFn: fetchMyOrders,
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
  });

  return {
    ...query,
    isLoading: authLoading || (enabled && query.isPending),
  };
}

export function useOrderDetail(id: string | undefined) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const enabled = Boolean(id) && isAuthenticated && !authLoading;

  const query = useQuery({
    queryKey: orderKeys.detail(id ?? ""),
    queryFn: () => fetchOrderById(id!),
    enabled,
    staleTime: 0,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
    refetchOnMount: "always",
  });

  return {
    ...query,
    isLoading: authLoading || (enabled && query.isPending),
  };
}

export function useInvalidateOrders() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: orderKeys.all });
}

export async function prefetchMyOrders() {
  const { queryClient } = await import("@/lib/queryClient");
  const { fetchMyOrders } = await import("@/lib/ordersApi");
  await queryClient.prefetchQuery({
    queryKey: orderKeys.list(),
    queryFn: fetchMyOrders,
  });
}
