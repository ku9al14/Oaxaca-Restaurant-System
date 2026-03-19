"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BasketButton } from "@/components/basket/BasketButton";

const navLinks = [
  { href: "/", label: "About" },
  { href: "/menu-page", label: "Menu" },
  { href: "/gallery", label: "Gallery" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const [isStaff, setIsStaff] = useState(false)
  const [canManageTables, setCanManageTables] = useState(false)
  const [canManageMenu, setCanManageMenu] = useState(false)

  useEffect(() => {
    // Check if user is staff based on token or user data in localStorage

    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (
          user.role === "admin" ||
          user.role === "manager" ||
          user.role === "foh" ||
          user.role === "boh" ||
          user.is_staff
        ) {
          setIsStaff(true);
        }
        if (user.role === 'admin' || user.role === 'manager' || user.role === 'foh') {
          setCanManageTables(true);
        }
        if (user.role === 'admin' || user.role === 'manager') {
          setCanManageMenu(true);
        }
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/images/logo.png"
              alt="Grupo 34 Logo"
              width={60}
              height={60}
              className="object-contain"
            />
            <span className="font-serif text-xl font-semibold text-foreground hidden sm:block">
              Grupo 34
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`font-sans text-sm uppercase tracking-wide transition-colors
                    ${
                      isActive
                        ? "text-primary font-semibold underline underline-offset-8"
                        : "text-foreground/80 hover:text-primary"
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Staff Dashboard Link */}
            {isStaff && (
              <Link
                href="/admin/orders"
                className={`font-sans text-sm uppercase tracking-wide transition-colors font-semibold ${pathname === '/admin/orders' ? 'text-primary underline underline-offset-8' : 'text-foreground/80 hover:text-primary'}`}
              >
                Staff Dashboard
              </Link>
            )}
            {canManageTables && (
              <Link
                href="/admin/tables"
                className={`font-sans text-sm uppercase tracking-wide transition-colors font-semibold ${pathname === '/admin/tables' ? 'text-primary underline underline-offset-8' : 'text-foreground/80 hover:text-primary'}`}
              >
                Manage Zones
              </Link>
            )}
            {canManageMenu && (
              <>
                <Link
                  href="/manager/menu"
                  className={`font-sans text-sm uppercase tracking-wide transition-colors font-semibold ${pathname === '/manager/menu' ? 'text-primary underline underline-offset-8' : 'text-foreground/80 hover:text-primary'}`}
                >
                  Menu Management
                </Link>
                <Link
                  href="/manager/employees"
                  className={`font-sans text-sm uppercase tracking-wide transition-colors font-semibold ${pathname === '/manager/employees' ? 'text-primary underline underline-offset-8' : 'text-foreground/80 hover:text-primary'}`}
                >
                  Personnel
                </Link>
              </>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="text-foreground hover:text-primary"
            >
              <Link href="/profile" aria-label="My Profile">
                <User className="h-5 w-5" />
              </Link>
            </Button>

            <BasketButton />

            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-sans uppercase tracking-wide">
              Reserve a Table
            </Button>
          </div>

          <button
            className="md:hidden text-foreground"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <nav className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`font-sans text-sm uppercase tracking-wide transition-colors
                      ${
                        isActive
                          ? "text-primary font-semibold"
                          : "text-foreground/80 hover:text-primary"
                      }`}
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {isStaff && (
                <Link
                  href="/admin/orders"
                  className="font-sans text-sm uppercase tracking-wide transition-colors font-semibold text-primary"
                  onClick={() => setIsOpen(false)}
                >
                  Staff Dashboard
                </Link>
              )}
              {canManageTables && (
                <Link
                  href="/admin/tables"
                  className="font-sans text-sm uppercase tracking-wide transition-colors font-semibold text-primary"
                  onClick={() => setIsOpen(false)}
                >
                  Manage Zones
                </Link>
              )}
              {canManageMenu && (
                <>
                  <Link
                    href="/manager/menu"
                    className="font-sans text-sm uppercase tracking-wide transition-colors font-semibold text-primary"
                    onClick={() => setIsOpen(false)}
                  >
                    Menu Management
                  </Link>
                  <Link
                    href="/manager/employees"
                    className="font-sans text-sm uppercase tracking-wide transition-colors font-semibold text-primary"
                    onClick={() => setIsOpen(false)}
                  >
                    Personnel
                  </Link>
                </>
              )}

              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-sans uppercase tracking-wide w-fit">
                Reserve a Table
              </Button>

              <Link
                href="/profile"
                className="flex items-center gap-2 text-foreground/80 hover:text-primary transition-colors font-sans text-sm uppercase tracking-wide"
                onClick={() => setIsOpen(false)}
              >
                <User className="h-4 w-4" />
                My Profile
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
