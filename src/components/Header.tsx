import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigateSection: (sectionId: string) => void;
  savedCount: number;
}

export function Header({
  isDark,
  onToggleTheme,
  onNavigateSection,
  savedCount,
}: HeaderProps) {
  const [activeSection, setActiveSection] = useState<string>("upload-studio");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["upload-studio", "sample-gallery", "saved-cookbook", "how-it-works"];
      const scrollPosition = window.scrollY + 120;
      for (const s of sections) {
        const el = document.getElementById(s);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(s);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E7DEC8]/80 dark:border-[#322A24] bg-[#FBF8F3]/85 dark:bg-[#14110F]/85 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
        <a
          href="#upload-studio"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("upload-studio");
          }}
          className="font-serif text-xl font-bold tracking-tight text-[#1F1A15] dark:text-[#F5EFE6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] rounded-md px-1"
        >
          Snap &amp; Cook
        </a>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C4F43] dark:text-[#B8ACA0]"
        >
          {[
            { id: "upload-studio", label: "Upload Studio" },
            { id: "sample-gallery", label: "Sample Dishes" },
            { id: "saved-cookbook", label: `Saved Cookbook${savedCount > 0 ? ` (${savedCount})` : ""}` },
            { id: "how-it-works", label: "How It Works" },
          ].map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`transition-colors whitespace-nowrap shrink-0 relative py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] rounded ${
                  isActive
                    ? "text-[#1F1A15] dark:text-[#F5EFE6] font-semibold"
                    : "hover:text-[#1F1A15] dark:hover:text-[#F5EFE6]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D97706] dark:bg-[#F59E0B] rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Actions: Dark Mode Toggle + Mobile Menu Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2D6C3] dark:border-[#3A302A] bg-white/80 dark:bg-[#1E1916]/90 text-[#3A3026] dark:text-[#EAE0D5] hover:border-[#D97706] dark:hover:border-[#F59E0B] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close mobile menu" : "Open mobile menu"}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2D6C3] dark:border-[#3A302A] bg-white/80 dark:bg-[#1E1916]/90 text-[#3A3026] dark:text-[#EAE0D5] hover:border-[#D97706] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E7DEC8] dark:border-[#322A24] bg-[#FBF8F3] dark:bg-[#14110F] px-4 py-4 space-y-3">
          {[
            { id: "upload-studio", label: "Upload Studio" },
            { id: "sample-gallery", label: "Sample Dishes" },
            { id: "saved-cookbook", label: `Saved Cookbook${savedCount > 0 ? ` (${savedCount})` : ""}` },
            { id: "how-it-works", label: "How It Works" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="block w-full text-left py-2 text-base font-medium text-[#3A3026] dark:text-[#EAE0D5] hover:text-[#D97706]"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
