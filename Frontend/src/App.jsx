import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import VerifyOtp from "./components/VerifyOtp.jsx";
import PasswordInput from "./components/PasswordInput.jsx";
import UserRegistration from "./components/UserRegistration.jsx";
import Login from "./components/Login.jsx";
import Home from "./components/Home.jsx";
import Landing from "./components/Landing.jsx";
import Navbar from "./components/Navbar.jsx";
import Owner from "./components/Owner.jsx";
import RoomInfo from "./components/Roominfo.jsx";
import RoomImg from "./components/Roomimage.jsx";
import AvailableRooms from "./components/AvailableRooms.jsx";
import UserAddress from "./components/UserAddress.jsx";
import OwnerDashboard from "./components/OwnerDashboard.jsx";
import AuthGate from "./components/AuthGate.jsx";
import PrivateRoute from "./routes/privateRoutes.jsx";
import OwnerRoute from "./routes/ownerRoutes.jsx";
import ImageUpload from "./components/ImageUpload.jsx";
import UserDetails from "./components/UserDetails.jsx";
import OAuthSuccess from "./components/OAuthSuccess.jsx";
import { useAuth } from "./context/authContext.jsx";

// Logged-in users skip the public entry pages.
const Guest = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to="/home" replace /> : children;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthGate>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Guest><Landing /></Guest>} />
          <Route path="/register" element={<Guest><UserRegistration /></Guest>} />
          <Route path="/login" element={<Guest><Login /></Guest>} />
          <Route path="/verify" element={<VerifyOtp />} />
          <Route path="/password" element={<PasswordInput />} />
          <Route path="/oauth-success" element={<OAuthSuccess />} />

          {/* Logged-in users */}
          <Route element={<PrivateRoute />}>
            <Route path="/user-details" element={<UserDetails />} />
            <Route path="/user-address" element={<UserAddress />} />
            <Route path="/home" element={<Home />} />
            <Route path="/available-rooms" element={<AvailableRooms />} />
            <Route path="/user-image" element={<ImageUpload />} />
          </Route>

          {/* Owners only */}
          <Route element={<OwnerRoute />}>
            <Route path="/owner" element={<Owner />} />
            <Route path="/room-info" element={<RoomInfo />} />
            <Route path="/room-img/:roomId" element={<RoomImg />} />
            <Route path="/owner-dashboard" element={<OwnerDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthGate>
    </BrowserRouter>
  );
}
