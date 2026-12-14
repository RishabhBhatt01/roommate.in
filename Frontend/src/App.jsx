import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

import VerifyOtp from "./components/VerifyOtp.jsx";
import VerifyEmail from "./components/VerifyEmail.jsx";
import ForgotPassword from "./components/ForgotPassword.jsx";
import PasswordInput from "./components/PasswordInput.jsx";
import UserRegistration from "./components/UserRegistration.jsx";
import Login from "./components/Login.jsx";
import Home from "./components/Home.jsx";
import Landing from "./components/Landing.jsx";
import Navbar from "./components/Navbar.jsx";
import RoomDetail from "./components/RoomDetail.jsx";
import Profile from "./components/Profile.jsx";
import BecomeOwner from "./components/BecomeOwner.jsx";
import MyListings from "./components/MyListings.jsx";
import ListingForm from "./components/ListingForm.jsx";
import UserAddress from "./components/UserAddress.jsx";
import AuthGate from "./components/AuthGate.jsx";
import PrivateRoute from "./routes/privateRoutes.jsx";
import ImageUpload from "./components/ImageUpload.jsx";
import UserDetails from "./components/UserDetails.jsx";
import OAuthSuccess from "./components/OAuthSuccess.jsx";
import { useAuth } from "./context/authContext.jsx";

// Logged-in users skip the login and signup pages.
const Guest = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to="/home" replace /> : children;
};

// Owner pages: anyone who has not switched on owner features goes to "List your room".
const OwnerOnly = () => {
  const { user } = useAuth();
  return user?.isOwner ? <Outlet /> : <Navigate to="/become-owner" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthGate>
        <Navbar />
        <Routes>
          {/* Public: the home page shows random rooms to everyone */}
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Guest><UserRegistration /></Guest>} />
          <Route path="/login" element={<Guest><Login /></Guest>} />
          <Route path="/forgot" element={<Guest><ForgotPassword /></Guest>} />
          <Route path="/verify" element={<VerifyOtp />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/password" element={<PasswordInput />} />
          <Route path="/oauth-success" element={<OAuthSuccess />} />

          {/* Logged-in users */}
          <Route element={<PrivateRoute />}>
            <Route path="/user-details" element={<UserDetails />} />
            <Route path="/user-address" element={<UserAddress />} />
            <Route path="/user-image" element={<ImageUpload />} />
            <Route path="/home" element={<Home />} />
            <Route path="/room/:id" element={<RoomDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/become-owner" element={<BecomeOwner />} />

            {/* Owner tab */}
            <Route element={<OwnerOnly />}>
              <Route path="/my-listings" element={<MyListings />} />
              <Route path="/listing/new" element={<ListingForm />} />
              <Route path="/listing/:id/edit" element={<ListingForm />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthGate>
    </BrowserRouter>
  );
}
