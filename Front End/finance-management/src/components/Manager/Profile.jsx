import React, { useState } from "react";
import "./Profile.css";
import EditProfileModal from "./EditProfile";

export default function Profile() {
  const [isEditOpen, setIsEditOpen] = useState(false);

  const profile = {
    name: "BanuHarshini",
    role: "Manager",
    email: "banumanager@Abstract.com",
    phone: "+91 98765 43210",
    address: "123 Manager Street, Bangalore, Karnataka, India",
    employeeId: "MGR-67890",
    department: "Management",
    manager: "Senior Manager",
    region: "India",
    currency: "INR",
    teamSize: "15",
    lastLogin: "Today"
  };

  const openEditModal = () => setIsEditOpen(true);
  const closeEditModal = () => setIsEditOpen(false);

  return (
    <main className="profile-main">
      <div className="layout-content-container">
        <div className="profile-headers">
          <div className="profile-top">
            <div className="profile-info">
              <div
                className="profile-image"
                style={{
                  backgroundImage: `url("https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}")`,
                }}
              ></div>
              <div className="profile-text">
                <p className="profile-name">{profile.name}</p>
                <p className="profile-role">Manager</p> 
              </div>
            </div>
            <button className="edit-btn" onClick={openEditModal}>
              ✎ Edit Profile
            </button>
          </div>
        </div>
        <div className="info-grid-wrapper">
          <div className="info-card">
            <h2>Contact Information</h2>
            <div className="info-grid">
              <p className="label">Email</p>
              <p className="value">{profile.email}</p>
              <p className="label">Phone Number</p>
              <p className="value">{profile.phone}</p>
              <p className="label">Address</p>
              <p className="value">{profile.address}</p>
            </div>
          </div>
          <div className="info-card">
            <h2>Professional Information</h2>
            <div className="info-grid">
              <p className="label">Manager ID</p>
              <p className="value">{profile.employeeId}</p>
              <p className="label">Department</p>
              <p className="value">{profile.department}</p>
              <p className="label">Role</p>
              <p className="value">{profile.role}</p>
              <p className="label">Reporting Manager</p>
              <p className="value">{profile.manager}</p>
            </div>
          </div>
        </div>
        <div className="info-card settings-card">
          <h2>Settings</h2>
          <div className="info-grid">
            <p className="label">Region</p>
            <p className="value">{profile.region}</p>
            <p className="label">Currency</p>
            <p className="value">{profile.currency}</p>
          </div>
        </div>
        <div className="info-card login-credentials-card">
          <h2>Login Credentials</h2>
          <div className="info-grid">
            <p className="label">Username/Email</p>
            <p className="value">{profile.email}</p>
            <p className="label">Password</p>
            <p className="value">••••••••</p>
            <p className="label">Last Login</p>
            <p className="value">{profile.lastLogin}</p>
            <p className="label">Account Status</p>
            <p className="value" style={{ color: "#28a745", fontWeight: "600" }}>Active</p>
          </div>
        </div>
      </div>
      {isEditOpen && <EditProfileModal onClose={closeEditModal} />}
    </main>
  );
}
