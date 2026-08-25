import { useState } from "react";
import { Trash2, Search, X } from "lucide-react";
import { useAdmin } from "../context/AdminContext";

export default function CustomersPage() {
  const { customers, removeCustomer } = useAdmin();
  const [search, setSearch] = useState("");

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this customer account? This cannot be undone.")) {
      await removeCustomer(id);
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search))
  );

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Customers</h1>
        <div className="admin-search-box">
          <Search size={16} className="search-icon" />
          <input type="text" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} />
          {search && <button type="button" className="clear-search" onClick={() => setSearch("")}><X size={14} /></button>}
        </div>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Orders</th>
              <th>Joined Date</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((customer) => (
              <tr key={customer.id}>
                <td>#{customer.id}</td>
                <td><strong>{customer.name}</strong></td>
                <td>{customer.email}</td>
                <td>{customer.phone || <span style={{ color: "var(--muted)" }}>N/A</span>}</td>
                <td>{customer.orders_count || 0}</td>
                <td>{new Date(customer.created_at).toLocaleDateString()}</td>
                <td className="text-right">
                  <div className="table-actions">
                    <button type="button" className="btn-icon btn-icon-danger" title="Delete Account" onClick={() => handleDelete(customer.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>No customers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
