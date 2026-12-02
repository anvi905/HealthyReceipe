
"use client";

import { useEffect, useState } from "react";
import RecipeCard from "@/components/RecipeCard";
import Image from "next/image";
import Link from "next/link";
import { apiRequest } from "./lib/api";

type Recipe = {
    id: string;
    title: string;
    description: string;
    ingredients: string[] | string;
    instructions: string[] | string;
    imageUrl: string | null;
    videoUrl: string | null;
    region: string;
    foodType: string;
    createdAt: string;
    user: {
        name: string;
    };
};

type RecipesResponse = {
    success: boolean;
    message: string;
    data: Recipe[];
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

export default function Home() {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [loading, setLoading] = useState(true);

    const [savedRecipeIds, setSavedRecipeIds] = useState<string[]>([]);
    const [favoriteLoadingIds, setFavoriteLoadingIds] = useState<string[]>([]);

    // Fetch public recipes and saved favorites
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await apiRequest<RecipesResponse>(
                    "/api/recipes/public"
                );

                setRecipes(response.data.slice(0, 4));
            } catch (error) {
                console.error("Failed to fetch recipes:", error);
            } finally {
                setLoading(false);
            }

            // Fetch logged-in user's favorites
            try {
                const response = await apiRequest<FavoritesResponse>(
                    "/api/recipes/my/favorites"
                );

                setSavedRecipeIds(
                    response.data.map((favorite) => favorite.recipeId)
                );
            } catch {
                // User may not be logged in
                setSavedRecipeIds([]);
            }
        };

        fetchData();
    }, []);

    // Add or remove favorite
    const handleToggleFavorite = async (recipeId: string) => {
        if (favoriteLoadingIds.includes(recipeId)) {
            return;
        }

        const isSaved = savedRecipeIds.includes(recipeId);

        setFavoriteLoadingIds((prev) => [...prev, recipeId]);

        try {
            if (isSaved) {
                await apiRequest(
                    `/api/recipes/${recipeId}/favorite`,
                    {
                        method: "DELETE",
                    }
                );

                setSavedRecipeIds((prev) =>
                    prev.filter((id) => id !== recipeId)
                );
            } else {
                await apiRequest(
                    `/api/recipes/${recipeId}/favorite`,
                    {
                        method: "POST",
                    }
                );

                setSavedRecipeIds((prev) =>
                    prev.includes(recipeId)
                        ? prev
                        : [...prev, recipeId]
                );
            }
        } catch (error) {
            console.error("Favorite update failed:", error);

            alert(
                "Unable to update favorite. Please login and try again."
            );
        } finally {
            setFavoriteLoadingIds((prev) =>
                prev.filter((id) => id !== recipeId)
            );
        }
    };

    return (
        <main className="min-h-screen bg-green-50">

            {/* Hero Section */}
            <section className="relative overflow-hidden rounded-3xl bg-[#eaf3e8] px-6 py-12 md:px-12 md:py-16">

                <div className="grid items-center gap-10 md:grid-cols-2">

                    {/* Left Content */}
                    <div className="max-w-xl">

                        <span className="inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-green-800">
                            🌿 Healthy Food, Happy Life
                        </span>

                        <h1 className="mt-6 text-4xl font-bold leading-tight text-[#244b32] md:text-6xl">
                            Discover Delicious
                            <span className="block text-green-700">
                                & Healthy Recipes
                            </span>
                        </h1>

                        <p className="mt-6 text-base leading-8 text-gray-600 md:text-lg">
                            Explore traditional Indian recipes, discover new flavours
                            and make every meal healthy and special.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">

                            <Link
                                href="/recipes"
                                className="rounded-full bg-green-700 px-7 py-3.5 font-semibold text-white shadow-md transition hover:bg-green-800"
                            >
                                Explore Recipes →
                            </Link>

                            <Link
                                href="#popular-recipes"
                                className="rounded-full border border-green-700 px-7 py-3.5 font-semibold text-green-800 transition hover:bg-green-100"
                            >
                                Popular Recipes
                            </Link>

                        </div>

                        <div className="mt-10 flex flex-wrap gap-8">

                            <div>
                                <p className="text-2xl font-bold text-green-800">
                                    Fresh
                                </p>
                                <p className="text-sm text-gray-600">
                                    Ingredients
                                </p>
                            </div>

                            <div>
                                <p className="text-2xl font-bold text-green-800">
                                    Easy
                                </p>
                                <p className="text-sm text-gray-600">
                                    Cooking Steps
                                </p>
                            </div>

                            <div>
                                <p className="text-2xl font-bold text-green-800">
                                    Tasty
                                </p>
                                <p className="text-sm text-gray-600">
                                    Indian Recipes
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* Right Image */}
                    <div className="relative">

                        <div className="absolute -inset-3 rotate-3 rounded-3xl bg-green-200/60"></div>

                        <div className="relative h-72 overflow-hidden rounded-3xl shadow-xl md:h-[420px]">

                            <Image
                                src="/images/homefood.png"
                                alt="Fresh and delicious Indian food"
                                fill
                                priority
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                            />

                        </div>

                        <div className="absolute -bottom-5 -left-3 rounded-2xl bg-white px-5 py-4 shadow-lg md:-left-8">
                            <p className="text-sm font-bold text-green-800">
                                Made with Love ❤️
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                Homemade Goodness
                            </p>
                        </div>

                    </div>
                </div>
            </section>

            {/* Popular Recipes */}
            <section
                id="popular-recipes"
                className="px-6 py-10"
            >

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                    <h2 className="text-2xl font-bold text-green-800">
                        Popular Recipes
                    </h2>

                    <Link
                        href="/recipes"
                        className="font-semibold text-green-700 transition hover:text-green-900"
                    >
                        View All Recipes →
                    </Link>

                </div>

                {loading ? (

                    <div className="py-12 text-center">
                        <p className="font-semibold text-green-700">
                            Loading recipes...
                        </p>
                    </div>

                ) : recipes.length > 0 ? (

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        {recipes.map((recipe) => (
                            <RecipeCard
                                key={recipe.id}
                                slug={recipe.id}
                                name={recipe.title}
                                region={recipe.region}
                                foodType={recipe.foodType}
                                image={recipe.imageUrl ?? ""}
                                from="home"
                                isSaved={savedRecipeIds.includes(recipe.id)}
                                onToggleFavorite={handleToggleFavorite}
                                isFavoriteLoading={favoriteLoadingIds.includes(recipe.id)}
                            />
                        ))}
                    </div>

                ) : (

                    <div className="py-12 text-center">
                        <p className="text-5xl">🍽️</p>

                        <h3 className="mt-4 text-xl font-bold text-gray-800">
                            No Recipes Available
                        </h3>

                        <p className="mt-2 text-gray-500">
                            Approved and published recipes will appear here.
                        </p>
                    </div>

                )}

            </section>
        </main>
    );
}
