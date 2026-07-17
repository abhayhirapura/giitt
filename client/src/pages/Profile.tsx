import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Camera, Plus, Globe, Linkedin, Github } from 'lucide-react';

interface ProfileData {
  headline?: string;
  bio?: string;
  skills: string[];
  socials: {
    github?: string;
    linkedin?: string;
    portfolio?: string;
  };
  avatarUrl?: string;
}

export const Profile: React.FC = () => {
  const [profile, setProfile] = useState<ProfileData>({
    skills: [],
    socials: {},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/profile');
        setProfile(response.data.data);
        if (response.data.data.avatarUrl) {
          setAvatarPreview(response.data.data.avatarUrl);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Save avatar first if changed
      if (avatarFile) {
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        await api.post('/profile/avatar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      const response = await api.put('/profile', profile);
      setProfile(response.data.data);
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  if (loading) {
    return (
      <ShellLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-32 w-32 bg-slate-300 rounded-full mx-auto" />
          <div className="h-6 bg-slate-300 w-1/3 mx-auto rounded" />
          <div className="h-24 bg-slate-300 rounded-xl" />
        </div>
      </ShellLayout>
    );
  }

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold mb-8">Professional Profile</h1>

        <form onSubmit={handleSave} className="space-y-8">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-32 w-32">
              <div className="h-full w-full rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-slate-400 text-3xl font-bold">U</span>
                )}
              </div>
              <label
                htmlFor="avatar-file"
                className="absolute bottom-1 right-1 h-9 w-9 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer text-white shadow hover:bg-blue-700 transition"
              >
                <Camera size={16} />
              </label>
              <input
                id="avatar-file"
                type="file"
                onChange={handleAvatarChange}
                className="hidden"
                accept="image/*"
              />
            </div>
            <p className="text-xs text-slate-400">PNG, JPG, or JPEG up to 5MB.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Headline</label>
              <input
                type="text"
                value={profile.headline || ''}
                onChange={(e) => setProfile((prev) => ({ ...prev, headline: e.target.value }))}
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                placeholder="Software Engineer Intern | React & Express Developer"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Portfolio Website</label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  type="url"
                  value={profile.socials.portfolio || ''}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      socials: { ...prev.socials, portfolio: e.target.value },
                    }))
                  }
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-blue-500 transition"
                  placeholder="https://myportfolio.dev"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Biography / Career Summary</label>
            <textarea
              value={profile.bio || ''}
              onChange={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))}
              rows={4}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
              placeholder="Tell hiring managers about yourself..."
            />
          </div>

          {/* Skills tags */}
          <div>
            <label className="block text-sm font-semibold mb-2">Skills & Technology Stack</label>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                className="flex-1 bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                placeholder="React, TypeScript, Java, DevOps..."
              />
              <button
                type="button"
                onClick={addSkill}
                className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 font-semibold px-6 rounded-xl transition"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="hover:text-red-500 font-bold"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">LinkedIn URL</label>
              <div className="relative">
                <Linkedin className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  type="url"
                  value={profile.socials.linkedin || ''}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      socials: { ...prev.socials, linkedin: e.target.value },
                    }))
                  }
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-blue-500 transition"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">GitHub Profile URL</label>
              <div className="relative">
                <Github className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  type="url"
                  value={profile.socials.github || ''}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      socials: { ...prev.socials, github: e.target.value },
                    }))
                  }
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-blue-500 transition"
                  placeholder="https://github.com/username"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3.5 rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </ShellLayout>
  );
};

export default Profile;
