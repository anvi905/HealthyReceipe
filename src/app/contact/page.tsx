
"use client";

import { useState, type FormEvent } from "react";
import { apiRequest } from "../lib/api";

type ContactResponse = {
    success: boolean;
    message: string;
};

export default function ContactPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setSuccess("");
        setError("");

        if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
            setError("Please fill in all fields.");
            return;
        }

        try {
            setLoading(true);

            const response = await apiRequest<ContactResponse>(
                "/api/contact",
                {
                    method: "POST",
                    body: JSON.stringify({
                        name: name.trim(),
                        email: email.trim(),
                        subject: subject.trim(),
                        message: message.trim(),
                    }),
                }
            );

            setSuccess(response.message);

            // Clear form after successful submission
            setName("");
            setEmail("");
            setSubject("");
            setMessage("");

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to send your message. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-green-50 px-6 py-12 md:py-16">
            <div className="mx-auto max-w-3xl">

                <h1 className="mb-4 text-center text-4xl font-bold text-green-800">
                    Contact Us
                </h1>

                <p className="mb-10 text-center leading-7 text-gray-600">
                    Have a question or suggestion?
                    <br />
                    We would love to hear from you!
                </p>

                <div className="rounded-2xl bg-white p-6 shadow-md md:p-8">

                    <h2 className="mb-2 text-2xl font-semibold text-green-800">
                        Get in Touch
                    </h2>

                    <p className="mb-6 text-sm text-gray-500">
                        Fill out the form below and send us your message.
                    </p>

                    {/* Success Message */}
                    {success && (
                        <div
                            role="status"
                            className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
                        >
                            <p className="font-semibold">
                                Message Sent Successfully!
                            </p>
                            <p className="mt-1">{success}</p>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div
                            role="alert"
                            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label
                                htmlFor="name"
                                className="mb-2 block font-medium text-gray-700"
                            >
                                Your Name
                            </label>

                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder="Enter your name"
                                maxLength={100}
                                required
                                className="w-full rounded-lg border border-gray-300 p-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block font-medium text-gray-700"
                            >
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="Enter your email"
                                maxLength={254}
                                required
                                className="w-full rounded-lg border border-gray-300 p-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="subject"
                                className="mb-2 block font-medium text-gray-700"
                            >
                                Subject
                            </label>

                            <input
                                id="subject"
                                type="text"
                                value={subject}
                                onChange={(event) => setSubject(event.target.value)}
                                placeholder="Enter subject"
                                maxLength={150}
                                required
                                className="w-full rounded-lg border border-gray-300 p-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="message"
                                className="mb-2 block font-medium text-gray-700"
                            >
                                Message
                            </label>

                            <textarea
                                id="message"
                                rows={5}
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                                placeholder="Write your message..."
                                maxLength={5000}
                                required
                                className="w-full resize-y rounded-lg border border-gray-300 p-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-lg bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Sending Message..." : "Send Message"}
                        </button>

                    </form>
                </div>

                <p className="mt-6 text-center text-sm text-gray-500">
                    Thank you for being part of the HealthyReceipe community! 🌿
                </p>

            </div>
        </main>
    );
}
