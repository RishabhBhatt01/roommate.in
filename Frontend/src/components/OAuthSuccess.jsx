import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

export default function OAuthSuccess() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const me = await refreshUser(); // use the fresh value, not the stale `user`
      navigate(me?.isProfileComplete ? "/home" : "/user-details", { replace: true });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <p className="grid min-h-[60vh] animate-pulse place-items-center text-paper/70">Signing you in…</p>;
}
