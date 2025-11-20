import React, { useState, useEffect } from "react";
import "../../App.css";

export default function Reimbursements() {
  const [reimbursements, setReimbursements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("pending");
  const [filters, setFilters] = useState({ employee: "", team: "", dateFrom: "", dateTo: "", status: "" });
  const [showModal, setShowModal] = useState(false);
  const [activeReimbursement, setActiveReimbursement] = useState(null);

  useEffect(() => {
    fetchReimbursements();
  }, [selectedTab]);

  const fetchReimbursements = async () => {
    try {
      const base = process.env.REACT_APP_API_BASE || "https://localhost:7086";
      const response = await fetch(`${base}/api/finance/reimbursements?status=${selectedTab}`);
      if (response.ok) {
        const data = await response.json();
        setReimbursements(data);
      } else {
        setReimbursements([
          {
            id: 1,
            employeeName: "John Doe",
            department: "Engineering",
            amount: 12345.67,
            submissionDate: "2025-10-15",
            status: "pending",
            description: "Travel expenses for client meeting"
          },
          {
            id: 2,
            employeeName: "Jane Smith",
            department: "Marketing",
            amount: 5432.10,
            submissionDate: "2025-10-14",
            status: "approved",
            description: "Conference registration fees"
          }
        ]);
      }
    } catch (error) {
      console.error("Error fetching reimbursements:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const base = process.env.REACT_APP_API_BASE || "https://localhost:7086";
      const response = await fetch(`${base}/api/finance/reimbursements/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (response.ok) {
        fetchReimbursements();
      }
    } catch (error) {
      console.error("Error updating reimbursement status:", error);
    }
  };

  const TabButton = ({ tab, label }) => (
    <button
      onClick={() => setSelectedTab(tab)}
      style={{
        padding: "10px 20px",
        border: "none",
        background: selectedTab === tab ? "#17b897" : "transparent",
        color: selectedTab === tab ? "#fff" : "#333",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "600",
        transition: "all 0.3s ease"
      }}
    >
      {label}
    </button>
  );

  const openDetails = (reimbursement) => {
    setActiveReimbursement(reimbursement);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setActiveReimbursement(null);
  };

  const getStatusBadge = (status) => {
    const styles = {
      padding: "6px 12px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: "600",
      textTransform: "capitalize"
    };

    const colors = {
      pending: { background: "#fff3dc", color: "#ffa500" },
      approved: { background: "#dcffe4", color: "#17b897" },
      rejected: { background: "#ffe0e0", color: "#ff4444" }
    };

    return (
      <span style={{ ...styles, ...colors[status] }}>
        {status}
      </span>
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ marginBottom: "20px" }}>
        <h1>Reimbursements</h1>
        <p style={{ color: "#617589", fontSize: "14px", margin: 0 }}>
          Review and process employee reimbursement requests
        </p>
      </div>

      <div style={{ 
        background: "#f8f9fa",
        padding: "16px",
        borderRadius: "12px",
        marginBottom: "20px",
        display: "flex",
        gap: "12px",
        flexDirection: "column"
      }}>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
          <TabButton tab="pending" label="Pending" />
          <TabButton tab="approved" label="Approved" />
          <TabButton tab="rejected" label="Rejected" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginTop: "12px" }}>
          <input
            placeholder="Employee"
            value={filters.employee}
            onChange={(e) => setFilters(f => ({ ...f, employee: e.target.value }))}
            style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e6e6e6", fontSize: "14px" }}
          />
          <input
            placeholder="Team"
            value={filters.team}
            onChange={(e) => setFilters(f => ({ ...f, team: e.target.value }))}
            style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e6e6e6", fontSize: "14px" }}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters(f => ({ ...f, dateFrom: e.target.value }))}
              style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e6e6e6", fontSize: "14px", width: "100%" }}
            />
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters(f => ({ ...f, dateTo: e.target.value }))}
              style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e6e6e6", fontSize: "14px", width: "100%" }}
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
            style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e6e6e6", fontSize: "14px" }}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p>Loading reimbursements...</p>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Submission Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reimbursements.map((reimbursement) => (
                <tr key={reimbursement.id}>
                  <td>{reimbursement.employeeName}</td>
                  <td>{reimbursement.department}</td>
                  <td>₹ {reimbursement.amount.toFixed(2)}</td>
                  <td>{reimbursement.description}</td>
                  <td>{new Date(reimbursement.submissionDate).toLocaleDateString()}</td>
                  <td>{getStatusBadge(reimbursement.status)}</td>
                  <td style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <button
                      onClick={() => openDetails(reimbursement)}
                      style={{
                        background: "#3182ce",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        padding: "6px 10px",
                        cursor: "pointer",
                        fontWeight: "600"
                      }}
                    >
                      View Details
                    </button>
                    {reimbursement.status === "pending" && (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => updateStatus(reimbursement.id, "approved")}
                          style={{
                            background: "#17b897",
                            color: "#fff",
                            border: "none",
                            borderRadius: "6px",
                            padding: "6px 12px",
                            cursor: "pointer",
                            fontWeight: "600"
                          }}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateStatus(reimbursement.id, "rejected")}
                          style={{
                            background: "#ff4444",
                            color: "#fff",
                            border: "none",
                            borderRadius: "6px",
                            padding: "6px 12px",
                            cursor: "pointer",
                            fontWeight: "600"
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && activeReimbursement && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 9999 }}>
          <div style={{ width: "720px", maxWidth: "95%", background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h2 style={{ margin: 0, fontSize: "20px" }}>Reimbursement Details</h2>
              <button onClick={closeModal} style={{ background: "transparent", border: "none", fontSize: "18px", cursor: "pointer" }}>✖</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <div style={{ fontSize: "13px", color: "#666" }}>Employee</div>
                <div style={{ fontWeight: 600 }}>{activeReimbursement.employeeName}</div>
              </div>
              <div>
                <div style={{ fontSize: "13px", color: "#666" }}>Department</div>
                <div style={{ fontWeight: 600 }}>{activeReimbursement.department}</div>
              </div>
              <div>
                <div style={{ fontSize: "13px", color: "#666" }}>Amount</div>
                <div style={{ fontWeight: 600 }}>₹ {activeReimbursement.amount.toFixed(2)}</div>
              </div>
              <div>
                <div style={{ fontSize: "13px", color: "#666" }}>Submitted</div>
                <div style={{ fontWeight: 600 }}>{new Date(activeReimbursement.submissionDate).toLocaleDateString()}</div>
              </div>
            </div>
            <div style={{ marginTop: "12px" }}>
              <div style={{ fontSize: "13px", color: "#666" }}>Description</div>
              <div style={{ marginTop: "6px", color: "#333" }}>{activeReimbursement.description}</div>
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "18px" }}>
              <button onClick={() => { updateStatus(activeReimbursement.id, 'approved'); closeModal(); }} style={{ background: "#17b897", color: "white", padding: "10px 14px", borderRadius: "8px", border: "none", fontWeight: 600 }}>Approve</button>
              <button onClick={() => { updateStatus(activeReimbursement.id, 'rejected'); closeModal(); }} style={{ background: "#ff4444", color: "white", padding: "10px 14px", borderRadius: "8px", border: "none", fontWeight: 600 }}>Reject</button>
              <button onClick={() => { updateStatus(activeReimbursement.id, 'credited'); closeModal(); }} style={{ background: "#4a90e2", color: "white", padding: "10px 14px", borderRadius: "8px", border: "none", fontWeight: 600 }}>Mark Credited</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}