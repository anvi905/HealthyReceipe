
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiRequest } from "../lib/api";

type Recipe = {
    id: string;
    title: string;
    description: string;
    imageUrl: string | null;
    region: string;
    foodType: string;
};

type Favorite = {
    id: string;
    recipeId: string;
    recipe: Recipe;
};

type FavoritesResponse = {
    success: boolean;
    message: string;
    data: Favorite[];
};

export default function SavedRecipesPage() {
    const [favorites, setFavorites] = useState<Favorite[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [removingId, setRemovingId] = useState<string | null>(null);

    const fetchFavorites = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiRequest<FavoritesResponse>(
                "/api/recipes/my/favorites"
            );

            setFavorites(response.data);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to load saved recipes."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, []);

    const handleUnsave = async (recipeId: string) => {
        try {
            setRemovingId(recipeId);

            await apiRequest(
                `/api/recipes/${recipeId}/favorite`,
                {
                    method: "DELETE",
                }
            );

            setFavorites((previous) =>
                previous.filter(
                    (favorite) => favorite.recipeId !== recipeId
                )
            );
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to remove saved recipe."
            );
        } finally {
            setRemovingId(null);
        }
    };

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-green-50">
                <p className="text-lg font-medium text-green-800">
                    Loading saved recipes...
                </p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-green-50 px-6 py-12">
            <div className="mx-auto max-w-7xl">
                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-bold text-green-800">
                        Saved Recipes
                    </h1>
                    <p className="mt-3 text-gray-600">
                        Your favorite recipes, all in one place.
                    </p>
                </div>

                {error && (
                    <p className="mb-6 text-center text-red-600">
                        {error}
                    </p>
                )}

                {!error && favorites.length === 0 && (
                    <div className="rounded-xl bg-white px-6 py-16 text-center shadow-sm">
                        <h2 className="text-2xl font-semibold text-gray-800">
                            No Saved Recipes Yet
                        </h2>
                        <p className="mt-3 text-gray-600">
                            Explore recipes and save your favorites here.
                        </p>
                        <Link
                            href="/recipes"
                            className="mt-6 inline-block rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800"
                        >
                            Explore Recipes
                        </Link>
                    </div>
                )}

                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {favorites.map((favorite) => {
                        const recipe = favorite.recipe;

                        return (
                            <div
                                key={favorite.id}
                                className="overflow-hidden rounded-xl bg-white shadow-md"
                            >
                                <div className="relative h-56 w-full bg-gray-100">
                                    {recipe.imageUrl ? (
                                        <Image
                                            src={recipe.imageUrl}
                                            alt={recipe.title}
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 100vw, 33vw"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-gray-400">
                                            No Image Available
                                        </div>
                                    )}
                                </div>

                                <div className="p-5">
                                    <h2 className="text-xl font-bold text-green-800">
                                        {recipe.title}
                                    </h2>

                                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                                        {recipe.description}
                                    </p>

                                    <div className="mt-4 flex flex-wrap gap-2 text-sm">
                                        <span className="rounded-full bg-green-100 px-3 py-1 text-green-800">
                                            {recipe.region}
                                        </span>
                                        <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-800">
                                            {recipe.foodType}
                                        </span>
                                    </div>

                                    <Link
                                        href={`/recipes/${recipe.id}?returnTo=/saved-recipes`}
                                        className="mt-5 block rounded-lg bg-green-700 px-4 py-2 text-center font-semibold text-white hover:bg-green-800"
                                    >
                                        View Recipe
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => handleUnsave(recipe.id)}
                                        disabled={removingId === recipe.id}
                                        className="mt-3 w-full rounded-lg border border-red-600 px-4 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                    >
                                        {removingId === recipe.id
                                            ? "Removing..."
                                            : "Remove from Saved"}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </main>
    );
}
