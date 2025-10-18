import { useForm } from "react-hook-form";
import { useState } from "react";

export default function SignupForm({ onDone }) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm();

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    // 🚀 Handle Form Submit
    const onSubmit = async (data) => {
        setLoading(true);
        setMessage("");

        try {
            const res = await fetch("https://3dify-production.up.railway.app/api/v1/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await res.json();
            console.log("📦 Register Response:", result);

            if (res.ok) {
                setMessage("✅ Account created successfully!");
                reset(); // clear form
                onDone?.();
            } else {
                setMessage(result?.message || "❌ Registration failed!");
            }
        } catch (error) {
            console.error("🔥 Error:", error);
            setMessage("⚠️ Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // 🔹 Placeholder Google Signup
    const handleGoogleSignup = () => {
        alert("Google Signup flow placeholder");
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4">
            {/* ✅ Full Name */}
            <label className="block text-sm text-slate-300">Full name</label>
            <input
                type="text"
                placeholder="Enter your full name"
                {...register("userName", { required: "Full name is required" })}
                className="mt-1 w-full rounded-md bg-white/5 p-3 outline-none focus:ring-2 focus:ring-green-500"
            />
            {errors.userName && (
                <p className="text-red-400 text-sm mt-1">{errors.userName.message}</p>
            )}

            {/* ✅ Email */}
            <label className="block text-sm text-slate-300 mt-4">Email</label>
            <input
                type="email"
                placeholder="Enter your email"
                {...register("email", {
                    required: "Email is required",
                    pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Invalid email address",
                    },
                })}
                className="mt-1 w-full rounded-md bg-white/5 p-3 outline-none focus:ring-2 focus:ring-green-500"
            />
            {errors.email && (
                <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
            )}

            {/* ✅ Password */}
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
                className="mt-1 w-full rounded-md bg-white/5 p-3 outline-none focus:ring-2 focus:ring-green-500"
            />
            {errors.password && (
                <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>
            )}

            {/* ✅ Submit Button */}
            <div className="mt-6 flex items-center gap-3">
                <button
                    type="submit"
                    disabled={loading}
                    className={`px-4 py-2 rounded-md bg-green-600 hover:bg-green-500 inline-flex items-center gap-2 transition-all ${loading ? "opacity-70 cursor-not-allowed" : ""
                        }`}
                >
                    {loading ? "Signing up..." : "Sign up"}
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

            {/* ✅ Google Signup */}
            <button
                type="button"
                onClick={handleGoogleSignup}
                className="mt-5 w-full flex items-center justify-center gap-3 rounded-md bg-white/10 p-3 text-sm text-white hover:bg-white/20 transition-all"
            >
                <img
                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                    alt="Google"
                    className="w-5 h-5 object-contain"
                />
                Sign up with Google
            </button>
        </form>
    );
}
