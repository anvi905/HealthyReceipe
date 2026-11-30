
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
    createdAt: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
};

type RecipesResponse = {
    success: boolean;
    message: string;
    data: Recipe[];
};

type ActionResponse = {
    success: boolean;
    message: string;
    data: Recipe;
};

export default function PendingRecipesPage() {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [rejectingId, setRejectingId] = useState<string | null>(null);
    const [reason, setReason] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    const fetchPendingRecipes = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiRequest<RecipesResponse>(
                "/api/recipes/admin/pending"
            );

            setRecipes(response.data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to fetch recipes."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingRecipes();
    }, []);

    const handleApprove = async (recipeId: string) => {
        try {
            setActionLoading(true);
            setError("");
            setMessage("");

            const response = await apiRequest<ActionResponse>(
                `/api/recipes/${recipeId}/approve`,
                { method: "PATCH" }
            );

            setRecipes((previous) =>
                previous.filter((recipe) => recipe.id !== recipeId)
            );

            setMessage(response.message);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Approval failed.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async (recipeId: string) => {
        if (reason.trim().length < 10) {
            setError("Rejection reason must be at least 10 characters.");
            return;
        }

        try {
            setActionLoading(true);
            setError("");
            setMessage("");

            const response = await apiRequest<ActionResponse>(
                `/api/recipes/${recipeId}/reject`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ reason: reason.trim() }),
                }
            );

            setRecipes((previous) =>
                previous.filter((recipe) => recipe.id !== recipeId)
            );

            setRejectingId(null);
            setReason("");
            setMessage(response.message);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Rejection failed.");
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#f6f8f5] px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px]">

                {/* Page Header */}
                <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-700">
                            <span>ADMIN PANEL</span>
                            <span className="text-gray-300">/</span>
                            <span>RECIPE MANAGEMENT</span>
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                            Pending Recipes
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Review complete recipe submissions before publishing.
                        </p>
                    </div>

                    <button
                        onClick={fetchPendingRecipes}
                        disabled={loading}
                        className="rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-green-600 hover:text-green-700 disabled:opacity-50"
                    >
                        ↻ Refresh Recipes
                    </button>
                </div>

                {/* Summary */}
                <div className="mb-8 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <p className="text-sm font-medium text-gray-500">
                            Total Pending
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                            <h2 className="text-3xl font-bold text-gray-900">
                                {recipes.length}
                            </h2>
                            <span className="rounded-lg bg-amber-50 px-3 py-2 text-xl">
                                ◷
                            </span>
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <p className="text-sm font-medium text-gray-500">
                            Review Queue
                        </p>
                        <h2 className="mt-2 text-lg font-bold text-green-700">
                            {recipes.length > 0 ? "Action Required" : "All Caught Up"}
                        </h2>
                        <p className="mt-1 text-sm text-gray-400">
                            {recipes.length} recipe(s) waiting for review
                        </p>
                    </div>
                </div>

                {/* Alerts */}
                {message && (
                    <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-[500px] animate-pulse rounded-xl bg-gray-200"
                            />
                        ))}
                    </div>
                ) : recipes.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white px-6 py-20 text-center shadow-sm">
                        <div className="mb-4 text-5xl text-green-600">✓</div>
                        <h2 className="text-xl font-bold text-gray-900">
                            No Pending Recipes
                        </h2>
                        <p className="mt-2 text-sm text-gray-500">
                            All submitted recipes have been reviewed.
                        </p>
                    </div>
                ) : (

                    /* Full Data Grid */
                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 2xl:grid-cols-3">
                        {recipes.map((recipe) => (
                            <article
                                key={recipe.id}
                                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                            >
                                {/* Recipe Image */}
                                <div className="relative h-64 bg-gray-100">
                                    {recipe.imageUrl ? (
                                        <img
                                            src={recipe.imageUrl}
                                            alt={recipe.title}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-sm text-gray-400">
                                            No Recipe Image
                                        </div>
                                    )}

                                    <span className="absolute left-4 top-4 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 shadow-sm">
                                        PENDING REVIEW
                                    </span>
                                </div>

                                <div className="p-5 sm:p-6">

                                    {/* Title and Category */}
                                    <div className="mb-4 flex flex-wrap gap-2">
                                        <span className="rounded-md bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                                            {recipe.region}
                                        </span>
                                        <span className="rounded-md bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                                            {recipe.foodType}
                                        </span>
                                    </div>

                                    <h2 className="text-2xl font-bold leading-snug text-gray-900">
                                        {recipe.title}
                                    </h2>

                                    {/* Description */}
                                    <section className="mt-5">
                                        <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-gray-800">
                                            Description
                                        </h3>
                                        <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-600">
                                            {recipe.description}
                                        </p>
                                    </section>

                                    {/* Ingredients */}
                                    <section className="mt-5 border-t border-gray-100 pt-5">
                                        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-800">
                                            Ingredients
                                        </h3>
                                        <div className="rounded-lg bg-[#f8faf7] p-4">
                                            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                                                {recipe.ingredients}
                                            </p>
                                        </div>
                                    </section>

                                    {/* Instructions */}
                                    <section className="mt-5 border-t border-gray-100 pt-5">
                                        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-800">
                                            Preparation Instructions
                                        </h3>
                                        <div className="rounded-lg bg-[#f8faf7] p-4">
                                            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                                                {recipe.instructions}
                                            </p>
                                        </div>
                                    </section>

                                    {/* Video Preview */}
                                    {recipe.videoUrl && (
                                        <section className="mt-5 border-t border-gray-100 pt-5">
                                            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-800">
                                                Recipe Video
                                            </h3>
                                            <video
                                                src={recipe.videoUrl}
                                                controls
                                                className="max-h-64 w-full rounded-lg bg-black"
                                            />
                                        </section>
                                    )}

                                    {/* User Information */}
                                    <section className="mt-5 border-t border-gray-100 pt-5">
                                        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-800">
                                            Submitted By
                                        </h3>

                                        <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-4">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-lg font-bold text-green-700">
                                                {recipe.user.name.charAt(0).toUpperCase()}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="break-words font-semibold text-gray-900">
                                                    {recipe.user.name}
                                                </p>
                                                <p className="break-all text-xs text-gray-500">
                                                    {recipe.user.email}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="mt-3 text-xs text-gray-400">
                                            Submitted on:{" "}
                                            {new Date(recipe.createdAt).toLocaleString()}
                                        </p>
                                    </section>

                                    {/* Admin Actions */}
                                    <section className="mt-6 border-t border-gray-100 pt-5">
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() => handleApprove(recipe.id)}
                                                disabled={actionLoading}
                                                className="rounded-lg bg-green-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {actionLoading ? "Please wait..." : "✓ Approve"}
                                            </button>

                                            <button
                                                onClick={() => {
                                                    setRejectingId(recipe.id);
                                                    setReason("");
                                                    setError("");
                                                }}
                                                disabled={actionLoading}
                                                className="rounded-lg border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                            >
                                                ✕ Reject
                                            </button>
                                        </div>

                                        {rejectingId === recipe.id && (
                                            <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4">
                                                <label className="mb-2 block text-sm font-bold text-gray-800">
                                                    Rejection Reason
                                                </label>

                                                <textarea
                                                    value={reason}
                                                    onChange={(event) =>
                                                        setReason(event.target.value)
                                                    }
                                                    rows={4}
                                                    placeholder="Write the reason for rejecting this recipe..."
                                                    className="w-full resize-y rounded-lg border border-gray-300 bg-white p-3 text-sm leading-6 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                                />

                                                <p className="mt-1 text-xs text-gray-500">
                                                    Minimum 10 characters required.
                                                </p>

                                                <div className="mt-3 flex gap-3">
                                                    <button
                                                        onClick={() => handleReject(recipe.id)}
                                                        disabled={actionLoading}
                                                        className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                                                    >
                                                        Confirm Rejection
                                                    </button>

                                                    <button
                                                        onClick={() => {
                                                            setRejectingId(null);
                                                            setReason("");
                                                        }}
                                                        disabled={actionLoading}
                                                        className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </section>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
