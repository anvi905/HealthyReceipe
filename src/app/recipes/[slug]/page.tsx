
import { apiRequest } from "@/app/lib/api";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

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

type NormalizedRecipe = Omit<
    Recipe,
    "ingredients" | "instructions"
> & {
    ingredients: string[];
    instructions: string[];
};

type RecipeResponse = {
    success: boolean;
    message: string;
    data: Recipe;
};

type RecipeDetailsProps = {
    params: Promise<{
        slug: string;
    }>;
    searchParams: Promise<{
        returnTo?: string;
    }>;
};

function convertToArray(value: string[] | string): string[] {
    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === "string") {
        try {
            const parsed: unknown = JSON.parse(value);

            if (Array.isArray(parsed)) {
                return parsed.filter(
                    (item): item is string => typeof item === "string"
                );
            }
        } catch {
            // If not JSON, split by new lines.
        }

        return value
            .split(/\r?\n/)
            .map((item) => item.trim())
            .filter(Boolean);
    }

    return [];
}

async function RecipeContent({
    params,
    searchParams,
}: RecipeDetailsProps) {
    const [{ slug }, query] = await Promise.all([
        params,
        searchParams,
    ]);

    const returnTo = query.returnTo || "/recipes";

    let recipe: NormalizedRecipe;

    try {
        const response = await apiRequest<RecipeResponse>(
            `/api/recipes/${slug}`
        );

        recipe = {
            ...response.data,
            ingredients: convertToArray(response.data.ingredients),
            instructions: convertToArray(response.data.instructions),
        };
    } catch {
        notFound();
    }

    return (
        <main className="min-h-screen bg-[#f8f8f3] px-4 py-6 md:py-10">
            <div className="mx-auto max-w-7xl">

                {/* Back Button */}
                <Link
                    href={returnTo}
                    className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900"
                >
                    ← Back
                </Link>

                {/* Hero Section */}
                <section className="grid overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm md:grid-cols-2">

                    <div className="relative min-h-64 md:min-h-[340px]">
                        {recipe.imageUrl ? (
                            <Image
                                src={recipe.imageUrl}
                                alt={recipe.title}
                                fill
                                priority
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center bg-green-50 text-6xl">
                                🍽️
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col justify-center p-6 md:p-10">

                        <p className="text-xs font-bold uppercase tracking-[3px] text-green-700">
                            HealthyReceipe
                        </p>

                        <h1 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
                            {recipe.title}
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-gray-500">
                            {recipe.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-3">

                            <div className="rounded-xl bg-green-50 px-5 py-3">
                                <p className="text-xs text-gray-500">Region</p>
                                <p className="mt-1 text-sm font-semibold text-gray-800">
                                    {recipe.region}
                                </p>
                            </div>

                            <div className="rounded-xl bg-orange-50 px-5 py-3">
                                <p className="text-xs text-gray-500">Food Type</p>
                                <p className="mt-1 text-sm font-semibold text-gray-800">
                                    {recipe.foodType}
                                </p>
                            </div>

                        </div>
                    </div>
                </section>

                {/* Recipe Video */}
                {recipe.videoUrl && (
                    <section className="mt-7 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                        <h2 className="mb-4 text-xl font-bold text-gray-900">
                            Recipe Video
                        </h2>

                        <video
                            src={recipe.videoUrl}
                            controls
                            className="max-h-[500px] w-full rounded-xl"
                        />
                    </section>
                )}

                {/* Ingredients and Instructions */}
                <div className="mt-7 grid items-start gap-5 lg:grid-cols-12">

                    {/* Ingredients */}
                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-4 md:p-6">

                        <p className="text-xs font-bold tracking-wider text-green-700">
                            WHAT YOU NEED
                        </p>

                        <h2 className="mt-2 text-xl font-bold text-gray-900">
                            Ingredients
                        </h2>

                        <p className="mb-5 mt-2 text-xs text-gray-500">
                            All ingredients for your recipe.
                        </p>

                        <ul className="grid grid-cols-1 gap-y-3 sm:grid-cols-2 lg:grid-cols-1">
                            {recipe.ingredients.map((ingredient, index) => (
                                <li
                                    key={index}
                                    className="flex items-start gap-2 text-sm text-gray-700"
                                >
                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs text-green-700">
                                        ✓
                                    </span>

                                    <span className="leading-5">
                                        {ingredient}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Instructions */}
                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-8 md:p-6">

                        <p className="text-xs font-bold tracking-wider text-orange-600">
                            LET'S START COOKING
                        </p>

                        <h2 className="mt-2 text-xl font-bold text-gray-900">
                            Cooking Instructions
                        </h2>

                        <p className="mb-5 mt-2 text-xs text-gray-500">
                            Follow these steps to prepare your recipe.
                        </p>

                        <ol className="grid grid-cols-1 gap-x-6 xl:grid-cols-2">
                            {recipe.instructions.map((instruction, index) => (
                                <li
                                    key={index}
                                    className="flex gap-3 border-b border-gray-100 py-3"
                                >
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-700 text-sm font-bold text-white">
                                        {index + 1}
                                    </span>

                                    <div>
                                        <p className="text-sm font-semibold text-gray-800">
                                            Step {index + 1}
                                        </p>

                                        <p className="mt-1 text-sm leading-5 text-gray-600">
                                            {instruction}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>

                {/* Footer */}
                <div className="py-8 text-center">
                    <p className="font-semibold text-green-800">
                        Made with love, served with happiness ❤️
                    </p>
                </div>

            </div>
        </main>
    );
}

export default function RecipeDetailsPage({
    params,
    searchParams,
}: RecipeDetailsProps) {
    return (
        <Suspense
            fallback={
                <p className="py-10 text-center">Loading recipe...</p>
            }
        >
            <RecipeContent
                params={params}
                searchParams={searchParams}
            />
        </Suspense>
    );
}
