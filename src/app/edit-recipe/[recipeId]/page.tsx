
"use client";

import {
    Suspense,
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/app/lib/api";

type Recipe = {
    id: string;
    title: string;
    description: string;
    ingredients: string;
    instructions: string;
    region: string;
    foodType: string;
    imageUrl: string | null;
};

type RecipeResponse = {
    success: boolean;
    message: string;
    data: Recipe;
};

type UploadResponse = {
    success: boolean;
    message: string;
    data: {
        url: string;
        resourceType: "image" | "video";
    };
};

function EditRecipeContent() {
    const params = useParams<{ recipeId: string }>();
    const recipeId = params.recipeId;
    const router = useRouter();

    const imageInputRef = useRef<HTMLInputElement>(null);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [ingredients, setIngredients] = useState("");
    const [instructions, setInstructions] = useState("");
    const [region, setRegion] = useState("");
    const [foodType, setFoodType] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const response = await apiRequest<RecipeResponse>(
                    `/api/recipes/my/${recipeId}`
                );

                const recipe = response.data;

                setTitle(recipe.title);
                setDescription(recipe.description);
                setIngredients(recipe.ingredients);
                setInstructions(recipe.instructions);
                setRegion(recipe.region);
                setFoodType(recipe.foodType);
                setExistingImageUrl(recipe.imageUrl);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load recipe."
                );
            } finally {
                setLoading(false);
            }
        };

        if (recipeId) {
            fetchRecipe();
        }
    }, [recipeId]);

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        setImage(event.target.files?.[0] ?? null);
    };

    const uploadFile = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append("file", file);

        const response = await apiRequest<UploadResponse>(
            "/api/upload",
            {
                method: "POST",
                body: formData,
            }
        );

        return response.data.url;
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        try {
            let imageUrl = existingImageUrl;

            if (image) {
                imageUrl = await uploadFile(image);
            }

            const recipeData = {
                title,
                description,
                ingredients,
                instructions,
                region,
                foodType,
                ...(imageUrl ? { imageUrl } : {}),
            };

            const response = await apiRequest<RecipeResponse>(
                `/api/recipes/${recipeId}`,
                {
                    method: "PATCH",
                    body: JSON.stringify(recipeData),
                }
            );

            setMessage(response.message || "Recipe updated and submitted for admin review!");

            setTimeout(() => {
                router.push("/profile");
            }, 1500);

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Recipe update failed."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-gray-50">
                <p className="text-gray-600">Loading recipe...</p>
            </main>
        );
    }

    if (error && !title) {
        return (
            <main className="min-h-screen bg-gray-50 px-4 py-12">
                <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 text-center shadow-sm">
                    <p className="mb-4 text-red-600">{error}</p>

                    <button
                        onClick={() => router.push("/profile")}
                        className="rounded-lg bg-green-700 px-5 py-2 text-white hover:bg-green-800"
                    >
                        Back to Profile
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-12">
            <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
                <h1 className="mb-2 text-3xl font-bold text-gray-900">
                    Edit Recipe
                </h1>

                <p className="mb-8 text-gray-600">
                    Update your rejected recipe and submit it again for review.
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Recipe Title *
                        </label>

                        <input
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            minLength={3}
                            required
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Description *
                        </label>

                        <textarea
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            minLength={10}
                            required
                            rows={3}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Ingredients *
                        </label>

                        <textarea
                            value={ingredients}
                            onChange={(event) => setIngredients(event.target.value)}
                            required
                            rows={5}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Instructions *
                        </label>

                        <textarea
                            value={instructions}
                            onChange={(event) => setInstructions(event.target.value)}
                            minLength={10}
                            required
                            rows={5}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                        />
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Region *
                            </label>

                            <input
                                type="text"
                                value={region}
                                onChange={(event) => setRegion(event.target.value)}
                                minLength={2}
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Food Type *
                            </label>

                            <select
                                value={foodType}
                                onChange={(event) => setFoodType(event.target.value)}
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                            >
                                <option value="">Select food type</option>
                                <option value="Vegetarian">Vegetarian</option>
                                <option value="Non-Vegetarian">Non-Vegetarian</option>
                                <option value="Vegan">Vegan</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Current Recipe Image
                        </label>

                        {existingImageUrl && (
                            <img
                                src={existingImageUrl}
                                alt="Current recipe"
                                className="mb-3 h-48 w-full rounded-lg object-cover"
                            />
                        )}

                        <label className="mb-2 block font-medium text-gray-700">
                            Choose New Image (Optional)
                        </label>

                        <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="w-full rounded-lg border border-gray-300 p-3"
                        />

                        {image && (
                            <p className="mt-2 text-sm text-gray-500">
                                Selected: {image.name}
                            </p>
                        )}
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                            {message}
                        </p>
                    )}

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex-1 rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? "Saving Changes..." : "Save Changes & Resubmit"}
                        </button>

                        <button
                            type="button"
                            onClick={() => router.push("/profile")}
                            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default function EditRecipePage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center bg-gray-50">
                    <p className="text-gray-600">Loading recipe...</p>
                </main>
            }
        >
            <EditRecipeContent />
        </Suspense>
    );
}
