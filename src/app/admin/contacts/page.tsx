
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

type Contact = {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    isRead: boolean;
    createdAt: string;
};

type ContactsResponse = {
    success: boolean;
    message: string;
    data: Contact[];
};

export default function AdminContactsPage() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState("");

    const fetchContacts = async () => {
        try {
            setError("");

            const response = await apiRequest<ContactsResponse>(
                "/api/admin/contacts"
            );

            setContacts(response.data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to fetch contact messages."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchContacts();
    }, []);

    const markAsRead = async (id: string) => {
        try {
            setActionLoading(id);

            await apiRequest(
                `/api/admin/contacts/${id}/read`,
                { method: "PATCH" }
            );

            await fetchContacts();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update message."
            );
        } finally {
            setActionLoading("");
        }
    };

    const deleteMessage = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this message?"
        );

        if (!confirmed) return;

        try {
            setActionLoading(id);

            await apiRequest(
                `/api/admin/contacts/${id}`,
                { method: "DELETE" }
            );

            await fetchContacts();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to delete message."
            );
        } finally {
            setActionLoading("");
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green-700">
                        HealthyReceipe Admin
                    </p>

                    <h1 className="text-3xl font-bold text-gray-900">
                        Contact Messages
                    </h1>

                    <p className="mt-2 text-gray-600">
                        View and manage messages sent by visitors.
                    </p>
                </div>

                <div className="mb-8 grid gap-5 sm:grid-cols-2">
                    <div className="rounded-xl border bg-white p-6 shadow-sm">
                        <p className="text-sm text-gray-500">
                            Total Messages
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-gray-900">
                            {contacts.length}
                        </h2>
                    </div>

                    <div className="rounded-xl border bg-white p-6 shadow-sm">
                        <p className="text-sm text-gray-500">
                            Unread Messages
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-orange-600">
                            {contacts.filter((contact) => !contact.isRead).length}
                        </h2>
                    </div>
                </div>

                {error && (
                    <p className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
                        {error}
                    </p>
                )}

                {loading ? (
                    <p className="text-gray-600">Loading messages...</p>
                ) : contacts.length === 0 ? (
                    <div className="rounded-xl border bg-white p-10 text-center">
                        <h2 className="text-xl font-semibold text-gray-800">
                            No Contact Messages
                        </h2>
                        <p className="mt-2 text-gray-500">
                            Messages submitted through the Contact Us page will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {contacts.map((contact) => (
                            <div
                                key={contact.id}
                                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            {contact.subject}
                                        </h2>

                                        <p className="mt-1 text-sm text-gray-600">
                                            {contact.name} · {contact.email}
                                        </p>
                                    </div>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            contact.isRead
                                                ? "bg-green-100 text-green-700"
                                                : "bg-orange-100 text-orange-700"
                                        }`}
                                    >
                                        {contact.isRead ? "Read" : "Unread"}
                                    </span>
                                </div>

                                <p className="mt-5 whitespace-pre-wrap leading-7 text-gray-700">
                                    {contact.message}
                                </p>

                                <p className="mt-4 text-xs text-gray-400">
                                    {new Date(contact.createdAt).toLocaleString()}
                                </p>

                                <div className="mt-5 flex flex-wrap gap-3">
                                    {!contact.isRead && (
                                        <button
                                            onClick={() => markAsRead(contact.id)}
                                            disabled={actionLoading === contact.id}
                                            className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                                        >
                                            Mark as Read
                                        </button>
                                    )}

                                    <button
                                        onClick={() => deleteMessage(contact.id)}
                                        disabled={actionLoading === contact.id}
                                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                    >
                                        Delete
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
