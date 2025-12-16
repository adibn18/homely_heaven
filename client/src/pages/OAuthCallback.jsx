import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setLogin } from "../redux/state";

const OAuthCallback = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");
    const userId = searchParams.get("userId");

    if (token && userId) {
      // Fetch user details
      fetch(`http://localhost:3001/auth/user?token=${token}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.user && data.token) {
            dispatch(
              setLogin({
                user: data.user,
                token: data.token,
              })
            );
            // Redirect based on user role
            if (data.user.role === "admin") {
              navigate("/admin/dashboard");
            } else {
              navigate("/dashboard");
            }
          } else {
            navigate("/login?error=oauth_failed");
          }
        })
        .catch((error) => {
          console.error("OAuth callback error:", error);
          navigate("/login?error=oauth_failed");
        });
    } else {
      navigate("/login?error=oauth_failed");
    }
  }, [navigate, dispatch, searchParams]);

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
      <p>Completing login...</p>
    </div>
  );
};

export default OAuthCallback;

