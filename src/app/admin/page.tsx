
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

type Recipe = {
    id: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    isPublished: boolean;
};

type RecipesResponse = {
    success: boolean;
    message: string;
    data: Recipe[];
};

export default function AdminDashboard() {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchRecipes = async () => {
            try {
                const response = await apiRequest<RecipesResponse>(
                    "/api/recipes/admin/all"
                );

                setRecipes(response.data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to fetch recipes."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchRecipes();
    }, []);

    const stats = [
        {
            title: "Total Recipes",
            value: recipes.length,
            description: "All submitted recipes",
        },
        {
            title: "Pending Recipes",
            value: recipes.filter((recipe) => recipe.status === "PENDING").length,
            description: "Waiting for review",
        },
        {
            title: "Approved Recipes",
            value: recipes.filter((recipe) => recipe.status === "APPROVED").length,
            description: "Approved by admin",
        },
        {
            title: "Rejected Recipes",
            value: recipes.filter((recipe) => recipe.status === "REJECTED").length,
            description: "Rejected submissions",
        },
    ];

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="mx-auto max-w-7xl">
                <div className="mb-10">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green-700">
                        HealthyReceipe Admin
                    </p>

                    <h1 className="text-3xl font-bold text-gray-900">
                        Dashboard
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Manage recipes submitted by your community.
                    </p>
                </div>

                {loading && (
                    <p className="mb-6 text-gray-600">
                        Loading dashboard...
                    </p>
                )}

                {error && (
                    <p className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
                        {error}
                    </p>
                )}

                <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                        >
                            <p className="text-sm font-medium text-gray-500">
                                {stat.title}
                            </p>

                            <h2 className="my-3 text-3xl font-bold text-gray-900">
                                {loading ? "..." : stat.value}
                            </h2>

                            <p className="text-sm text-gray-500">
                                {stat.description}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Pending Recipes */}
                    <Link
                        href="/admin/pending"
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:border-green-600 hover:shadow-md"
                    >
                        <h2 className="text-xl font-semibold text-gray-900">
                            Pending Recipes
                        </h2>

                        <p className="mt-2 text-gray-600">
                            Review, approve or reject submitted recipes.
                        </p>

                        <p className="mt-5 font-semibold text-green-700">
                            Manage Pending Recipes →
                        </p>
                    </Link>

                    {/* All Recipes */}
                    <Link
                        href="/admin/recipes"
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:border-green-600 hover:shadow-md"
                    >
                        <h2 className="text-xl font-semibold text-gray-900">
                            All Recipes
                        </h2>

                        <p className="mt-2 text-gray-600">
                            View and manage all submitted recipes.
                        </p>

                        <p className="mt-5 font-semibold text-green-700">
                            View All Recipes →
                        </p>
                    </Link>

                    {/* Contact Messages */}
                    <Link
                        href="/admin/contacts"
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:border-green-600 hover:shadow-md"
                    >
                        <h2 className="text-xl font-semibold text-gray-900">
                            Contact Messages
                        </h2>

                        <p className="mt-2 text-gray-600">
                            View messages and suggestions submitted by visitors.
                        </p>

                        <p className="mt-5 font-semibold text-green-700">
                            View Contact Messages →
                        </p>
                    </Link>
                </div>
            </div>
        </main>
    );
}
