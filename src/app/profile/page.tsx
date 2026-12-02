
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../lib/api";

type Recipe = {
    id: string;
    title: string;
    description: string;
    ingredients: string;
    instructions: string;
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
    const router = useRouter();

    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);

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

    const handleEdit = (recipeId: string) => {
        router.push(`/edit-recipe/${recipeId}`);
    };

    const handleDelete = async (recipeId: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this recipe? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setDeletingId(recipeId);
            setError("");
            setMessage("");

            await apiRequest(
                `/api/recipes/${recipeId}`,
                {
                    method: "DELETE",
                }
            );

            setRecipes((previousRecipes) =>
                previousRecipes.filter(
                    (recipe) => recipe.id !== recipeId
                )
            );

            setMessage("Recipe deleted successfully!");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to delete recipe."
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-12">
            <div className="mx-auto max-w-6xl">

                <h1 className="mb-2 text-3xl font-bold text-green-700">
                    My Recipes
                </h1>

                <p className="mb-8 text-gray-600">
                    Manage your submitted recipes.
                </p>

                {error && (
                    <p className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
                        {message}
                    </p>
                )}

                {loading && (
                    <p className="text-gray-600">
                        Loading your recipes...
                    </p>
                )}

                {!loading && recipes.length === 0 && !error && (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <h2 className="mb-2 text-xl font-semibold text-gray-800">
                            No Recipes Yet
                        </h2>

                        <p className="text-gray-500">
                            You have not submitted any recipes yet.
                        </p>
                    </div>
                )}

                {!loading && recipes.length > 0 && (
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
                                            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                                <strong>
                                                    Rejection Reason:
                                                </strong>{" "}
                                                {recipe.rejectionReason}
                                            </p>
                                        )}

                                    <p className="mt-3 text-xs text-gray-400">
                                        Submitted:{" "}
                                        {new Date(
                                            recipe.createdAt
                                        ).toLocaleDateString()}
                                    </p>

                                    {recipe.status === "REJECTED" && (
                                        <button
                                            type="button"
                                            onClick={() => handleEdit(recipe.id)}
                                            className="mt-4 w-full rounded-lg bg-green-700 px-4 py-2 font-semibold text-white transition hover:bg-green-800"
                                        >
                                            Edit Recipe
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(recipe.id)}
                                        disabled={deletingId === recipe.id}
                                        className="mt-3 w-full rounded-lg border border-red-500 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                    >
                                        {deletingId === recipe.id
                                            ? "Deleting..."
                                            : "Delete Recipe"}
                                    </button>

                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </div>
        </main>
    );
}
