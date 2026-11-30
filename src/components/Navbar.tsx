
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    usePathname,
    useRouter,
    useSearchParams,
} from "next/navigation";

type AuthUser = {
    id: string;
    name: string;
    email: string;
    role: "USER" | "ADMIN";
};

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState<AuthUser | null>(null);

    const pathname = usePathname();
    const searchParams = useSearchParams();
    const router = useRouter();

    const returnTo = searchParams.get("returnTo");

    useEffect(() => {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (token && storedUser) {
            try {
                setUser(JSON.parse(storedUser) as AuthUser);
            } catch {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                setUser(null);
            }
        } else {
            setUser(null);
        }
    }, [pathname]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
        setMenuOpen(false);

        router.push("/");
    };

    const isActive = (path: string) => {
        if (path === "/") {
            return pathname === "/";
        }

        // Recipe details opened from My Recipes
        if (
            pathname.startsWith("/recipes/") &&
            returnTo === "/profile"
        ) {
            return path === "/profile";
        }

        // Recipe details opened from Saved Recipes
        if (
            pathname.startsWith("/recipes/") &&
            returnTo === "/saved-recipes"
        ) {
            return path === "/saved-recipes";
        }

        return (
            pathname === path ||
            pathname.startsWith(`${path}/`)
        );
    };

    const linkStyle = (path: string) =>
        `font-medium transition-colors ${
            isActive(path)
                ? "font-bold text-green-700"
                : "text-gray-600 hover:text-green-700"
        }`;

    const closeMobileMenu = () => setMenuOpen(false);

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-green-100 bg-white/95 shadow-sm backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-2xl">
                        🌿
                    </div>

                    <div>
                        <h1 className="text-xl font-extrabold text-green-800">
                            HealthyReceipe
                        </h1>
                        <p className="text-xs text-gray-500">
                            Eat Fresh. Live Healthy.
                        </p>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-6 lg:flex">
                    <Link href="/" className={linkStyle("/")}>
                        Home
                    </Link>

                    <Link href="/recipes" className={linkStyle("/recipes")}>
                        Recipes
                    </Link>

                    <Link href="/about" className={linkStyle("/about")}>
                        About
                    </Link>

                    {/* <Link href="/contact" className={linkStyle("/contact")}>
                        Contact Us
                    </Link> */}

                    {user?.role === "USER" && (
                        <>
                            <Link
                                href="/recipes/add"
                                className={linkStyle("/recipes/add")}
                            >
                                Add Recipe
                            </Link>

                            <Link
                                href="/profile"
                                className={linkStyle("/profile")}
                            >
                                My Recipes
                            </Link>

                            <Link
                                href="/saved-recipes"
                                className={linkStyle("/saved-recipes")}
                            >
                                Saved Recipes
                            </Link>
                        </>
                    )}

                    {user?.role === "ADMIN" && (
                        <Link
                            href="/admin"
                            className={linkStyle("/admin")}
                        >
                            Admin Dashboard
                        </Link>
                    )}
                </div>

                {/* Desktop Auth Buttons */}
                <div className="hidden items-center gap-3 lg:flex">
                    {user ? (
                        <>
                            <span className="font-medium text-green-800">
                                Hi, {user.name}
                            </span>

                            <button
                                onClick={handleLogout}
                                className="rounded-full border border-green-700 px-5 py-2.5 font-semibold text-green-700 transition hover:bg-green-50"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="rounded-full px-5 py-2.5 font-semibold text-green-700 transition hover:bg-green-50"
                            >
                                Login
                            </Link>

                            <Link
                                href="/register"
                                className="rounded-full bg-green-700 px-5 py-2.5 font-semibold text-white transition hover:bg-green-800"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="rounded-lg border border-green-200 p-2 text-green-800 lg:hidden"
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? "✕" : "☰"}
                </button>
            </div>

            {/* Mobile Navigation */}
            {menuOpen && (
                <div className="flex flex-col gap-4 border-t border-green-100 bg-white px-6 py-5 lg:hidden">

                    <Link
                        href="/"
                        onClick={closeMobileMenu}
                        className={linkStyle("/")}
                    >
                        Home
                    </Link>

                    <Link
                        href="/recipes"
                        onClick={closeMobileMenu}
                        className={linkStyle("/recipes")}
                    >
                        Recipes
                    </Link>

                    <Link
                        href="/about"
                        onClick={closeMobileMenu}
                        className={linkStyle("/about")}
                    >
                        About
                    </Link>

                    {/* <Link
                        href="/contact"
                        onClick={closeMobileMenu}
                        className={linkStyle("/contact")}
                    >
                        Contact Us
                    </Link> */}

                    {user?.role === "USER" && (
                        <>
                            <Link
                                href="/recipes/add"
                                onClick={closeMobileMenu}
                                className={linkStyle("/recipes/add")}
                            >
                                Add Recipe
                            </Link>

                            <Link
                                href="/profile"
                                onClick={closeMobileMenu}
                                className={linkStyle("/profile")}
                            >
                                My Recipes
                            </Link>

                            <Link
                                href="/saved-recipes"
                                onClick={closeMobileMenu}
                                className={linkStyle("/saved-recipes")}
                            >
                                Saved Recipes
                            </Link>
                        </>
                    )}

                    {user?.role === "ADMIN" && (
                        <Link
                            href="/admin"
                            onClick={closeMobileMenu}
                            className={linkStyle("/admin")}
                        >
                            Admin Dashboard
                        </Link>
                    )}

                    <div className="border-t border-green-100 pt-4">
                        {user ? (
                            <>
                                <p className="mb-3 font-medium text-green-800">
                                    Hi, {user.name}
                                </p>

                                <button
                                    onClick={handleLogout}
                                    className="w-full rounded-lg border border-green-700 px-4 py-3 font-semibold text-green-700"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    onClick={closeMobileMenu}
                                    className="mb-3 block rounded-lg border border-green-700 px-4 py-3 text-center font-semibold text-green-700"
                                >
                                    Login
                                </Link>

                                <Link
                                    href="/register"
                                    onClick={closeMobileMenu}
                                    className="block rounded-lg bg-green-700 px-4 py-3 text-center font-semibold text-white"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
