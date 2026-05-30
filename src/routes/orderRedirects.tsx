import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { accountOrdersUrl } from "@/lib/accountRoutes";

export function MyOrdersRedirect() {
  return <Navigate to={accountOrdersUrl()} replace />;
}

export function OrderDetailRedirect() {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to={accountOrdersUrl()} replace />;
  return <Navigate to={accountOrdersUrl(id)} replace />;
}

export function OrderTrackingRedirect() {
  const [params] = useSearchParams();
  const orderId = params.get("orderId");
  if (!orderId) return <Navigate to={accountOrdersUrl()} replace />;
  return <Navigate to={accountOrdersUrl(orderId, "track")} replace />;
}
