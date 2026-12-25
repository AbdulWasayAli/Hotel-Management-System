import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  HiOutlineMail,
  HiOutlineLockClosed,
  HiOutlineUser,
  HiOutlinePhone,
} from "react-icons/hi";
import Button from "../../components/common/Button";
import AuthField from "../../components/common/AuthField";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function Signup() {
  const navigate = useNavigate();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, email, phone, password } = formData;

    if (!name || !email || !phone || !password) {
      toast.warning("Missing Fields", "All fields are required");
      return;
    }

    if (password.length < 8) {
      toast.warning("Weak Password", "Password must be at least 8 characters long");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/signup`, {
        name,
        email,
        phone,
        password,
      });

      const data = res.data;

      toast.success("Welcome", data.message || "User Registered Successfully!");

      navigate("/login");
    } catch (error) {
      console.error("Signup Error:", error);
      toast.error("Connection Error", "Unable to connect to server");
    }
  };

  return (
    <div>
      <span className="eyebrow">Join Us</span>
      <h1 className="mt-6 font-display text-4xl font-light leading-tight text-ink">
        Create Your Account
      </h1>
      <p className="mt-4 text-[14px] leading-relaxed text-stone">
        Book rooms, request services and manage your stay online.
      </p>

      <form className="mt-12 space-y-9" onSubmit={handleSubmit}>
        <AuthField
          label="Full Name"
          name="name"
          placeholder="Ali Raza"
          icon={HiOutlineUser}
          value={formData.name}
          onChange={handleChange}
        />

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
          label="Phone Number"
          name="phone"
          placeholder="03xx-xxxxxxx"
          icon={HiOutlinePhone}
          value={formData.phone}
          onChange={handleChange}
        />

        <AuthField
          label="Password"
          name="password"
          type="password"
          placeholder="At least 8 characters"
          icon={HiOutlineLockClosed}
          value={formData.password}
          onChange={handleChange}
        />

        <label className="flex items-start gap-3 pt-1 text-[12px] leading-relaxed text-stone">
          <input
            type="checkbox"
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-gold"
          />
          I agree to the Terms of Service and Privacy Policy
        </label>

        <Button type="submit" className="w-full">
          Create Account
        </Button>
      </form>

      <div className="mt-12 flex items-center gap-5">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[10px] uppercase tracking-[0.24em] text-stone-light">
          Or
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <p className="mt-7 text-center text-[13px] text-stone">
        Already have an account?{" "}
        <Link
          to="/login"
          className="link-underline font-medium text-gold-dark"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
