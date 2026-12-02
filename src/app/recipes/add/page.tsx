
"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/app/lib/api";

type UploadResponse = {
    success: boolean;
    message: string;
    data: {
        url: string;
        resourceType: "image" | "video";
    };
};

type RecipeResponse = {
    success: boolean;
    message: string;
    data: {
        id: string;
    };
};

export default function AddRecipePage() {
    const router = useRouter();
    const imageInputRef = useRef<HTMLInputElement>(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [ingredients, setIngredients] = useState("");
    const [instructions, setInstructions] = useState("");
    const [region, setRegion] = useState("");
    const [foodType, setFoodType] = useState("");

    const [image, setImage] = useState<File | null>(null);
    const [video, setVideo] = useState<File | null>(null);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        setImage(event.target.files?.[0] ?? null);
    };

    const handleVideoChange = (event: ChangeEvent<HTMLInputElement>) => {
        setVideo(event.target.files?.[0] ?? null);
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

    const handleResetForm = () => {
        setTitle("");
        setDescription("");
        setIngredients("");
        setInstructions("");
        setRegion("");
        setFoodType("");
        setImage(null);
        setVideo(null);
        if (imageInputRef.current) {
            imageInputRef.current.value = "";
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {
            let imageUrl: string | undefined;
            let videoUrl: string | undefined;

            if (image) {
                imageUrl = await uploadFile(image);
            }

            if (video) {
                videoUrl = await uploadFile(video);
            }

            const recipeData = {
                title,
                description,
                ingredients,
                instructions,
                region,
                foodType,
                ...(imageUrl ? { imageUrl } : {}),
                ...(videoUrl ? { videoUrl } : {}),
            };

            const response = await apiRequest<RecipeResponse>(
                "/api/recipes",
                {
                    method: "POST",
                    body: JSON.stringify(recipeData),
                }
            );

            setMessage(response.message);
            handleResetForm();
            setTimeout(() => {
                router.push("/profile");
            }, 1500);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Recipe submission failed."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-12">
            <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
                <h1 className="mb-2 text-3xl font-bold text-gray-900">
                    Add Your Recipe
                </h1>

                <p className="mb-8 text-gray-600">
                    Share your favorite recipe with our community.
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
                            placeholder="Enter recipe title"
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
                            placeholder="Describe your recipe"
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
                            placeholder="Enter ingredients, one per line"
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
                            placeholder="Enter step-by-step instructions"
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
                                placeholder="e.g. Maharashtra"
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
                            Recipe Image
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

                    {/* <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Recipe Video
                        </label>
                        <input
                            type="file"
                            accept="video/*"
                            onChange={handleVideoChange}
                            className="w-full rounded-lg border border-gray-300 p-3"
                        />
                        {video && (
                            <p className="mt-2 text-sm text-gray-500">
                                Selected: {video.name}
                            </p>
                        )}
                    </div> */}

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

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Submitting Recipe..." : "Submit Recipe"}
                    </button>
                </form>
            </div>
        </main>
    );
}
