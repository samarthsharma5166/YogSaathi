// src/App.jsx
import React, { Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

// Public Pages
import HomePage from "./pages/Home";
import BlogList from "./pages/BlogList";
import Contact from "./pages/Contact";
import Pricing from "./pages/pricing";
import LiveStreamPage from "./pages/LiveStreamPage";
import About from "./pages/About";
import Mainslider from "./pages/mainslider";
import RefundPolicy from "./pages/Return&refund";
import MentalWellness from "./pages/mentalhealth";
import Nutrition from "./pages/Nutrition";
import Physical from "./pages/Physical";
import Lifestyle from "./pages/Lifestyle";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";
import Greet from "./pages/Greet.jsx"
import AuthLayout from "./Layout/AuthLayout.jsx";
import Register from "./components/Register";
import Login from "./components/login";
import KidsPrograms from "./pages/KidsPrograms";
import WomensProgram from "./pages/WomensProgram";
import CorporateRetreats from './pages/CorporateRetreats.jsx'
import OverseasPrograms from './pages/OverseasPrograms.jsx'
import DieticianSession from "./pages/DieticianSession.jsx";
import YogaSession from "./pages/YogaSession.jsx";
import YogaCare from "./pages/YogaCare.jsx";
import YogaCareIndividual from "./pages/YogaCareIndividual.jsx";
import YogaCareSmallGroups from "./pages/YogaCareSmallGroups.jsx";
import YogaCarePricing from "./pages/YogaCarePricing.jsx";
import Ashtanga from "./pages/Ashtanga.jsx";
import CertificatePage from "./pages/CertificatePage.jsx";
import TrialInterestPage from "./pages/TrialInterestPage.jsx";


// Admin & User Pages (lazy-loaded so public pages stay lightweight)
const AdminDashboard = lazy(() => import("./Admin/AdminDashboard"));
const Manageuser = lazy(() => import("./Admin/UserMange"));
const Refferal = lazy(() => import("./Admin/Referral"));
const UserPage = lazy(() => import('./components/UserPage.jsx'));

const ClassBooking = lazy(() => import("./pages/ClassBooking.jsx"));
const DemoBooking = lazy(() => import("./pages/DemoBooking"));
const UserDashboard = lazy(() => import("./User/Userdashboard"));

// Layouts
import AdminLayout from "./Layout/AdminLayout.jsx";
import UserLayout from "./Layout/Userlayout";

// Shared Components
import Navbar from "./pages/Navbar";
import Footer from "./components/Footer";
import Logout from "./pages/Logout.jsx";
const ManagePlans = lazy(() => import("./Admin/ManagePlans.jsx"));
import CheckoutPage from "./pages/CheckoutPage.jsx";
const ScheduledMessageManager = lazy(() => import("./components/ScheduledMessageManager.jsx"));
const YogaClassManager = lazy(() => import("./pages/YogaClassManager.jsx"));
import JoinClass from "./pages/JoinClass.jsx";
const BlogAdminDashboard = lazy(() => import("./pages/BlogAdminDashboard.jsx"));
import BlogPost from "./pages/BlogPost.jsx";
import RetreatPage from "./pages/RetreatPage.jsx";
const CampaignPage = lazy(() => import("./pages/CampaignPage.jsx"));
const ManagePayments = lazy(() => import("./Admin/ManagePayments.jsx"));
const ManageCommonLink = lazy(() => import("./Admin/ManageCommonLink.jsx"));
const ManageOffers = lazy(() => import("./Admin/ManageOffers.jsx"));
import RetreatEvent from "./pages/RetreatEvent.jsx";
const AdminOverseasInquiries = lazy(() => import("./Admin/AdminOverseasInquiries.jsx"));
const ManageDieticianSession = lazy(() => import("./Admin/ManageDieticianSession.jsx"));
const DieticianLeads = lazy(() => import("./Admin/DieticianLeads.jsx"));
const ManageYogaSession = lazy(() => import("./Admin/ManageYogaSession.jsx"));
const YogaSessionLeads = lazy(() => import("./Admin/YogaSessionLeads.jsx"));
const ManageYogaCare = lazy(() => import("./Admin/ManageYogaCare.jsx"));
const ManageAshtanga = lazy(() => import("./Admin/ManageAshtanga.jsx"));
const BlockedUsers = lazy(() => import("./Admin/BlockedUsers.jsx"));
import WhatsAppButton from "./components/WhatsAppButton.jsx";


function AppContent() {
  const location = useLocation();
  const hideLayout =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/user");

  return (
    <>
      {!hideLayout && <Navbar />}
      <div style={{ marginTop: hideLayout ? "0px" : "70px" }}>
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-gray-500">
              Loading...
            </div>
          }
        >
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/checkout/:planId" element={<CheckoutPage />} />
          <Route path="/class/join/" element={<JoinClass/>}/>
          <Route path="/kidsPrograms" element={<KidsPrograms/>}/>
          <Route path="/womenPrograms" element={<WomensProgram/>}/>
          <Route path="/corporateRetreats" element={<CorporateRetreats/>}/>
          <Route path="/overseasPrograms" element={<OverseasPrograms/>}/>
          <Route path="/auth" element={<AuthLayout />}>
            <Route path="register" element={<Register />} />
            <Route path="greet" element={<Greet />} />
            <Route path="login" element={<Login />} />
          </Route>

          <Route path="/blogs" element={<BlogList />} />
          <Route path="/livestream" element={<LiveStreamPage />} />
          <Route path="price" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          {/* <Route path="/session" element={<DieticianSession />} /> */}
          {/* <Route path="/yoga-session" element={<YogaSession />} /> */}
          <Route path="/yogacare" element={<YogaCareIndividual />} />
          <Route path="/yogacare/one-to-one" element={<YogaCareIndividual />} />
          <Route path="/yogacare/individual" element={<YogaCareIndividual />} />
          <Route path="/yogacare/small-groups" element={<YogaCareSmallGroups />} />
          <Route path="/yogacare/pricing" element={<YogaCarePricing />} />
          <Route path="/yogacare-pricing" element={<YogaCarePricing />} />
          <Route path="/ashtanga" element={<Ashtanga />} />
          <Route path="/ashtanga/pricing" element={<Ashtanga />} />
          <Route path="/certificate" element={<CertificatePage />} />
          <Route path="/certificates" element={<CertificatePage />} />
          <Route path="/instrested" element={<TrialInterestPage />} />
          <Route path="/interested" element={<TrialInterestPage />} />

          <Route path="/mainslider" element={<Mainslider />} />
          <Route path="/returnrefund" element={<RefundPolicy />} />
          <Route path="/mentalhealth" element={<MentalWellness />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/physical" element={<Physical />} />
          <Route path="/lifestyle" element={<Lifestyle />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/termsofuse" element={<TermsOfUse />} />
          <Route path="/blog/:id" element={<BlogPost />} />
          {/* <Route path="/retreat" element={<RetreatEvent />} />
          <Route path="/retreat/registration" element={<RetreatPage/>}/> */}
          {/* Admin Routes with Layout */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="manage-campign" element={<CampaignPage/>}/>
            <Route path="admin-dashboard" element={<AdminDashboard />} />
            <Route path="create-blog" element={<BlogAdminDashboard />} />
            <Route path="classes" element={<YogaClassManager/>}/>
            <Route path="myPlans" element={<DemoBooking />} />
            <Route path="managePayment" element={<ManagePayments />} />
            <Route path="refferal" element={<Refferal />} />
            <Route path="manage-user" element={<Manageuser />} />
            <Route path="blocked-users" element={<BlockedUsers />} />
            <Route path="manage-plans" element={<ManagePlans />} />
            <Route path="manage-offers" element={<ManageOffers />} />
            <Route path="user/:id" element={<UserPage />} />
            <Route path="price" element={<Pricing />} />
            <Route path="logout" element={<Logout />} />
            <Route path="scheduledMessage" element={<ScheduledMessageManager />} />
            <Route path="manage-common-link" element={<ManageCommonLink />} />
            {/* <Route path="retreat-users" element={<RetreatUsers />} /> */}
            <Route path="overseas-inquiries" element={<AdminOverseasInquiries />} />
            <Route path="dietician-session" element={<ManageDieticianSession />} />
            <Route path="dietician-leads" element={<DieticianLeads />} />
            <Route path="yoga-session" element={<ManageYogaSession />} />
            <Route path="yoga-session-leads" element={<YogaSessionLeads />} />
            <Route path="yogacare" element={<ManageYogaCare />} />
            <Route path="ashtanga" element={<ManageAshtanga />} />

          </Route>

          {/* User Routes with Layout */}
          <Route path="/user" element={<UserLayout />}>
            <Route index element={<UserDashboard />} /> 
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="myPlans" element={<DemoBooking />} />
            <Route path="price" element={<Pricing />} />
            <Route path="refferal" element={<Refferal />} />
            <Route path="logout" element={<Logout />} />
          </Route>
        </Routes>
        </Suspense>
      </div>

      {!hideLayout && <Footer />}
      <WhatsAppButton />
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
