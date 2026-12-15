"use client";

import { useRouter } from "next/navigation";
import Login from "@/features/portal/Login";

export default function LoginPage() {
  const router = useRouter();
  return (
    <Login
      enter={() => {
        sessionStorage.removeItem("avicenna-logout");
        router.replace("/");
      }}
    />
  );
}
