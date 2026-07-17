import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { BookOpen, Pin, Search } from 'lucide-react';

interface Note {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
}

export const Notes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Note Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);

  const fetchNotes = async () => {
    try {
      const response = await api.get('/notes');
      setNotes(response.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      if (isEditing) {
        await api.put(`/notes/${isEditing}`, { title, content, isPinned });
      } else {
        await api.post('/notes', { title, content, isPinned });
      }
      setTitle('');
      setContent('');
      setIsPinned(false);
      setIsEditing(null);
      await fetchNotes();
    } catch (err) {
      alert('Save failed.');
    }
  };

  const handleEdit = (note: Note) => {
    setIsEditing(note._id);
    setTitle(note.title);
    setContent(note.content);
    setIsPinned(note.isPinned);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    try {
      await api.delete(`/notes/${id}`);
      await fetchNotes();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  const handleTogglePin = async (note: Note) => {
    try {
      await api.put(`/notes/${note._id}`, {
        title: note.title,
        content: note.content,
        isPinned: !note.isPinned,
      });
      await fetchNotes();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ShellLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold">Study Notes & Cheat Sheets</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Store concept summaries, coding cheat-sheets, and structural patterns. Supports markdown
            text formats.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Note Form */}
          <div className="glass p-6 rounded-2xl h-fit">
            <h3 className="font-bold mb-4">{isEditing ? 'Edit Note' : 'Create New Note'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 text-sm"
                  placeholder="e.g. dynamic programming paradigms"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">
                  Content (Markdown Support)
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={8}
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 text-sm leading-relaxed"
                  placeholder="### Dynamic Programming...
- Solve subproblems
- Memoization table"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="pin"
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="h-4 w-4 text-blue-600 rounded border-slate-300"
                />
                <label htmlFor="pin" className="text-xs font-semibold text-slate-400">
                  Pin to top
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition text-sm shadow"
                >
                  {isEditing ? 'Update Note' : 'Create Note'}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(null);
                      setTitle('');
                      setContent('');
                      setIsPinned(false);
                    }}
                    className="bg-slate-200 dark:bg-slate-800 px-4 rounded-xl transition text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Notes display */}
          <div className="lg:col-span-2 space-y-6">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:border-blue-500 text-sm"
                placeholder="Search notes..."
              />
            </div>

            {loading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="glass p-12 text-center rounded-2xl flex flex-col items-center">
                <BookOpen className="text-slate-300 dark:text-slate-800 mb-2" size={48} />
                <span className="font-bold text-sm text-slate-400">
                  No notes found matching search query.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredNotes.map((n) => (
                  <div
                    key={n._id}
                    className="glass p-5 rounded-2xl shadow relative flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3 gap-2">
                        <h4 className="font-bold text-md line-clamp-1">{n.title}</h4>
                        <button
                          type="button"
                          onClick={() => handleTogglePin(n)}
                          className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition ${n.isPinned ? 'text-blue-500' : 'text-slate-400'}`}
                        >
                          <Pin size={14} className={n.isPinned ? 'fill-blue-500' : ''} />
                        </button>
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line line-clamp-4 mb-4">
                        {n.content}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3 mt-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(n)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-500 transition"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(n._id)}
                        className="text-xs font-bold text-red-500 hover:text-red-400 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </ShellLayout>
  );
};

export default Notes;
