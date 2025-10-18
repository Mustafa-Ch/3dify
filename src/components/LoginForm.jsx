import { useForm } from "react-hook-form";
import { useState } from "react";

export default function LoginForm({ onDone }) {
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm();

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    // 🚀 Handle Login Submit
    const onSubmit = async (data) => {
        setLoading(true);
        setMessage("");

        try {
            const res = await fetch("https://3dify-production.up.railway.app/api/v1/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await res.json();
            console.log("📦 Login Response:", result);

            if (res.ok) {
                setMessage("✅ Login successful!");
                reset();
                onDone?.();
            } else {
                setMessage(result?.message || "❌ Invalid credentials!");
            }
        } catch (error) {
            console.error("🔥 Error:", error);
            setMessage("⚠️ Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // 🔹 Placeholder Google Login
    const handleGoogleLogin = () => {
        alert("Google Login flow placeholder");
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4">
            {/* ✅ Email Input */}
            <label className="block text-sm text-slate-300">Email</label>
            <input
                type="email"
                placeholder="Enter your email"
                {...register("email", {
                    required: "Email is required",
                    pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Invalid email format",
                    },
                })}
                className="mt-1 w-full rounded-md bg-white/5 p-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.email && (
                <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
            )}

            {/* ✅ Password Input */}
            <label className="block text-sm text-slate-300 mt-4">Password</label>
            <input
                type="password"
                placeholder="Enter your password"
                {...register("password", {
                    required: "Password is required",
                    minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                    },
                })}
                className="mt-1 w-full rounded-md bg-white/5 p-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.password && (
                <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>
            )}

            {/* ✅ Buttons */}
            <div className="mt-6 flex items-center gap-3">
                <button
                    className={`px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 inline-flex items-center gap-2 transition-all ${loading ? "opacity-70 cursor-not-allowed" : ""
                        }`}
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

                <button
                    type="button"
                    className="px-3 py-2 rounded-md bg-white/6 text-sm hover:bg-white/10 transition-all"
                    onClick={() => alert("Forgot password flow placeholder")}
                >
                    Forgot?
                </button>
            </div>

            {/* ✅ Message */}
            {message && (
                <p
                    className={`mt-3 text-sm ${message.startsWith("✅")
                            ? "text-green-400"
                            : message.startsWith("❌")
                                ? "text-red-400"
                                : "text-yellow-400"
                        }`}
                >
                    {message}
                </p>
            )}

            {/* Divider */}
            <div className="mt-6 flex items-center">
                <div className="flex-grow h-px bg-white/10" />
                <span className="px-3 text-sm text-slate-400">or</span>
                <div className="flex-grow h-px bg-white/10" />
            </div>

            {/* ✅ Google Login (with image) */}
            <button
                type="button"
                onClick={handleGoogleLogin}
                className="mt-5 w-full flex items-center justify-center gap-3 rounded-md bg-white/10 p-3 text-sm text-white hover:bg-white/20 transition-all"
            >
                <img
                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                    alt="Google"
                    className="w-5 h-5 object-contain"
                />
                Continue with Google
            </button>
        </form>
    );
}
