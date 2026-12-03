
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

    const [showLoginMessage, setShowLoginMessage] = useState(false);
    const [favoriteError, setFavoriteError] = useState("");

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

        // Check login before calling favorite API
        const token = localStorage.getItem("token");

        if (!token) {
            setShowLoginMessage(true);
            return;
        }

        const isSaved = savedRecipeIds.includes(recipeId);

        setFavoriteError("");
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

            const message =
                error instanceof Error
                    ? error.message.toLowerCase()
                    : "";

            if (
                message.includes("401") ||
                message.includes("unauthorized") ||
                message.includes("token") ||
                message.includes("login")
            ) {
                setShowLoginMessage(true);
            } else {
                setFavoriteError(
                    "We couldn't update your saved recipes. Please try again."
                );
            }
        } finally {
            setFavoriteLoadingIds((prev) =>
                prev.filter((id) => id !== recipeId)
            );
        }
    };

    return (
        <main className="min-h-screen bg-green-50">

            {/* Hero Section */}
            <section className="relative overflow-hidden rounded-3xl bg-[#eaf3e8] px-6 py-9 md:px-12 md:py-12">

                <div className="grid items-center gap-8 md:grid-cols-2">

                    <div className="max-w-xl">

                        <span className="inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-green-800">
                            🌿 Healthy Food, Happy Life
                        </span>

                        <h1 className="mt-5 text-4xl font-bold leading-tight text-[#244b32] md:text-5xl">
                            Discover Delicious
                            <span className="block text-green-700">
                                & Healthy Recipes
                            </span>
                        </h1>

                        <p className="mt-4 text-base leading-7 text-gray-600 md:text-lg">
                            Explore traditional Indian recipes, discover new
                            flavours and bring something special to your table.
                            Share your favourite homemade recipes with us!
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">

                            <Link
                                href="/recipes"
                                className="rounded-full bg-green-700 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-green-800"
                            >
                                Explore Recipes →
                            </Link>

                            <Link
                                href="/register"
                                className="rounded-full border border-green-700 px-6 py-3 font-semibold text-green-800 transition hover:bg-green-100"
                            >
                                Share Your Recipe ❤️
                            </Link>

                        </div>

                        <div className="mt-7 flex flex-wrap gap-7">

                            <div>
                                <p className="font-bold text-green-800">
                                    Fresh
                                </p>
                                <p className="text-xs text-gray-600">
                                    Ingredients
                                </p>
                            </div>

                            <div>
                                <p className="font-bold text-green-800">
                                    Easy
                                </p>
                                <p className="text-xs text-gray-600">
                                    Cooking Steps
                                </p>
                            </div>

                            <div>
                                <p className="font-bold text-green-800">
                                    Tasty
                                </p>
                                <p className="text-xs text-gray-600">
                                    Indian Recipes
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* Hero Image */}
                    <div className="relative">

                        <div className="absolute -inset-2 rotate-2 rounded-3xl bg-green-200/60"></div>

                        <div className="relative h-64 overflow-hidden rounded-3xl shadow-xl md:h-[360px]">

                            <Image
                                src="/images/homefood.png"
                                alt="Fresh and delicious Indian food"
                                fill
                                priority
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                            />

                        </div>

                        <div className="absolute -bottom-3 left-4 rounded-xl bg-white px-4 py-3 shadow-lg">
                            <p className="text-sm font-bold text-green-800">
                                Made with Love ❤️
                            </p>
                            <p className="text-xs text-gray-500">
                                Homemade Goodness
                            </p>
                        </div>

                    </div>

                </div>
            </section>

            {/* Popular Recipes */}
            <section
                id="popular-recipes"
                className="px-6 py-10 md:py-12 scroll-mt-24"
            >

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

                    <div>
                        <h2 className="text-2xl font-bold text-green-800 md:text-3xl">
                            Explore Delicious Recipes
                        </h2>

                        <p className="mt-1 text-sm text-gray-600">
                            Find inspiration for your next meal.
                        </p>
                    </div>

                    <Link
                        href="/recipes"
                        className="font-semibold text-green-700 transition hover:text-green-900"
                    >
                        View All Recipes →
                    </Link>

                </div>

                {loading ? (

                    <div className="py-10 text-center">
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

                    <div className="py-10 text-center">
                        <p className="text-5xl">🍽️</p>

                        <h3 className="mt-3 text-xl font-bold text-gray-800">
                            Delicious Recipes Coming Soon!
                        </h3>

                        <p className="mt-2 text-gray-500">
                            Stay tuned for more homemade recipes.
                        </p>
                    </div>

                )}

                {/* Favorite Error Message */}
                {favoriteError && (
                    <div
                        role="alert"
                        className="mx-auto mt-5 max-w-lg rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700"
                    >
                        {favoriteError}

                        <button
                            onClick={() => setFavoriteError("")}
                            className="ml-3 font-semibold underline"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

            </section>

            {/* Why Choose HealthyReceipe */}
            <section className="bg-white px-6 py-10 md:py-12">

                <div className="mx-auto max-w-6xl">

                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-green-900 md:text-3xl">
                            More Than Just Recipes
                        </h2>

                        <p className="mt-2 text-sm text-gray-600">
                            Everything you need to enjoy your cooking journey.
                        </p>
                    </div>

                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                        <div className="rounded-2xl bg-green-50 p-6 text-center">
                            <span className="text-3xl">📝</span>
                            <h3 className="mt-3 font-bold text-green-900">
                                Share Recipes
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                Share your homemade dishes with food lovers.
                            </p>
                        </div>

                        <div className="rounded-2xl bg-green-50 p-6 text-center">
                            <span className="text-3xl">❤️</span>
                            <h3 className="mt-3 font-bold text-green-900">
                                Save Favourites
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                Keep your favourite recipes in one place.
                            </p>
                        </div>

                        <div className="rounded-2xl bg-green-50 p-6 text-center">
                            <span className="text-3xl">👩‍🍳</span>
                            <h3 className="mt-3 font-bold text-green-900">
                                Manage Recipes
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                Manage your submitted recipes from your profile.
                            </p>
                        </div>

                        <div className="rounded-2xl bg-green-50 p-6 text-center">
                            <span className="text-3xl">🌍</span>
                            <h3 className="mt-3 font-bold text-green-900">
                                Discover Flavours
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                Explore delicious dishes from different regions.
                            </p>
                        </div>

                    </div>

                </div>
            </section>

            {/* How It Works */}
            <section className="px-6 py-10 md:py-12">

                <div className="mx-auto max-w-5xl">

                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-green-900 md:text-3xl">
                            How It Works
                        </h2>

                        <p className="mt-2 text-sm text-gray-600">
                            Three simple steps to share your cooking creativity.
                        </p>
                    </div>

                    <div className="mt-8 grid gap-5 md:grid-cols-3">

                        <div className="rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm">
                            <span className="text-3xl">📝</span>
                            <p className="mt-2 text-xs font-bold text-green-700">
                                STEP 01
                            </p>
                            <h3 className="mt-2 font-bold text-green-900">
                                Create an Account
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                Join our community with a free account.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm">
                            <span className="text-3xl">🍲</span>
                            <p className="mt-2 text-xs font-bold text-green-700">
                                STEP 02
                            </p>
                            <h3 className="mt-2 font-bold text-green-900">
                                Submit Your Recipe
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                Add ingredients, instructions and food photos.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm">
                            <span className="text-3xl">🎉</span>
                            <p className="mt-2 text-xs font-bold text-green-700">
                                STEP 03
                            </p>
                            <h3 className="mt-2 font-bold text-green-900">
                                Get Published
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                After admin approval, your recipe can go public.
                            </p>
                        </div>

                    </div>

                </div>
            </section>

            {/* Final CTA */}
            <section className="mx-6 mb-10 rounded-3xl bg-[#244b32] px-6 py-10 text-center md:px-12">

                <h2 className="text-2xl font-bold text-white md:text-3xl">
                    Have a Recipe to Share?
                </h2>

                <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-green-100 md:text-base">
                    Every home has a special recipe. Share yours
                    and inspire others to discover something delicious.
                </p>

                <Link
                    href="/register"
                    className="mt-6 inline-block rounded-full bg-white px-8 py-3 font-bold text-green-900 transition hover:bg-green-100"
                >
                    Join HealthyReceipe ❤️
                </Link>

            </section>

            {/* Login Required Popup */}
            {showLoginMessage && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-5"
                    onClick={() => setShowLoginMessage(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="login-popup-title"
                        className="w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
                            ❤️
                        </div>

                        <h2
                            id="login-popup-title"
                            className="mt-5 text-xl font-bold text-green-900"
                        >
                            Save Your Favourite Recipes!
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-gray-600">
                            Please login to your account to save recipes
                            and access your favourites anytime.
                        </p>

                        <Link
                            href="/login?returnTo=/"
                            className="mt-6 block rounded-full bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
                            onClick={() => setShowLoginMessage(false)}
                        >
                            Login to Continue
                        </Link>

                        <button
                            onClick={() => setShowLoginMessage(false)}
                            className="mt-3 w-full rounded-full border border-gray-300 px-6 py-3 font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            Maybe Later
                        </button>

                    </div>
                </div>
            )}

        </main>
    );
}
