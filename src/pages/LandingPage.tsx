import { lazy, Suspense, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { buildWorkspacePath } from '../utils/workspaceScope';
import { LandingHeader } from '../components/landing/LandingHeader';
import { LandingHero } from '../components/landing/LandingHero';
import { ScrollReveal } from '../components/landing/ScrollReveal';

const loadHowItWorks = () =>
  import('../components/landing/HowItWorksSticky').then((m) => ({ default: m.HowItWorksSticky }));
const loadCompare = () =>
  import('../components/landing/CompareSlider').then((m) => ({ default: m.CompareSlider }));
const loadBento = () =>
  import('../components/landing/BentoFeatures').then((m) => ({ default: m.BentoFeatures }));
const loadRoles = () =>
  import('../components/landing/RoleTabs').then((m) => ({ default: m.RoleTabs }));
const loadTrust = () =>
  import('../components/landing/TrustSection').then((m) => ({ default: m.TrustSection }));
const loadUseCases = () =>
  import('../components/landing/UseCaseTabs').then((m) => ({ default: m.UseCaseTabs }));
const loadFaq = () =>
  import('../components/landing/Faq').then((m) => ({ default: m.Faq }));
const loadFinalCta = () =>
  import('../components/landing/FinalCta').then((m) => ({ default: m.FinalCta }));

const HowItWorksSticky = lazy(loadHowItWorks);
const CompareSlider = lazy(loadCompare);
const BentoFeatures = lazy(loadBento);
const RoleTabs = lazy(loadRoles);
const TrustSection = lazy(loadTrust);
const UseCaseTabs = lazy(loadUseCases);
const Faq = lazy(loadFaq);
const FinalCta = lazy(loadFinalCta);

function SectionPlaceholder({ bg }: { bg: string }) {
  return <div aria-hidden="true" className={`min-h-[420px] w-full ${bg}`} />;
}

export function LandingPage() {
  const navigate = useNavigate();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const logoutRedirectToLanding = useAppStore((s) => s.logoutRedirectToLanding);
  const clearLogoutRedirect = useAppStore((s) => s.clearLogoutRedirect);
  const loginAsGuest = useAppStore((s) => s.loginAsGuest);
  const pushToast = useAppStore((s) => s.pushToast);

  useEffect(() => {
    document.title = 'AI Knowledge Hub – Hệ thống quản lý tri thức thông minh';
  }, []);

  useEffect(() => {
    if (logoutRedirectToLanding) {
      clearLogoutRedirect();
    }
  }, [logoutRedirectToLanding, clearLogoutRedirect]);

  // Tải sẵn các section dưới fold ngay sau khi Hero vẽ xong để bấm link neo không bị trễ
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void Promise.all([
        loadHowItWorks(),
        loadCompare(),
        loadBento(),
        loadRoles(),
        loadTrust(),
        loadUseCases(),
        loadFaq(),
        loadFinalCta(),
      ]);
    }, 180);
    return () => window.clearTimeout(timer);
  }, []);

  const handleStartTrial = () => {
    if (isAuthenticated) {
      navigate(buildWorkspacePath(activeWorkspaceId));
      return;
    }
    loginAsGuest();
    const guestWsId = useAppStore.getState().activeWorkspaceId;
    pushToast({
      variant: 'info',
      title: 'Đang trải nghiệm với vai trò Khách',
      description: 'Tra cứu văn bản công khai, giới hạn 5 câu hỏi mỗi ngày.',
    });
    navigate(buildWorkspacePath(guestWsId));
  };

  return (
    <div className="min-h-screen bg-[#FBF8F1] dark:bg-[#2A2420] text-[#1F1D1A] dark:text-[#F3EBDD]">
      <LandingHeader onStartTrial={handleStartTrial} />
      <main>
        <LandingHero onStartTrial={handleStartTrial} />

        <Suspense fallback={<SectionPlaceholder bg="bg-[#F3ECDD] dark:bg-[#231E1A]" />}>
          <ScrollReveal>
            <HowItWorksSticky />
          </ScrollReveal>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder bg="bg-[#FBF8F1] dark:bg-[#2A2420]" />}>
          <ScrollReveal>
            <CompareSlider />
          </ScrollReveal>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder bg="bg-[#F3ECDD] dark:bg-[#231E1A]" />}>
          <ScrollReveal>
            <BentoFeatures />
          </ScrollReveal>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder bg="bg-[#FBF8F1] dark:bg-[#2A2420]" />}>
          <ScrollReveal>
            <RoleTabs />
          </ScrollReveal>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder bg="bg-[#EFE4CF] dark:bg-[#25201C]" />}>
          <ScrollReveal>
            <TrustSection />
          </ScrollReveal>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder bg="bg-[#FBF8F1] dark:bg-[#2A2420]" />}>
          <ScrollReveal>
            <UseCaseTabs />
          </ScrollReveal>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder bg="bg-[#F3ECDD] dark:bg-[#231E1A]" />}>
          <ScrollReveal>
            <Faq />
          </ScrollReveal>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder bg="bg-[#FBF8F1] dark:bg-[#2A2420]" />}>
          <ScrollReveal>
            <FinalCta onStartTrial={handleStartTrial} />
          </ScrollReveal>
        </Suspense>
      </main>
    </div>
  );
}
