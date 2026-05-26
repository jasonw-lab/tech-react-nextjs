import { BarChart3, Bell, BriefcaseBusiness, Building2, ClipboardList, Home, Image, LogOut, Menu, MessageSquare, PenLine, Search, Settings } from "lucide-react";
import { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/features/auth/authStore";
import { logout } from "@/features/auth/authApi";
import { supportedLanguages } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";

const navItems = [
  { to: "/dashboard", labelKey: "nav.dashboard", icon: Home, testId: "nav-dashboard" },
  { to: "/properties", labelKey: "nav.properties", icon: Search, testId: "nav-property-search" },
  { to: "/properties/similar", labelKey: "nav.imageSearch", icon: Image, testId: "nav-similar-search" },
  { to: "/properties/ai-search", labelKey: "nav.aiSearch", icon: MessageSquare, testId: "nav-ai-search" },
  { to: "/intake", labelKey: "nav.intake", icon: PenLine, testId: "nav-property-intake" },
  { to: "/reviews", labelKey: "nav.reviews", icon: ClipboardList, testId: "nav-review-list" },
  { to: "/jobs", labelKey: "nav.jobs", icon: BarChart3, testId: "nav-bulk-jobs" },
];

export function AppShell() {
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  async function handleLogout() {
    await logout();
    clearSession();
    navigate("/login", { replace: true });
  }

  function handleLanguageChange(event: ChangeEvent<HTMLSelectElement>) {
    const language = event.target.value;
    localStorage.setItem("app-language", language);
    void i18n.changeLanguage(language);
  }

  return (
    <div className="grid min-h-screen grid-cols-[4.5rem_minmax(0,1fr)] bg-[#f8f9ff] lg:grid-cols-[16rem_minmax(0,1fr)]" data-testid="app-shell">
      <aside className="sticky top-0 flex h-screen flex-col border-r border-[#1e293b] bg-[#0f172a] py-4">
        <div className="flex items-center gap-3 px-3 pb-6 lg:px-6">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-white text-[#0f172a]">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="hidden min-w-0 lg:block">
            <p className="truncate text-sm font-black text-white">Global Realty</p>
            <p className="text-xs font-medium text-slate-400">{t("common.adminPortal")}</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-2 lg:px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              data-testid={item.testId}
              className={({ isActive }) =>
                cn(
                  "flex h-10 items-center justify-center gap-3 rounded-sm px-3 text-sm font-medium text-slate-400 transition-colors hover:bg-[#1e293b] hover:text-white lg:justify-start",
                  isActive && "border-l-4 border-white bg-[#1e293b] pl-2 text-white",
                )
              }
            >
              <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden truncate lg:inline">{t(item.labelKey)}</span>
            </NavLink>
          ))}
        </nav>
        <div className="space-y-1 border-t border-[#1e293b] px-2 pt-4 lg:px-3">
          <Button variant="ghost" className="h-9 w-full justify-center rounded-sm px-3 text-slate-400 hover:bg-[#1e293b] hover:text-white lg:justify-start">
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">{t("nav.support")}</span>
          </Button>
          <Button variant="ghost" onClick={handleLogout} className="h-9 w-full justify-center rounded-sm px-3 text-slate-400 hover:bg-[#1e293b] hover:text-white lg:justify-start" aria-label={t("nav.signOut")}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">{t("nav.signOut")}</span>
          </Button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-gray-100 bg-white px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-sm lg:hidden" aria-label={t("nav.menu")}>
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>
            <div className="hidden items-center gap-2 rounded-sm border border-gray-200 bg-[#f8f9ff] px-3 py-2 text-xs text-slate-500 sm:flex sm:w-64">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              {t("common.searchProperties")}
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label className="sr-only" htmlFor="app-language">
              {t("common.language")}
            </label>
            <select id="app-language" value={i18n.resolvedLanguage ?? "ja"} onChange={handleLanguageChange} className="h-8 rounded-xl border border-gray-200 bg-white shadow-sm px-2 text-xs text-[#0b1c30]">
              {supportedLanguages.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.label}
                </option>
              ))}
            </select>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-sm" aria-label={t("nav.notifications")}>
              <Bell className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-sm" aria-label={t("nav.settings")}>
              <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="hidden text-slate-500 md:inline" data-testid="current-user">
              {user?.displayName ?? user?.nickname ?? user?.username ?? "山田太郎"} / {user?.roles?.[0] ?? "reviewer"}
            </span>
          </div>
        </header>
        <main className="min-w-0 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
