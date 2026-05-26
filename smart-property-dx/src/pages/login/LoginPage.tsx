import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Eye, EyeOff, Lock, RefreshCw } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCaptcha, login } from "@/features/auth/authApi";
import { useAuthStore } from "@/features/auth/authStore";

const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD = "123456";
const DEFAULT_TENANT_ID = 1;
const HERO_IMAGE_URL = "/login-hero.png";

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const setToken = useAuthStore((state) => state.setToken);
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState(DEFAULT_USERNAME);
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [captchaCode, setCaptchaCode] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const captchaQuery = useQuery({
    queryKey: ["auth", "captcha"],
    queryFn: getCaptcha,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (response) => {
      queryClient.removeQueries({ queryKey: ["auth", "me"] });
      setToken(response.accessToken);
      navigate(searchParams.get("next") || "/dashboard", { replace: true });
    },
    onError: () => {
      refreshCaptcha();
    },
  });

  useEffect(() => {
    if (loginMutation.isError) {
      setCaptchaCode("");
    }
  }, [loginMutation.isError]);

  function refreshCaptcha() {
    setCaptchaCode("");
    void queryClient.invalidateQueries({ queryKey: ["auth", "captcha"] });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loginMutation.mutate({
      username,
      password,
      captchaId: captchaQuery.data?.captchaId,
      captchaCode,
      tenantId: DEFAULT_TENANT_ID,
    });
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#f5f7fa]" data-testid="login-page">
      <div className="flex flex-1 items-center justify-center p-4 lg:p-10">
        <div className="flex w-full max-w-6xl overflow-hidden bg-white shadow-[0_10px_40px_rgba(15,23,42,0.08)]">
          <section className="relative hidden lg:block lg:w-1/2" aria-hidden="true">
            <img
              src={HERO_IMAGE_URL}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          </section>

          <section className="flex w-full items-center justify-center p-8 lg:w-1/2 lg:p-14">
            <div className="w-full max-w-md">
              <div className="flex items-center gap-2 text-[#0b1c30]">
                <Building2 className="h-6 w-6" aria-hidden="true" />
                <h2 className="text-2xl font-bold tracking-tight">{t("common.brand")}</h2>
              </div>
              <p className="mt-1 text-sm text-gray-500">{t("common.productLabel")}</p>

              <h1 className="mt-10 text-3xl font-extrabold tracking-tight text-[#0b1c30]">
                {t("login.welcomeBack")}
              </h1>
              <p className="mt-2 text-sm text-gray-600">{t("login.description")}</p>

              <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <label htmlFor="login-username" className="block text-sm font-semibold text-[#0b1c30]">
                    {t("login.username")}
                  </label>
                  <Input
                    id="login-username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                    minLength={4}
                    maxLength={32}
                    autoComplete="username"
                    placeholder="name@company.com"
                    className="h-11 rounded-none border-gray-300 bg-white text-base focus-visible:ring-[#131b2e]"
                    data-testid="login-username-input"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="text-sm font-semibold text-[#0b1c30]">
                      {t("login.password")}
                    </label>
                    <a
                      href="#"
                      className="text-xs font-medium text-gray-500 hover:text-[#0b1c30]"
                      onClick={(event) => event.preventDefault()}
                    >
                      {t("login.forgotPassword")}
                    </a>
                  </div>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                      minLength={6}
                      maxLength={64}
                      autoComplete="current-password"
                      className="h-11 rounded-none border-gray-300 bg-white pr-12 text-base focus-visible:ring-[#131b2e]"
                      data-testid="login-password-input"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2 rounded-none text-gray-500 hover:text-[#0b1c30]"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? t("login.hidePassword") : t("login.showPassword")}
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="login-captcha" className="block text-sm font-semibold text-[#0b1c30]">
                    {t("login.captcha")}
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="login-captcha"
                      value={captchaCode}
                      onChange={(event) => setCaptchaCode(event.target.value)}
                      required
                      maxLength={6}
                      autoComplete="off"
                      placeholder={t("login.captchaPlaceholder")}
                      className="h-11 flex-1 rounded-none border-gray-300 bg-white text-base focus-visible:ring-[#131b2e]"
                      data-testid="login-captcha-input"
                    />
                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      className="flex h-11 items-center justify-center overflow-hidden rounded-none border border-gray-300 bg-white transition-opacity hover:opacity-80"
                      aria-label={t("login.refreshCaptcha")}
                      data-testid="login-captcha-image"
                    >
                      {captchaQuery.isLoading || captchaQuery.isFetching ? (
                        <RefreshCw className="mx-4 h-4 w-4 animate-spin text-muted-foreground" />
                      ) : captchaQuery.data?.captchaBase64 ? (
                        <img
                          src={captchaQuery.data.captchaBase64}
                          alt={t("login.captchaAlt")}
                          className="h-full"
                        />
                      ) : (
                        <RefreshCw className="mx-4 h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded-none border-gray-300 accent-[#131b2e]"
                  />
                  <span>{t("login.rememberMe")}</span>
                </label>

                {loginMutation.isError ? (
                  <p className="text-sm font-medium text-destructive" data-testid="login-error-message">
                    {t("login.invalidCredentials")}
                  </p>
                ) : null}

                <Button
                  className="h-12 w-full rounded-none bg-[#131b2e] text-base font-bold text-white shadow-sm transition-all hover:bg-[#0b1220] hover:shadow-md"
                  type="submit"
                  disabled={loginMutation.isPending}
                  data-testid="login-submit-button"
                >
                  {loginMutation.isPending ? t("login.submitting") : t("login.submit")}
                </Button>

                <div className="border-t border-gray-200 pt-4">
                  <p className="flex items-start gap-2 text-xs text-gray-500">
                    <Lock className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
                    <span>{t("login.securityNote")}</span>
                  </p>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>

      <footer className="flex flex-col items-center justify-between gap-3 px-6 pb-6 text-xs text-gray-400 lg:flex-row lg:px-10">
        <p>{t("login.copyright")}</p>
        <nav className="flex gap-6">
          <a href="#" className="tracking-wide hover:text-gray-600" onClick={(event) => event.preventDefault()}>
            {t("login.privacyPolicy")}
          </a>
          <a href="#" className="tracking-wide hover:text-gray-600" onClick={(event) => event.preventDefault()}>
            {t("login.termsOfService")}
          </a>
          <a href="#" className="tracking-wide hover:text-gray-600" onClick={(event) => event.preventDefault()}>
            {t("login.securityDisclosure")}
          </a>
        </nav>
      </footer>
    </main>
  );
}
