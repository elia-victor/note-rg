"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { validateEmail, validatePassword } from "@/helpers/validationHelper";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (form.name.trim().length < 3) {
      setLoading(false);
      setMessage("Name must be at least 3 characters long");
      return;
    }

    if (!validateEmail(form.email)) {
      setLoading(false);
      setMessage("Invalid email format");
      return;
    }

    if (!validatePassword(form.password)) {
      setLoading(false);
      setMessage("Password must contain at least 1 uppercase letter, 1 number, and 1 special character");
      return;
    }

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setMessage("Registration successful!");
      setForm({ name: "", email: "", password: "" });
    } else {
      setMessage(data.error || "Internal Server Error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md w-full max-w-sm space-y-4 transition-colors duration-300"
      >
        <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100">Register</h1>

        <input
          type="text"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-300"
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-300"
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-300"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-500 dark:bg-green-600 text-white py-2 rounded-lg hover:bg-green-600 dark:hover:bg-green-700 disabled:bg-gray-400 dark:disabled:bg-gray-500 transition-colors duration-200"
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <button
          onClick={() => router.push("/login")}
          disabled={loading}
          className="w-full bg-blue-500 dark:bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-500 transition-colors duration-200"
        >
          Login Page
        </button>

        {message && (
          <p className="text-center text-sm text-gray-700 dark:text-gray-300">{message}</p>
        )}
      </form>
    </div>
  );
}
