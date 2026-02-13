"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabaseClient";
import { LogOut, Pencil, Trash2 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const supabase = createClient();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(true);

  const [editingBookmark, setEditingBookmark] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");

  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/");
        return;
      }

      setUser(session.user);
      await fetchBookmarks(session.user.id);
      setLoading(false);
    };

    init();
  }, []);

  const fetchBookmarks = async (userId) => {
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    setBookmarks(data || []);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title || !url) return;

    const { data } = await supabase
      .from("bookmarks")
      .insert([{ title, url, user_id: user.id }])
      .select();

    if (data) setBookmarks((prev) => [data[0], ...prev]);

    setTitle("");
    setUrl("");
  };

  const handleDelete = async (id) => {
    await supabase.from("bookmarks").delete().eq("id", id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const openEditModal = (bookmark) => {
    setEditingBookmark(bookmark);
    setEditTitle(bookmark.title);
    setEditUrl(bookmark.url);
  };

  const handleSaveEdit = async () => {
    await supabase
      .from("bookmarks")
      .update({ title: editTitle, url: editUrl })
      .eq("id", editingBookmark.id);

    setBookmarks((prev) =>
      prev.map((b) =>
        b.id === editingBookmark.id
          ? { ...b, title: editTitle, url: editUrl }
          : b,
      ),
    );

    setEditingBookmark(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const weeklyData = () => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const counts = Array(7).fill(0);

    bookmarks.forEach((b) => {
      const day = new Date(b.created_at).getDay();
      counts[day]++;
    });

    return days.map((day, index) => ({
      day,
      count: counts[index],
    }));
  };

  if (loading) return <div className="p-10">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white/70 backdrop-blur-lg border-b shadow-sm px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">📌 Bookmark Manager</h1>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-medium">{user?.user_metadata?.full_name}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-8 space-y-8">
        <form
          onSubmit={handleCreate}
          className="bg-white p-6 rounded-lg shadow flex gap-4"
        >
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 border p-2 rounded"
          />
          <input
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 border p-2 rounded"
          />
          <button className="bg-blue-600 text-white px-6 rounded hover:bg-blue-700">
            Add
          </button>
        </form>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="font-semibold mb-4">Weekly Bookmark Activity</h2>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weeklyData()}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="font-semibold mb-4">
            Total Bookmarks: {bookmarks.length}
          </h2>

          {bookmarks.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              🚀 You haven’t added any bookmarks yet.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="py-3">Title</th>
                  <th>URL</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookmarks.map((b) => (
                  <tr key={b.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 text-gray-400">{b.title}</td>
                    <td>
                      <a
                        href={b.url}
                        target="_blank"
                        className="text-blue-600 hover:underline"
                      >
                        {b.url}
                      </a>
                    </td>
                    <td className="text-right space-x-3">
                      <button
                        onClick={() => openEditModal(b)}
                        className="text-green-400 hover:text-green-800"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(b.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {editingBookmark && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-96 space-y-4">
            <h3 className="font-semibold text-lg">Edit Bookmark</h3>

            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full border p-2 rounded"
            />
            <input
              type="url"
              value={editUrl}
              onChange={(e) => setEditUrl(e.target.value)}
              className="w-full border p-2 rounded"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setEditingBookmark(null)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-green-600 text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
