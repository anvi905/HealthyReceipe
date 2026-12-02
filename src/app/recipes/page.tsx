
"use client";

import { useState, useEffect } from "react";
import RecipeCard from "@/components/RecipeCard";
import { apiRequest } from "../lib/api";

type Recipe = {
    id: string;
    title: string;
    description: string;
    ingredients: string[];
    instructions: string[];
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

type FavoritesResponse = {
    success: boolean;
    message: string;
    data: {
        recipeId: string;
    }[];
};

export default function RecipesPage() {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [savedRecipeIds, setSavedRecipeIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [favoriteLoading, setFavoriteLoading] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [foodFilter, setFoodFilter] = useState("All");
    const [regionFilter, setRegionFilter] = useState("All");
    const [sortBy, setSortBy] = useState("default");
    const [currentPage, setCurrentPage] = useState(1);

    const recipesPerPage = 8;

    // Fetch public recipes and user's saved recipes
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError("");

                const recipesResponse = await apiRequest<RecipesResponse>(
                    "/api/recipes/public"
                );

                setRecipes(recipesResponse.data);

                // Fetch favorites only when user is logged in
                const token = localStorage.getItem("token");

                if (token) {
                    try {
                        const favoritesResponse =
                            await apiRequest<FavoritesResponse>(
                                "/api/recipes/my/favorites"
                            );

                        setSavedRecipeIds(
                            favoritesResponse.data.map(
                                (favorite) => favorite.recipeId
                            )
                        );
                    } catch {
                        setSavedRecipeIds([]);
                    }
                } else {
                    setSavedRecipeIds([]);
                }
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load recipes. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Save / Unsave recipe
    const handleToggleFavorite = async (recipeId: string) => {
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login to save your favorite recipes.");
            return;
        }

        if (favoriteLoading) return;

        const isSaved = savedRecipeIds.includes(recipeId);

        try {
            setFavoriteLoading(recipeId);

            if (isSaved) {
                await apiRequest(
                    `/api/recipes/${recipeId}/favorite`,
                    {
                        method: "DELETE",
                    }
                );

                setSavedRecipeIds((previous) =>
                    previous.filter((id) => id !== recipeId)
                );
            } else {
                await apiRequest(
                    `/api/recipes/${recipeId}/favorite`,
                    {
                        method: "POST",
                    }
                );

                setSavedRecipeIds((previous) => [
                    ...previous,
                    recipeId,
                ]);
            }
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Unable to update saved recipe."
            );
        } finally {
            setFavoriteLoading(null);
        }
    };

    // Get available regions dynamically
    const regions = [
        "All",
        ...new Set(recipes.map((recipe) => recipe.region)),
    ];

    // Filter recipes
    const filteredRecipes = recipes.filter((recipe) => {
        const matchesSearch = recipe.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesFoodType =
            foodFilter === "All" || recipe.foodType === foodFilter;

        const matchesRegion =
            regionFilter === "All" || recipe.region === regionFilter;

        return matchesSearch && matchesFoodType && matchesRegion;
    });

    // Sort recipes
    const sortedRecipes = [...filteredRecipes].sort((a, b) => {
        if (sortBy === "az") {
            return a.title.localeCompare(b.title);
        }

        if (sortBy === "za") {
            return b.title.localeCompare(a.title);
        }

        return 0;
    });

    // Pagination
    const totalPages = Math.ceil(
        sortedRecipes.length / recipesPerPage
    );

    const startIndex = (currentPage - 1) * recipesPerPage;

    const currentRecipes = sortedRecipes.slice(
        startIndex,
        startIndex + recipesPerPage
    );

    return (
        <main className="min-h-screen bg-[#fafcf7] px-6 py-12">

            <section className="mx-auto mb-10 max-w-7xl text-center">
                <p className="mb-2 font-semibold uppercase tracking-widest text-green-700">
                    Discover Your Taste
                </p>

                <h1 className="text-4xl font-extrabold text-green-900">
                    All Healthy Recipes
                </h1>

                <p className="mt-3 text-gray-600">
                    Explore delicious and healthy recipes for every occasion.
                </p>
            </section>

            <section className="mx-auto max-w-7xl">

                {/* Search Bar */}
                <div className="mb-8">
                    <input
                        type="text"
                        placeholder="Search recipes by name..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="w-full rounded-xl border border-green-200 bg-white px-5 py-4 text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                </div>

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                    {/* Food Type Buttons */}
                    <div className="flex flex-wrap gap-3">
                        {["All", "Vegetarian", "Non-Vegetarian"].map((type) => (
                            <button
                                key={type}
                                onClick={() => {
                                    setFoodFilter(type);
                                    setCurrentPage(1);
                                }}
                                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                                    foodFilter === type
                                        ? "bg-green-700 text-white shadow-md"
                                        : "border border-green-200 bg-white text-green-700 hover:bg-green-50"
                                }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>

                    {/* Region Dropdown */}
                    <div className="flex items-center gap-3">
                        <label
                            htmlFor="region"
                            className="whitespace-nowrap text-sm font-semibold text-gray-700"
                        >
                            Region:
                        </label>

                        <select
                            id="region"
                            value={regionFilter}
                            onChange={(e) => {
                                setRegionFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="min-w-40 rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                        >
                            {regions.map((region) => (
                                <option key={region} value={region}>
                                    {region === "All" ? "All Regions" : region}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Clear Filters */}
                    <button
                        onClick={() => {
                            setSearch("");
                            setFoodFilter("All");
                            setRegionFilter("All");
                            setSortBy("default");
                            setCurrentPage(1);
                        }}
                        className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    >
                        Clear Filters ✕
                    </button>
                </div>

                {/* Recipe Count and Sorting */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-xl font-bold text-gray-800">
                        Explore All Recipes
                    </h2>

                    <p className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                        Showing {sortedRecipes.length === 0 ? 0 : startIndex + 1}
                        {"–"}
                        {Math.min(
                            startIndex + recipesPerPage,
                            sortedRecipes.length
                        )}
                        {" "}of {sortedRecipes.length} recipes
                    </p>

                    <div className="flex items-center gap-3">
                        <label
                            htmlFor="sort"
                            className="text-sm font-semibold text-gray-700"
                        >
                            Sort By:
                        </label>

                        <select
                            id="sort"
                            value={sortBy}
                            onChange={(e) => {
                                setSortBy(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-600"
                        >
                            <option value="default">Default</option>
                            <option value="az">Name: A–Z</option>
                            <option value="za">Name: Z–A</option>
                        </select>
                    </div>
                </div>

                {/* Loading and Error */}
                {loading ? (
                    <div className="py-16 text-center">
                        <p className="text-lg font-semibold text-green-700">
                            Loading recipes...
                        </p>
                    </div>
                ) : error ? (
                    <div className="py-16 text-center">
                        <p className="text-lg font-semibold text-red-600">
                            {error}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Recipe Cards */}
                        {sortedRecipes.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {currentRecipes.map((recipe) => (
                                    <RecipeCard
                                        key={recipe.id}
                                        name={recipe.title}
                                        slug={recipe.id}
                                        region={recipe.region}
                                        foodType={recipe.foodType}
                                        image={recipe.imageUrl ?? ""}
                                        from="recipes"
                                        isSaved={savedRecipeIds.includes(recipe.id)}
                                        onToggleFavorite={handleToggleFavorite}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="py-16 text-center">
                                <p className="text-5xl">🍽️</p>

                                <h3 className="mt-4 text-xl font-bold text-gray-800">
                                    No Recipes Found
                                </h3>

                                <p className="mt-2 text-gray-500">
                                    Try searching with another recipe name.
                                </p>
                            </div>
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="mt-10 flex items-center justify-center gap-3">

                                <button
                                    onClick={() =>
                                        setCurrentPage((prev) =>
                                            Math.max(prev - 1, 1)
                                        )
                                    }
                                    disabled={currentPage === 1}
                                    className="rounded-lg border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                {Array.from(
                                    { length: totalPages },
                                    (_, index) => index + 1
                                ).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`rounded-lg px-4 py-2 ${
                                            currentPage === page
                                                ? "bg-green-700 text-white"
                                                : "border border-gray-300 hover:bg-green-50"
                                        }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    onClick={() =>
                                        setCurrentPage((prev) =>
                                            Math.min(prev + 1, totalPages)
                                        )
                                    }
                                    disabled={currentPage === totalPages}
                                    className="rounded-lg border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>

                            </div>
                        )}
                    </>
                )}
            </section>
        </main>
    );
}
