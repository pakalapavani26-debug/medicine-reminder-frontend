import React from "react";
import { NavLink } from "react-router-dom";
import { RiHomeLine, RiAddCircleLine, RiAlarmLine, RiHistoryLine } from "react-icons/ri";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand">
          <div className="brand-icon">💊</div>
          <span className="brand-name">Med<span>Remind</span></span>
        </NavLink>

        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <RiHomeLine size={17} />
            <span>Home</span>
          </NavLink>
          <NavLink to="/add-medicine" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <RiAddCircleLine size={17} />
            <span>Add Medicine</span>
          </NavLink>
          <NavLink to="/reminders" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <RiAlarmLine size={17} />
            <span>Reminders</span>
          </NavLink>
          <NavLink to="/history" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <RiHistoryLine size={17} />
            <span>History</span>
          </NavLink>
        </div>
      </div>
    </nav>
  );
}