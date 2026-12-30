import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API, {
  assignUserPlan,
  deleteUser,
  extendUserSubscription,
  fetchAdminPlans,
  getUserDetails,
  getUserPayments,
  toggleUserMessageBlock,
  updateUserAdmin,
} from '../services/api';
import toast from 'react-hot-toast';
import { ArrowBack } from '@mui/icons-material';
import ConfirmationPopUp from './ConfirmationPopUp.jsx';
import UserAttendanceCalendar from './UserAttendanceCalendar.jsx';

const getTodayIST = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const UserPage = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [payments, setPayments] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', phoneNumber: '', role: 'USER' });
  const [assignForm, setAssignForm] = useState({ planId: '', startDate: getTodayIST() });
  const [savingEdit, setSavingEdit] = useState(false);
  const [assigningPlan, setAssigningPlan] = useState(false);
  const [extendingId, setExtendingId] = useState(null);
  const [pendingExtend, setPendingExtend] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingBlock, setTogglingBlock] = useState(false);
  const navigate = useNavigate();

  async function fetchUser() {
    try {
      setLoading(true);
      const [res, payRes] = await Promise.all([
        getUserDetails(id),
        getUserPayments(id).catch(() => ({ data: { payments: [] } })),
      ]);
      setUser(res.data.user);
      setPayments(payRes.data?.payments || payRes.data?.data || []);
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || error?.response?.data?.error || "Failed to fetch user.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUser();
  }, [id]);

  const handleEdit = () => {
    if (!user) return;
    setEditForm({
      name: user.name || '',
      email: user.email || '',
      phoneNumber: user.phoneNumber || '',
      role: user.role || 'USER',
    });
    setEditModal(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!user?.id || savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await updateUserAdmin(user.id, editForm);
      if (res.data?.user) {
        setUser((prev) => ({ ...prev, ...res.data.user }));
      }
      toast.success(res.data?.message || 'User updated.');
      setEditModal(false);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to update user.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleOpenAssignModal = async () => {
    setAssignModal(true);
    if (plans.length === 0) {
      try {
        const res = await fetchAdminPlans();
        const loaded = res.data?.plans || res.data || [];
        setPlans(loaded);
        if (loaded[0]?.id) {
          setAssignForm((prev) => ({ ...prev, planId: prev.planId || loaded[0].id }));
        }
      } catch (err) {
        toast.error('Failed to load plans.');
      }
    }
  };

  const handleAssignPlanSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id || !assignForm.planId || assigningPlan) return;
    setAssigningPlan(true);
    try {
      const res = await assignUserPlan(user.id, assignForm);
      if (res.data?.subscription) {
        setUser((prev) => ({
          ...prev,
          subscription: [res.data.subscription, ...(prev.subscription || [])],
        }));
      }
      toast.success(res.data?.message || 'Plan assigned.');
      setAssignModal(false);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to assign plan.');
    } finally {
      setAssigningPlan(false);
    }
  };

  const handleRequestExtendDays = (subscription, days) => {
    if (!subscription?.id || extendingId) return;
    const baseExpiry = new Date(subscription.expiresAt);
    const nextExpiry = new Date(baseExpiry.getTime() + days * 24 * 60 * 60 * 1000);
    setPendingExtend({ subscription, days, nextExpiry });
  };

  const handleConfirmExtendDays = async () => {
    if (!pendingExtend?.subscription?.id || extendingId) return;
    const { subscription, days } = pendingExtend;
    setExtendingId(subscription.id);
    try {
      const res = await extendUserSubscription(subscription.id, { extraDays: days });
      const updated = res.data?.subscription;
      if (updated) {
        setUser((prev) => ({
          ...prev,
          subscription: (prev.subscription || []).map((s) => (s.id === subscription.id ? updated : s)),
        }));
      }
      toast.success(res.data?.message || `Extended by ${days} days.`);
      setPendingExtend(null);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to extend subscription.');
    } finally {
      setExtendingId(null);
    }
  };

  const handleDelete = () => {
    setDeleteModal(true);
  };

  const handleToggleBlock = async () => {
    if (!user?.id || togglingBlock) return;
    setTogglingBlock(true);
    try {
      const res = await toggleUserMessageBlock(user.id, !user.messagesBlock);
      const updated = res.data?.user;
      setUser((prev) => ({
        ...prev,
        messagesBlock: updated?.messagesBlock ?? !prev.messagesBlock,
        messagesBlockedAt: updated?.messagesBlockedAt ?? null,
      }));
      toast.success(res.data?.message || "Message preference updated.");
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to update message block status.");
    } finally {
      setTogglingBlock(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteUser(id);
      if (res && res.success) {
        setDeleteModal(false);
        navigate("/admin/manage-user");
      }
    } catch (error) {
      console.error("Failed to delete user:", error);
    } finally {
      setIsDeleting(false);
    }
  };


     const handleDownloadInvoice = async (fileName) => {
      const response = await API.get(`/download-invoice/${fileName}`, {
        responseType: "blob", // 🔑 fetch binary
      });
    
      // Create a download link for the blob
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName); // force download with same file name
      document.body.appendChild(link);
      link.click();
      link.remove();
    };
    

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    const getStatusColor = (status) => {
      switch (status?.toLowerCase()) {
        case 'active':
          return 'bg-green-100 text-green-800 border-green-200';
        case 'inactive':
          return 'bg-red-100 text-red-800 border-red-200';
        default:
          return 'bg-gray-100 text-gray-800 border-gray-200';
      }
    };

    useEffect(() => {
      // In a real app, you would call fetchUser() here
      // fetchUser();
    }, [])

    if (loading) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-4 text-center">Loading user details...</p>
          </div>
        </div>
      );
    }

    if (!user) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">User Not Found</h2>
            <p className="text-gray-600">The requested user could not be loaded.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        {deleteModal && (
          <ConfirmationPopUp
            title="Delete User Account"
            message={`Are you sure you want to delete "${user.name}" (${user.email || user.phoneNumber || "No contact info"})?`}
            subMessage="⚠️ This will permanently remove all associated subscriptions, attendance records, blogs, and payment transactions. This action cannot be undone."
            confirmText="Delete User"
            cancelText="Cancel"
            isLoading={isDeleting}
            isDanger={true}
            confirmHandler={handleConfirmDelete}
            closeHandler={() => {
              if (!isDeleting) setDeleteModal(false);
            }}
          />
        )}
        {pendingExtend && (
          <ConfirmationPopUp
            title="Confirm Subscription Extension"
            message={`Extend "${pendingExtend.subscription.plan?.name || 'Subscription'}" by +${pendingExtend.days} days for ${user.name}?`}
            subMessage={`Current Expiry: ${formatDate(pendingExtend.subscription.expiresAt)} → New Expiry: ${formatDate(pendingExtend.nextExpiry)}`}
            confirmText={`Extend +${pendingExtend.days} Days`}
            cancelText="Cancel"
            isLoading={Boolean(extendingId)}
            isDanger={false}
            confirmHandler={handleConfirmExtendDays}
            closeHandler={() => {
              if (!extendingId) setPendingExtend(null);
            }}
          />
        )}
        <button onClick={() => navigate(-1)} className='mb-4 ml-2 text-white w-10 h-10 flex items-center justify-center rounded-full bg-green-800 p-1 cursor-pointer'>
          <ArrowBack />
        </button>
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-green-600 to-green-400 px-6 py-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-green-800 bg-opacity-20 rounded-full p-3">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-white">{user.name}</h1>
                    <p className="text-blue-100">{user.email}</p>
                    <div className="flex items-center mt-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(user.subscription?.[0]?.status)}`}>
                        {user.subscription?.[0]?.status?.toUpperCase() || 'NO SUBSCRIPTION'}
                      </span>
                    </div>
            
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="bg-white/15 backdrop-blur-sm border border-white/25 px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-white">
                    <span className="text-xs font-bold whitespace-nowrap">Message Block</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(user.messagesBlock)}
                      disabled={togglingBlock}
                      onClick={handleToggleBlock}
                      className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                        user.messagesBlock ? 'bg-red-500' : 'bg-emerald-900/60'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                          user.messagesBlock ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    <span className="text-xs font-extrabold">
                      {user.messagesBlock ? 'Blocked' : 'Active'}
                    </span>
                  </div>
                  <button
                    onClick={handleOpenAssignModal}
                    className="bg-emerald-900/70 hover:bg-emerald-900 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center space-x-1.5 cursor-pointer text-sm font-semibold"
                  >
                    <span>+ Assign Plan</span>
                  </button>
                  <button
                    onClick={handleEdit}
                    className="bg-blue-500 bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center space-x-2 cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className="bg-red-500 bg-opacity-80 hover:bg-opacity-100 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center space-x-2 cursor-pointer shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Personal Information */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
                Personal Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">User ID</label>
                  <p className="text-gray-900 font-mono text-sm bg-gray-50 p-2 rounded">{user.id}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
                  <p className="text-gray-900 font-semibold">{user.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                  <p className="text-gray-900">{user.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                  <p className="text-gray-900">{user.phoneNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Role</label>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                    {user.role}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Account Created</label>
                  <p className="text-gray-900">{formatDate(user.createdAt)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Last Updated</label>
                  <p className="text-gray-900">{formatDate(user.updatedAt)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">WhatsApp Messages</label>
                  <div className="flex items-center gap-3 mt-1">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(user.messagesBlock)}
                      disabled={togglingBlock}
                      onClick={handleToggleBlock}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                        user.messagesBlock ? 'bg-red-500' : 'bg-emerald-500'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                          user.messagesBlock ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    <span className={`text-sm font-semibold ${user.messagesBlock ? 'text-red-600' : 'text-emerald-700'}`}>
                      {user.messagesBlock ? 'Blocked' : 'Active'}
                    </span>
                  </div>
                  {user.messagesBlock && user.messagesBlockedAt && (
                    <p className="text-xs text-gray-500 mt-1">
                      Blocked on {formatDate(user.messagesBlockedAt)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Referral Information */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a1.5 1.5 0 01-3 0 1.5 1.5 0 013 0z"></path>
                </svg>
                Referral System
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Referral Code</label>
                  <div className="flex items-center bg-gray-50 p-2 rounded">
                    <span className="font-mono text-sm text-gray-900 flex-1">{user.referralCode}</span>
                    <button className="text-blue-600 hover:text-blue-800 ml-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                      </svg>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Referral Points</label>
                  <div className="flex items-center">
                    <span className="text-2xl font-bold text-green-600">{user.referralPoints}</span>
                    <span className="text-sm text-gray-500 ml-2">points</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Total Referrals</label>
                  <span className="text-2xl font-bold text-blue-600">{user.referrals?.length || 0}</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Referred By</label>
                  <p className="text-gray-900">
                    {user.referredBy ? user.referredBy.name : 'Direct signup'}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Attendance Calendar */}
          <div className="mt-6">
            <UserAttendanceCalendar
              attendance={user.attendance || []}
              subscriptions={user.subscription || []}
              userName={user.name}
            />
          </div>

          {/* Subscription Information */}
          {user.subscription &&
           user.subscription.map((subscription) => (
            <div key={subscription.id} className="mt-6 bg-white rounded-lg shadow-lg p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                  </svg>
                  Subscription Details {subscription.plan?.name ? `— ${subscription.plan.name}` : ""}
                </h2>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500 font-semibold">Extend validity:</span>
                  {[7, 15, 30].map((d) => (
                    <button
                      key={d}
                      type="button"
                      disabled={Boolean(extendingId)}
                      onClick={() => handleRequestExtendDays(subscription, d)}
                      className="px-2.5 py-1 rounded-md border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold cursor-pointer disabled:opacity-50"
                    >
                      +{d}d
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Subscription ID</label>
                  <p className="text-gray-900 font-mono text-sm bg-gray-50 p-2 rounded break-all">{subscription.id}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                  <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(subscription.status)}`}>
                    {subscription.status?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Start Date</label>
                  <p className="text-gray-900">{formatDate(subscription.startDate)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Expires At</label>
                  <p className="text-gray-900">{formatDate(subscription.expiresAt)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Base Duration</label>
                   <p className="text-gray-900">{subscription.baseDuration} Days</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Extra Days</label>
                  <p className="text-gray-900">{subscription.extraDays} days</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Plan ID</label>
                  <p className="text-gray-900 font-mono text-sm bg-gray-50 p-2 rounded break-all">{subscription.planId}</p>
                </div>
                <div >
                  <label className="block text-sm font-medium text-gray-500 mb-1">Invoice</label>
                  <p className="text-gray-900">{subscription.invoice || 'Not available'}</p>
                  {subscription.invoice &&<button onClick={() => handleDownloadInvoice(subscription.invoice)} className="bg-yellow-300 flex-1 border border-gray-300 text-gray-800 py-3 px-6 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                                        Download Invoice
                                      </button>}
                </div>
              </div>
            </div>
          ))}

          {/* Payment History */}
          <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment History ({payments.length})</h2>
            {payments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Payment ID</th>
                      <th className="px-4 py-2.5 text-left">Amount</th>
                      <th className="px-4 py-2.5 text-left">Status</th>
                      <th className="px-4 py-2.5 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-2.5 font-mono text-xs">{p.razorpay_payment_id || p.razorpay_order_id || p.id}</td>
                        <td className="px-4 py-2.5 font-bold">{p.currency === "USD" ? `$${p.amount}` : `₹${p.amount}`}</td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${p.status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-600">{formatDate(p.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No payment transactions found for this user.</p>
            )}
          </div>

          {/* Edit User Modal */}
          {editModal && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
                <h3 className="text-lg font-bold text-gray-900">Edit User Details</h3>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">WhatsApp Phone</label>
                  <input
                    type="text"
                    required
                    value={editForm.phoneNumber}
                    onChange={(e) => setEditForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Role</label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm((p) => ({ ...p, role: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditModal(false)}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-4 py-2 rounded-lg bg-green-700 text-white text-sm font-bold hover:bg-green-800 disabled:opacity-50 cursor-pointer"
                  >
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Assign Plan Modal */}
          {assignModal && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <form onSubmit={handleAssignPlanSubmit} className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
                <h3 className="text-lg font-bold text-gray-900">Assign Subscription Plan</h3>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Select Plan</label>
                  <select
                    required
                    value={assignForm.planId}
                    onChange={(e) => setAssignForm((p) => ({ ...p, planId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="">-- Choose Plan --</option>
                    {plans.map((pl) => (
                      <option key={pl.id} value={pl.id}>
                        {pl.name} ({pl.duration} {pl.durationType})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Start Date (IST)</label>
                  <input
                    type="date"
                    required
                    value={assignForm.startDate}
                    onChange={(e) => setAssignForm((p) => ({ ...p, startDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setAssignModal(false)}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={assigningPlan}
                    className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                  >
                    {assigningPlan ? 'Assigning...' : 'Assign Plan'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Security Information */}
          {/* <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
              </svg>
              Security Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Password Hash</label>
                <p className="text-gray-900 font-mono text-sm bg-gray-50 p-2 rounded break-all">{user.password}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">OTP Status</label>
                <div className="flex items-center">
                  {user.otp ? (
                    <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path>
                      </svg>
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path>
                      </svg>
                      Not Set
                    </span>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">OTP Expiry</label>
                <p className="text-gray-900">{user.otpExpire ? formatDate(user.otpExpire) : 'Not applicable'}</p>
              </div>
            </div>
          </div> */}
        </div>
      </div>
    );
  }

  export default UserPage