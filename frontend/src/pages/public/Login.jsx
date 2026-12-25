import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineMail, HiOutlineLockClosed } from "react-icons/hi";
import Button from "../../components/common/Button";
import AuthField from "../../components/common/AuthField";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function Login() {
  const navigate = useNavigate();
  const toast = useToast();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Already logged in?
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (!token || !user) return;

    try {
      const loggedInUser = JSON.parse(user);

      switch (loggedInUser.role) {
        case "admin":
          navigate("/admin", { replace: true });
          break;

        case "manager":
          navigate("/admin", { replace: true });
          break;

        case "receptionist":
          navigate("/receptionist", { replace: true });
          break;

        case "housekeeping":
          navigate("/housekeeping", { replace: true });
          break;

        case "maintenance":
          navigate("/maintenance", { replace: true });
          break;

        case "guest":
          navigate("/guest", { replace: true });
          break;

        default:
          break;
      }
    } catch (error) {
      console.error("Invalid stored user:", error);

      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  }, [navigate]);

  // Input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    const { email, password } = formData;

    if (!email || !password) {
      toast.warning("Missing Fields", "Email and Password are required");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        email,
        password,
      });

      const data = res.data;

      // Save token
      localStorage.setItem("token", data.token);

      // Save user
      localStorage.setItem("user", JSON.stringify(data.user));

      // Navbar ko notify karo
      window.dispatchEvent(new Event("authChanged"));

      // Role based redirect
      switch (data.user.role) {
        case "admin":
          navigate("/admin", { replace: true });
          break;

        case "manager":
          navigate("/admin", { replace: true });
          break;

        case "receptionist":
          navigate("/receptionist", { replace: true });
          break;

        case "housekeeping":
          navigate("/housekeeping", { replace: true });
          break;

        case "maintenance":
          navigate("/maintenance", { replace: true });
          break;

        case "guest":
          navigate("/guest", { replace: true });
          break;

        default:
          toast.error("Invalid Role", "Invalid user role");
          break;
      }
    } catch (error) {
      console.error("Login Error:", error);

      toast.error("Connection Error", "Unable to connect to server");
    }
  };

  return (
    <div>
      <span className="eyebrow">Welcome Back</span>

      <h1 className="mt-6 font-display text-4xl font-light leading-tight text-ink">
        Login to Your Account
      </h1>

      <p className="mt-4 text-[14px] leading-relaxed text-stone">
        Access your reservations, invoices and hotel dashboard.
      </p>

      <form className="mt-12 space-y-9" onSubmit={handleSubmit}>
        <AuthField
          label="Email Address"
          name="email"
          type="email"
          placeholder="you@example.com"
          icon={HiOutlineMail}
          value={formData.email}
          onChange={handleChange}
        />

        <AuthField
          label="Password"
          name="password"
          type="password"
          placeholder="••••••••"
          icon={HiOutlineLockClosed}
          value={formData.password}
          onChange={handleChange}
        />

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2.5 text-[12px] text-stone">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-gold"
            />
            Remember me
          </label>

          <a
            href="#"
            className="link-underline text-[11px] uppercase tracking-[0.18em] text-gold-dark"
          >
            Forgot password?
          </a>
        </div>

        <Button type="submit" className="w-full">
          Login
        </Button>
      </form>

      <div className="mt-12 flex items-center gap-5">
        <span className="h-px flex-1 bg-line" />

        <span className="text-[10px] uppercase tracking-[0.24em] text-stone-light">
          New here
        </span>

        <span className="h-px flex-1 bg-line" />
      </div>

      <p className="mt-7 text-center text-[13px] text-stone">
        Don&apos;t have an account?{" "}
        <Link
          to="/signup"
          className="link-underline font-medium text-gold-dark"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
