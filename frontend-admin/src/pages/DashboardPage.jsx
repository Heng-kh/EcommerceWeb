import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign,
  Image,
  Package,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { useAdmin } from "../context/AdminContext";
import { formatCurrency, formatDate } from "../utils/helpers";

export default function DashboardPage() {
  const { products, orders, mediaItems, loading, message, error } = useAdmin();

  const stats = useMemo(() => {
    const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const featured = products.filter((product) => product.badge || product.is_featured).length;
    const lowStock = products.filter((product) => Number(product.stock) <= 10).length;
    const pendingOrders = orders.filter((order) => order.status === "pending").length;
    const topProduct = products[0];

    return { revenue, featured, lowStock, pendingOrders, topProduct };
  }, [products, orders]);

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="admin-page">
      <PageHeader
        title="Dashboard"
        description="Monitor sales, catalog health, and storefront content."
        actions={<Link to="/products/new" className="btn btn-primary">+ Add New Shoe</Link>}
      />

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <section className="stat-grid dashboard-stat-grid">
        <StatCard label="Total Products" value={loading ? "..." : products.length} hint="Active catalog items" icon={Package} tone="blue" />
        <StatCard label="Revenue" value={loading ? "..." : formatCurrency(stats.revenue)} hint="All order totals" icon={DollarSign} tone="green" />
        <StatCard label="Orders" value={loading ? "..." : orders.length} hint={`${stats.pendingOrders} pending`} icon={ShoppingBag} tone="orange" />
        <StatCard label="Featured" value={loading ? "..." : stats.featured} hint="Highlighted on storefront" icon={Sparkles} tone="purple" />
      </section>

      <div className="dashboard-reference-grid">
        <section className="panel demand-panel">
          <div className="panel-head">
            <div>
              <h2>Catalog Overview</h2>
              <p>Quick look at your best-selling direction and stock health.</p>
            </div>
            <Link to="/products" className="btn btn-ghost">Open catalog</Link>
          </div>
          <div className="demand-card-list">
            <article className="demand-card featured-demand">
              <div className="demand-card-media">
                {stats.topProduct ? <img src={stats.topProduct.image} alt={stats.topProduct.name} /> : <div />}
              </div>
              <div className="demand-card-copy">
                <span>Highest Demand</span>
                <strong>{stats.topProduct?.name || "No products yet"}</strong>
                <p>
                  {stats.topProduct
                    ? `${stats.topProduct.category} collection · ${formatCurrency(stats.topProduct.price)}`
                    : "Create products in the admin to see insights here."}
                </p>
              </div>
              <em>{stats.topProduct ? `Stock ${stats.topProduct.stock}` : "—"}</em>
            </article>

            <article className="demand-card demand-card-compact">
              <div className="demand-card-copy">
                <span>Lowest Stock</span>
                <strong>{stats.lowStock} items</strong>
                <p>Products with 10 or fewer pairs left in stock.</p>
              </div>
              <em className="demand-card-badge">Restock soon</em>
            </article>

            <article className="insight-grid">
              <div className="insight-tile">
                <span>Revenue</span>
                <strong>{formatCurrency(stats.revenue)}</strong>
              </div>
              <div className="insight-tile">
                <span>Unit Sold</span>
                <strong>{orders.reduce((sum, order) => sum + Number(order.items_count || 0), 0)}</strong>
              </div>
              <div className="insight-tile">
                <span>Avg Price</span>
                <strong>
                  {products.length
                    ? formatCurrency(
                        Math.round(products.reduce((sum, product) => sum + Number(product.price || 0), 0) / products.length)
                      )
                    : "$0"}
                </strong>
              </div>
              <div className="insight-tile">
                <span>Featured</span>
                <strong>{stats.featured}</strong>
              </div>
            </article>
          </div>
        </section>

        <section className="panel performance-panel">
          <div className="panel-head">
            <div>
              <h2>Sales Performance</h2>
              <p>Reference-style overview of how the store is moving right now.</p>
            </div>
            <span className="period-pill">This Month</span>
          </div>
          <div className="performance-chart-card">
            <div className="chart-summary">
              <div>
                <span>Total Revenue</span>
                <strong>{formatCurrency(stats.revenue)}</strong>
              </div>
              <div>
                <span>Pending Orders</span>
                <strong>{stats.pendingOrders}</strong>
              </div>
              <div>
                <span>Catalog Growth</span>
                <strong>+{products.length}</strong>
              </div>
            </div>
            <div className="chart-area">
              <div className="chart-wave">
                <svg viewBox="0 0 640 220" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M0 185 C55 195, 80 120, 140 132 S240 205, 300 166 S400 40, 470 78 S570 150, 640 124"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="dashboard-grid dashboard-lower-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer purchases from the storefront.</p>
            </div>
            <Link to="/orders" className="btn btn-ghost">View all</Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr><td colSpan={4} className="empty-cell">No orders yet.</td></tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.order_number}</strong>
                        <span>{formatDate(order.created_at)}</span>
                      </td>
                      <td>{order.customer_name}</td>
                      <td><span className={`status-badge status-${order.status}`}>{order.status}</span></td>
                      <td>{formatCurrency(order.total)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Quick Actions</h2>
              <p>Common tasks for running your shoe store.</p>
            </div>
          </div>
          <div className="quick-actions quick-actions-compact">
            <Link to="/products/new" className="quick-action-card">
              <Package size={20} />
              <strong>Add new shoe</strong>
              <span>Create a product with price, stock, and image.</span>
            </Link>
            <Link to="/products" className="quick-action-card">
              <TrendingUp size={20} />
              <strong>Manage catalog</strong>
              <span>Edit prices, badges, stock, and categories.</span>
            </Link>
            <Link to="/media" className="quick-action-card">
              <Image size={20} />
              <strong>Update banners</strong>
              <span>Change men's, women's, and spotlight images.</span>
            </Link>
          </div>
          <div className="mini-stats">
            <div><span>Media slots</span><strong>{mediaItems.length}</strong></div>
            <div><span>Pending orders</span><strong>{stats.pendingOrders}</strong></div>
            <div><span>Low stock</span><strong>{stats.lowStock}</strong></div>
          </div>
        </section>
      </div>
    </div>
  );
}
