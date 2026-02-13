"use client";

import { createClient } from "../lib/supabaseClient";
import { FaGoogle } from "react-icons/fa";

export default function Login() {
  const supabase = createClient();

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600">
      <div
        className="w-full max-w-md p-8 rounded-2xl 
                      bg-white/20 backdrop-blur-xl 
                      border border-white/30 
                      shadow-2xl text-white"
      >
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-bold">📌 Bookmark Manager</h1>
          <p className="text-white/80 text-sm">
            Organize your favorite links beautifully
          </p>
        </div>

        <button
          onClick={signInWithGoogle}
          className="mt-8 w-full flex items-center justify-center gap-3 
                     bg-white text-gray-800 
                     py-3 rounded-xl font-medium 
                     hover:scale-[1.02] transition 
                     shadow-md cursor-pointer"
        >
          <FaGoogle size={18} />
          Continue with Google
        </button>

        <p className="text-center text-xs text-white/60 mt-6">
          Secure authentication powered by Supabase
        </p>
      </div>
    </div>
  );
}
