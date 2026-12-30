import React, { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Navbarr from "../components/Navbar";
import Sidebar from "../Admin/Dashboardsidebar";
import "./CSS/adminlayout.css";
import { SlGrid, SlPeople, SlBookOpen, SlCalender, SlWallet, SlGraduation, SlMagnet, SlLink, SlClock, SlLogout, SlBan } from "react-icons/sl";
import { MdOutlinePayment } from "react-icons/md";
import { MdOutlineLocalOffer } from "react-icons/md";

const menuItems = [
  { name: "Dashboard", icon: <SlGrid />, path: "admin-dashboard", section: "Overview" },
  { name: "Manage Users", icon: <SlPeople />, path: "manage-user", section: "Users & Classes" },
  { name: "Blocked Users", icon: <SlBan />, path: "blocked-users", section: "Users & Classes" },
  { name: "Manage Classes", icon: <SlGraduation />, path: "classes", section: "Users & Classes" },
  { name: "Manage Common Link", icon: <SlLink />, path: "manage-common-link", section: "Users & Classes" },
  { name: "Manage Plans", icon: <SlCalender />, path: "manage-Plans", section: "Plans & Payments" },
  { name: "Manage Offers", icon: <MdOutlineLocalOffer />, path: "manage-offers", section: "Plans & Payments" },
  { name: "My Plans", icon: <SlWallet />, path: "myPlans", section: "Plans & Payments" },
  { name: "Manage Payment", icon: <MdOutlinePayment />, path: "managePayment", section: "Plans & Payments" },
  { name: "Manage Referral", icon: <SlLink />, path: "refferal", section: "Plans & Payments" },
  { name: "YogaCare Users", icon: <SlPeople />, path: "yogacare", section: "Programs & Leads" },
  { name: "Ashtanga Users", icon: <SlPeople />, path: "ashtanga", section: "Programs & Leads" },
  { name: "Dietician Session", icon: <SlCalender />, path: "dietician-session", section: "Programs & Leads" },
  { name: "Dietician Leads", icon: <SlPeople />, path: "dietician-leads", section: "Programs & Leads" },
  { name: "Yoga Session", icon: <SlCalender />, path: "yoga-session", section: "Programs & Leads" },
  { name: "Yoga Leads", icon: <SlPeople />, path: "yoga-session-leads", section: "Programs & Leads" },
  { name: "Overseas Users", icon: <SlPeople />, path: "overseas-inquiries", section: "Programs & Leads" },
  { name: "Retreat Users", icon: <SlPeople />, path: "retreat-users", section: "Programs & Leads" },
  { name: "Scheduled Messages", icon: <SlClock />, path: "scheduledMessage", section: "Messaging & Content" },
  { name: "Free Trial Campaign", icon: <SlMagnet />, path: "manage-campign", section: "Messaging & Content" },
  { name: "Manage Blog", icon: <SlBookOpen />, path: "create-blog", section: "Messaging & Content" },
  { name: "Logout", icon: <SlLogout />, path: "logout", section: "Account" }
];

const Adminlayout = () => {
  const [open, setOpen] = useState(false);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/auth/register");
    }
  }, [token, navigate]);

  return (
    <div className="admin-container">
      <Navbarr open={open} setOpen={setOpen} text="Admin Panel" />

      <div className="admin-body">
        <Sidebar menuItems={menuItems} open={open} setOpen={setOpen} />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Adminlayout;
