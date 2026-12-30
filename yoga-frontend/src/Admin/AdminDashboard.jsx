import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Referral from "../Admin/Referral";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import {
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  IndianRupee,
  CalendarCheck,
  BellOff,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";
import { getAdminStats } from "../services/api";
import toast from "react-hot-toast";
import "./CSS/admindashboard.css";
import DownloadAttendance from "./DownloadAttendance";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
);

const Dashboard = () => {
  const userdata = JSON.parse(localStorage.getItem("user") || "{}");
  const user = {
    id: userdata.id,
    name: userdata.name || "Admin",
  };
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState({
    userGrowth: [],
    subscriptionGrowth: [],
    summary: null,
    campaignFunnel: [],
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await getAdminStats();
        setAnalytics({
          userGrowth: res.data.userGrowth || [],
          subscriptionGrowth: res.data.subscriptionGrowth || [],
          summary: res.data.summary || null,
          campaignFunnel: res.data.campaignFunnel || [],
        });
      } catch (error) {
        console.log(error);
        toast.error(error?.response?.data?.message || "Failed to fetch analytics");
      }
    }

    fetchStats();
  }, []);

  const userGrowthChart = {
    labels: analytics.userGrowth.map((item) => item.month),
    datasets: [
      {
        label: "Users Registered",
        data: analytics.userGrowth.map((item) => item.usersRegistered),
        borderColor: "#42A5F5",
        backgroundColor: "rgba(66,165,245,0.3)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const subscriptionChart = {
    labels: analytics.subscriptionGrowth.map((item) => item.month),
    datasets: [
      {
        label: "Free Trial",
        data: analytics.subscriptionGrowth.map((item) => item.freeTrial),
        backgroundColor: "#FFB300",
      },
      {
        label: "Paid",
        data: analytics.subscriptionGrowth.map((item) => item.paid),
        backgroundColor: "#42A5F5",
      },
    ],
  };

  const summary = analytics.summary;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
      <h2 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent bg-white rounded-xl shadow-sm border border-gray-200 !p-6 !mb-6">
        Welcome, {user.name}
      </h2>

      {/* Live KPI Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <button
            type="button"
            onClick={() => navigate("/admin/manage-user?filter=Active-Subscribers")}
            className="text-left bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 rounded-xl p-4 transition cursor-pointer group"
          >
            <div className="flex items-center justify-between text-emerald-700 text-xs font-bold mb-1">
              <span>Active Paid</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-emerald-950 flex items-center justify-between">
              <span>{summary.activePaidSubscribers}</span>
              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
            </div>
            <div className="text-[11px] text-emerald-700/80 font-medium mt-1">
              Out of {summary.totalUsers} total users
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/manage-user?filter=Active-Free-Trial")}
            className="text-left bg-amber-50/70 hover:bg-amber-50 border border-amber-200 rounded-xl p-4 transition cursor-pointer group"
          >
            <div className="flex items-center justify-between text-amber-700 text-xs font-bold mb-1">
              <span>Active Free Trials</span>
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-amber-950 flex items-center justify-between">
              <span>{summary.activeFreeTrials}</span>
              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
            </div>
            <div className="text-[11px] text-amber-800/80 font-medium mt-1">
              Running &amp; upcoming trials
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/manage-user?expiryWindow=expiring_7")}
            className="text-left bg-orange-50/70 hover:bg-orange-50 border border-orange-200 rounded-xl p-4 transition cursor-pointer group"
          >
            <div className="flex items-center justify-between text-orange-700 text-xs font-bold mb-1">
              <span>Expiring (7 Days)</span>
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-orange-950 flex items-center justify-between">
              <span>{summary.expiringIn7Days}</span>
              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
            </div>
            <div className="text-[11px] text-orange-800/80 font-medium mt-1">
              Click to open renewal list
            </div>
          </button>

          <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-blue-700 text-xs font-bold mb-1">
              <span>Today Attendance</span>
              <CalendarCheck className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-blue-950">
              {summary.todayAttendanceCount}
            </div>
            <div className="text-[11px] text-blue-700/80 font-medium mt-1">
              Unique practitioners today
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/managePayment")}
            className="text-left bg-green-50/70 hover:bg-green-50 border border-green-200 rounded-xl p-4 transition cursor-pointer group"
          >
            <div className="flex items-center justify-between text-green-700 text-xs font-bold mb-1">
              <span>Revenue (Month)</span>
              <IndianRupee className="w-4 h-4" />
            </div>
            <div className="text-xl font-black text-green-950 flex items-center justify-between">
              <span>₹{Number(summary.revenue?.monthInr || 0).toLocaleString("en-IN")}</span>
              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
            </div>
            <div className="text-[11px] text-green-800/80 font-medium mt-1">
              Today: ₹{Number(summary.revenue?.todayInr || 0).toLocaleString("en-IN")}
              {summary.revenue?.monthUsd ? ` • $${summary.revenue.monthUsd}` : ""}
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/manage-user?filter=Blocked-Users")}
            className="text-left bg-red-50/60 hover:bg-red-50 border border-red-200 rounded-xl p-4 transition cursor-pointer group"
          >
            <div className="flex items-center justify-between text-red-700 text-xs font-bold mb-1">
              <span>Blocked Users</span>
              <BellOff className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-red-950 flex items-center justify-between">
              <span>{summary.blockedUsers}</span>
              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
            </div>
            <div className="text-[11px] text-red-700/80 font-medium mt-1">
              Excluded from WhatsApp sends
            </div>
          </button>
        </div>
      )}

      {/* WhatsApp Campaign Funnel Card */}
      {analytics.campaignFunnel?.length > 0 && (
        <div className="bg-gradient-to-br from-[#F7FBF3] to-white border border-emerald-200 rounded-xl p-5 mb-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-700" />
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                WhatsApp 2027 Trial Campaign Funnel
              </h3>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => navigate("/admin/manage-user?inviteStatus=SENT")}
                className="px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold cursor-pointer transition"
              >
                View Pending (Not Clicked)
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/manage-user?inviteStatus=ACCEPTED")}
                className="px-3 py-1 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold cursor-pointer transition"
              >
                View Confirmed Users
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics.campaignFunnel.map((item) => (
              <div
                key={item.templateName}
                className="bg-white border border-gray-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-gray-800 bg-gray-100 px-2.5 py-1 rounded-md">
                    {item.templateName}
                  </span>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    {item.confirmationRate}% Confirmed
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="text-[10px] font-bold text-gray-500">Sent</div>
                    <div className="text-base font-black text-gray-900">{item.total}</div>
                  </div>
                  <div className="bg-emerald-50 rounded-lg p-2">
                    <div className="text-[10px] font-bold text-emerald-700">Confirmed</div>
                    <div className="text-base font-black text-emerald-900">{item.confirmedCount}</div>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-2">
                    <div className="text-[10px] font-bold text-amber-700">Pending</div>
                    <div className="text-base font-black text-amber-900">{item.SENT}</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-2">
                    <div className="text-[10px] font-bold text-red-700">Declined</div>
                    <div className="text-base font-black text-red-900">{item.DECLINED}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 📈 Line Chart: User Growth */}
      <div className="bg-white rounded-lg p-6 shadow mb-10">
        <h3 className="text-lg font-medium mb-4">User Growth Over Time</h3>
        <Line data={userGrowthChart} />
      </div>

      {/* 📊 Bar Chart: Subscription Breakdown */}
      <div className="bg-white rounded-lg p-6 shadow mb-10">
        <h3 className="text-lg font-medium mb-4">Subscriptions Per Month</h3>
        <Bar data={subscriptionChart} />
      </div>

      {/* ✅ Referral block */}
      <Referral userId={user.id} />

      {/* ✅ Download Attendance block */}
      <DownloadAttendance />
    </div>
  );
};

export default Dashboard;
