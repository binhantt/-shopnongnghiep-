"use client";

import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { useEffect, useState } from "react";

const DARK_CSS = `
  html.dark,
  html.dark body {
    background-color: #0F172A !important;
    color: #E5E7EB !important;
  }
  html.dark .bg-white { background-color: #1F2937 !important; }
  html.dark .bg-gray-50 { background-color: #0F172A !important; }
  html.dark .bg-gray-100 { background-color: #1F2937 !important; }
  html.dark .text-gray-900 { color: #E5E7EB !important; }
  html.dark .text-gray-800 { color: #E5E7EB !important; }
  html.dark .text-gray-700 { color: #D1D5DB !important; }
  html.dark .text-gray-600 { color: #9CA3AF !important; }
  html.dark .text-gray-500 { color: #9CA3AF !important; }
  html.dark .text-gray-400 { color: #9CA3AF !important; }
  html.dark .border-gray-200 { border-color: #374151 !important; }
  html.dark .border-gray-100 { border-color: #374151 !important; }
`;

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme") === "dark";
    setDark(stored);
    document.documentElement.classList.toggle("dark", stored);

    const style = document.createElement("style");
    style.id = "dark-mode-override";
    style.textContent = DARK_CSS;
    document.head.appendChild(style);

    return () => style.remove();
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <button
      aria-label="Chuyển đổi giao diện"
      className="grid size-9 place-items-center rounded-xl text-base transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
      onClick={toggle}
      title={dark ? "Sáng" : "Tối"}
      type="button"
    >
      {dark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
    </button>
  );
}
