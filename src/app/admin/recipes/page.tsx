
"use client";

import { apiRequest } from "@/app/lib/api";
import { useEffect, useState } from "react";

type Recipe = {
    id: string;
    title: string;
    description: string;
    ingredients: string;
    instructions: string;
    imageUrl: string | null;
    videoUrl: string | null;
    region: string;
    foodType: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    isPublished: boolean;
    rejectionReason: string | null;
    createdAt: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
};

type RecipesResponse = {
    success: boolean;
    data: Recipe[];
};

export default function AdminRecipesPage() {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState<string | null>(null);

    const fetchRecipes = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiRequest<RecipesResponse>(
                "/api/recipes/admin/all"
            );

            setRecipes(response.data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to fetch recipes"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecipes();
    }, []);

    const handlePublishToggle = async (recipe: Recipe) => {
        try {
            setProcessingId(recipe.id);
            setError("");

            const endpoint = recipe.isPublished
                ? `/api/recipes/${recipe.id}/unpublish`
                : `/api/recipes/${recipe.id}/publish`;

            await apiRequest(endpoint, {
                method: "PATCH",
            });

            setRecipes((prev) =>
                prev.map((item) =>
                    item.id === recipe.id
                        ? { ...item, isPublished: !recipe.isPublished }
                        : item
                )
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Action failed"
            );
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-600">Loading recipes...</p>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        All Recipes
                    </h1>
                    <p className="mt-2 text-gray-600">
                        Manage all submitted recipes and control public visibility.
                    </p>
                    <p className="mt-3 font-medium text-gray-700">
                        Total Recipes: {recipes.length}
                    </p>
                </div>

                {error && (
                    <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {recipes.length === 0 ? (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <p className="text-gray-600">
                            No recipes found.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3">
                        {recipes.map((recipe) => (
                            <article
                                key={recipe.id}
                                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                            >
                                {recipe.imageUrl && (
                                    <img
                                        src={recipe.imageUrl}
                                        alt={recipe.title}
                                        className="h-56 w-full object-cover"
                                    />
                                )}

                                <div className="space-y-5 p-5">

                                    <div>
                                        <div className="mb-3 flex flex-wrap items-center gap-2">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                recipe.status === "APPROVED"
                                                    ? "bg-green-100 text-green-700"
                                                    : recipe.status === "REJECTED"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                            }`}>
                                                {recipe.status}
                                            </span>

                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                recipe.isPublished
                                                    ? "bg-blue-100 text-blue-700"
                                                    : "bg-gray-100 text-gray-700"
                                            }`}>
                                                {recipe.isPublished ? "Published" : "Not Published"}
                                            </span>
                                        </div>

                                        <h2 className="text-xl font-bold text-gray-900">
                                            {recipe.title}
                                        </h2>

                                        <p className="mt-2 text-sm text-gray-500">
                                            {recipe.region} · {recipe.foodType}
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="mb-1 font-semibold text-gray-800">
                                            Description
                                        </h3>
                                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                                            {recipe.description}
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="mb-1 font-semibold text-gray-800">
                                            Ingredients
                                        </h3>
                                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                                            {recipe.ingredients}
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="mb-1 font-semibold text-gray-800">
                                            Instructions
                                        </h3>
                                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                                            {recipe.instructions}
                                        </p>
                                    </div>

                                    {recipe.videoUrl && (
                                        <div>
                                            <h3 className="mb-2 font-semibold text-gray-800">
                                                Recipe Video
                                            </h3>
                                            <video
                                                src={recipe.videoUrl}
                                                controls
                                                className="w-full rounded-lg"
                                            />
                                        </div>
                                    )}

                                    {recipe.status === "REJECTED" && recipe.rejectionReason && (
                                        <div className="rounded-lg bg-red-50 p-3">
                                            <h3 className="font-semibold text-red-700">
                                                Rejection Reason
                                            </h3>
                                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-red-600">
                                                {recipe.rejectionReason}
                                            </p>
                                        </div>
                                    )}

                                    <div className="border-t border-gray-100 pt-4">
                                        <h3 className="font-semibold text-gray-800">
                                            Submitted By
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-600">
                                            {recipe.user.name}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {recipe.user.email}
                                        </p>
                                        <p className="mt-2 text-xs text-gray-400">
                                            {new Date(recipe.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>

                                    {recipe.status === "APPROVED" && (
                                        <button
                                            onClick={() => handlePublishToggle(recipe)}
                                            disabled={processingId === recipe.id}
                                            className={`w-full rounded-lg px-4 py-3 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                recipe.isPublished
                                                    ? "bg-orange-600 hover:bg-orange-700"
                                                    : "bg-green-600 hover:bg-green-700"
                                            }`}
                                        >
                                            {processingId === recipe.id
                                                ? "Please wait..."
                                                : recipe.isPublished
                                                ? "Unpublish Recipe"
                                                : "Publish Recipe"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
