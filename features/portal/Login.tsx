"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LoginArt from "./LoginArt";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

export function Brand() {
  return (
    <div className="brand">
      <img src="/branding/avicenna-mark-transparent.png" alt="" />
      <div>
        AVICENNA<small>Batumi Medical University</small>
      </div>
    </div>
  );
}

export default function Login({ enter }: { enter: () => void }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const otp = useRef<HTMLInputElement>(null);
  const verifying = !!demoCode;

  useEffect(() => {
    if (!verifying) return;
    otp.current?.focus();
    const deadline = Date.now() + 30000;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [demoCode, verifying]);

  function changeStep(nextCode: string) {
    setDemoCode(nextCode);
    setSeconds(30);
    setInvalid(false);
    setCode("");
  }

  return (
    <main className="login">
      <div className="illustration">
        <Brand />
        <LoginArt verifying={verifying} />
      </div>
      <Card className="panel">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!verifying) return changeStep("123456");
            if (code === demoCode) return enter();
            setInvalid(true);
            otp.current?.select();
          }}
        >
          <CardHeader>
            {verifying && (
              <Button type="button" variant="link" className="link editEmail" onClick={() => changeStep("")}>
                <ArrowLeft data-icon="inline-start" /> Change email
              </Button>
            )}
            <h1>{verifying ? "Verify your email" : "Student sign in"}</h1>
            <CardDescription>
              {verifying ? <>Enter the six-digit code for <b>{email}</b></> : "Use your university email to access your fees and receipts."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              {verifying ? (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor="otp">One-time password</FieldLabel>
                  <InputOTP
                    ref={otp}
                    id="otp"
                    maxLength={6}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    autoComplete="one-time-code"
                    value={code}
                    aria-invalid={invalid}
                    aria-describedby="codeHint"
                    onChange={(value) => {
                      setCode(value);
                      setInvalid(false);
                    }}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }, (_, index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                  {invalid && <FieldError>Incorrect code. Enter the latest demo code.</FieldError>}
                  <small id="codeHint" role="status">Demo code <b>{demoCode}</b> · No email sent</small>
                </Field>
              ) : (
                <Field>
                  <FieldLabel htmlFor="email">University email</FieldLabel>
                  <div className="emailField">
                    <Mail aria-hidden="true" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@university.edu"
                    />
                  </div>
                </Field>
              )}
            </FieldGroup>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="primary" disabled={verifying && code.length !== 6}>
              {verifying ? "Verify and sign in" : "Send OTP"}
              <ArrowRight data-icon="inline-end" />
            </Button>
            {verifying ? (
              <Button
                variant="link"
                type="button"
                className="link"
                disabled={seconds > 0}
                onClick={() => changeStep(demoCode === "123456" ? "654321" : "123456")}
              >
                {seconds ? `Resend OTP in 00:${String(seconds).padStart(2, "0")}` : "Resend OTP"}
              </Button>
            ) : (
              <Button type="button" variant="link" className="link" onClick={enter}>
                Preview demo account
              </Button>
            )}
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
