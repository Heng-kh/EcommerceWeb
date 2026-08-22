import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { useAdmin } from "../context/AdminContext";
import { ORDER_STATUSES } from "../data/constants";
import { formatCurrency, formatDate } from "../utils/helpers";

export default function OrdersPage() {
  const { orders, loading, message, error, changeOrderStatus } = useAdmin();
  const [updatingId, setUpdatingId] = useState(null);

  const handleStatusChange = async (order, status) => {
    setUpdatingId(order.id);
    try {
      await changeOrderStatus(order.id, status);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Sales"
        title="Orders"
        description="Track customer purchases and update fulfillment status."
      />

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="empty-cell">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={6} className="empty-cell">No orders yet. They will appear here after checkout.</td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.order_number}</strong></td>
                    <td>
                      <strong>{order.customer_name}</strong>
                      <span>{order.customer_email}</span>
                    </td>
                    <td>{order.items_count}</td>
                    <td>{formatCurrency(order.total)}</td>
                    <td>
                      <select
                        className={`status-select status-${order.status}`}
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(event) => handleStatusChange(order, event.target.value)}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td>{formatDate(order.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
