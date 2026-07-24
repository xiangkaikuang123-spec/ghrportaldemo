"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const router = useRouter();

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center relative overflow-hidden">
      <div className="absolute w-[900px] h-[900px] rounded-full border border-gold-bright/15 -top-[300px] -right-[300px]" />
      <div className="absolute w-[600px] h-[600px] rounded-full border border-gold-bright/10 -bottom-[260px] -left-[200px]" />

      <div className="w-[400px] bg-paper rounded-3xl p-10 relative z-10 shadow-2xl">
        <div className="flex flex-col items-center mb-6.5">
          <div className="w-13 h-13 rounded-full border border-gold flex items-center justify-center mb-3.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-gold-bright to-gold-dim" />
          </div>
          <h1 className="font-serif text-[19px] font-medium text-center">Nirvana Durian Rewards</h1>
          <span className="text-[11px] text-muted tracking-widest uppercase mt-1">
            GHR &amp; DR PLUS Member Portal
          </span>
        </div>

        {step === "credentials" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // In production: POST /api/v1/auth/login, then branch on otpRequired.
              setStep("otp");
            }}
          >
            <Field label="NRIC / Passport Number" placeholder="e.g. 880101-14-5566" />
            <Field label="Password" type="password" placeholder="••••••••••" />
            <button type="submit" className="btn btn-gold w-full justify-center py-3 mt-1.5">
              Sign In
            </button>
            <p className="text-xs text-muted text-center mt-4">
              Protected by 256-bit encryption &amp; OTP verification
            </p>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // In production: POST /api/v1/auth/otp/verify, then store the
              // returned access token and redirect on success.
              router.push("/dashboard");
            }}
          >
            <p className="text-[13px] text-muted mb-4">
              Enter the 6-digit code sent to your registered mobile number ending in <b>•• 88</b>
            </p>
            <div className="flex gap-2 mb-4.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <input
                  key={i}
                  maxLength={1}
                  className="w-full text-center text-lg py-3 border border-line rounded-[10px] bg-white focus:outline-none focus:border-gold"
                />
              ))}
            </div>
            <button type="submit" className="btn btn-gold w-full justify-center py-3">
              Verify &amp; Continue
            </button>
            <p className="text-xs text-muted text-center mt-4">
              Didn&apos;t receive a code?{" "}
              <button type="button" className="text-gold-dim font-semibold">
                Resend OTP
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  type = "text",
  placeholder,
}: {
  label: string;
  type?: string;
  placeholder: string;
}) {
  return (
    <div className="mb-4">
      <label className="text-xs text-muted block mb-1.5">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        className="w-full px-3.5 py-3 border border-line rounded-[10px] text-sm bg-white focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"
      />
    </div>
  );
}
