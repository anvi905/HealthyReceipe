
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "../lib/api";

type Recipe = {
    id: string;
    title: string;
    description: string;
    imageUrl: string | null;
    region: string;
    foodType: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    isPublished: boolean;
    rejectionReason?: string | null;
    createdAt: string;
};

type MyRecipesResponse = {
    success: boolean;
    message: string;
    data: Recipe[];
};

export default function ProfilePage() {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMyRecipes = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await apiRequest<MyRecipesResponse>(
                    "/api/recipes/my"
                );

                setRecipes(response.data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to fetch your recipes."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMyRecipes();
    }, []);

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-12">
            <div className="mx-auto max-w-6xl">

                <h1 className="mb-2 text-3xl font-bold text-green-700">
                    My Recipes
                </h1>

                <p className="mb-8 text-gray-600">
                    Manage your submitted recipes.
                </p>

                {loading && (
                    <p className="text-gray-600">
                        Loading your recipes...
                    </p>
                )}

                {error && (
                    <p className="rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </p>
                )}

                {!loading && !error && recipes.length === 0 && (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <h2 className="mb-2 text-xl font-semibold text-gray-800">
                            No Recipes Yet
                        </h2>

                        <p className="text-gray-500">
                            You have not submitted any recipes yet.
                        </p>
                    </div>
                )}

                {!loading && !error && recipes.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {recipes.map((recipe) => (
                            <div
                                key={recipe.id}
                                className="overflow-hidden rounded-xl bg-white shadow-sm"
                            >
                                {recipe.imageUrl && (
                                    <img
                                        src={recipe.imageUrl}
                                        alt={recipe.title}
                                        className="h-48 w-full object-cover"
                                    />
                                )}

                                <div className="p-5">
                                    <h2 className="mb-2 text-xl font-semibold text-gray-800">
                                        {recipe.title}
                                    </h2>

                                    <p className="mb-3 text-sm text-gray-600">
                                        {recipe.region} • {recipe.foodType}
                                    </p>

                                    <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                                        {recipe.status}
                                    </span>

                                    {recipe.isPublished && (
                                        <span className="ml-2 inline-block rounded-full bg-green-100 px-3 py-1 text-sm text-green-700">
                                            Published
                                        </span>
                                    )}

                                    {recipe.status === "REJECTED" &&
                                        recipe.rejectionReason && (
                                            <p className="mt-3 text-sm text-red-600">
                                                Reason: {recipe.rejectionReason}
                                            </p>
                                        )}

                                    <p className="mt-3 text-xs text-gray-400">
                                        Submitted:{" "}
                                        {new Date(
                                            recipe.createdAt
                                        ).toLocaleDateString()}
                                    </p>

                                    {/* <Link
                                        href={`/recipes/${recipe.id}?returnTo=/profile`}
                                        className="mt-4 block w-full rounded-lg bg-green-700 px-4 py-2 text-center font-semibold text-white transition hover:bg-green-800"
                                    >
                                        View Recipe
                                    </Link> */}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </main>
    );
}
